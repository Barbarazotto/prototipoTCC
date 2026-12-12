# =====================================================
# TRIPINSIGHT - AUTENTICAÇÃO SOCIAL (GOOGLE E FACEBOOK)
# =====================================================

import base64
from datetime import datetime, timedelta
import hashlib
import hmac
import logging
import os
import secrets
from urllib.parse import urlencode

from google.oauth2 import id_token as google_id_token
from google.auth.transport.requests import Request as GoogleAuthRequest
import httpx
from fastapi import HTTPException, Request, Response
from sqlalchemy.orm import Session

from models import EstadoOAuth, IdentidadeSocial, Usuario
from seguranca import (
    IS_PRODUCAO,
    OAUTH_COOKIE_NAME,
    criar_sessao_usuario,
    hash_token,
    obter_frontend_base_url,
    registrar_evento_seguranca,
)


GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs"
GOOGLE_ISSUERS = {"https://accounts.google.com", "accounts.google.com"}

FACEBOOK_AUTH_URL = "https://www.facebook.com/v20.0/dialog/oauth"
FACEBOOK_TOKEN_URL = "https://graph.facebook.com/v20.0/oauth/access_token"
FACEBOOK_USERINFO_URL = "https://graph.facebook.com/v20.0/me"

OAUTH_STATE_TTL_MINUTOS = 10


def obter_config_google() -> dict:
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    redirect_uri = os.getenv(
        "GOOGLE_REDIRECT_URI",
        "http://127.0.0.1:8000/auth/google/callback",
    ).strip()
    return {
        "client_id": client_id,
        "client_secret": client_secret,
        "redirect_uri": redirect_uri,
        "configurado": bool(client_id and client_secret and redirect_uri),
    }


def obter_config_facebook() -> dict:
    app_id = os.getenv("FACEBOOK_APP_ID", "").strip()
    app_secret = os.getenv("FACEBOOK_APP_SECRET", "").strip()
    redirect_uri = os.getenv(
        "FACEBOOK_REDIRECT_URI",
        "http://127.0.0.1:8000/auth/facebook/callback",
    ).strip()
    return {
        "app_id": app_id,
        "app_secret": app_secret,
        "redirect_uri": redirect_uri,
        "configurado": bool(app_id and app_secret and redirect_uri),
    }


def status_provedores_sociais() -> dict:
    google = obter_config_google()
    facebook = obter_config_facebook()
    return {
        "google": {
            "disponivel": google["configurado"],
            "nome": "Google",
        },
        "facebook": {
            "disponivel": facebook["configurado"],
            "nome": "Facebook",
        },
    }


def _gerar_pkce() -> tuple[str, str]:
    verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")
    return verifier, challenge


def _sanitizar_destino_redirect(destino: str | None) -> str:
    base = obter_frontend_base_url()
    if not destino:
        return f"{base}/dashboard.html"

    paginas_seguras = {
        "dashboard.html",
        "perfil.html",
        "login.html",
        "cadastro.html",
        "experiencias.html",
        "destinos.html",
        "index.html",
    }

    nome = destino.strip().lstrip("/").split("?")[0].split("#")[0]

    if nome in paginas_seguras:
        return f"{base}/{nome}" + ("?social=ok" if nome == "login.html" else "")

    return f"{base}/dashboard.html"


def _url_erro_frontend(
    codigo: str,
    provedor: str,
    acao: str = "login",
) -> str:
    base = obter_frontend_base_url()
    pagina = "perfil.html" if acao == "vincular" else "login.html"
    params = urlencode({"erro_social": codigo, "provedor": provedor})
    return f"{base}/{pagina}?{params}"


