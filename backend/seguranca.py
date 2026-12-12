# =====================================================
# TRIPINSIGHT - MÓDULO CENTRAL DE SEGURANÇA
# =====================================================

from datetime import datetime, timedelta
from io import BytesIO
import hashlib
import logging
from logging.handlers import RotatingFileHandler
import os
from pathlib import Path
import secrets
from urllib.parse import urlparse

from fastapi import Depends, HTTPException, Request, Response, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError
from pwdlib import PasswordHash
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware

from database import SessionLocal
from models import SessaoUsuario, TentativaSeguranca, Usuario


# =====================================================
# CONFIGURAÇÕES DE AMBIENTE E COOKIES
# =====================================================

BASE_DIR = Path(__file__).resolve().parent
PASTA_LOGS = BASE_DIR / "logs"
PASTA_UPLOADS = BASE_DIR / "uploads"

os.makedirs(PASTA_LOGS, exist_ok=True)
os.makedirs(PASTA_UPLOADS / "perfil", exist_ok=True)
os.makedirs(PASTA_UPLOADS / "experiencias", exist_ok=True)

TRIPINSIGHT_ENV = os.getenv("TRIPINSIGHT_ENV", "development").strip().lower()
IS_PRODUCAO = TRIPINSIGHT_ENV == "production"

SESSION_COOKIE_NAME = "tripinsight_session"
CSRF_COOKIE_NAME = "tripinsight_csrf"
OAUTH_COOKIE_NAME = "tripinsight_oauth_ctx"

SESSION_TTL_HOURS = max(1, int(os.getenv("SESSION_TTL_HOURS", "168")))
MAX_REQUEST_BYTES = int(os.getenv("MAX_REQUEST_BYTES", str(8 * 1024 * 1024)))
MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_BYTES", str(5 * 1024 * 1024)))

ORIGENS_PADRAO_DEV = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "http://127.0.0.1:3000",
    "http://localhost:3000",
]


def obter_origens_permitidas() -> list[str]:
    bruto = os.getenv("CORS_ORIGINS", "").strip()
    if bruto:
        origens = [
            item.strip().rstrip("/")
            for item in bruto.split(",")
            if item.strip()
        ]
        if origens:
            return origens
    if IS_PRODUCAO:
        frontend_url = os.getenv("FRONTEND_URL", "").strip()
        if frontend_url:
            parsed = urlparse(frontend_url)
            if parsed.scheme and parsed.netloc:
                return [f"{parsed.scheme}://{parsed.netloc}"]
        return []
    return list(ORIGENS_PADRAO_DEV)


def obter_frontend_base_url() -> str:
    url = os.getenv("FRONTEND_URL", "http://127.0.0.1:5500/frontend").strip().rstrip("/")
    if url.endswith("/html"):
        url = url[:-5] + "/frontend"
    return url


# =====================================================
# LOGGING DE SEGURANÇA (SEM DADOS SENSÍVEIS)
# =====================================================

