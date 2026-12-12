
from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    Query,
    Request,
    Response
)

from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from dotenv import load_dotenv

from email.message import EmailMessage
from datetime import datetime, timedelta
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import quote

import smtplib
import hashlib
import secrets
import ssl
import os

from database import Base, engine, SessionLocal
import models
from migracoes import executar_migracoes

from models import (
    Usuario,
    Experiencia,
    Favorito,
    FavoritoDestino,
    AvaliacaoDestino,
    Comentario,
    ControleFinanceiro,
    RecuperacaoSenha,
    PlanejamentoViagem,
    DespesaViagem,
    IdentidadeSocial,
    DenunciaExperiencia
)

from schemas import (
    UsuarioCreate,
    LoginSchema,
    AlterarSenhaSchema,
    ExcluirContaSchema,
    RecuperarSenhaSchema,
    RedefinirSenhaSchema,
    ExperienciaCreate,
    DenunciaExperienciaCreate,
    FavoritoCreate,
    FavoritoDestinoCreate,
    FavoritoDestinoResponse,
    DestinoSlug,
    AvaliacaoDestinoCreate,
    AvaliacaoDestinoUpdate,
    AvaliacaoDestinoResponse,
    ResumoAvaliacoesDestinoResponse,
    ComentarioCreate,
    ComentarioResponse,
    ControleFinanceiroCreate,
    PlanejamentoViagemCreate,
    PlanejamentoViagemUpdate,
    PlanejamentoViagemImport,
    PlanejamentoViagemResponse,
    PlanejamentoViagemDetalheResponse,
    DespesaViagemCreate,
    DespesaViagemUpdate,
    DespesaViagemResponse,
    DespesasPorCategoriaResponse,
    ResumoFinanceiroViagemResponse,
    ResumoPlanejamentosResponse,
    ContatoCreate,
    ContatoResponse
)

from schemas import (
    EstimativaViagemCreate,
    EstimativaViagemResponse
)

from precos_destinos import obter_precos_destino

from calculadora_viagem import (
    calcular_estimativa_viagem,
    preparar_estimativa_banco,
    serializar_dados
)

from models import EstimativaViagem

from schemas import (
    EstimativaViagemSalvaResponse,
    HistoricoEstimativasResponse,
    ComparacaoEstimativasResponse
)

from unicodedata import normalize
from collections import deque
from threading import Lock, BoundedSemaphore
from time import monotonic
import logging

from seguranca import (
    IS_PRODUCAO,
    MiddlewareCabecalhosSeguranca,
    MiddlewareLimiteRequisicao,
    criar_sessao_usuario,
    garantir_mesmo_usuario,
    gerar_hash_senha,
    limpar_rate_limit,
    obter_frontend_base_url,
    obter_ip_cliente,
    obter_origens_permitidas,
    obter_sessao_e_usuario,
    obter_usuario_autenticado,
    obter_usuario_opcional,
    registrar_evento_seguranca,
    remover_arquivo_upload_seguro,
    revogar_sessao_atual,
    revogar_todas_sessoes_usuario,
    validar_e_salvar_imagem,
    validar_origem_requisicao,
    validar_politica_senha,
    verificar_rate_limit,
    verificar_senha
)

from auth_social import (
    iniciar_fluxo_oauth,
    processar_callback_oauth,
    status_provedores_sociais
)
# =====================================================
# CONFIGURAÇÕES
# =====================================================

BASE_DIR = Path(__file__).resolve().parent
RAIZ_PROJETO = BASE_DIR.parent

load_dotenv(BASE_DIR / ".env")

app = FastAPI(
    title="TripInsight API",
    docs_url=None if IS_PRODUCAO else "/docs",
    redoc_url=None if IS_PRODUCAO else "/redoc",
    openapi_url=None if IS_PRODUCAO else "/openapi.json",
)

ZERO = Decimal("0.00")


# =====================================================
# MIDDLEWARES DE SEGURANÇA E CORS
# =====================================================

app.add_middleware(MiddlewareLimiteRequisicao)
app.add_middleware(MiddlewareCabecalhosSeguranca)
app.add_middleware(
    CORSMiddleware,
    allow_origins=obter_origens_permitidas(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-CSRF-Token", "Accept"],
)


# =====================================================
# PASTAS DE ARQUIVOS
# =====================================================

PASTA_UPLOADS = BASE_DIR / "uploads"
PASTA_FOTOS = PASTA_UPLOADS / "perfil"
PASTA_FOTOS_EXPERIENCIAS = PASTA_UPLOADS / "experiencias"

os.makedirs(PASTA_FOTOS, exist_ok=True)
os.makedirs(PASTA_FOTOS_EXPERIENCIAS, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(PASTA_UPLOADS)),
    name="uploads"
)

for _rota_static, _pasta_static in [
    ("/frontend", RAIZ_PROJETO / "frontend"),
    ("/css", RAIZ_PROJETO / "css"),
    ("/CSS", RAIZ_PROJETO / "css"),
    ("/JS", RAIZ_PROJETO / "JS"),
    ("/image", RAIZ_PROJETO / "image"),
    ("/assets", RAIZ_PROJETO / "assets"),
]:
    if _pasta_static.is_dir():
        app.mount(
            _rota_static,
            StaticFiles(directory=str(_pasta_static)),
            name=f"static_{_rota_static.strip('/')}",
        )


# =====================================================
# BANCO DE DADOS E MIGRAÇÕES SEGURAS
# =====================================================

executar_migracoes(engine)


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# =====================================================
# DESTINOS CADASTRADOS
# =====================================================

DESTINOS_PLANEJAMENTO = {
    "gramado": "Gramado",
    "porto-de-galinhas": "Porto de Galinhas",
    "salvador": "Salvador",
    "rio-de-janeiro": "Rio de Janeiro",
    "foz-do-iguacu": "Foz do Iguaçu",
    "maragogi": "Maragogi",
    "lencois-maranhenses": "Lençóis Maranhenses",
    "bonito": "Bonito",
    "campos-do-jordao": "Campos do Jordão",
    "sao-paulo": "São Paulo",
    "florianopolis": "Florianópolis",
    "fortaleza": "Fortaleza",
    "natal": "Natal",
    "recife-e-olinda": "Recife e Olinda",
    "brasilia": "Brasília",
    "buzios": "Búzios",
    "manaus": "Manaus"
}


IMAGENS_PLANEJAMENTO = {
    slug: f"../image/destinos/{slug}.jpg"
    for slug in DESTINOS_PLANEJAMENTO
}


CATEGORIAS_DESPESAS = (
    "hospedagem",
    "alimentacao",
    "transporte",
    "passeios",
    "compras",
    "documentacao",
    "saude",
    "outros"
)


# =====================================================
# FUNÇÕES AUXILIARES
# =====================================================

def buscar_usuario(usuario_id, db):

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()

    if not usuario:

        raise HTTPException(
            status_code=404,
            detail="Usuário não encontrado."
        )

    return usuario


def buscar_experiencia(experiencia_id, db):

    experiencia = db.query(Experiencia).filter(
        Experiencia.id == experiencia_id
    ).first()

    if not experiencia:

        raise HTTPException(
            status_code=404,
            detail="Experiência não encontrada."
        )

    return experiencia


def confirmar_alteracoes(db, mensagem_erro):

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=mensagem_erro
        )


def arredondar_valor(valor):

    return Decimal(str(valor)).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )


# =====================================================
# FORMATAÇÃO DAS EXPERIÊNCIAS
# =====================================================

def normalizar_texto_busca(texto):

    if not texto:
        return ""

    decomposto = normalize("NFKD", str(texto).strip().lower())
    return "".join(
        c for c in decomposto
        if not __import__("unicodedata").combining(c)
    )


def formatar_usuario_publico(usuario, db=None):

    provedores = []
    if db is not None:
        identidades = (
            db.query(IdentidadeSocial)
            .filter(IdentidadeSocial.usuario_id == usuario.id)
            .all()
        )
        provedores = [ident.provedor for ident in identidades]
    elif hasattr(usuario, "identidades_sociais") and usuario.identidades_sociais:
        provedores = [ident.provedor for ident in usuario.identidades_sociais]

    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "foto_perfil": usuario.foto_perfil,
        "tem_senha_local": bool(usuario.senha),
        "provedores_vinculados": provedores,
    }


def formatar_experiencia(experiencia, usuario_atual_id=None, favoritos_usuario_ids=None):

    total_favoritos = len(experiencia.favoritos) if experiencia.favoritos is not None else 0
    favoritada = False
    if favoritos_usuario_ids is not None:
        favoritada = experiencia.id in favoritos_usuario_ids
    elif usuario_atual_id is not None and experiencia.favoritos is not None:
        favoritada = any(f.usuario_id == usuario_atual_id for f in experiencia.favoritos)

    return {
        "id": experiencia.id,
        "usuario_id": experiencia.usuario_id,
        "nome_usuario": experiencia.usuario.nome if experiencia.usuario else "Viajante",
        "foto_perfil_usuario": experiencia.usuario.foto_perfil if experiencia.usuario else None,
        "destino": experiencia.destino,
        "destino_slug": getattr(experiencia, "destino_slug", None),
        "titulo": experiencia.titulo,
        "relato": experiencia.relato,
        "gasto_total": experiencia.gasto_total,
        "avaliacao": experiencia.avaliacao,
        "periodo_viagem": getattr(experiencia, "periodo_viagem", None),
        "duracao_dias": getattr(experiencia, "duracao_dias", None),
        "quantidade_viajantes": getattr(experiencia, "quantidade_viajantes", None),
        "tipo_viagem": getattr(experiencia, "tipo_viagem", None),
        "categorias_despesas": getattr(experiencia, "categorias_despesas", None) or [],
        "o_que_inclui": getattr(experiencia, "o_que_inclui", None),
        "imagem_url": getattr(experiencia, "imagem_url", None),
        "data_publicacao": experiencia.data_publicacao,
        "data_atualizacao": getattr(experiencia, "data_atualizacao", None),
        "total_comentarios": len(experiencia.comentarios) if experiencia.comentarios is not None else 0,
        "total_favoritos": total_favoritos,
        "favoritada_pelo_usuario": favoritada,
    }


# =====================================================
# FORMATAÇÃO DOS COMENTÁRIOS
# =====================================================

def formatar_comentario(comentario):

    return ComentarioResponse(
        id=comentario.id,
        experiencia_id=comentario.experiencia_id,
        usuario_id=comentario.usuario_id,
        comentario=comentario.comentario,
        data_comentario=comentario.data_comentario,
        nome_usuario=(
            comentario.usuario.nome
            if comentario.usuario else None
        ),
        foto_perfil_usuario=(
            comentario.usuario.foto_perfil
            if comentario.usuario else None
        )
    )


# =====================================================
# FORMATAÇÃO DOS FAVORITOS
# =====================================================

def formatar_favorito(favorito):

    return {
        "id": favorito.id,
        "usuario_id": favorito.usuario_id,
        "experiencia_id": favorito.experiencia_id,
        "experiencia": formatar_experiencia(
            favorito.experiencia
        )
    }


# =====================================================
# FORMATAÇÃO DAS AVALIAÇÕES DE DESTINOS
# =====================================================

def formatar_avaliacao_destino(avaliacao):

    return AvaliacaoDestinoResponse(
        id=avaliacao.id,
        usuario_id=avaliacao.usuario_id,
        destino_slug=avaliacao.destino_slug,
        nota=avaliacao.nota,
        comentario=avaliacao.comentario,
        data_avaliacao=avaliacao.data_avaliacao,
        data_atualizacao=avaliacao.data_atualizacao,
        nome_usuario=(
            avaliacao.usuario.nome
            if avaliacao.usuario else None
        ),
        foto_perfil_usuario=(
            avaliacao.usuario.foto_perfil
            if avaliacao.usuario else None
        )
    )


def buscar_avaliacao_usuario(
    usuario_id,
    avaliacao_id,
    db
):

    buscar_usuario(usuario_id, db)

    avaliacao = db.query(AvaliacaoDestino).filter(
        AvaliacaoDestino.id == avaliacao_id,
        AvaliacaoDestino.usuario_id == usuario_id
    ).first()

    if avaliacao is None:

        raise HTTPException(
            status_code=404,
            detail="Avaliação não encontrada."
        )

    return avaliacao


# =====================================================
# FUNÇÕES AUXILIARES DOS PLANEJAMENTOS
# =====================================================

def criar_distribuicao_despesas():

    return {
        categoria: ZERO
        for categoria in CATEGORIAS_DESPESAS
    }


def obter_imagem_planejamento(destino_slug):

    return IMAGENS_PLANEJAMENTO.get(destino_slug)


def preparar_dados_planejamento(dados):

    valores = dados.model_dump(
        exclude={"estimativa"}
    )

    slug = valores.get("destino_slug")

    if slug:

        valores["destino"] = DESTINOS_PLANEJAMENTO[slug]

    else:

        nome_destino = valores["destino"]

        for slug_cadastrado, nome in (
            DESTINOS_PLANEJAMENTO.items()
        ):

            if nome.casefold() == nome_destino.casefold():

                valores["destino_slug"] = slug_cadastrado
                valores["destino"] = nome

                break

    return valores


def consultar_planejamentos_usuario(
    usuario_id,
    db
):

    return db.query(
        PlanejamentoViagem
    ).options(
        selectinload(PlanejamentoViagem.despesas),
        selectinload(PlanejamentoViagem.estimativas)
    ).filter(
        PlanejamentoViagem.usuario_id == usuario_id
    ).order_by(
        PlanejamentoViagem.id.desc()
    ).all()