def iniciar_fluxo_oauth(
    provedor: str,
    acao: str,
    usuario_id: int | None,
    redirect_to: str | None,
    response: Response,
    db: Session,
) -> str:

    if provedor == "google":
        cfg = obter_config_google()

        if not cfg["configurado"]:
            raise HTTPException(
                status_code=503,
                detail="Login com Google aguardando configuração de credenciais OAuth no servidor.",
            )

    elif provedor == "facebook":
        cfg = obter_config_facebook()

        if not cfg["configurado"]:
            raise HTTPException(
                status_code=503,
                detail="Login com Facebook aguardando configuração de credenciais OAuth no servidor.",
            )

    else:
        raise HTTPException(
            status_code=400,
            detail="Provedor social inválido."
        )

    state = secrets.token_urlsafe(32)
    nonce = secrets.token_urlsafe(24) if provedor == "google" else None

    code_verifier, code_challenge = (
        _gerar_pkce()
        if provedor == "google"
        else (None, None)
    )

    agora = datetime.utcnow()

    registro = EstadoOAuth(
        state_hash=hash_token(state),
        provedor=provedor,
        acao=acao,
        usuario_id=usuario_id,
        nonce=nonce,
        code_verifier=code_verifier,
        redirect_to=_sanitizar_destino_redirect(redirect_to),
        expira_em=agora + timedelta(minutes=OAUTH_STATE_TTL_MINUTOS),
    )

    db.add(registro)
    db.commit()

    response.set_cookie(
        key=OAUTH_COOKIE_NAME,
        value=hash_token(state),
        max_age=OAUTH_STATE_TTL_MINUTOS * 60,
        httponly=True,
        secure=IS_PRODUCAO,
        samesite="lax",
        path="/",
    )

    if provedor == "google":
        params = {
            "client_id": cfg["client_id"],
            "redirect_uri": cfg["redirect_uri"],
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "nonce": nonce,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
            "prompt": "select_account",
        }

        return f"{GOOGLE_AUTH_URL}?{urlencode(params)}"

    params = {
        "client_id": cfg["app_id"],
        "redirect_uri": cfg["redirect_uri"],
        "response_type": "code",
        "scope": "public_profile,email",
        "state": state,
    }

    return f"{FACEBOOK_AUTH_URL}?{urlencode(params)}"


def validar_estado_oauth(
    provedor: str,
    state: str | None,
    request: Request,
    db: Session,
) -> EstadoOAuth:

    if not state:
        raise HTTPException(
            status_code=400,
            detail="Parâmetro state ausente."
        )

    cookie_hash = request.cookies.get(OAUTH_COOKIE_NAME)
    state_hashed = hash_token(state)

    if not cookie_hash or not secrets.compare_digest(
        cookie_hash,
        state_hashed
    ):
        registrar_evento_seguranca(
            "oauth_state_cookie_invalido",
            request=request,
            detalhe=f"provedor={provedor}",
            nivel=logging.WARNING,
        )

        raise HTTPException(
            status_code=403,
            detail="Falha na validação de segurança (state)."
        )

    registro = (
        db.query(EstadoOAuth)
        .filter(
            EstadoOAuth.state_hash == state_hashed,
            EstadoOAuth.provedor == provedor,
        )
        .first()
    )

    agora = datetime.utcnow()

    if (
        not registro
        or registro.usado_em is not None
        or registro.expira_em <= agora
    ):
        raise HTTPException(
            status_code=400,
            detail="Solicitação OAuth inválida ou expirada."
        )

    registro.usado_em = agora

    db.commit()

    return registro


# =====================================================
# GOOGLE - VALIDAÇÃO COM A BIBLIOTECA OFICIAL
# =====================================================