logger_seguranca = logging.getLogger("tripinsight.seguranca")
if not logger_seguranca.handlers:
    logger_seguranca.setLevel(logging.INFO)
    handler = RotatingFileHandler(
        PASTA_LOGS / "seguranca.log",
        maxBytes=2 * 1024 * 1024,
        backupCount=3,
        encoding="utf-8",
    )
    formatter = logging.Formatter(
        "%(asctime)s [%(levelname)s] %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    handler.setFormatter(formatter)
    logger_seguranca.addHandler(handler)
    logger_seguranca.propagate = False


def obter_ip_cliente(request: Request) -> str:
    if request.client and request.client.host:
        return str(request.client.host)[:64]
    return "desconhecido"


def registrar_evento_seguranca(
    evento: str,
    request: Request | None = None,
    usuario_id: int | None = None,
    detalhe: str | None = None,
    nivel: int = logging.INFO,
):
    ip = obter_ip_cliente(request) if request else "-"
    rota = request.url.path if request else "-"
    partes = [f"evento={evento}", f"ip={ip}", f"rota={rota}"]
    if usuario_id is not None:
        partes.append(f"usuario_id={usuario_id}")
    if detalhe:
        partes.append(f"detalhe={detalhe[:160]}")
    logger_seguranca.log(nivel, " | ".join(partes))


# =====================================================
# HASH E POLÍTICA DE SENHAS (ARGON2ID)
# =====================================================

password_hash = PasswordHash.recommended()

SENHAS_COMUNS_BLOQUEADAS = {
    "12345678",
    "123456789",
    "1234567890",
    "password",
    "senha123",
    "qwerty123",
    "admin123",
    "tripinsight",
    "11111111",
    "00000000",
}


def validar_politica_senha(senha: str) -> str:
    if not isinstance(senha, str):
        raise HTTPException(status_code=422, detail="Senha inválida.")
    if len(senha) < 8:
        raise HTTPException(
            status_code=422,
            detail="A senha deve possuir pelo menos 8 caracteres.",
        )
    if len(senha) > 256:
        raise HTTPException(
            status_code=422,
            detail="A senha deve possuir no máximo 256 caracteres.",
        )
    if not senha.strip():
        raise HTTPException(
            status_code=422,
            detail="A senha não pode conter apenas espaços.",
        )
    if senha.strip().lower() in SENHAS_COMUNS_BLOQUEADAS:
        raise HTTPException(
            status_code=422,
            detail="Escolha uma senha menos previsível.",
        )
    tem_letra = any(c.isalpha() for c in senha)
    tem_numero_ou_simbolo = any(c.isdigit() or not c.isalnum() for c in senha)
    if not (tem_letra and tem_numero_ou_simbolo):
        raise HTTPException(
            status_code=422,
            detail="A senha deve conter letras e pelo menos um número ou caractere especial.",
        )
    return senha


def gerar_hash_senha(senha: str) -> str:
    return password_hash.hash(senha)


def verificar_senha(senha_digitada: str, senha_salva: str | None) -> tuple[bool, bool]:
    if not senha_salva:
        return False, False

    if senha_salva.startswith("$argon2"):
        try:
            valida = password_hash.verify(senha_digitada, senha_salva)
            return valida, False
        except Exception:
            return False, False

    # Compatibilidade segura apenas para migração automática de contas legadas
    if secrets.compare_digest(senha_digitada.encode("utf-8"), senha_salva.encode("utf-8")):
        return True, True

    return False, False


def hash_token(valor: str) -> str:
    return hashlib.sha256(valor.encode("utf-8")).hexdigest()


# =====================================================
# GERENCIAMENTO DE SESSÕES E COOKIES SEGUROS
# =====================================================

def _obter_db_sessao():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def definir_cookies_sessao(response: Response, token_sessao: str, csrf_token: str):
    max_age = SESSION_TTL_HOURS * 3600
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token_sessao,
        max_age=max_age,
        httponly=True,
        secure=IS_PRODUCAO,
        samesite="lax",
        path="/",
    )
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        max_age=max_age,
        httponly=False,
        secure=IS_PRODUCAO,
        samesite="lax",
        path="/",
    )


def limpar_cookies_sessao(response: Response):
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/",
        httponly=True,
        secure=IS_PRODUCAO,
        samesite="lax",
    )
    response.delete_cookie(
        key=CSRF_COOKIE_NAME,
        path="/",
        httponly=False,
        secure=IS_PRODUCAO,
        samesite="lax",
    )


def criar_sessao_usuario(
    usuario: Usuario,
    request: Request,
    response: Response,
    db: Session,
) -> tuple[SessaoUsuario, str]:
    agora = datetime.utcnow()
    token_bruto = secrets.token_urlsafe(48)
    csrf_token = secrets.token_urlsafe(32)
    expira_em = agora + timedelta(hours=SESSION_TTL_HOURS)
    user_agent = (request.headers.get("user-agent") or "")[:255] or None

    sessao = SessaoUsuario(
        usuario_id=usuario.id,
        token_hash=hash_token(token_bruto),
        csrf_token=csrf_token,
        expira_em=expira_em,
        ultimo_acesso=agora,
        criado_em=agora,
        ip_origem=obter_ip_cliente(request),
        user_agent=user_agent,
    )
    db.add(sessao)
    db.commit()
    db.refresh(sessao)

    definir_cookies_sessao(response, token_bruto, csrf_token)
    return sessao, csrf_token


def buscar_sessao_valida(
    request: Request,
    db: Session,
    renovar: bool = True,
) -> SessaoUsuario | None:
    token_bruto = request.cookies.get(SESSION_COOKIE_NAME)
    if not token_bruto:
        return None

    token_hashed = hash_token(token_bruto)
    sessao = (
        db.query(SessaoUsuario)
        .filter(SessaoUsuario.token_hash == token_hashed)
        .first()
    )
    if not sessao:
        return None

    agora = datetime.utcnow()
    if sessao.revogada_em is not None or sessao.expira_em <= agora:
        return None

    if renovar:
        ttl_total = timedelta(hours=SESSION_TTL_HOURS)
        restante = sessao.expira_em - agora
        if restante < (ttl_total / 2):
            sessao.expira_em = agora + ttl_total
        sessao.ultimo_acesso = agora
        db.commit()

    return sessao