def buscar_planejamento_usuario(
    usuario_id,
    planejamento_id,
    db
):

    buscar_usuario(usuario_id, db)

    planejamento = db.query(
        PlanejamentoViagem
    ).options(
        selectinload(PlanejamentoViagem.despesas),
        selectinload(PlanejamentoViagem.estimativas)
    ).filter(
        PlanejamentoViagem.id == planejamento_id,
        PlanejamentoViagem.usuario_id == usuario_id
    ).first()

    if planejamento is None:

        raise HTTPException(
            status_code=404,
            detail="Planejamento não encontrado."
        )

    return planejamento

# =====================================================
# BUSCAR DESPESA DO USUÁRIO
# =====================================================

def buscar_despesa_usuario(
    usuario_id,
    planejamento_id,
    despesa_id,
    db
):

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    despesa = db.query(
        DespesaViagem
    ).filter(
        DespesaViagem.id == despesa_id,
        DespesaViagem.planejamento_id == planejamento.id
    ).first()

    if despesa is None:

        raise HTTPException(
            status_code=404,
            detail="Despesa não encontrada."
        )

    return despesa

# =====================================================
# CALCULAR DURAÇÃO DA VIAGEM
# =====================================================

def calcular_duracao_viagem(planejamento):

    if (
        planejamento.data_ida is None
        or planejamento.data_volta is None
    ):

        return None, None

    noites = (
        planejamento.data_volta
        - planejamento.data_ida
    ).days

    if noites < 0:

        return None, None

    dias = noites + 1

    return dias, noites


# =====================================================
# CALCULAR RESUMO FINANCEIRO
# =====================================================

def calcular_resumo_financeiro(planejamento):

    despesas = planejamento.despesas

    orcamento = planejamento.orcamento_planejado

    quantidade = max(
        planejamento.quantidade_viajantes,
        1
    )

    dias, noites = calcular_duracao_viagem(
        planejamento
    )

    gasto_total = sum(
        (
            Decimal(str(despesa.valor))
            for despesa in despesas
        ),
        ZERO
    )

    gasto_total = arredondar_valor(gasto_total)

    distribuicao = criar_distribuicao_despesas()

    for despesa in despesas:

        categoria = despesa.categoria

        if categoria not in distribuicao:
            categoria = "outros"

        distribuicao[categoria] += Decimal(
            str(despesa.valor)
        )

    saldo = None
    percentual = None
    orcamento_por_pessoa = None
    orcamento_por_dia = None
    situacao = "sem_orcamento"

    gasto_por_pessoa = arredondar_valor(
        gasto_total / quantidade
    )

    gasto_por_dia = (
        arredondar_valor(gasto_total / dias)
        if dias else None
    )

    if orcamento is not None:

        orcamento = Decimal(str(orcamento))

        saldo = arredondar_valor(
            orcamento - gasto_total
        )

        orcamento_por_pessoa = arredondar_valor(
            orcamento / quantidade
        )

        if dias:

            orcamento_por_dia = arredondar_valor(
                orcamento / dias
            )

        if orcamento > ZERO:

            percentual = float(
                arredondar_valor(
                    gasto_total / orcamento * 100
                )
            )

        if gasto_total > orcamento:

            situacao = "orcamento_ultrapassado"

        elif gasto_total == orcamento:

            situacao = "limite_atingido"

        elif gasto_total >= orcamento * Decimal("0.80"):

            situacao = "proximo_do_limite"

        else:

            situacao = "dentro_do_limite"

    comparacao = calcular_comparacao_estimativas(
        planejamento,
        gasto_total
    )

    return ResumoFinanceiroViagemResponse(

        orcamento_planejado=orcamento,

        gasto_total=gasto_total,

        saldo_disponivel=saldo,

        percentual_utilizado=percentual,

        total_despesas=len(despesas),

        gasto_por_pessoa=gasto_por_pessoa,

        gasto_por_dia=gasto_por_dia,

        orcamento_por_pessoa=orcamento_por_pessoa,

        orcamento_por_dia=orcamento_por_dia,

        situacao_orcamento=situacao,

        despesas_por_categoria=(
            DespesasPorCategoriaResponse(
                **distribuicao
            )
        ),

        comparacao_estimativas=comparacao
    )
# =====================================================
# FORMATAR PLANEJAMENTO
# =====================================================

def formatar_planejamento(
    planejamento,
    incluir_despesas=False
):

    dias, noites = calcular_duracao_viagem(
        planejamento
    )

    estimativas = [
        formatar_estimativa_salva(estimativa)
        for estimativa in obter_estimativas_ordenadas(
            planejamento
        )
    ]

    dados = {
        "id": planejamento.id,
        "usuario_id": planejamento.usuario_id,
        "nome_viagem": planejamento.nome_viagem,
        "destino": planejamento.destino,
        "destino_slug": planejamento.destino_slug,
        "cidade_origem": planejamento.cidade_origem,
        "data_ida": planejamento.data_ida,
        "data_volta": planejamento.data_volta,
        "quantidade_viajantes": (
            planejamento.quantidade_viajantes
        ),
        "perfil_viagem": planejamento.perfil_viagem,
        "estilo_viagem": planejamento.estilo_viagem,
        "orcamento_planejado": (
            planejamento.orcamento_planejado
        ),
        "observacoes": planejamento.observacoes,
        "status": planejamento.status,
        "identificador_legado": (
            planejamento.identificador_legado
        ),
        "data_criacao": planejamento.data_criacao,
        "data_atualizacao": planejamento.data_atualizacao,
        "duracao_dias": dias,
        "duracao_noites": noites,

        "imagem": obter_imagem_planejamento(
            planejamento.destino_slug
        ),

        "resumo_financeiro": calcular_resumo_financeiro(
            planejamento
        ),

        "possui_estimativa": bool(estimativas),

        "total_estimativas": len(estimativas),

        "estimativa_original": (
            estimativas[0]
            if estimativas else None
        ),

        "estimativa_atual": (
            estimativas[-1]
            if estimativas else None
        )
    }

    if incluir_despesas:

        dados["despesas"] = [
            DespesaViagemResponse.model_validate(
                despesa
            )
            for despesa in planejamento.despesas
        ]

        dados["estimativas"] = estimativas

        return PlanejamentoViagemDetalheResponse(
            **dados
        )

    return PlanejamentoViagemResponse(
        **dados
    )

# =====================================================
# RESUMO GERAL DOS PLANEJAMENTOS
# =====================================================

def calcular_resumo_planejamentos(planejamentos):

    contagem_status = {
        "planejada": 0,
        "em_andamento": 0,
        "concluida": 0,
        "cancelada": 0
    }

    orcamento_total = ZERO
    gasto_total = ZERO
    gasto_com_orcamento = ZERO
    gasto_sem_orcamento = ZERO

    viagens_sem_orcamento = 0
    viagens_com_orcamento = 0
    total_despesas = 0

    # INDICADORES DE ESTIMATIVAS

    viagens_com_estimativa = 0
    viagens_sem_estimativa = 0
    viagens_com_estimativa_parcial = 0
    viagens_com_estimativa_comparavel = 0

    estimativa_original_total = ZERO
    estimativa_atual_total = ZERO

    gasto_viagens_com_estimativa = ZERO
    gasto_viagens_com_estimativa_comparavel = ZERO

    distribuicao = criar_distribuicao_despesas()

    for planejamento in planejamentos:

        contagem_status[planejamento.status] += 1

        resumo = calcular_resumo_financeiro(
            planejamento
        )

        gasto_total += resumo.gasto_total

        total_despesas += resumo.total_despesas

        # CONTROLE DO ORÇAMENTO

        if planejamento.orcamento_planejado is None:

            viagens_sem_orcamento += 1

            gasto_sem_orcamento += resumo.gasto_total

        else:

            viagens_com_orcamento += 1

            orcamento_total += Decimal(
                str(planejamento.orcamento_planejado)
            )

            gasto_com_orcamento += resumo.gasto_total

        # DISTRIBUIÇÃO DAS DESPESAS

        for categoria, valor in (
            resumo.despesas_por_categoria
            .model_dump()
            .items()
        ):

            distribuicao[categoria] += valor

        # COMPARAÇÃO DAS ESTIMATIVAS

        comparacao = resumo.comparacao_estimativas

        if not comparacao.possui_estimativa:

            viagens_sem_estimativa += 1

            continue

        viagens_com_estimativa += 1

        gasto_viagens_com_estimativa += (
            resumo.gasto_total
        )

        estimativa_parcial = (
            comparacao.estimativa_atual_parcial
            or comparacao.estimativa_atual is None
            or comparacao.estimativa_atual_maxima is None
        )

        if estimativa_parcial:

            viagens_com_estimativa_parcial += 1

        # NÃO COMPARAR ESTIMATIVAS INCOMPLETAS,
        # DESATUALIZADAS OU VIAGENS CANCELADAS

        if (
            planejamento.status == "cancelada"
            or estimativa_parcial
            or not comparacao.estimativa_atual_compativel
        ):

            continue

        estimativas = obter_estimativas_ordenadas(
            planejamento
        )

        original = estimativas[0]

        if (
            original.estimativa_parcial
            or original.total_referencia is None
            or original.total_maximo is None
            or not estimativa_compativel(
                planejamento,
                original
            )
        ):

            continue

        viagens_com_estimativa_comparavel += 1

        estimativa_original_total += Decimal(
            str(comparacao.estimativa_original)
        )

        estimativa_atual_total += Decimal(
            str(comparacao.estimativa_atual)
        )

        gasto_viagens_com_estimativa_comparavel += (
            resumo.gasto_total
        )

    # SALDO GERAL

    saldo_total = None
    percentual = None

    if viagens_com_orcamento > 0:

        saldo_total = arredondar_valor(
            orcamento_total - gasto_com_orcamento
        )

    if orcamento_total > ZERO:

        percentual = float(
            arredondar_valor(
                gasto_com_orcamento
                / orcamento_total
                * 100
            )
        )

    # DIFERENÇA ENTRE ESTIMATIVA E GASTOS REAIS

    diferenca_estimativas_total = None

    if viagens_com_estimativa_comparavel > 0:

        diferenca_estimativas_total = arredondar_valor(
            gasto_viagens_com_estimativa_comparavel
            - estimativa_atual_total
        )

    # RETORNO DO RESUMO FINANCEIRO

    return ResumoPlanejamentosResponse(

        total_viagens=len(planejamentos),

        viagens_planejadas=(
            contagem_status["planejada"]
        ),

        viagens_em_andamento=(
            contagem_status["em_andamento"]
        ),

        viagens_concluidas=(
            contagem_status["concluida"]
        ),

        viagens_canceladas=(
            contagem_status["cancelada"]
        ),

        viagens_sem_orcamento=viagens_sem_orcamento,

        orcamento_total=arredondar_valor(
            orcamento_total
        ),

        gasto_total=arredondar_valor(
            gasto_total
        ),

        gasto_viagens_com_orcamento=arredondar_valor(
            gasto_com_orcamento
        ),

        gasto_viagens_sem_orcamento=arredondar_valor(
            gasto_sem_orcamento
        ),

        saldo_total=saldo_total,

        percentual_utilizado=percentual,

        total_despesas=total_despesas,

        despesas_por_categoria=(
            DespesasPorCategoriaResponse(
                **distribuicao
            )
        ),

        # NOVOS INDICADORES

        viagens_com_estimativa=(
            viagens_com_estimativa
        ),

        viagens_sem_estimativa=(
            viagens_sem_estimativa
        ),

        viagens_com_estimativa_parcial=(
            viagens_com_estimativa_parcial
        ),

        viagens_com_estimativa_comparavel=(
            viagens_com_estimativa_comparavel
        ),

        estimativa_original_total=(
            arredondar_valor(
                estimativa_original_total
            )
            if viagens_com_estimativa_comparavel > 0
            else None
        ),

        estimativa_atual_total=(
            arredondar_valor(
                estimativa_atual_total
            )
            if viagens_com_estimativa_comparavel > 0
            else None
        ),

        gasto_viagens_com_estimativa=(
            arredondar_valor(
                gasto_viagens_com_estimativa
            )
        ),

        gasto_viagens_com_estimativa_comparavel=(
            arredondar_valor(
                gasto_viagens_com_estimativa_comparavel
            )
        ),

        diferenca_estimativas_total=(
            diferenca_estimativas_total
        )
    )
# =====================================================
# ENVIO DE E-MAIL
# =====================================================

def enviar_email_recuperacao(destinatario, link, conta_social_sem_senha=False):

    smtp_host = os.getenv("SMTP_HOST")

    smtp_port = int(
        os.getenv("SMTP_PORT", "587")
    )

    smtp_user = os.getenv("SMTP_USER")

    smtp_password = os.getenv(
        "SMTP_PASSWORD", ""
    ).replace(" ", "")

    email_from = os.getenv(
        "EMAIL_FROM",
        smtp_user
    )

    if not all([
        smtp_host,
        smtp_user,
        smtp_password,
        email_from
    ]):

        raise RuntimeError(
            "As configurações SMTP estão incompletas."
        )

    mensagem = EmailMessage()

    mensagem["Subject"] = (
        "Recuperação de senha - TripInsight"
    )

    mensagem["From"] = email_from
    mensagem["To"] = destinatario

    aviso_social = ""
    if conta_social_sem_senha:
        aviso_social = (
            "\nObservação: sua conta utiliza login social (Google/Facebook) "
            "e ainda não possui uma senha local. Se desejar, você pode "
            "utilizar o link abaixo para definir uma senha local:\n"
        )

    mensagem.set_content(
        f"""
Olá!

Recebemos uma solicitação para redefinir a senha
da sua conta no TripInsight.
{aviso_social}
Para criar uma nova senha, acesse o link abaixo:

{link}

Este link é válido por 15 minutos e só pode ser utilizado uma vez.

Se você não solicitou a recuperação de senha,
ignore este e-mail.

Equipe TripInsight
        """
    )

    contexto = ssl.create_default_context()

    with smtplib.SMTP(
        smtp_host,
        smtp_port,
        timeout=20
    ) as servidor:

        servidor.ehlo()

        servidor.starttls(context=contexto)

        servidor.ehlo()

        servidor.login(
            smtp_user,
            smtp_password
        )

        servidor.send_message(mensagem)