def _trocar_codigo_google(
    code: str,
    code_verifier: str | None,
    nonce_esperado: str | None,
    http_client: httpx.Client | None = None,
) -> dict:

    cfg = obter_config_google()

    payload_token = {
        "code": code,
        "client_id": cfg["client_id"],
        "client_secret": cfg["client_secret"],
        "redirect_uri": cfg["redirect_uri"],
        "grant_type": "authorization_code",
    }

    if code_verifier:
        payload_token["code_verifier"] = code_verifier

    def _executar(cliente: httpx.Client) -> dict:

        resp_token = cliente.post(
            GOOGLE_TOKEN_URL,
            data=payload_token,
            timeout=15.0
        )

        if resp_token.status_code != 200:
            raise ValueError(
                "Falha ao trocar código de autorização com o Google."
            )

        dados_token = resp_token.json()
        id_token = dados_token.get("id_token")

        if not id_token:
            raise ValueError(
                "ID Token não retornado pelo Google."
            )

        # Validação oficial da assinatura digital,
        # audiência e validade do token.

        claims = google_id_token.verify_oauth2_token(
            id_token,
            GoogleAuthRequest(),
            audience=cfg["client_id"],
            clock_skew_in_seconds=30,
        )

        # Validar emissor.

        if claims.get("iss") not in GOOGLE_ISSUERS:
            raise ValueError(
                "Emissor do token Google inválido."
            )

        # Validar audiência.

        aud = claims.get("aud")

        if isinstance(aud, list):
            aud_ok = cfg["client_id"] in aud
        else:
            aud_ok = aud == cfg["client_id"]

        if not aud_ok:
            raise ValueError(
                "Audiência do token Google inválida."
            )

        # Validar nonce.

        if not nonce_esperado or not secrets.compare_digest(
            str(claims.get("nonce") or ""),
            nonce_esperado
        ):
            raise ValueError(
                "Nonce do token Google inválido."
            )

        # Validar parte autorizada.

        if claims.get("azp", cfg["client_id"]) != cfg["client_id"]:
            raise ValueError(
                "Parte autorizada do token Google inválida."
            )

        # Identificar usuário.

        sub = str(
            claims.get("sub") or ""
        ).strip()

        if not sub:
            raise ValueError(
                "Identificador do usuário Google ausente."
            )

        email = str(
            claims.get("email") or ""
        ).strip().lower() or None

        email_verificado = (
            claims.get("email_verified") is True
        )

        if email and not email_verificado:
            email = None

        return {
            "provedor_usuario_id": sub,
            "email": email,
            "email_verificado": email_verificado,
            "nome": (
                str(claims.get("name") or "").strip()
                or "Viajante Google"
            ),
            "foto": (
                str(claims.get("picture") or "").strip()
                or None
            ),
        }

    if http_client is not None:
        return _executar(http_client)

    with httpx.Client() as cliente:
        return _executar(cliente)


# =====================================================
# FACEBOOK
# =====================================================