def validar_origem_requisicao(request: Request):
    origem = (request.headers.get("origin") or "").strip().rstrip("/")
    if not origem:
        referer = (request.headers.get("referer") or "").strip()
        if referer:
            parsed = urlparse(referer)
            if parsed.scheme and parsed.netloc:
                origem = f"{parsed.scheme}://{parsed.netloc}"

    if not origem:
        # Chamadas diretas sem Origin (ex: TestClient / curl / mesmo servidor)
        return

    permitidas = set(obter_origens_permitidas())
    host_url = str(request.base_url).rstrip("/")
    permitidas.add(host_url)

    if origem not in permitidas:
        registrar_evento_seguranca(
            "origem_nao_autorizada",
            request=request,
            detalhe=f"origin={origem}",
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=403,
            detail="Origem da requisição não autorizada.",
        )


def validar_csrf_sessao(request: Request, sessao: SessaoUsuario):
    if request.method.upper() in {"GET", "HEAD", "OPTIONS"}:
        return

    validar_origem_requisicao(request)

    header_csrf = (request.headers.get("x-csrf-token") or "").strip()
    if not header_csrf or not secrets.compare_digest(header_csrf, sessao.csrf_token):
        registrar_evento_seguranca(
            "falha_csrf",
            request=request,
            usuario_id=sessao.usuario_id,
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=403,
            detail="Validação de segurança (CSRF) falhou. Atualize a página e tente novamente.",
        )


def revogar_sessao_atual(request: Request, response: Response, db: Session):
    sessao = buscar_sessao_valida(request, db, renovar=False)
    if sessao:
        validar_csrf_sessao(request, sessao)
        sessao.revogada_em = datetime.utcnow()
        db.commit()
        registrar_evento_seguranca(
            "logout",
            request=request,
            usuario_id=sessao.usuario_id,
        )
    limpar_cookies_sessao(response)


def revogar_todas_sessoes_usuario(usuario_id: int, db: Session):
    agora = datetime.utcnow()
    db.query(SessaoUsuario).filter(
        SessaoUsuario.usuario_id == usuario_id,
        SessaoUsuario.revogada_em.is_(None),
    ).update({"revogada_em": agora}, synchronize_session=False)


def obter_sessao_e_usuario(
    request: Request,
    db: Session = Depends(_obter_db_sessao),
) -> tuple[SessaoUsuario, Usuario]:
    sessao = buscar_sessao_valida(request, db, renovar=True)
    if not sessao:
        registrar_evento_seguranca(
            "acesso_nao_autenticado",
            request=request,
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=401,
            detail="Sessão inválida ou expirada. Faça login novamente.",
        )

    usuario = db.query(Usuario).filter(Usuario.id == sessao.usuario_id).first()
    if not usuario:
        raise HTTPException(
            status_code=401,
            detail="Conta não encontrada. Faça login novamente.",
        )

    validar_csrf_sessao(request, sessao)
    return sessao, usuario


def obter_usuario_autenticado(
    request: Request,
    db: Session = Depends(_obter_db_sessao),
) -> Usuario:
    _, usuario = obter_sessao_e_usuario(request, db)
    return usuario


def obter_usuario_opcional(
    request: Request,
    db: Session,
) -> Usuario | None:
    sessao = buscar_sessao_valida(request, db, renovar=False)
    if not sessao:
        return None
    return db.query(Usuario).filter(Usuario.id == sessao.usuario_id).first()


def garantir_mesmo_usuario(
    usuario_id_alvo: int,
    usuario_atual: Usuario,
    request: Request | None = None,
):
    if int(usuario_id_alvo) != int(usuario_atual.id):
        registrar_evento_seguranca(
            "tentativa_idor",
            request=request,
            usuario_id=usuario_atual.id,
            detalhe=f"alvo_id={usuario_id_alvo}",
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=403,
            detail="Você não tem permissão para acessar ou alterar dados de outra conta.",
        )


# =====================================================
# RATE LIMITING PERSISTENTE (ANTI-ABUSO / FORÇA BRUTA)
# =====================================================