# =====================================================
# ROTA PRINCIPAL
# =====================================================

@app.get("/")
def home():

    return {
        "mensagem": "TripInsight API funcionando!"
    }


# =====================================================
# CADASTRO
# =====================================================

@app.post("/usuarios", status_code=201)
def cadastrar_usuario(
    usuario: UsuarioCreate,
    request: Request,
    db: Session = Depends(get_db)
):

    validar_origem_requisicao(request)

    verificar_rate_limit(
        db,
        "cadastro",
        obter_ip_cliente(request),
        limite=10,
        janela_segundos=900,
        request=request
    )

    validar_politica_senha(usuario.senha)

    email_normalizado = usuario.email.strip().lower()

    email_existente = db.query(Usuario).filter(
        func.lower(Usuario.email) == email_normalizado
    ).first()

    if email_existente:

        raise HTTPException(
            status_code=400,
            detail="Este e-mail já está cadastrado."
        )

    novo_usuario = Usuario(
        nome=usuario.nome.strip(),
        email=email_normalizado,
        senha=gerar_hash_senha(usuario.senha),
        consentimento_privacidade=True,
        consentimento_em=datetime.utcnow()
    )

    db.add(novo_usuario)

    db.commit()

    db.refresh(novo_usuario)

    registrar_evento_seguranca(
        "cadastro_sucesso",
        request=request,
        usuario_id=novo_usuario.id
    )

    return {
        "mensagem": "Usuário cadastrado com sucesso!"
    }


# =====================================================
# LOGIN
# =====================================================

