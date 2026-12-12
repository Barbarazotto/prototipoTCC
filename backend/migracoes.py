# =====================================================
# TRIPINSIGHT - MIGRAÇÕES SEGURAS DE BANCO DE DADOS
# =====================================================

import logging
from sqlalchemy import text

from database import Base

logger_migracoes = logging.getLogger("tripinsight.migracoes")


def _colunas_tabela_sqlite(conn, nome_tabela: str) -> dict[str, dict]:
    linhas = conn.execute(text(f"PRAGMA table_info({nome_tabela})")).fetchall()
    return {
        linha[1]: {
            "cid": linha[0],
            "nome": linha[1],
            "tipo": linha[2],
            "notnull": bool(linha[3]),
            "default": linha[4],
            "pk": bool(linha[5]),
        }
        for linha in linhas
    }


def _tabela_existe_sqlite(conn, nome_tabela: str) -> bool:
    row = conn.execute(
        text(
            "SELECT 1 FROM sqlite_master WHERE type='table' AND name=:nome"
        ),
        {"nome": nome_tabela},
    ).fetchone()
    return row is not None


def _migrar_tabela_usuarios_sqlite(conn):
    if not _tabela_existe_sqlite(conn, "usuarios"):
        return

    colunas = _colunas_tabela_sqlite(conn, "usuarios")
    precisa_reconstruir = (
        colunas.get("email", {}).get("notnull", False)
        or colunas.get("senha", {}).get("notnull", False)
    )

    if precisa_reconstruir:
        logger_migracoes.info(
            "Reconstruindo tabela usuarios para permitir email e senha opcionais (login social)."
        )
        conn.execute(text("PRAGMA foreign_keys=OFF"))
        try:
            conn.execute(
                text(
                    """
                    CREATE TABLE usuarios_nova (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        nome VARCHAR(100) NOT NULL,
                        email VARCHAR(150) UNIQUE,
                        senha VARCHAR(255),
                        consentimento_privacidade BOOLEAN NOT NULL DEFAULT 1,
                        consentimento_em DATETIME,
                        data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
                        foto_perfil VARCHAR(255)
                    )
                    """
                )
            )
            tem_consent = "consentimento_privacidade" in colunas
            tem_consent_em = "consentimento_em" in colunas
            expr_consent = "consentimento_privacidade" if tem_consent else "1"
            expr_consent_em = "consentimento_em" if tem_consent_em else "data_cadastro"
            conn.execute(
                text(
                    f"""
                    INSERT INTO usuarios_nova (
                        id, nome, email, senha,
                        consentimento_privacidade, consentimento_em,
                        data_cadastro, foto_perfil
                    )
                    SELECT
                        id, nome, email, senha,
                        {expr_consent}, {expr_consent_em},
                        data_cadastro, foto_perfil
                    FROM usuarios
                    """
                )
            )
            conn.execute(text("DROP TABLE usuarios"))
            conn.execute(text("ALTER TABLE usuarios_nova RENAME TO usuarios"))
            conn.execute(
                text("CREATE INDEX IF NOT EXISTS ix_usuarios_id ON usuarios (id)")
            )
        finally:
            conn.execute(text("PRAGMA foreign_keys=ON"))
        return

    if "consentimento_privacidade" not in colunas:
        conn.execute(
            text(
                "ALTER TABLE usuarios ADD COLUMN consentimento_privacidade BOOLEAN NOT NULL DEFAULT 1"
            )
        )
    if "consentimento_em" not in colunas:
        conn.execute(
            text("ALTER TABLE usuarios ADD COLUMN consentimento_em DATETIME")
        )


def _migrar_tabela_experiencias_sqlite(conn):
    if not _tabela_existe_sqlite(conn, "experiencias"):
        return

    colunas = _colunas_tabela_sqlite(conn, "experiencias")
    novas_colunas = {
        "destino_slug": "VARCHAR(100)",
        "periodo_viagem": "VARCHAR(60)",
        "duracao_dias": "INTEGER",
        "quantidade_viajantes": "INTEGER",
        "tipo_viagem": "VARCHAR(50)",
        "categorias_despesas": "JSON",
        "o_que_inclui": "TEXT",
        "imagem_url": "VARCHAR(255)",
        "data_atualizacao": "DATETIME",
    }

    for nome, definicao in novas_colunas.items():
        if nome not in colunas:
            conn.execute(
                text(f"ALTER TABLE experiencias ADD COLUMN {nome} {definicao}")
            )


def _garantir_indices_sqlite(conn):
    if _tabela_existe_sqlite(conn, "favoritos"):
        conn.execute(
            text(
                """
                DELETE FROM favoritos
                WHERE id NOT IN (
                    SELECT MIN(id)
                    FROM favoritos
                    GROUP BY usuario_id, experiencia_id
                )
                """
            )
        )
        conn.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS uq_usuario_experiencia_favorito "
                "ON favoritos (usuario_id, experiencia_id)"
            )
        )
        conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_favoritos_usuario_id ON favoritos (usuario_id)"
            )
        )
        conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_favoritos_experiencia_id ON favoritos (experiencia_id)"
            )
        )

    if _tabela_existe_sqlite(conn, "experiencias"):
        conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_experiencias_usuario_id ON experiencias (usuario_id)"
            )
        )
        conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_experiencias_destino ON experiencias (destino)"
            )
        )
        conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_experiencias_destino_slug ON experiencias (destino_slug)"
            )
        )

    if _tabela_existe_sqlite(conn, "comentarios"):
        conn.execute(
            text(
                "CREATE INDEX IF NOT EXISTS ix_comentarios_experiencia_id ON comentarios (experiencia_id)"
            )
        )


def executar_migracoes(engine):
    """Executa migrações idempotentes preservando registros existentes."""
    Base.metadata.create_all(bind=engine)

    if str(engine.url).startswith("sqlite"):
        with engine.begin() as conn:
            _migrar_tabela_usuarios_sqlite(conn)
            _migrar_tabela_experiencias_sqlite(conn)
            _garantir_indices_sqlite(conn)

        with engine.connect() as conn:
            inconsistencias = conn.execute(
                text("PRAGMA foreign_key_check")
            ).fetchall()
            if inconsistencias:
                logger_migracoes.warning(
                    "Inconsistências de chave estrangeira detectadas: %s",
                    len(inconsistencias),
                )