def verificar_rate_limit(
    db: Session,
    categoria: str,
    chave: str,
    limite: int,
    janela_segundos: int,
    registrar_agora: bool = True,
    request: Request | None = None,
):
    agora = datetime.utcnow()
    chave_normalizada = (chave or "desconhecido")[:150]

    registro = (
        db.query(TentativaSeguranca)
        .filter(
            TentativaSeguranca.categoria == categoria,
            TentativaSeguranca.chave == chave_normalizada,
        )
        .first()
    )

    if registro and registro.bloqueado_ate and registro.bloqueado_ate > agora:
        restante = max(1, int((registro.bloqueado_ate - agora).total_seconds()))
        registrar_evento_seguranca(
            "rate_limit_bloqueado",
            request=request,
            detalhe=f"categoria={categoria}",
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=429,
            detail=(
                "Muitas tentativas em sequência. Aguarde alguns instantes antes de tentar novamente."
            ),
            headers={"Retry-After": str(restante)},
        )

    janela = timedelta(seconds=janela_segundos)

    if not registro:
        if not registrar_agora:
            return
        registro = TentativaSeguranca(
            categoria=categoria,
            chave=chave_normalizada,
            tentativas=1,
            janela_inicio=agora,
            bloqueado_ate=None,
            atualizado_em=agora,
        )
        db.add(registro)
        db.commit()
        return

    if agora - registro.janela_inicio >= janela:
        registro.tentativas = 1 if registrar_agora else 0
        registro.janela_inicio = agora
        registro.bloqueado_ate = None
        registro.atualizado_em = agora
        db.commit()
        return

    if not registrar_agora:
        if registro.tentativas >= limite:
            restante = max(1, int((registro.janela_inicio + janela - agora).total_seconds()))
            raise HTTPException(
                status_code=429,
                detail="Muitas tentativas em sequência. Aguarde alguns instantes antes de tentar novamente.",
                headers={"Retry-After": str(restante)},
            )
        return

    registro.tentativas += 1
    registro.atualizado_em = agora

    if registro.tentativas > limite:
        excesso = registro.tentativas - limite
        bloqueio_seg = min(900, janela_segundos * (2 ** min(excesso - 1, 4)))
        registro.bloqueado_ate = agora + timedelta(seconds=bloqueio_seg)
        db.commit()
        registrar_evento_seguranca(
            "rate_limit_excedido",
            request=request,
            detalhe=f"categoria={categoria}",
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=429,
            detail="Muitas tentativas em sequência. Aguarde alguns instantes antes de tentar novamente.",
            headers={"Retry-After": str(bloqueio_seg)},
        )

    db.commit()


def limpar_rate_limit(db: Session, categoria: str, chave: str):
    chave_normalizada = (chave or "")[:150]
    if not chave_normalizada:
        return
    db.query(TentativaSeguranca).filter(
        TentativaSeguranca.categoria == categoria,
        TentativaSeguranca.chave == chave_normalizada,
    ).delete(synchronize_session=False)
    db.commit()


# =====================================================
# UPLOAD SEGURO DE IMAGENS (PILLOW + RECODIFICAÇÃO)
# =====================================================

FORMATOS_PERMITIDOS = {
    "JPEG": ("jpg", "JPEG"),
    "PNG": ("png", "PNG"),
    "WEBP": ("webp", "WEBP"),
}

DIMENSAO_MINIMA_PX = 32
DIMENSAO_MAXIMA_PX = 6000
MAX_PIXELS_IMAGEM = 25_000_000