@app.post("/login")
def login(
    usuario: LoginSchema,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    validar_origem_requisicao(request)

    ip_cliente = obter_ip_cliente(request)
    email_normalizado = usuario.email.strip().lower()

    verificar_rate_limit(
        db,
        "login_ip",
        ip_cliente,
        limite=20,
        janela_segundos=900,
        registrar_agora=False,
        request=request
    )

    verificar_rate_limit(
        db,
        "login_email",
        email_normalizado,
        limite=6,
        janela_segundos=900,
        registrar_agora=False,
        request=request
    )

    usuario_encontrado = db.query(Usuario).filter(
        func.lower(Usuario.email) == email_normalizado
    ).first()

    if not usuario_encontrado or not usuario_encontrado.senha:

        verificar_rate_limit(
            db, "login_ip", ip_cliente, limite=20, janela_segundos=900, request=request
        )
        verificar_rate_limit(
            db, "login_email", email_normalizado, limite=6, janela_segundos=900, request=request
        )
        registrar_evento_seguranca(
            "login_falha",
            request=request,
            detalhe="credenciais_invalidas",
            nivel=logging.WARNING
        )

        raise HTTPException(
            status_code=401,
            detail="E-mail ou senha incorretos."
        )

    senha_valida, senha_antiga = verificar_senha(
        usuario.senha,
        usuario_encontrado.senha
    )

    if not senha_valida:

        verificar_rate_limit(
            db, "login_ip", ip_cliente, limite=20, janela_segundos=900, request=request
        )
        verificar_rate_limit(
            db, "login_email", email_normalizado, limite=6, janela_segundos=900, request=request
        )
        registrar_evento_seguranca(
            "login_falha",
            request=request,
            usuario_id=usuario_encontrado.id,
            detalhe="senha_incorreta",
            nivel=logging.WARNING
        )

        raise HTTPException(
            status_code=401,
            detail="E-mail ou senha incorretos."
        )

    if senha_antiga:

        usuario_encontrado.senha = gerar_hash_senha(
            usuario.senha
        )
        db.commit()

    limpar_rate_limit(db, "login_email", email_normalizado)

    _, csrf_token = criar_sessao_usuario(
        usuario_encontrado,
        request,
        response,
        db
    )

    registrar_evento_seguranca(
        "login_sucesso",
        request=request,
        usuario_id=usuario_encontrado.id
    )

    return {
        "mensagem": "Login realizado com sucesso!",
        "usuario": formatar_usuario_publico(usuario_encontrado, db),
        "csrf_token": csrf_token
    }


# =====================================================
# SESSÃO ATUAL, LOGOUT, SENHA E EXCLUSÃO DE CONTA
# =====================================================

@app.get("/auth/me")
def obter_sessao_atual_endpoint(
    request: Request,
    db: Session = Depends(get_db)
):

    sessao, usuario = obter_sessao_e_usuario(request, db)

    return {
        "autenticado": True,
        "usuario": formatar_usuario_publico(usuario, db),
        "csrf_token": sessao.csrf_token
    }


@app.post("/logout")
def logout_usuario(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    validar_origem_requisicao(request)
    revogar_sessao_atual(request, response, db)

    return {
        "mensagem": "Logout realizado com sucesso!"
    }


@app.put("/auth/senha")
def alterar_senha_usuario(
    dados: AlterarSenhaSchema,
    request: Request,
    db: Session = Depends(get_db),
    sessao_usuario=Depends(obter_sessao_e_usuario)
):

    sessao_atual, usuario = sessao_usuario

    if usuario.senha:
        if not dados.senha_atual:
            raise HTTPException(
                status_code=400,
                detail="Informe sua senha atual para confirmar a alteração."
            )
        valida, _ = verificar_senha(dados.senha_atual, usuario.senha)
        if not valida:
            registrar_evento_seguranca(
                "alterar_senha_falha",
                request=request,
                usuario_id=usuario.id,
                nivel=logging.WARNING
            )
            raise HTTPException(
                status_code=401,
                detail="A senha atual informada está incorreta."
            )

    validar_politica_senha(dados.nova_senha)
    usuario.senha = gerar_hash_senha(dados.nova_senha)

    agora = datetime.utcnow()
    db.query(models.SessaoUsuario).filter(
        models.SessaoUsuario.usuario_id == usuario.id,
        models.SessaoUsuario.id != sessao_atual.id,
        models.SessaoUsuario.revogada_em.is_(None)
    ).update({"revogada_em": agora}, synchronize_session=False)

    db.commit()

    registrar_evento_seguranca(
        "senha_alterada",
        request=request,
        usuario_id=usuario.id
    )

    return {
        "mensagem": "Senha atualizada com sucesso! Demais sessões foram encerradas.",
        "tem_senha_local": True
    }


@app.delete("/auth/conta")
def excluir_minha_conta(
    dados: ExcluirContaSchema,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    if dados.confirmacao.strip().upper() != "EXCLUIR":
        raise HTTPException(
            status_code=422,
            detail="Digite EXCLUIR para confirmar a exclusão permanente da conta."
        )

    if not usuario_atual.senha:
        raise HTTPException(status_code=400, detail="Defina uma senha local antes de excluir a conta.")

    if usuario_atual.senha:
        if not dados.senha_atual:
            raise HTTPException(
                status_code=400,
                detail="Informe sua senha atual para confirmar a exclusão da conta."
            )
        valida, _ = verificar_senha(dados.senha_atual, usuario_atual.senha)
        if not valida:
            raise HTTPException(
                status_code=401,
                detail="Senha atual incorreta."
            )

    caminhos_para_remover = []
    if usuario_atual.foto_perfil:
        caminhos_para_remover.append(usuario_atual.foto_perfil)
    for exp in usuario_atual.experiencias:
        if getattr(exp, "imagem_url", None):
            caminhos_para_remover.append(exp.imagem_url)

    usuario_id_log = usuario_atual.id
    revogar_todas_sessoes_usuario(usuario_id_log, db)
    db.delete(usuario_atual)
    db.commit()

    for caminho in caminhos_para_remover:
        remover_arquivo_upload_seguro(caminho)

    revogar_sessao_atual(request, response, db)

    registrar_evento_seguranca(
        "conta_excluida_lgpd",
        request=request,
        usuario_id=usuario_id_log
    )

    return {
        "mensagem": "Sua conta e os registros vinculados foram excluídos com sucesso."
    }


# =====================================================
# LOGIN E VINCULAÇÃO SOCIAL (GOOGLE E FACEBOOK)
# =====================================================

@app.get("/auth/sociais/status")
def obter_status_provedores_sociais():

    return status_provedores_sociais()


@app.get("/auth/identidades")
def listar_identidades_sociais(
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    identidades = (
        db.query(IdentidadeSocial)
        .filter(IdentidadeSocial.usuario_id == usuario_atual.id)
        .all()
    )

    return {
        "tem_senha_local": bool(usuario_atual.senha),
        "provedores": [
            {
                "provedor": item.provedor,
                "email_provedor": item.email_provedor,
                "nome_provedor": item.nome_provedor,
                "vinculado_em": item.criado_em,
            }
            for item in identidades
        ]
    }


@app.delete("/auth/identidades/{provedor}")
def desvincular_identidade_social(
    provedor: str,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    provedor = provedor.strip().lower()
    if provedor not in {"google", "facebook"}:
        raise HTTPException(status_code=400, detail="Provedor inválido.")

    identidades = (
        db.query(IdentidadeSocial)
        .filter(IdentidadeSocial.usuario_id == usuario_atual.id)
        .all()
    )
    alvo = next((item for item in identidades if item.provedor == provedor), None)
    if not alvo:
        raise HTTPException(status_code=404, detail="Provedor não vinculado à conta.")

    outros_provedores = [item for item in identidades if item.provedor != provedor]
    if not usuario_atual.senha and not outros_provedores:
        raise HTTPException(
            status_code=400,
            detail="Defina uma senha local antes de desvincular seu único método de acesso."
        )

    db.delete(alvo)
    db.commit()

    registrar_evento_seguranca(
        "oauth_desvinculado",
        request=request,
        usuario_id=usuario_atual.id,
        detalhe=f"provedor={provedor}"
    )

    return {
        "mensagem": f"Conta {provedor.capitalize()} desvinculada com sucesso."
    }


@app.get("/auth/{provedor}")
def iniciar_login_social(
    provedor: str,
    redirect_to: str | None = None,
    db: Session = Depends(get_db)
):

    provedor = provedor.strip().lower()
    resposta = RedirectResponse(url="/", status_code=302)
    url_autorizacao = iniciar_fluxo_oauth(
        provedor=provedor,
        acao="login",
        usuario_id=None,
        redirect_to=redirect_to,
        response=resposta,
        db=db
    )
    resposta.headers["location"] = url_autorizacao
    return resposta


@app.get("/auth/{provedor}/vincular")
def iniciar_vinculacao_social(
    provedor: str,
    request: Request,
    db: Session = Depends(get_db)
):

    provedor = provedor.strip().lower()
    usuario_atual = obter_usuario_opcional(request, db)
    if not usuario_atual:
        base = obter_frontend_base_url()
        return RedirectResponse(
            url=f"{base}/login.html?erro_social=sessao_necessaria&provedor={provedor}",
            status_code=302
        )

    resposta = RedirectResponse(url="/", status_code=302)
    url_autorizacao = iniciar_fluxo_oauth(
        provedor=provedor,
        acao="vincular",
        usuario_id=usuario_atual.id,
        redirect_to="perfil.html",
        response=resposta,
        db=db
    )
    resposta.headers["location"] = url_autorizacao
    return resposta


@app.get("/auth/{provedor}/callback")
def callback_login_social(
    provedor: str,
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
    db: Session = Depends(get_db)
):

    provedor = provedor.strip().lower()
    if provedor not in {"google", "facebook"}:
        raise HTTPException(status_code=400, detail="Provedor social inválido.")

    usuario_atual = obter_usuario_opcional(request, db)
    resposta = RedirectResponse(url="/", status_code=302)
    destino = processar_callback_oauth(
        provedor=provedor,
        code=code,
        state=state,
        erro=error,
        request=request,
        response=resposta,
        db=db,
        usuario_sessao_atual=usuario_atual
    )
    resposta.headers["location"] = destino
    return resposta


# =====================================================
# RECUPERAR SENHA
# =====================================================

@app.post("/recuperar-senha")
def recuperar_senha(
    dados: RecuperarSenhaSchema,
    request: Request,
    db: Session = Depends(get_db)
):

    validar_origem_requisicao(request)

    ip_cliente = obter_ip_cliente(request)
    email_normalizado = dados.email.strip().lower()

    verificar_rate_limit(
        db, "recuperar_ip", ip_cliente, limite=8, janela_segundos=900, request=request
    )
    verificar_rate_limit(
        db, "recuperar_email", email_normalizado, limite=5, janela_segundos=900, request=request
    )

    usuario = db.query(Usuario).filter(
        func.lower(Usuario.email) == email_normalizado
    ).first()

    mensagem_padrao = (
        "Se o e-mail estiver cadastrado, "
        "você receberá as instruções para recuperar sua senha."
    )

    if not usuario or not usuario.email:

        return {
            "mensagem": mensagem_padrao
        }

    agora = datetime.utcnow()

    db.query(RecuperacaoSenha).filter(
        RecuperacaoSenha.usuario_id == usuario.id,
        RecuperacaoSenha.usado_em.is_(None)
    ).update(
        {"usado_em": agora},
        synchronize_session=False
    )

    token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    registro = RecuperacaoSenha(
        usuario_id=usuario.id,
        token_hash=token_hash,
        expira_em=agora + timedelta(minutes=15)
    )

    db.add(registro)

    db.commit()

    db.refresh(registro)

    frontend_url = obter_frontend_base_url()

    link = (
        f"{frontend_url}/redefinir-senha.html"
        f"?token={quote(token)}"
    )

    try:

        enviar_email_recuperacao(
            usuario.email,
            link,
            conta_social_sem_senha=(usuario.senha is None)
        )

    except Exception as erro:

        db.delete(registro)

        db.commit()

        registrar_evento_seguranca(
            "recuperacao_falha_smtp",
            request=request,
            usuario_id=usuario.id,
            detalhe=type(erro).__name__,
            nivel=logging.ERROR
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Não foi possível enviar o e-mail "
                "de recuperação. Tente novamente mais tarde."
            )
        )

    return {
        "mensagem": mensagem_padrao
    }


# =====================================================
# REDEFINIR SENHA
# =====================================================

@app.post("/redefinir-senha")
def redefinir_senha(
    dados: RedefinirSenhaSchema,
    request: Request,
    db: Session = Depends(get_db)
):

    validar_origem_requisicao(request)

    verificar_rate_limit(
        db,
        "redefinir_ip",
        obter_ip_cliente(request),
        limite=10,
        janela_segundos=900,
        request=request
    )

    validar_politica_senha(dados.nova_senha)

    token_hash = hashlib.sha256(
        dados.token.encode("utf-8")
    ).hexdigest()

    registro = db.query(RecuperacaoSenha).filter(
        RecuperacaoSenha.token_hash == token_hash
    ).first()

    agora = datetime.utcnow()

    if not registro:

        raise HTTPException(
            status_code=400,
            detail="Link de recuperação inválido ou expirado."
        )

    if registro.usado_em is not None:

        raise HTTPException(
            status_code=400,
            detail="Este link já foi utilizado."
        )

    if registro.expira_em <= agora:

        raise HTTPException(
            status_code=400,
            detail="Link de recuperação expirado."
        )

    usuario = buscar_usuario(
        registro.usuario_id,
        db
    )

    usuario.senha = gerar_hash_senha(
        dados.nova_senha
    )

    db.query(RecuperacaoSenha).filter(
        RecuperacaoSenha.usuario_id == usuario.id,
        RecuperacaoSenha.usado_em.is_(None)
    ).update(
        {"usado_em": agora},
        synchronize_session=False
    )

    revogar_todas_sessoes_usuario(usuario.id, db)

    db.commit()

    registrar_evento_seguranca(
        "senha_redefinida",
        request=request,
        usuario_id=usuario.id
    )

    return {
        "mensagem": (
            "Senha redefinida com sucesso! "
            "Você já pode fazer login."
        )
    }


# =====================================================
# ATUALIZAR PERFIL
# =====================================================

@app.put("/usuarios/{usuario_id}")
def atualizar_usuario(
    usuario_id: int,
    request: Request,
    nome: str = Form(...),
    email: str = Form(...),
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    nome_limpo = nome.strip()
    email_limpo = email.strip().lower()

    if len(nome_limpo) < 2 or len(nome_limpo) > 100:
        raise HTTPException(
            status_code=422,
            detail="O nome deve possuir entre 2 e 100 caracteres."
        )

    import re
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email_limpo) or len(email_limpo) > 150:
        raise HTTPException(
            status_code=422,
            detail="Informe um e-mail válido."
        )

    usuario = buscar_usuario(usuario_id, db)

    email_existente = db.query(Usuario).filter(
        func.lower(Usuario.email) == email_limpo,
        Usuario.id != usuario_id
    ).first()

    if email_existente:

        raise HTTPException(
            status_code=400,
            detail="Este e-mail já está sendo utilizado."
        )

    usuario.nome = nome_limpo

    usuario.email = email_limpo

    db.commit()

    db.refresh(usuario)

    return {
        "mensagem": "Perfil atualizado com sucesso!",
        "usuario": formatar_usuario_publico(usuario, db)
    }


# =====================================================
# ATUALIZAR FOTO DE PERFIL
# =====================================================

@app.post("/usuarios/{usuario_id}/foto")
def atualizar_foto(
    usuario_id: int,
    request: Request,
    foto: UploadFile = File(...),
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    verificar_rate_limit(
        db, "upload_perfil", str(usuario_id), limite=15, janela_segundos=900, request=request
    )

    usuario = buscar_usuario(usuario_id, db)

    foto_anterior = usuario.foto_perfil

    caminho_novo = validar_e_salvar_imagem(
        foto,
        subpasta="perfil",
        prefixo=f"usuario_{usuario_id}",
        request=request
    )

    usuario.foto_perfil = caminho_novo

    db.commit()

    db.refresh(usuario)

    if foto_anterior and foto_anterior != caminho_novo:
        remover_arquivo_upload_seguro(foto_anterior)

    return {
        "mensagem": "Foto de perfil atualizada com sucesso!",
        "foto_perfil": usuario.foto_perfil
    }


# =====================================================
# REMOVER FOTO DE PERFIL
# =====================================================

@app.delete("/usuarios/{usuario_id}/foto")
def remover_foto(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    usuario = buscar_usuario(usuario_id, db)

    if usuario.foto_perfil:
        remover_arquivo_upload_seguro(usuario.foto_perfil)

    usuario.foto_perfil = None

    db.commit()

    return {
        "mensagem": "Foto de perfil removida com sucesso!",
        "foto_perfil": None
    }


# =====================================================
# MEU TRIPINSIGHT (CENTRAL PESSOAL)
# =====================================================

@app.get("/usuarios/{usuario_id}/dashboard")
def obter_dashboard(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    planejamentos = consultar_planejamentos_usuario(
        usuario_id,
        db
    )

    resumo = calcular_resumo_planejamentos(
        planejamentos
    )

    total_favoritos_experiencias = db.query(
        Favorito
    ).filter(
        Favorito.usuario_id == usuario_id
    ).count()

    total_favoritos_destinos = db.query(
        FavoritoDestino
    ).filter(
        FavoritoDestino.usuario_id == usuario_id
    ).count()

    total_favoritos = (
        total_favoritos_experiencias
        + total_favoritos_destinos
    )

    total_experiencias = db.query(
        Experiencia
    ).filter(
        Experiencia.usuario_id == usuario_id
    ).count()

    total_avaliacoes = db.query(
        AvaliacaoDestino
    ).filter(
        AvaliacaoDestino.usuario_id == usuario_id
    ).count()

    # Preservar informações financeiras antigas.

    viagens_antigas = db.query(
        ControleFinanceiro
    ).filter(
        ControleFinanceiro.usuario_id == usuario_id
    ).all()

    orcamento_antigo = sum(
        (
            Decimal(str(viagem.orcamento_planejado))
            for viagem in viagens_antigas
        ),
        ZERO
    )

    gasto_antigo = sum(
        (
            Decimal(str(viagem.gasto_atual or 0))
            for viagem in viagens_antigas
        ),
        ZERO
    )

    return {
        "viagens": resumo.total_viagens,
        "favoritos": total_favoritos,
        "favoritos_destinos": total_favoritos_destinos,
        "favoritos_experiencias": total_favoritos_experiencias,
        "experiencias": total_experiencias,
        "avaliacoes": total_avaliacoes,
        "orcamento_total": resumo.orcamento_total,
        "gasto_total": resumo.gasto_total,
        "saldo_total": resumo.saldo_total,
        "percentual_utilizado": resumo.percentual_utilizado,
        "viagens_planejadas": resumo.viagens_planejadas,
        "viagens_em_andamento": resumo.viagens_em_andamento,
        "viagens_concluidas": resumo.viagens_concluidas,
        "viagens_canceladas": resumo.viagens_canceladas,
        "viagens_sem_orcamento": resumo.viagens_sem_orcamento,
        "total_despesas": resumo.total_despesas,
        "despesas_por_categoria": resumo.despesas_por_categoria,
        "resumo_financeiro": resumo,
        "planejamentos": [
            formatar_planejamento(planejamento)
            for planejamento in planejamentos
        ],
        "controle_financeiro_legado": {
            "total_viagens": len(viagens_antigas),
            "orcamento_total": orcamento_antigo,
            "gasto_total": gasto_antigo
        }
    }


# =====================================================
# CONTROLE FINANCEIRO ANTERIOR
# ROTAS PRESERVADAS PARA COMPATIBILIDADE
# =====================================================

@app.get("/usuarios/{usuario_id}/viagens")
def listar_viagens(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    viagens = db.query(
        ControleFinanceiro
    ).filter(
        ControleFinanceiro.usuario_id == usuario_id
    ).all()

    return viagens


@app.post("/usuarios/{usuario_id}/viagens")
def criar_viagem(
    usuario_id: int,
    viagem: ControleFinanceiroCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    nova_viagem = ControleFinanceiro(
        usuario_id=usuario_id,
        nome_viagem=viagem.nome_viagem,
        orcamento_planejado=viagem.orcamento_planejado,
        gasto_atual=viagem.gasto_atual
    )

    db.add(nova_viagem)

    db.commit()

    db.refresh(nova_viagem)

    return {
        "mensagem": "Viagem criada com sucesso!",
        "viagem": nova_viagem
    }


@app.put("/viagens/{viagem_id}")
def editar_viagem(
    viagem_id: int,
    viagem: ControleFinanceiroCreate,
    request: Request,
    usuario_id: int | None = None,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    registro = db.query(
        ControleFinanceiro
    ).filter(
        ControleFinanceiro.id == viagem_id
    ).first()

    if not registro:

        raise HTTPException(
            status_code=404,
            detail="Viagem não encontrada."
        )

    if registro.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(registro.usuario_id, usuario_atual, request)

    registro.nome_viagem = viagem.nome_viagem

    registro.orcamento_planejado = (
        viagem.orcamento_planejado
    )

    registro.gasto_atual = viagem.gasto_atual

    db.commit()

    db.refresh(registro)

    return {
        "mensagem": "Viagem atualizada com sucesso!",
        "viagem": registro
    }


@app.delete("/viagens/{viagem_id}")
def excluir_viagem(
    viagem_id: int,
    request: Request,
    usuario_id: int | None = None,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    registro = db.query(
        ControleFinanceiro
    ).filter(
        ControleFinanceiro.id == viagem_id
    ).first()

    if not registro:

        raise HTTPException(
            status_code=404,
            detail="Viagem não encontrada."
        )

    if registro.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(registro.usuario_id, usuario_atual, request)

    db.delete(registro)

    db.commit()

    return {
        "mensagem": "Viagem excluída com sucesso!"
    }


# =====================================================
# NOVO PLANEJAMENTO DE VIAGENS
# LISTAR PLANEJAMENTOS
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos",
    response_model=list[PlanejamentoViagemResponse]
)
def listar_planejamentos(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    planejamentos = consultar_planejamentos_usuario(
        usuario_id,
        db
    )

    return [
        formatar_planejamento(planejamento)
        for planejamento in planejamentos
    ]


# =====================================================
# RESUMO GERAL DOS PLANEJAMENTOS
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos/resumo",
    response_model=ResumoPlanejamentosResponse
)
def obter_resumo_planejamentos(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    planejamentos = consultar_planejamentos_usuario(
        usuario_id,
        db
    )

    return calcular_resumo_planejamentos(
        planejamentos
    )


# =====================================================
# CRIAR PLANEJAMENTO
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/planejamentos",
    status_code=201
)
def criar_planejamento(
    usuario_id: int,
    dados: PlanejamentoViagemCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    valores = preparar_dados_planejamento(dados)

    novo_planejamento = PlanejamentoViagem(
        usuario_id=usuario_id,
        **valores
    )

    try:

        db.add(novo_planejamento)

        db.flush()

        if dados.estimativa is not None:

            registrar_estimativa(
                novo_planejamento,
                dados.estimativa,
                db
            )

        db.commit()

    except HTTPException:

        db.rollback()

        raise

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "Não foi possível criar o planejamento "
                "e salvar sua estimativa."
            )
        )

    db.refresh(novo_planejamento)

    return {

        "mensagem": (
            "Seu planejamento foi criado com sucesso!"
        ),

        "planejamento": formatar_planejamento(
            novo_planejamento,
            incluir_despesas=True
        )
    }
# =====================================================
# IMPORTAR PLANEJAMENTOS ANTIGOS
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/planejamentos/importar"
)
def importar_planejamento(
    usuario_id: int,
    dados: PlanejamentoViagemImport,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    def buscar_importado():

        return db.query(
            PlanejamentoViagem
        ).filter(
            PlanejamentoViagem.usuario_id == usuario_id,
            PlanejamentoViagem.identificador_legado
            == dados.identificador_legado
        ).first()

    existente = buscar_importado()

    if existente:

        return {
            "mensagem": "Este planejamento já foi importado.",
            "importado": False,
            "planejamento": formatar_planejamento(
                existente
            )
        }

    valores = preparar_dados_planejamento(dados)

    planejamento = PlanejamentoViagem(
        usuario_id=usuario_id,
        **valores
    )

    db.add(planejamento)

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        existente = buscar_importado()

        if existente:

            return {
                "mensagem": "Este planejamento já foi importado.",
                "importado": False,
                "planejamento": formatar_planejamento(
                    existente
                )
            }

        raise HTTPException(
            status_code=409,
            detail="Não foi possível importar o planejamento."
        )

    db.refresh(planejamento)

    return {
        "mensagem": "Planejamento importado com sucesso!",
        "importado": True,
        "planejamento": formatar_planejamento(
            planejamento
        )
    }


# =====================================================
# DETALHAR PLANEJAMENTO
# =====================================================

@app.put(
    "/usuarios/{usuario_id}/planejamentos/{planejamento_id}"
)
def editar_planejamento(
    usuario_id: int,
    planejamento_id: int,
    dados: PlanejamentoViagemUpdate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    valores = preparar_dados_planejamento(dados)

    try:

        for campo, valor in valores.items():

            setattr(
                planejamento,
                campo,
                valor
            )

        planejamento.data_atualizacao = (
            datetime.utcnow()
        )

        if dados.estimativa is not None:

            registrar_estimativa(
                planejamento,
                dados.estimativa,
                db
            )

        db.commit()

    except HTTPException:

        db.rollback()

        raise

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "Não foi possível atualizar o planejamento "
                "e salvar sua estimativa."
            )
        )

    db.refresh(planejamento)

    return {

        "mensagem": (
            "Planejamento atualizado com sucesso!"
        ),

        "planejamento": formatar_planejamento(
            planejamento,
            incluir_despesas=True
        )
    }

    # =====================================================
# DETALHAR PLANEJAMENTO
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos/{planejamento_id}",
    response_model=PlanejamentoViagemDetalheResponse
)
def detalhar_planejamento(
    usuario_id: int,
    planejamento_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    return formatar_planejamento(
        planejamento,
        incluir_despesas=True
    )

# =====================================================
# EXCLUIR PLANEJAMENTO
# =====================================================

@app.delete(
    "/usuarios/{usuario_id}/planejamentos/{planejamento_id}"
)
def excluir_planejamento(
    usuario_id: int,
    planejamento_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    # As despesas serão removidas pelo cascade do modelo.

    db.delete(planejamento)

    confirmar_alteracoes(
        db,
        "Não foi possível excluir o planejamento."
    )

    return {
        "mensagem": "Planejamento excluído com sucesso!",
        "planejamento_id": planejamento_id
    }


# =====================================================
# LISTAR DESPESAS DE UMA VIAGEM
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/despesas",
    response_model=list[DespesaViagemResponse]
)
def listar_despesas_planejamento(
    usuario_id: int,
    planejamento_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    return [
        DespesaViagemResponse.model_validate(despesa)
        for despesa in planejamento.despesas
    ]


# =====================================================
# REGISTRAR DESPESA
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/despesas",
    status_code=201
)
def criar_despesa_planejamento(
    usuario_id: int,
    planejamento_id: int,
    dados: DespesaViagemCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    despesa = DespesaViagem(
        planejamento_id=planejamento.id,
        **dados.model_dump()
    )

    db.add(despesa)

    confirmar_alteracoes(
        db,
        "Não foi possível registrar a despesa."
    )

    db.refresh(despesa)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    return {
        "mensagem": "Despesa registrada com sucesso!",
        "despesa": DespesaViagemResponse.model_validate(
            despesa
        ),
        "resumo_financeiro": calcular_resumo_financeiro(
            planejamento
        )
    }


# =====================================================
# EDITAR DESPESA
# =====================================================

@app.put(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/despesas/{despesa_id}"
)
def editar_despesa_planejamento(
    usuario_id: int,
    planejamento_id: int,
    despesa_id: int,
    dados: DespesaViagemUpdate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    despesa = buscar_despesa_usuario(
        usuario_id,
        planejamento_id,
        despesa_id,
        db
    )

    for campo, valor in dados.model_dump().items():

        setattr(
            despesa,
            campo,
            valor
        )

    despesa.data_atualizacao = datetime.utcnow()

    confirmar_alteracoes(
        db,
        "Não foi possível atualizar a despesa."
    )

    db.refresh(despesa)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    return {
        "mensagem": "Despesa atualizada com sucesso!",
        "despesa": DespesaViagemResponse.model_validate(
            despesa
        ),
        "resumo_financeiro": calcular_resumo_financeiro(
            planejamento
        )
    }


# =====================================================
# EXCLUIR DESPESA
# =====================================================

@app.delete(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/despesas/{despesa_id}"
)
def excluir_despesa_planejamento(
    usuario_id: int,
    planejamento_id: int,
    despesa_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    despesa = buscar_despesa_usuario(
        usuario_id,
        planejamento_id,
        despesa_id,
        db
    )

    db.delete(despesa)

    confirmar_alteracoes(
        db,
        "Não foi possível excluir a despesa."
    )

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    return {
        "mensagem": "Despesa excluída com sucesso!",
        "despesa_id": despesa_id,
        "resumo_financeiro": calcular_resumo_financeiro(
            planejamento
        )
    }


# =====================================================
# RESUMO FINANCEIRO DE UMA VIAGEM
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/financeiro",
    response_model=ResumoFinanceiroViagemResponse
)
def obter_financeiro_planejamento(
    usuario_id: int,
    planejamento_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    return calcular_resumo_financeiro(
        planejamento
    )


# =====================================================
# EXPERIÊNCIAS - LISTAR E EXPLORAR COMUNIDADE
# =====================================================

def _filtrar_e_ordenar_experiencias(
    db: Session,
    busca: str | None = None,
    destino: str | None = None,
    nota_min: int | None = None,
    gasto_max: Decimal | None = None,
    ordenar: str = "recentes",
):
    experiencias = (
        db.query(Experiencia)
        .options(
            joinedload(Experiencia.usuario),
            selectinload(Experiencia.comentarios),
            selectinload(Experiencia.favoritos),
        )
        .order_by(Experiencia.id.desc())
        .all()
    )

    busca_norm = normalizar_texto_busca(busca) if busca else ""
    destino_norm = normalizar_texto_busca(destino) if destino else ""

    filtradas = []
    for exp in experiencias:
        if destino_norm:
            dest_exp = normalizar_texto_busca(exp.destino)
            slug_exp = normalizar_texto_busca(getattr(exp, "destino_slug", None))
            if destino_norm not in dest_exp and destino_norm != slug_exp:
                continue

        if nota_min is not None:
            if exp.avaliacao is None or int(exp.avaliacao) < nota_min:
                continue

        if gasto_max is not None:
            if exp.gasto_total is None or Decimal(str(exp.gasto_total)) > gasto_max:
                continue

        if busca_norm:
            autor_nome = exp.usuario.nome if exp.usuario else ""
            alvo = " ".join([
                normalizar_texto_busca(exp.destino),
                normalizar_texto_busca(exp.titulo),
                normalizar_texto_busca(exp.relato),
                normalizar_texto_busca(autor_nome),
                normalizar_texto_busca(getattr(exp, "o_que_inclui", None)),
            ])
            if busca_norm not in alvo:
                continue

        filtradas.append(exp)

    if ordenar == "antigas":
        filtradas.sort(key=lambda e: e.id)
    elif ordenar == "melhores":
        filtradas.sort(key=lambda e: (e.avaliacao or 0, e.id), reverse=True)
    elif ordenar == "favoritos":
        filtradas.sort(key=lambda e: (len(e.favoritos), e.id), reverse=True)
    elif ordenar == "menor_gasto":
        filtradas.sort(key=lambda e: (e.gasto_total is None, Decimal(str(e.gasto_total)) if e.gasto_total is not None else Decimal("0"), -e.id))
    elif ordenar == "maior_gasto":
        filtradas.sort(key=lambda e: (e.gasto_total is not None, Decimal(str(e.gasto_total)) if e.gasto_total is not None else Decimal("0"), e.id), reverse=True)
    else:
        filtradas.sort(key=lambda e: e.id, reverse=True)

    return experiencias, filtradas


@app.get("/experiencias")
def listar_experiencias(
    request: Request,
    busca: str | None = None,
    destino: str | None = None,
    nota_min: int | None = Query(default=None, ge=1, le=5),
    gasto_max: Decimal | None = Query(default=None, ge=0),
    ordenar: str = "recentes",
    db: Session = Depends(get_db)
):

    usuario_atual = obter_usuario_opcional(request, db)
    usuario_id = usuario_atual.id if usuario_atual else None

    _, filtradas = _filtrar_e_ordenar_experiencias(
        db,
        busca=busca,
        destino=destino,
        nota_min=nota_min,
        gasto_max=gasto_max,
        ordenar=ordenar,
    )

    return [
        formatar_experiencia(experiencia, usuario_atual_id=usuario_id)
        for experiencia in filtradas
    ]


@app.get("/experiencias/comunidade")
def listar_experiencias_comunidade(
    request: Request,
    busca: str | None = None,
    destino: str | None = None,
    nota_min: int | None = Query(default=None, ge=1, le=5),
    gasto_max: Decimal | None = Query(default=None, ge=0),
    ordenar: str = "recentes",
    pagina: int = Query(default=1, ge=1),
    limite: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db)
):

    usuario_atual = obter_usuario_opcional(request, db)
    usuario_id = usuario_atual.id if usuario_atual else None

    todas, filtradas = _filtrar_e_ordenar_experiencias(
        db,
        busca=busca,
        destino=destino,
        nota_min=nota_min,
        gasto_max=gasto_max,
        ordenar=ordenar,
    )

    total = len(filtradas)
    total_paginas = max(1, (total + limite - 1) // limite)
    inicio = (pagina - 1) * limite
    itens_pagina = filtradas[inicio:inicio + limite]

    destinos_unicos = sorted({exp.destino for exp in todas if exp.destino})
    notas_validas = [exp.avaliacao for exp in todas if exp.avaliacao is not None]
    media_notas = round(sum(notas_validas) / len(notas_validas), 1) if notas_validas else None
    total_comentarios = sum(len(exp.comentarios) for exp in todas)
    total_favoritos = sum(len(exp.favoritos) for exp in todas)
    com_gasto = sum(1 for exp in todas if exp.gasto_total is not None)

    return {
        "itens": [
            formatar_experiencia(exp, usuario_atual_id=usuario_id)
            for exp in itens_pagina
        ],
        "total": total,
        "pagina": pagina,
        "limite": limite,
        "total_paginas": total_paginas,
        "destinos_disponiveis": destinos_unicos,
        "estatisticas": {
            "total_relatos": len(todas),
            "total_destinos": len(destinos_unicos),
            "media_avaliacoes": media_notas,
            "total_comentarios": total_comentarios,
            "total_favoritos": total_favoritos,
            "relatos_com_gasto_real": com_gasto,
        },
    }


# =====================================================
# LISTAR EXPERIÊNCIAS DO USUÁRIO
# =====================================================

@app.get("/usuarios/{usuario_id}/experiencias")
def listar_experiencias_usuario(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    experiencias = db.query(
        Experiencia
    ).options(
        joinedload(Experiencia.usuario),
        selectinload(Experiencia.comentarios),
        selectinload(Experiencia.favoritos),
    ).filter(
        Experiencia.usuario_id == usuario_id
    ).order_by(
        Experiencia.id.desc()
    ).all()

    return [
        formatar_experiencia(experiencia, usuario_atual_id=usuario_atual.id)
        for experiencia in experiencias
    ]


# =====================================================
# CRIAR EXPERIÊNCIA
# =====================================================

@app.post("/usuarios/{usuario_id}/experiencias", status_code=201)
def criar_experiencia(
    usuario_id: int,
    experiencia: ExperienciaCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    verificar_rate_limit(
        db, "criar_experiencia", str(usuario_id), limite=10, janela_segundos=900, request=request
    )

    buscar_usuario(usuario_id, db)

    destino_slug = experiencia.destino_slug
    if not destino_slug:
        nome_norm = normalizar_texto_busca(experiencia.destino)
        for slug_cad, nome_cad in DESTINOS_PLANEJAMENTO.items():
            if normalizar_texto_busca(nome_cad) == nome_norm:
                destino_slug = slug_cad
                break

    nova_experiencia = Experiencia(
        usuario_id=usuario_id,
        destino=experiencia.destino.strip(),
        destino_slug=destino_slug,
        titulo=experiencia.titulo.strip(),
        relato=experiencia.relato.strip(),
        gasto_total=experiencia.gasto_total,
        avaliacao=experiencia.avaliacao,
        periodo_viagem=experiencia.periodo_viagem,
        duracao_dias=experiencia.duracao_dias,
        quantidade_viajantes=experiencia.quantidade_viajantes,
        tipo_viagem=experiencia.tipo_viagem,
        categorias_despesas=experiencia.categorias_despesas or [],
        o_que_inclui=experiencia.o_que_inclui,
    )

    db.add(nova_experiencia)

    db.commit()

    db.refresh(nova_experiencia)

    return {
        "mensagem": "Experiência publicada com sucesso!",
        "experiencia": formatar_experiencia(
            nova_experiencia,
            usuario_atual_id=usuario_atual.id
        )
    }


# =====================================================
# DETALHAR EXPERIÊNCIA
# =====================================================

@app.get("/experiencias/{experiencia_id}")
def detalhar_experiencia(
    experiencia_id: int,
    request: Request,
    db: Session = Depends(get_db)
):

    usuario_atual = obter_usuario_opcional(request, db)
    experiencia = buscar_experiencia(
        experiencia_id,
        db
    )

    return formatar_experiencia(
        experiencia,
        usuario_atual_id=usuario_atual.id if usuario_atual else None
    )


# =====================================================
# EDITAR EXPERIÊNCIA
# =====================================================

@app.put("/experiencias/{experiencia_id}")
def editar_experiencia(
    experiencia_id: int,
    dados: ExperienciaCreate,
    request: Request,
    usuario_id: int | None = None,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    experiencia = buscar_experiencia(experiencia_id, db)

    if experiencia.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(experiencia.usuario_id, usuario_atual, request)

    destino_slug = dados.destino_slug
    if not destino_slug:
        nome_norm = normalizar_texto_busca(dados.destino)
        for slug_cad, nome_cad in DESTINOS_PLANEJAMENTO.items():
            if normalizar_texto_busca(nome_cad) == nome_norm:
                destino_slug = slug_cad
                break

    experiencia.destino = dados.destino.strip()
    experiencia.destino_slug = destino_slug
    experiencia.titulo = dados.titulo.strip()
    experiencia.relato = dados.relato.strip()
    experiencia.gasto_total = dados.gasto_total
    experiencia.avaliacao = dados.avaliacao
    experiencia.periodo_viagem = dados.periodo_viagem
    experiencia.duracao_dias = dados.duracao_dias
    experiencia.quantidade_viajantes = dados.quantidade_viajantes
    experiencia.tipo_viagem = dados.tipo_viagem
    experiencia.categorias_despesas = dados.categorias_despesas or []
    experiencia.o_que_inclui = dados.o_que_inclui
    experiencia.data_atualizacao = datetime.utcnow()

    db.commit()

    db.refresh(experiencia)

    return {
        "mensagem": "Experiência atualizada com sucesso!",
        "experiencia": formatar_experiencia(
            experiencia,
            usuario_atual_id=usuario_atual.id
        )
    }


# =====================================================
# FOTO OPCIONAL DA EXPERIÊNCIA
# =====================================================

@app.post("/experiencias/{experiencia_id}/foto")
def enviar_foto_experiencia(
    experiencia_id: int,
    request: Request,
    foto: UploadFile = File(...),
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    experiencia = buscar_experiencia(experiencia_id, db)

    if experiencia.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(experiencia.usuario_id, usuario_atual, request)

    verificar_rate_limit(
        db, "upload_experiencia", str(usuario_atual.id), limite=15, janela_segundos=900, request=request
    )

    foto_anterior = getattr(experiencia, "imagem_url", None)

    caminho_novo = validar_e_salvar_imagem(
        foto,
        subpasta="experiencias",
        prefixo=f"exp_{experiencia_id}",
        request=request
    )

    experiencia.imagem_url = caminho_novo
    experiencia.data_atualizacao = datetime.utcnow()
    db.commit()
    db.refresh(experiencia)

    if foto_anterior and foto_anterior != caminho_novo:
        remover_arquivo_upload_seguro(foto_anterior)

    return {
        "mensagem": "Imagem da experiência enviada com sucesso!",
        "imagem_url": experiencia.imagem_url,
        "experiencia": formatar_experiencia(experiencia, usuario_atual_id=usuario_atual.id)
    }


@app.delete("/experiencias/{experiencia_id}/foto")
def remover_foto_experiencia(
    experiencia_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    experiencia = buscar_experiencia(experiencia_id, db)

    if experiencia.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(experiencia.usuario_id, usuario_atual, request)

    if getattr(experiencia, "imagem_url", None):
        remover_arquivo_upload_seguro(experiencia.imagem_url)

    experiencia.imagem_url = None
    experiencia.data_atualizacao = datetime.utcnow()
    db.commit()

    return {
        "mensagem": "Imagem removida da experiência.",
        "imagem_url": None
    }


# =====================================================
# DENUNCIAR EXPERIÊNCIA
# =====================================================

@app.post("/experiencias/{experiencia_id}/denuncias", status_code=201)
def denunciar_experiencia(
    experiencia_id: int,
    dados: DenunciaExperienciaCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    experiencia = buscar_experiencia(experiencia_id, db)

    if experiencia.usuario_id == usuario_atual.id:
        raise HTTPException(
            status_code=400,
            detail="Você não pode denunciar a própria publicação."
        )

    verificar_rate_limit(
        db, "denuncia_experiencia", str(usuario_atual.id), limite=10, janela_segundos=3600, request=request
    )

    existente = (
        db.query(DenunciaExperiencia)
        .filter(
            DenunciaExperiencia.usuario_id == usuario_atual.id,
            DenunciaExperiencia.experiencia_id == experiencia_id
        )
        .first()
    )
    if existente:
        raise HTTPException(
            status_code=409,
            detail="Você já registrou uma denúncia para esta publicação."
        )

    denuncia = DenunciaExperiencia(
        experiencia_id=experiencia_id,
        usuario_id=usuario_atual.id,
        motivo=dados.motivo,
        detalhes=dados.detalhes
    )
    db.add(denuncia)
    db.commit()

    registrar_evento_seguranca(
        "experiencia_denunciada",
        request=request,
        usuario_id=usuario_atual.id,
        detalhe=f"experiencia_id={experiencia_id},motivo={dados.motivo}"
    )

    return {
        "mensagem": "Denúncia registrada para análise. Obrigado por ajudar a manter a comunidade segura."
    }


# =====================================================
# EXCLUIR EXPERIÊNCIA
# =====================================================

@app.delete("/experiencias/{experiencia_id}")
def excluir_experiencia(
    experiencia_id: int,
    request: Request,
    usuario_id: int | None = None,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    experiencia = buscar_experiencia(experiencia_id, db)

    if experiencia.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(experiencia.usuario_id, usuario_atual, request)

    caminho_foto = getattr(experiencia, "imagem_url", None)

    db.query(Favorito).filter(
        Favorito.experiencia_id == experiencia_id
    ).delete(
        synchronize_session=False
    )

    db.query(Comentario).filter(
        Comentario.experiencia_id == experiencia_id
    ).delete(
        synchronize_session=False
    )

    db.query(DenunciaExperiencia).filter(
        DenunciaExperiencia.experiencia_id == experiencia_id
    ).delete(
        synchronize_session=False
    )

    db.delete(experiencia)

    db.commit()

    if caminho_foto:
        remover_arquivo_upload_seguro(caminho_foto)

    return {
        "mensagem": "Experiência excluída com sucesso!"
    }


# =====================================================
# FAVORITOS DE EXPERIÊNCIAS
# =====================================================

@app.get("/usuarios/{usuario_id}/favoritos")
def listar_favoritos(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    favoritos = db.query(
        Favorito
    ).options(
        joinedload(
            Favorito.experiencia
        ).joinedload(
            Experiencia.usuario
        ),
        joinedload(
            Favorito.experiencia
        ).selectinload(
            Experiencia.comentarios
        ),
        joinedload(
            Favorito.experiencia
        ).selectinload(
            Experiencia.favoritos
        ),
    ).filter(
        Favorito.usuario_id == usuario_id
    ).order_by(
        Favorito.id.desc()
    ).all()

    return [
        formatar_favorito(favorito)
        for favorito in favoritos
        if favorito.experiencia is not None
    ]


# =====================================================
# ADICIONAR EXPERIÊNCIA AOS FAVORITOS
# =====================================================

@app.post("/usuarios/{usuario_id}/favoritos", status_code=201)
def adicionar_favorito(
    usuario_id: int,
    dados: FavoritoCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    buscar_experiencia(
        dados.experiencia_id,
        db
    )

    favorito_existente = db.query(
        Favorito
    ).filter(
        Favorito.usuario_id == usuario_id,
        Favorito.experiencia_id == dados.experiencia_id
    ).first()

    if favorito_existente:

        raise HTTPException(
            status_code=409,
            detail="Esta experiência já está nos favoritos."
        )

    novo_favorito = Favorito(
        usuario_id=usuario_id,
        experiencia_id=dados.experiencia_id
    )

    db.add(novo_favorito)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Esta experiência já está nos favoritos."
        )

    db.refresh(novo_favorito)

    return {
        "mensagem": "Experiência adicionada aos favoritos!",
        "favorito": formatar_favorito(
            novo_favorito
        )
    }


# =====================================================
# REMOVER EXPERIÊNCIA DOS FAVORITOS
# =====================================================

@app.delete(
    "/usuarios/{usuario_id}/favoritos/{experiencia_id}"
)
def remover_favorito(
    usuario_id: int,
    experiencia_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    favorito = db.query(
        Favorito
    ).filter(
        Favorito.usuario_id == usuario_id,
        Favorito.experiencia_id == experiencia_id
    ).first()

    if not favorito:

        raise HTTPException(
            status_code=404,
            detail="Favorito não encontrado."
        )

    db.delete(favorito)

    db.commit()

    return {
        "mensagem": "Favorito removido com sucesso!"
    }


# =====================================================
# FAVORITOS DE DESTINOS
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/favoritos-destinos",
    response_model=list[FavoritoDestinoResponse]
)
def listar_favoritos_destinos(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    favoritos = db.query(
        FavoritoDestino
    ).filter(
        FavoritoDestino.usuario_id == usuario_id
    ).order_by(
        FavoritoDestino.id.desc()
    ).all()

    return favoritos


# =====================================================
# ADICIONAR DESTINO AOS FAVORITOS
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/favoritos-destinos",
    status_code=201
)
def adicionar_favorito_destino(
    usuario_id: int,
    dados: FavoritoDestinoCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    favorito_existente = db.query(
        FavoritoDestino
    ).filter(
        FavoritoDestino.usuario_id == usuario_id,
        FavoritoDestino.destino_slug == dados.destino_slug
    ).first()

    if favorito_existente:

        raise HTTPException(
            status_code=409,
            detail="Este destino já está nos favoritos."
        )

    novo_favorito = FavoritoDestino(
        usuario_id=usuario_id,
        destino_slug=dados.destino_slug
    )

    db.add(novo_favorito)

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        favorito_existente = db.query(
            FavoritoDestino
        ).filter(
            FavoritoDestino.usuario_id == usuario_id,
            FavoritoDestino.destino_slug == dados.destino_slug
        ).first()

        if favorito_existente:

            raise HTTPException(
                status_code=409,
                detail="Este destino já está nos favoritos."
            )

        raise HTTPException(
            status_code=500,
            detail="Não foi possível salvar o favorito."
        )

    db.refresh(novo_favorito)

    return {
        "mensagem": "Destino adicionado aos favoritos!",
        "favorito": FavoritoDestinoResponse.model_validate(
            novo_favorito
        )
    }


# =====================================================
# REMOVER DESTINO DOS FAVORITOS
# =====================================================

@app.delete(
    "/usuarios/{usuario_id}/favoritos-destinos/{destino_slug}"
)
def remover_favorito_destino(
    usuario_id: int,
    destino_slug: DestinoSlug,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    favorito = db.query(
        FavoritoDestino
    ).filter(
        FavoritoDestino.usuario_id == usuario_id,
        FavoritoDestino.destino_slug == destino_slug
    ).first()

    if not favorito:

        raise HTTPException(
            status_code=404,
            detail="Destino favoritado não encontrado."
        )

    db.delete(favorito)

    db.commit()

    return {
        "mensagem": "Destino removido dos favoritos!"
    }


# =====================================================
# AVALIAÇÕES DE DESTINOS
# =====================================================

@app.get(
    "/destinos/{destino_slug}/avaliacoes",
    response_model=ResumoAvaliacoesDestinoResponse
)
def listar_avaliacoes_destino(
    destino_slug: DestinoSlug,
    db: Session = Depends(get_db)
):

    avaliacoes = db.query(
        AvaliacaoDestino
    ).options(
        joinedload(AvaliacaoDestino.usuario)
    ).filter(
        AvaliacaoDestino.destino_slug == destino_slug
    ).order_by(
        AvaliacaoDestino.id.desc()
    ).all()

    total = len(avaliacoes)

    contagem = {
        nota: 0
        for nota in range(1, 6)
    }

    for avaliacao in avaliacoes:

        contagem[avaliacao.nota] += 1

    media = None

    if total > 0:

        media = round(
            sum(
                avaliacao.nota
                for avaliacao in avaliacoes
            ) / total,
            2
        )

    return {
        "destino_slug": destino_slug,
        "media_avaliacoes": media,
        "total_avaliacoes": total,
        "distribuicao": {
            "uma_estrela": contagem[1],
            "duas_estrelas": contagem[2],
            "tres_estrelas": contagem[3],
            "quatro_estrelas": contagem[4],
            "cinco_estrelas": contagem[5]
        },
        "avaliacoes": [
            formatar_avaliacao_destino(avaliacao)
            for avaliacao in avaliacoes
        ]
    }


# =====================================================
# LISTAR AVALIAÇÕES DO USUÁRIO
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/avaliacoes-destinos",
    response_model=list[AvaliacaoDestinoResponse]
)
def listar_avaliacoes_usuario(
    usuario_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    buscar_usuario(usuario_id, db)

    avaliacoes = db.query(
        AvaliacaoDestino
    ).options(
        joinedload(AvaliacaoDestino.usuario)
    ).filter(
        AvaliacaoDestino.usuario_id == usuario_id
    ).order_by(
        AvaliacaoDestino.id.desc()
    ).all()

    return [
        formatar_avaliacao_destino(avaliacao)
        for avaliacao in avaliacoes
    ]


# =====================================================
# PUBLICAR AVALIAÇÃO
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/avaliacoes-destinos",
    status_code=201
)
def criar_avaliacao_destino(
    usuario_id: int,
    dados: AvaliacaoDestinoCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    verificar_rate_limit(
        db, "avaliacao_destino", str(usuario_id), limite=15, janela_segundos=900, request=request
    )

    buscar_usuario(usuario_id, db)

    def buscar_duplicada():

        return db.query(
            AvaliacaoDestino
        ).filter(
            AvaliacaoDestino.usuario_id == usuario_id,
            AvaliacaoDestino.destino_slug == dados.destino_slug
        ).first()

    if buscar_duplicada():

        raise HTTPException(
            status_code=409,
            detail="Você já avaliou este destino."
        )

    avaliacao = AvaliacaoDestino(
        usuario_id=usuario_id,
        destino_slug=dados.destino_slug,
        nota=dados.nota,
        comentario=dados.comentario
    )

    db.add(avaliacao)

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        if buscar_duplicada():

            raise HTTPException(
                status_code=409,
                detail="Você já avaliou este destino."
            )

        raise HTTPException(
            status_code=500,
            detail="Não foi possível salvar a avaliação."
        )

    db.refresh(avaliacao)

    return {
        "mensagem": "Avaliação publicada com sucesso!",
        "avaliacao": formatar_avaliacao_destino(
            avaliacao
        )
    }


# =====================================================
# EDITAR AVALIAÇÃO
# =====================================================

@app.put(
    "/usuarios/{usuario_id}/avaliacoes-destinos/{avaliacao_id}"
)
def editar_avaliacao_destino(
    usuario_id: int,
    avaliacao_id: int,
    dados: AvaliacaoDestinoUpdate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    avaliacao = buscar_avaliacao_usuario(
        usuario_id,
        avaliacao_id,
        db
    )

    avaliacao.nota = dados.nota

    avaliacao.comentario = dados.comentario

    avaliacao.data_atualizacao = datetime.utcnow()

    db.commit()

    db.refresh(avaliacao)

    return {
        "mensagem": "Avaliação atualizada com sucesso!",
        "avaliacao": formatar_avaliacao_destino(
            avaliacao
        )
    }


# =====================================================
# EXCLUIR AVALIAÇÃO
# =====================================================

@app.delete(
    "/usuarios/{usuario_id}/avaliacoes-destinos/{avaliacao_id}"
)
def excluir_avaliacao_destino(
    usuario_id: int,
    avaliacao_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    avaliacao = buscar_avaliacao_usuario(
        usuario_id,
        avaliacao_id,
        db
    )

    db.delete(avaliacao)

    db.commit()

    return {
        "mensagem": "Avaliação excluída com sucesso!"
    }


# =====================================================
# COMENTÁRIOS DE EXPERIÊNCIAS
# =====================================================

@app.get(
    "/experiencias/{experiencia_id}/comentarios",
    response_model=list[ComentarioResponse]
)
def listar_comentarios(
    experiencia_id: int,
    db: Session = Depends(get_db)
):

    buscar_experiencia(
        experiencia_id,
        db
    )

    comentarios = db.query(
        Comentario
    ).options(
        joinedload(Comentario.usuario)
    ).filter(
        Comentario.experiencia_id == experiencia_id
    ).order_by(
        Comentario.id.desc()
    ).all()

    return [
        formatar_comentario(comentario)
        for comentario in comentarios
    ]


# =====================================================
# CONTAR COMENTÁRIOS
# =====================================================

@app.get(
    "/experiencias/{experiencia_id}/comentarios/total"
)
def contar_comentarios(
    experiencia_id: int,
    db: Session = Depends(get_db)
):

    buscar_experiencia(
        experiencia_id,
        db
    )

    total_comentarios = db.query(
        Comentario
    ).filter(
        Comentario.experiencia_id == experiencia_id
    ).count()

    return {
        "experiencia_id": experiencia_id,
        "total_comentarios": total_comentarios
    }


# =====================================================
# PUBLICAR COMENTÁRIO
# =====================================================

@app.post(
    "/experiencias/{experiencia_id}/comentarios/{usuario_id}",
    status_code=201
)
def criar_comentario(
    experiencia_id: int,
    usuario_id: int,
    dados: ComentarioCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    verificar_rate_limit(
        db, "comentario", str(usuario_id), limite=20, janela_segundos=900, request=request
    )

    buscar_usuario(
        usuario_id,
        db
    )

    buscar_experiencia(
        experiencia_id,
        db
    )

    texto_comentario = dados.comentario.strip()

    if not texto_comentario:

        raise HTTPException(
            status_code=400,
            detail="O comentário não pode estar vazio."
        )

    if len(texto_comentario) > 1000:

        raise HTTPException(
            status_code=400,
            detail=(
                "O comentário deve possuir "
                "no máximo 1000 caracteres."
            )
        )

    novo_comentario = Comentario(
        experiencia_id=experiencia_id,
        usuario_id=usuario_id,
        comentario=texto_comentario
    )

    db.add(novo_comentario)

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Não foi possível publicar o comentário."
        )

    db.refresh(novo_comentario)

    total_comentarios = db.query(
        Comentario
    ).filter(
        Comentario.experiencia_id == experiencia_id
    ).count()

    return {
        "mensagem": "Comentário publicado com sucesso!",
        "comentario": formatar_comentario(
            novo_comentario
        ),
        "total_comentarios": total_comentarios
    }


# =====================================================
# EXCLUIR COMENTÁRIO
# =====================================================

@app.delete("/comentarios/{comentario_id}")
def excluir_comentario(
    comentario_id: int,
    request: Request,
    usuario_id: int | None = None,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    comentario = db.query(
        Comentario
    ).filter(
        Comentario.id == comentario_id
    ).first()

    if not comentario:

        raise HTTPException(
            status_code=404,
            detail="Comentário não encontrado."
        )

    if comentario.usuario_id != usuario_atual.id:
        garantir_mesmo_usuario(comentario.usuario_id, usuario_atual, request)

    experiencia_id = comentario.experiencia_id

    db.delete(comentario)

    db.commit()

    total_comentarios = db.query(
        Comentario
    ).filter(
        Comentario.experiencia_id == experiencia_id
    ).count()

    return {
        "mensagem": "Comentário excluído com sucesso!",
        "experiencia_id": experiencia_id,
        "total_comentarios": total_comentarios
    }


# =====================================================
# CALCULADORA DE VIAGENS - CONSULTAR DESTINOS
# =====================================================

@app.get("/destinos/precos")
def listar_destinos_precos():

    return [
        {
            "slug": slug,
            "nome": nome
        }
        for slug, nome in DESTINOS_PLANEJAMENTO.items()
    ]


# =====================================================
# CONSULTAR PREÇOS DE UM DESTINO
# =====================================================

@app.get("/destinos/{destino_slug}/precos")
def consultar_precos_destino(
    destino_slug: DestinoSlug
):

    destino = obter_precos_destino(
        destino_slug
    )

    if destino is None:

        raise HTTPException(
            status_code=404,
            detail="Preços do destino não encontrados."
        )

    return serializar_dados(destino)


# =====================================================
# CALCULAR ESTIMATIVA DE VIAGEM
# =====================================================

@app.post(
    "/estimativas/calcular",
    response_model=EstimativaViagemResponse
)
def calcular_estimativa(
    dados: EstimativaViagemCreate
):

    try:

        resultado = calcular_estimativa_viagem(
            dados
        )

        return resultado

    except ValueError as erro:

        raise HTTPException(
            status_code=422,
            detail=str(erro)
        )


# =====================================================
# CALCULAR ESTIMATIVA PARA UM PLANEJAMENTO
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/estimativas/calcular",
    response_model=EstimativaViagemResponse
)
def calcular_estimativa_planejamento(
    usuario_id: int,
    planejamento_id: int,
    dados: EstimativaViagemCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    if planejamento.destino_slug != dados.destino_slug:

        raise HTTPException(
            status_code=422,
            detail=(
                "O destino da estimativa deve ser "
                "o mesmo destino do planejamento."
            )
        )

    dias, noites = calcular_duracao_viagem(
        planejamento
    )

    if dias is None or noites is None:

        raise HTTPException(
            status_code=422,
            detail="O planejamento precisa possuir datas válidas."
        )

    if (
        dados.quantidade_dias != dias
        or dados.quantidade_noites != noites
    ):

        raise HTTPException(
            status_code=422,
            detail=(
                "A duração da estimativa deve corresponder "
                "à duração do planejamento."
            )
        )

    quantidade_viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    if (
        quantidade_viajantes
        != planejamento.quantidade_viajantes
    ):

        raise HTTPException(
            status_code=422,
            detail=(
                "A quantidade de viajantes deve "
                "corresponder ao planejamento."
            )
        )

    return calcular_estimativa(dados)


# =====================================================
# ESTIMATIVAS - FUNÇÕES AUXILIARES
# =====================================================

def normalizar_estilo_estimativa(valor):

    if not valor:
        return None

    valor = normalize(
        "NFKD",
        valor.strip().lower()
    )

    valor = "".join(
        caractere
        for caractere in valor
        if not __import__("unicodedata").combining(
            caractere
        )
    )

    equivalencias = {
        "economica": "economico",
        "intermediaria": "intermediario"
    }

    return equivalencias.get(valor, valor)


def obter_estimativas_ordenadas(planejamento):

    return sorted(
        planejamento.estimativas,
        key=lambda estimativa: estimativa.versao
    )


def formatar_estimativa_salva(estimativa):

    resultado = (
        EstimativaViagemSalvaResponse.model_validate(
            estimativa
        )
    )

    resultado.quantidade_viajantes = (
        resultado.quantidade_adultos
        + resultado.quantidade_criancas
    )

    if resultado.total_referencia is not None:

        resultado.estimativa_por_pessoa = (
            arredondar_valor(
                resultado.total_referencia
                / resultado.quantidade_viajantes
            )
        )

        resultado.estimativa_por_dia = (
            arredondar_valor(
                resultado.total_referencia
                / resultado.quantidade_dias
            )
        )

    return resultado


# =====================================================
# VERIFICAR COMPATIBILIDADE DA ESTIMATIVA
# =====================================================

def estimativa_compativel(
    planejamento,
    estimativa
):

    if estimativa is None:
        return None

    dias, noites = calcular_duracao_viagem(
        planejamento
    )

    total_viajantes = (
        estimativa.quantidade_adultos
        + estimativa.quantidade_criancas
    )

    estilo = normalizar_estilo_estimativa(
        planejamento.estilo_viagem
    )

    return all([

        planejamento.destino_slug
        == estimativa.destino_slug,

        dias == estimativa.quantidade_dias,

        noites == estimativa.quantidade_noites,

        planejamento.quantidade_viajantes
        == total_viajantes,

        planejamento.data_ida
        == estimativa.data_ida,

        planejamento.data_volta
        == estimativa.data_volta,

        estilo is None
        or estilo == estimativa.estilo_viagem

    ])


# =====================================================
# REGISTRAR NOVA VERSÃO DA ESTIMATIVA
# =====================================================

def registrar_estimativa(
    planejamento,
    dados,
    db
):

    dados = dados.model_copy(deep=True)

    if planejamento.destino_slug != dados.destino_slug:

        raise HTTPException(
            status_code=422,
            detail="O destino da estimativa não corresponde ao planejamento."
        )

    dias, noites = calcular_duracao_viagem(
        planejamento
    )

    if (
        dias != dados.quantidade_dias
        or noites != dados.quantidade_noites
    ):

        raise HTTPException(
            status_code=422,
            detail="A duração da estimativa não corresponde ao planejamento."
        )

    total_viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    if total_viajantes != planejamento.quantidade_viajantes:

        raise HTTPException(
            status_code=422,
            detail="A quantidade de viajantes não corresponde ao planejamento."
        )

    estilo = normalizar_estilo_estimativa(
        planejamento.estilo_viagem
    )

    if estilo and estilo != dados.estilo_viagem:

        raise HTTPException(
            status_code=422,
            detail="O estilo da estimativa não corresponde ao planejamento."
        )

    if (
        dados.data_ida is not None
        and dados.data_ida != planejamento.data_ida
    ):

        raise HTTPException(
            status_code=422,
            detail="A data de ida não corresponde ao planejamento."
        )

    if (
        dados.data_volta is not None
        and dados.data_volta != planejamento.data_volta
    ):

        raise HTTPException(
            status_code=422,
            detail="A data de volta não corresponde ao planejamento."
        )

    dados.data_ida = planejamento.data_ida
    dados.data_volta = planejamento.data_volta

    try:

        resultado = calcular_estimativa_viagem(
            dados
        )

        valores = preparar_estimativa_banco(
            resultado
        )

    except ValueError as erro:

        raise HTTPException(
            status_code=422,
            detail=str(erro)
        )

    ultima_versao = db.query(
        func.max(EstimativaViagem.versao)
    ).filter(
        EstimativaViagem.planejamento_id
        == planejamento.id
    ).scalar()

    nova_versao = (
        ultima_versao or 0
    ) + 1

    nova_estimativa = EstimativaViagem(

        planejamento=planejamento,

        versao=nova_versao,

        **valores

    )

    db.add(nova_estimativa)

    return nova_estimativa


# =====================================================
# COMPARAR GASTOS COM UMA ESTIMATIVA
# =====================================================

def calcular_situacao_estimativa(
    estimativa,
    gasto_real
):

    if estimativa is None:

        return "sem_estimativa"

    if (
        estimativa.estimativa_parcial
        or estimativa.total_maximo is None
    ):

        return "estimativa_parcial"

    if gasto_real < estimativa.total_minimo:

        return "abaixo_da_estimativa"

    if gasto_real > estimativa.total_maximo:

        return "acima_da_estimativa"

    return "dentro_da_estimativa"


def calcular_diferenca_estimativa(
    gasto_real,
    referencia
):

    if referencia is None:

        return None

    return arredondar_valor(
        gasto_real - referencia
    )


def calcular_percentual_estimativa(
    gasto_real,
    referencia
):

    if referencia is None or referencia <= ZERO:

        return None

    return float(
        arredondar_valor(
            gasto_real / referencia * 100
        )
    )


# =====================================================
# COMPARAÇÃO FINANCEIRA COMPLETA
# =====================================================

def calcular_comparacao_estimativas(
    planejamento,
    gasto_real
):

    estimativas = obter_estimativas_ordenadas(
        planejamento
    )

    orcamento = planejamento.orcamento_planejado

    comparacao = ComparacaoEstimativasResponse(

        possui_estimativa=bool(estimativas),

        total_estimativas=len(estimativas),

        orcamento_planejado=orcamento,

        gasto_real=gasto_real,

        diferenca_orcamento=(
            calcular_diferenca_estimativa(
                gasto_real,
                orcamento
            )
        ),

        comparacao_finalizada=(
            planejamento.status == "concluida"
        )

    )

    if not estimativas:

        return comparacao

    original = estimativas[0]
    atual = estimativas[-1]

    comparacao.estimativa_original_minima = (
        original.total_minimo
    )

    comparacao.estimativa_original_maxima = (
        original.total_maximo
    )

    comparacao.estimativa_original = (
        original.total_referencia
    )

    comparacao.estimativa_original_parcial = (
        original.estimativa_parcial
    )

    comparacao.estimativa_atual_minima = (
        atual.total_minimo
    )

    comparacao.estimativa_atual_maxima = (
        atual.total_maximo
    )

    comparacao.estimativa_atual = (
        atual.total_referencia
    )

    comparacao.estimativa_atual_parcial = (
        atual.estimativa_parcial
    )

    comparacao.diferenca_estimativa_original = (
        calcular_diferenca_estimativa(
            gasto_real,
            original.total_referencia
        )
    )

    comparacao.diferenca_estimativa_atual = (
        calcular_diferenca_estimativa(
            gasto_real,
            atual.total_referencia
        )
    )

    comparacao.percentual_estimativa_original = (
        calcular_percentual_estimativa(
            gasto_real,
            original.total_referencia
        )
    )

    comparacao.percentual_estimativa_atual = (
        calcular_percentual_estimativa(
            gasto_real,
            atual.total_referencia
        )
    )

    comparacao.situacao_estimativa_original = (
        calcular_situacao_estimativa(
            original,
            gasto_real
        )
    )

    comparacao.situacao_estimativa_atual = (
        calcular_situacao_estimativa(
            atual,
            gasto_real
        )
    )

    comparacao.estimativa_atual_compativel = (
        estimativa_compativel(
            planejamento,
            atual
        )
    )

    if not comparacao.estimativa_atual_compativel:

        comparacao.avisos.append(
            "Os dados da viagem foram alterados "
            "após a última estimativa. "
            "Realize uma nova simulação."
        )

    if (
        original.estimativa_parcial
        or atual.estimativa_parcial
        or original.total_maximo is None
        or atual.total_maximo is None
    ):

        comparacao.avisos.append(
            "Existem estimativas incompletas "
            "ou sem limite máximo definido."
        )

    if not comparacao.comparacao_finalizada:

        comparacao.avisos.append(
            "A viagem ainda não foi concluída. "
            "Os gastos registrados podem aumentar."
        )

    return comparacao


# =====================================================
# SALVAR NOVA ESTIMATIVA
# =====================================================

@app.post(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/estimativas",
    response_model=EstimativaViagemSalvaResponse,
    status_code=201
)
def salvar_estimativa_planejamento(
    usuario_id: int,
    planejamento_id: int,
    dados: EstimativaViagemCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    estimativa = registrar_estimativa(
        planejamento,
        dados,
        db
    )

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "Não foi possível salvar esta versão. "
                "Atualize a página e tente novamente."
            )
        )

    db.refresh(estimativa)

    return formatar_estimativa_salva(
        estimativa
    )


# =====================================================
# CONSULTAR HISTÓRICO DE ESTIMATIVAS
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/estimativas",
    response_model=HistoricoEstimativasResponse
)
def listar_estimativas_planejamento(
    usuario_id: int,
    planejamento_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    estimativas = [

        formatar_estimativa_salva(estimativa)

        for estimativa in obter_estimativas_ordenadas(
            planejamento
        )

    ]

    return HistoricoEstimativasResponse(

        planejamento_id=planejamento.id,

        total_estimativas=len(estimativas),

        estimativa_original=(
            estimativas[0]
            if estimativas else None
        ),

        estimativa_atual=(
            estimativas[-1]
            if estimativas else None
        ),

        estimativas=estimativas

    )


# =====================================================
# CONSULTAR COMPARAÇÃO FINANCEIRA
# =====================================================

@app.get(
    "/usuarios/{usuario_id}/planejamentos/"
    "{planejamento_id}/comparacao-financeira",
    response_model=ComparacaoEstimativasResponse
)
def obter_comparacao_financeira(
    usuario_id: int,
    planejamento_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario_atual: Usuario = Depends(obter_usuario_autenticado)
):

    garantir_mesmo_usuario(usuario_id, usuario_atual, request)

    planejamento = buscar_planejamento_usuario(
        usuario_id,
        planejamento_id,
        db
    )

    gasto_real = arredondar_valor(
        sum(
            (
                Decimal(str(despesa.valor))
                for despesa in planejamento.despesas
            ),
            ZERO
        )
    )

    return calcular_comparacao_estimativas(
        planejamento,
        gasto_real
    )

# =====================================================
# TRIPINSIGHT - CONTATO, SUPORTE E FEEDBACK
# =====================================================

logger_contato = logging.getLogger("tripinsight.contato")


# =====================================================
# CONFIGURAÇÕES DE PROTEÇÃO CONTRA SPAM
# =====================================================

LIMITE_CONTATOS = 3

INTERVALO_CONTATOS = 600

LIMITE_CONTATOS_GLOBAL = 30

historico_contatos = {}

historico_contatos_global = deque()

bloqueio_contatos = Lock()

envios_simultaneos = BoundedSemaphore(2)


# =====================================================
# CATEGORIAS DE CONTATO
# =====================================================

CATEGORIAS_CONTATO = {

    "melhoria": "Sugestão de melhoria",

    "contato": "Mensagem de contato",

    "problema": "Relato de problema",

    "feedback": "Feedback e avaliação"

}


# =====================================================
# LIMITAR QUANTIDADE DE ENVIOS
# =====================================================

def verificar_limite_contato(request: Request):

    endereco_ip = (
        request.client.host
        if request.client
        else "desconhecido"
    )

    agora = monotonic()

    with bloqueio_contatos:

        # Remover registros antigos.

        for ip, registros in list(
            historico_contatos.items()
        ):

            while (
                registros
                and agora - registros[0]
                >= INTERVALO_CONTATOS
            ):

                registros.popleft()

            if not registros:

                del historico_contatos[ip]


        while (
            historico_contatos_global
            and agora - historico_contatos_global[0]
            >= INTERVALO_CONTATOS
        ):

            historico_contatos_global.popleft()


        # Limite geral de mensagens.

        if (
            len(historico_contatos_global)
            >= LIMITE_CONTATOS_GLOBAL
        ):

            raise HTTPException(

                status_code=429,

                detail=(
                    "Estamos recebendo muitas mensagens. "
                    "Tente novamente mais tarde."
                ),

                headers={"Retry-After": "600"}

            )


        # Limite por endereço IP.

        registros = historico_contatos.setdefault(
            endereco_ip,
            deque()
        )

        if len(registros) >= LIMITE_CONTATOS:

            tempo_restante = max(
                1,
                int(
                    INTERVALO_CONTATOS
                    - (agora - registros[0])
                ) + 1
            )

            raise HTTPException(

                status_code=429,

                detail=(
                    "Você atingiu o limite de mensagens. "
                    "Aguarde alguns minutos antes "
                    "de tentar novamente."
                ),

                headers={
                    "Retry-After": str(tempo_restante)
                }

            )

        registros.append(agora)

        historico_contatos_global.append(agora)


# =====================================================
# ENVIAR MENSAGEM PARA O E-MAIL DO TRIPINSIGHT
# =====================================================

def enviar_email_contato(dados: ContatoCreate):

    smtp_host = os.getenv("SMTP_HOST")

    smtp_port = int(
        os.getenv("SMTP_PORT", "587")
    )

    smtp_user = os.getenv("SMTP_USER")

    smtp_password = os.getenv(
        "SMTP_PASSWORD", ""
    ).replace(" ", "")

    email_from = os.getenv(
        "EMAIL_FROM",
        smtp_user
    )

    # O destinatário será o mesmo e-mail
    # utilizado na recuperação de senha.

    email_destino = smtp_user


    # VERIFICAR CONFIGURAÇÕES

    if not all([

        smtp_host,

        smtp_user,

        smtp_password,

        email_from,

        email_destino

    ]):

        raise RuntimeError(
            "As configurações SMTP estão incompletas."
        )


    # IDENTIFICAR CATEGORIA

    categoria = CATEGORIAS_CONTATO[dados.tipo]


    # FORMATAR AVALIAÇÃO

    if dados.avaliacao is not None:

        estrelas = (
            "★" * dados.avaliacao
            + "☆" * (5 - dados.avaliacao)
        )

        avaliacao = (
            f"{estrelas} "
            f"({dados.avaliacao}/5)"
        )

    else:

        avaliacao = "Não informada"


    # CRIAR E-MAIL

    email = EmailMessage()

    email["Subject"] = (
        f"[TripInsight | {categoria}] "
        f"{dados.assunto}"
    )

    email["From"] = email_from

    email["To"] = email_destino

    # Permite responder diretamente à pessoa
    # que enviou a mensagem pelo site.

    email["Reply-To"] = dados.email


    # CONTEÚDO DA MENSAGEM

    email.set_content(

        f"""
TRIPINSIGHT
CENTRAL DE CONTATO E SUPORTE

==================================================

Uma nova mensagem foi enviada pelo site TripInsight.

DADOS DO REMETENTE

Nome: {dados.nome}
E-mail informado: {dados.email}

INFORMAÇÕES DA MENSAGEM

Categoria: {categoria}
Assunto: {dados.assunto}
Avaliação do site: {avaliacao}

--------------------------------------------------

MENSAGEM:

{dados.mensagem}

--------------------------------------------------

Consentimento para contato: Sim

Data de recebimento (UTC):
{datetime.utcnow().strftime("%d/%m/%Y às %H:%M:%S")}

==================================================

Para responder ao remetente, utilize a opção
"Responder" do seu serviço de e-mail.

O endereço informado pelo visitante não foi
verificado pelo TripInsight.

Mensagem enviada automaticamente pelo
sistema de contato do TripInsight.

Descubra. Planeje. Explore. Viva.
        """.strip()

    )


    # CONFIGURAR CONEXÃO SEGURA

    contexto = ssl.create_default_context()


    # ENVIAR E-MAIL

    with smtplib.SMTP(

        smtp_host,

        smtp_port,

        timeout=20

    ) as servidor:

        servidor.ehlo()

        servidor.starttls(
            context=contexto
        )

        servidor.ehlo()

        servidor.login(

            smtp_user,

            smtp_password

        )

        recusados = servidor.send_message(email)

        if recusados:

            raise RuntimeError(
                "O destinatário recusou a mensagem."
            )


# =====================================================
# ROTA PÚBLICA DE CONTATO
# =====================================================

@app.post(

    "/contato",

    response_model=ContatoResponse,

    tags=["Contato e suporte"],

    summary="Enviar mensagem para o TripInsight"

)
def enviar_contato(

    dados: ContatoCreate,

    request: Request,

    db: Session = Depends(get_db)

):

    validar_origem_requisicao(request)

    # Impedir excesso de envios simultâneos.

    if not envios_simultaneos.acquire(
        blocking=False
    ):

        raise HTTPException(

            status_code=503,

            detail=(
                "O serviço de contato está ocupado. "
                "Tente novamente em alguns instantes."
            )

        )

    try:

        # Verificar proteção contra spam persistente e em memória.

        verificar_rate_limit(
            db,
            "contato_ip",
            obter_ip_cliente(request),
            limite=LIMITE_CONTATOS,
            janela_segundos=INTERVALO_CONTATOS,
            request=request
        )

        verificar_limite_contato(request)


        # Enviar mensagem ao e-mail institucional.

        try:

            enviar_email_contato(dados)

        except Exception as erro:

            logger_contato.error(

                "Falha no envio de contato: %s",

                type(erro).__name__

            )

            raise HTTPException(

                status_code=503,

                detail=(
                    "Não foi possível confirmar o envio "
                    "da sua mensagem neste momento. "
                    "Tente novamente mais tarde."
                )

            )


        # Retornar sucesso somente após
        # a aceitação da mensagem pelo SMTP.

        return ContatoResponse(

            sucesso=True,

            mensagem=(
                "Sua mensagem foi enviada com sucesso! "
                "Agradecemos pelo seu contato com "
                "o TripInsight."
            )

        )

    finally:

        envios_simultaneos.release()


# =====================================================
# FIM DO SISTEMA DE CONTATO
# =====================================================

# =====================================================
# FIM DA API TRIPINSIGHT
# =====================================================