def _trocar_codigo_facebook(
    code: str,
    http_client: httpx.Client | None = None,
) -> dict:

    cfg = obter_config_facebook()

    def _executar(cliente: httpx.Client) -> dict:

        resp_token = cliente.get(
            FACEBOOK_TOKEN_URL,
            params={
                "client_id": cfg["app_id"],
                "client_secret": cfg["app_secret"],
                "redirect_uri": cfg["redirect_uri"],
                "code": code,
            },
            timeout=15.0,
        )

        if resp_token.status_code != 200:
            raise ValueError(
                "Falha ao obter token de acesso do Facebook."
            )

        dados_token = resp_token.json()

        access_token = dados_token.get("access_token")

        if not access_token:
            raise ValueError(
                "Token de acesso do Facebook ausente."
            )

        appsecret_proof = hmac.new(
            cfg["app_secret"].encode("utf-8"),
            access_token.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        resp_user = cliente.get(
            FACEBOOK_USERINFO_URL,
            params={
                "fields": "id,name,email,picture.type(large)",
                "access_token": access_token,
                "appsecret_proof": appsecret_proof,
            },
            timeout=15.0,
        )

        if resp_user.status_code != 200:
            raise ValueError(
                "Falha ao consultar dados autorizados do Facebook."
            )

        perfil = resp_user.json()

        fb_id = str(
            perfil.get("id") or ""
        ).strip()

        if not fb_id:
            raise ValueError(
                "Identificador do usuário Facebook ausente."
            )

        email_bruto = str(
            perfil.get("email") or ""
        ).strip().lower()

        email = email_bruto if email_bruto else None

        foto = None

        pic = perfil.get("picture")

        if isinstance(pic, dict):

            data_pic = pic.get("data")

            if isinstance(data_pic, dict):

                foto = str(
                    data_pic.get("url") or ""
                ).strip() or None

        return {
            "provedor_usuario_id": fb_id,
            "email": email,
            "email_verificado": bool(email),
            "nome": (
                str(perfil.get("name") or "").strip()
                or "Viajante Facebook"
            ),
            "foto": foto,
        }

    if http_client is not None:
        return _executar(http_client)

    with httpx.Client() as cliente:
        return _executar(cliente)


# =====================================================
# PROCESSAMENTO DO CALLBACK OAUTH
# =====================================================


def processar_callback_oauth(
    provedor: str,
    code: str | None,
    state: str | None,
    erro: str | None,
    request: Request,
    response: Response,
    db: Session,
    usuario_sessao_atual: Usuario | None = None,
    http_client: httpx.Client | None = None,
) -> str:

    response.delete_cookie(
        key=OAUTH_COOKIE_NAME,
        path="/"
    )

    if erro:

        registrar_evento_seguranca(
            "oauth_cancelado_ou_erro",
            request=request,
            detalhe=f"provedor={provedor}",
        )

        return _url_erro_frontend(
            "cancelado",
            provedor
        )

    try:

        estado = validar_estado_oauth(
            provedor,
            state,
            request,
            db
        )

    except HTTPException:

        return _url_erro_frontend(
            "estado_invalido",
            provedor
        )

    acao = estado.acao or "login"

    if not code:

        return _url_erro_frontend(
            "codigo_ausente",
            provedor,
            acao
        )

    try:

        if provedor == "google":

            perfil = _trocar_codigo_google(
                code=code,
                code_verifier=estado.code_verifier,
                nonce_esperado=estado.nonce,
                http_client=http_client,
            )

        else:

            perfil = _trocar_codigo_facebook(
                code=code,
                http_client=http_client,
            )

    except Exception as exc:

        print("ERRO OAUTH:", type(exc).__name__)
        if "too early" in str(exc).lower():
            print("DIAGNOSTICO: Token emitido no futuro.")
        elif "expired" in str(exc).lower():
            print("DIAGNOSTICO: Token expirado.")
        elif "audience" in str(exc).lower():
            print("DIAGNOSTICO: Audiencia incorreta.")
        elif "signature" in str(exc).lower():
            print("DIAGNOSTICO: Assinatura invalida.")
        else:
            print("DIAGNOSTICO: Outra falha de validacao.")

        registrar_evento_seguranca(
            "oauth_falha_provedor",
            request=request,
            detalhe=f"provedor={provedor}:{type(exc).__name__}",
            nivel=logging.WARNING,
        )

        return _url_erro_frontend(
            "falha_provedor",
            provedor,
            acao
        )

    identidade_existente = (
        db.query(IdentidadeSocial)
        .filter(
            IdentidadeSocial.provedor == provedor,
            IdentidadeSocial.provedor_usuario_id
            == perfil["provedor_usuario_id"],
        )
        .first()
    )

    # =================================================
    # VINCULAR CONTA SOCIAL
    # =================================================

    if acao == "vincular":

        if (
            not usuario_sessao_atual
            or estado.usuario_id != usuario_sessao_atual.id
        ):

            return _url_erro_frontend(
                "sessao_necessaria",
                provedor,
                "vincular"
            )

        if identidade_existente:

            if (
                identidade_existente.usuario_id
                == usuario_sessao_atual.id
            ):

                return (
                    f"{obter_frontend_base_url()}/perfil.html"
                    f"?social=ja_vinculada&provedor={provedor}"
                )

            return _url_erro_frontend(
                "conta_social_em_uso",
                provedor,
                "vincular"
            )

        ja_tem_provedor = (
            db.query(IdentidadeSocial)
            .filter(
                IdentidadeSocial.usuario_id
                == usuario_sessao_atual.id,
                IdentidadeSocial.provedor == provedor,
            )
            .first()
        )

        if ja_tem_provedor:

            return _url_erro_frontend(
                "provedor_ja_vinculado",
                provedor,
                "vincular"
            )

        nova_identidade = IdentidadeSocial(
            usuario_id=usuario_sessao_atual.id,
            provedor=provedor,
            provedor_usuario_id=perfil["provedor_usuario_id"],
            email_provedor=perfil["email"],
            email_verificado=perfil["email_verificado"],
            nome_provedor=perfil["nome"],
            foto_provedor=perfil["foto"],
        )

        db.add(nova_identidade)
        db.commit()

        registrar_evento_seguranca(
            "oauth_vinculado",
            request=request,
            usuario_id=usuario_sessao_atual.id,
            detalhe=f"provedor={provedor}",
        )

        return (
            f"{obter_frontend_base_url()}/perfil.html"
            f"?social=vinculada&provedor={provedor}"
        )

    # =================================================
    # LOGIN COM CONTA SOCIAL EXISTENTE
    # =================================================

    if identidade_existente:

        usuario = (
            db.query(Usuario)
            .filter(
                Usuario.id == identidade_existente.usuario_id
            )
            .first()
        )

        if not usuario:

            return _url_erro_frontend(
                "conta_nao_encontrada",
                provedor
            )

        identidade_existente.email_provedor = perfil["email"]

        identidade_existente.email_verificado = (
            perfil["email_verificado"]
        )

        identidade_existente.nome_provedor = perfil["nome"]

        identidade_existente.foto_provedor = perfil["foto"]

        identidade_existente.atualizado_em = datetime.utcnow()

        db.commit()

        criar_sessao_usuario(
            usuario,
            request,
            response,
            db
        )

        registrar_evento_seguranca(
            "oauth_login_sucesso",
            request=request,
            usuario_id=usuario.id,
            detalhe=f"provedor={provedor}",
        )

        return (
            estado.redirect_to
            or f"{obter_frontend_base_url()}/dashboard.html"
        )

    # =================================================
    # PROTEGER CONTAS EXISTENTES
    # =================================================

    if perfil["email"]:

        usuario_mesmo_email = (
            db.query(Usuario)
            .filter(
                Usuario.email == perfil["email"]
            )
            .first()
        )

        if usuario_mesmo_email:

            registrar_evento_seguranca(
                "oauth_conflito_email_bloqueado",
                request=request,
                usuario_id=usuario_mesmo_email.id,
                detalhe=f"provedor={provedor}",
                nivel=logging.WARNING,
            )

            return _url_erro_frontend(
                "conta_existente_vincular",
                provedor
            )

    # =================================================
    # CADASTRAR NOVO USUÁRIO
    # =================================================

    agora = datetime.utcnow()

    novo_usuario = Usuario(
        nome=perfil["nome"][:100],
        email=perfil["email"],
        senha=None,
        consentimento_privacidade=True,
        consentimento_em=agora,
    )

    db.add(novo_usuario)

    db.flush()

    nova_identidade = IdentidadeSocial(
        usuario_id=novo_usuario.id,
        provedor=provedor,
        provedor_usuario_id=perfil["provedor_usuario_id"],
        email_provedor=perfil["email"],
        email_verificado=perfil["email_verificado"],
        nome_provedor=perfil["nome"],
        foto_provedor=perfil["foto"],
    )

    db.add(nova_identidade)

    db.commit()

    db.refresh(novo_usuario)

    criar_sessao_usuario(
        novo_usuario,
        request,
        response,
        db
    )

    registrar_evento_seguranca(
        "oauth_cadastro_sucesso",
        request=request,
        usuario_id=novo_usuario.id,
        detalhe=f"provedor={provedor}",
    )

    return (
        estado.redirect_to
        or f"{obter_frontend_base_url()}/dashboard.html"
    )