def validar_e_salvar_imagem(
    arquivo: UploadFile,
    subpasta: str,
    prefixo: str,
    request: Request | None = None,
) -> str:
    nome_original = (arquivo.filename or "").strip()
    ext_original = Path(nome_original).suffix.lower()
    if ext_original and ext_original not in {".jpg", ".jpeg", ".png", ".webp"}:
        registrar_evento_seguranca(
            "upload_extensao_invalida",
            request=request,
            detalhe=f"ext={ext_original}",
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=400,
            detail="Formato de imagem não permitido. Utilize JPG, PNG ou WEBP.",
        )

    conteudo = arquivo.file.read(MAX_IMAGE_BYTES + 1)
    if not conteudo:
        raise HTTPException(status_code=400, detail="O arquivo enviado está vazio.")

    if len(conteudo) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="A imagem excede o tamanho máximo permitido de 5 MB.",
        )

    try:
        with Image.open(BytesIO(conteudo)) as probe:
            formato = (probe.format or "").upper()
            probe.verify()
    except (UnidentifiedImageError, Exception):
        registrar_evento_seguranca(
            "upload_conteudo_invalido",
            request=request,
            nivel=logging.WARNING,
        )
        raise HTTPException(
            status_code=400,
            detail="O arquivo enviado não é uma imagem válida.",
        )

    if formato not in FORMATOS_PERMITIDOS:
        raise HTTPException(
            status_code=400,
            detail="Formato de imagem não permitido. Utilize JPG, PNG ou WEBP.",
        )

    ext_final, formato_save = FORMATOS_PERMITIDOS[formato]

    try:
        with Image.open(BytesIO(conteudo)) as img:
            img = ImageOps.exif_transpose(img)
            largura, altura = img.size
            if (
                largura < DIMENSAO_MINIMA_PX
                or altura < DIMENSAO_MINIMA_PX
                or largura > DIMENSAO_MAXIMA_PX
                or altura > DIMENSAO_MAXIMA_PX
                or (largura * altura) > MAX_PIXELS_IMAGEM
            ):
                raise HTTPException(
                    status_code=400,
                    detail="As dimensões da imagem estão fora dos limites permitidos (32px a 6000px).",
                )

            if formato_save == "JPEG":
                img_limpa = img.convert("RGB")
                save_kwargs = {"quality": 88, "optimize": True}
            elif formato_save == "WEBP":
                modo = "RGBA" if "A" in img.getbands() else "RGB"
                img_limpa = img.convert(modo)
                save_kwargs = {"quality": 86}
            else:
                modo = "RGBA" if "A" in img.getbands() else "RGB"
                img_limpa = img.convert(modo)
                save_kwargs = {"optimize": True}

            pasta_destino = (PASTA_UPLOADS / subpasta).resolve()
            pasta_destino.mkdir(parents=True, exist_ok=True)
            nome_seguro = f"{prefixo}_{secrets.token_hex(16)}.{ext_final}"
            destino_final = (pasta_destino / nome_seguro).resolve()
            if not str(destino_final).startswith(str(pasta_destino)):
                raise HTTPException(status_code=400, detail="Caminho de destino inválido.")

            img_limpa.save(destino_final, format=formato_save, **save_kwargs)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Não foi possível processar a imagem enviada.",
        )

    return f"uploads/{subpasta}/{nome_seguro}"


def remover_arquivo_upload_seguro(caminho_relativo: str | None):
    if not caminho_relativo:
        return
    caminho_limpo = str(caminho_relativo).replace("\\", "/").lstrip("/")
    if not caminho_limpo.startswith("uploads/"):
        return
    raiz_uploads = PASTA_UPLOADS.resolve()
    alvo = (BASE_DIR / caminho_limpo).resolve()
    if str(alvo).startswith(str(raiz_uploads)) and alvo.is_file():
        try:
            alvo.unlink()
        except OSError:
            pass


# =====================================================
# MIDDLEWARES DE SEGURANÇA HTTP
# =====================================================

CSP_PADRAO = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; "
    "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com data:; "
    "img-src 'self' data: blob: https://images.unsplash.com https://img.icons8.com http://127.0.0.1:8000 http://localhost:8000; "
    "connect-src 'self' http://127.0.0.1:8000 http://localhost:8000 http://127.0.0.1:5500 http://localhost:5500; "
    "frame-ancestors 'none'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'self'"
)


class MiddlewareCabecalhosSeguranca(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        caminho = request.url.path

        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault(
            "Referrer-Policy",
            "strict-origin-when-cross-origin",
        )
        response.headers.setdefault(
            "Permissions-Policy",
            "geolocation=(), microphone=(), camera=(), payment=()",
        )

        # Não quebrar Swagger UI em desenvolvimento
        if not (not IS_PRODUCAO and caminho in {"/docs", "/redoc", "/openapi.json"}):
            response.headers.setdefault("Content-Security-Policy", CSP_PADRAO)

        if IS_PRODUCAO:
            response.headers.setdefault(
                "Strict-Transport-Security",
                "max-age=31536000; includeSubDomains",
            )

        if caminho.startswith("/uploads/"):
            response.headers.setdefault("Cache-Control", "public, max-age=86400")

        return response


class MiddlewareLimiteRequisicao(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                tamanho = int(content_length)
                if tamanho > MAX_REQUEST_BYTES:
                    return Response(
                        content='{"detail":"Requisição excede o tamanho máximo permitido."}',
                        status_code=413,
                        media_type="application/json",
                    )
            except ValueError:
                return Response(
                    content='{"detail":"Cabeçalho Content-Length inválido."}',
                    status_code=400,
                    media_type="application/json",
                )
        return await call_next(request)
