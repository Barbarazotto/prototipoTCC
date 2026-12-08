
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Date,
    DateTime,
    Numeric,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint,
    text
)

from sqlalchemy.orm import relationship

from database import Base


# =====================================================
# USUÁRIOS
# =====================================================

class Usuario(Base):

    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)

    nome = Column(String(100), nullable=False)

    email = Column(
        String(150),
        unique=True,
        nullable=False
    )

    senha = Column(String(255), nullable=False)

    data_cadastro = Column(
        DateTime,
        nullable=True,
        server_default=text("CURRENT_TIMESTAMP")
    )

    foto_perfil = Column(
        String(255),
        nullable=True
    )


    # RELACIONAMENTO COM EXPERIÊNCIAS

    experiencias = relationship(
        "Experiencia",
        back_populates="usuario"
    )


    # RELACIONAMENTO COM FAVORITOS DE EXPERIÊNCIAS

    favoritos = relationship(
        "Favorito",
        back_populates="usuario"
    )


    # RELACIONAMENTO COM FAVORITOS DE DESTINOS

    favoritos_destinos = relationship(
        "FavoritoDestino",
        back_populates="usuario"
    )


    # RELACIONAMENTO COM AVALIAÇÕES DE DESTINOS

    avaliacoes_destinos = relationship(
        "AvaliacaoDestino",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM COMENTÁRIOS

    comentarios = relationship(
        "Comentario",
        back_populates="usuario"
    )


    # RELACIONAMENTO COM CONTROLE FINANCEIRO

    controles_financeiros = relationship(
        "ControleFinanceiro",
        back_populates="usuario"
    )


    # RELACIONAMENTO COM PLANEJAMENTOS DE VIAGEM

    planejamentos_viagem = relationship(
        "PlanejamentoViagem",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


# =====================================================
# EXPERIÊNCIAS
# =====================================================

class Experiencia(Base):

    __tablename__ = "experiencias"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    destino = Column(
        String(100),
        nullable=False
    )

    titulo = Column(
        String(150),
        nullable=False
    )

    relato = Column(
        Text,
        nullable=False
    )

    gasto_total = Column(
        Numeric(10, 2),
        nullable=True
    )

    avaliacao = Column(
        Integer,
        nullable=True
    )

    data_publicacao = Column(
        DateTime,
        nullable=True,
        server_default=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTOS

    usuario = relationship(
        "Usuario",
        back_populates="experiencias"
    )

    favoritos = relationship(
        "Favorito",
        back_populates="experiencia"
    )

    comentarios = relationship(
        "Comentario",
        back_populates="experiencia"
    )


# =====================================================
# FAVORITOS DE EXPERIÊNCIAS
# =====================================================

class Favorito(Base):

    __tablename__ = "favoritos"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    experiencia_id = Column(
        Integer,
        ForeignKey("experiencias.id"),
        nullable=False
    )


    # RELACIONAMENTOS

    usuario = relationship(
        "Usuario",
        back_populates="favoritos"
    )

    experiencia = relationship(
        "Experiencia",
        back_populates="favoritos"
    )


# =====================================================
# FAVORITOS DE DESTINOS
# =====================================================

class FavoritoDestino(Base):

    __tablename__ = "favoritos_destinos"

    __table_args__ = (

        UniqueConstraint(
            "usuario_id",
            "destino_slug",
            name="uq_usuario_destino_favorito"
        ),

    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False,
        index=True
    )

    destino_slug = Column(
        String(100),
        nullable=False
    )

    data_adicao = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTO COM USUÁRIO

    usuario = relationship(
        "Usuario",
        back_populates="favoritos_destinos"
    )


# =====================================================
# AVALIAÇÕES DE DESTINOS
# =====================================================

class AvaliacaoDestino(Base):

    __tablename__ = "avaliacoes_destinos"

    __table_args__ = (

        UniqueConstraint(
            "usuario_id",
            "destino_slug",
            name="uq_usuario_avaliacao_destino"
        ),

        CheckConstraint(
            "nota >= 1 AND nota <= 5",
            name="ck_avaliacao_destino_nota"
        ),

    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False,
        index=True
    )

    destino_slug = Column(
        String(100),
        nullable=False,
        index=True
    )

    nota = Column(
        Integer,
        nullable=False
    )

    comentario = Column(
        Text,
        nullable=True
    )

    data_avaliacao = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    data_atualizacao = Column(
        DateTime,
        nullable=True,
        onupdate=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTO COM USUÁRIO

    usuario = relationship(
        "Usuario",
        back_populates="avaliacoes_destinos"
    )


# =====================================================
# COMENTÁRIOS
# =====================================================

class Comentario(Base):

    __tablename__ = "comentarios"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    experiencia_id = Column(
        Integer,
        ForeignKey("experiencias.id"),
        nullable=False
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    comentario = Column(
        Text,
        nullable=False
    )

    data_comentario = Column(
        DateTime,
        nullable=True,
        server_default=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTOS

    experiencia = relationship(
        "Experiencia",
        back_populates="comentarios"
    )

    usuario = relationship(
        "Usuario",
        back_populates="comentarios"
    )


# =====================================================
# CONTROLE FINANCEIRO
# ESTRUTURA ANTERIOR PRESERVADA
# =====================================================

class ControleFinanceiro(Base):

    __tablename__ = "controle_financeiro"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    nome_viagem = Column(
        String(100),
        nullable=False
    )

    orcamento_planejado = Column(
        Numeric(10, 2),
        nullable=False
    )

    gasto_atual = Column(
        Numeric(10, 2),
        nullable=True,
        server_default=text("0.00")
    )


    # RELACIONAMENTO COM USUÁRIO

    usuario = relationship(
        "Usuario",
        back_populates="controles_financeiros"
    )


# =====================================================
# PLANEJAMENTOS DE VIAGEM
# =====================================================

class PlanejamentoViagem(Base):

    __tablename__ = "planejamentos_viagem"


    # REGRAS DE VALIDAÇÃO

    __table_args__ = (

        CheckConstraint(
            "quantidade_viajantes >= 1 "
            "AND quantidade_viajantes <= 100",
            name="ck_planejamento_quantidade_viajantes"
        ),

        CheckConstraint(
            "orcamento_planejado IS NULL "
            "OR orcamento_planejado >= 0",
            name="ck_planejamento_orcamento"
        ),

        CheckConstraint(
            "data_ida IS NULL "
            "OR data_volta IS NULL "
            "OR data_volta >= data_ida",
            name="ck_planejamento_datas"
        ),

        CheckConstraint(
            "status IN ("
            "'planejada', "
            "'em_andamento', "
            "'concluida', "
            "'cancelada'"
            ")",
            name="ck_planejamento_status"
        ),

        # EVITA IMPORTAR A MESMA VIAGEM ANTIGA
        # MAIS DE UMA VEZ

        UniqueConstraint(
            "usuario_id",
            "identificador_legado",
            name="uq_planejamento_importacao"
        ),

    )


    # IDENTIFICADOR DO PLANEJAMENTO

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    # USUÁRIO RESPONSÁVEL PELA VIAGEM

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False,
        index=True
    )


    # NOME PERSONALIZADO DA VIAGEM

    nome_viagem = Column(
        String(150),
        nullable=False
    )


    # NOME DO DESTINO

    destino = Column(
        String(100),
        nullable=False
    )


    # IDENTIFICADOR DO DESTINO CADASTRADO
    # PODE SER NULO PARA DESTINOS PERSONALIZADOS

    destino_slug = Column(
        String(100),
        nullable=True,
        index=True
    )


    # CIDADE DE ORIGEM

    cidade_origem = Column(
        String(100),
        nullable=True
    )


    # DATA DE IDA

    data_ida = Column(
        Date,
        nullable=True
    )


    # DATA DE VOLTA

    data_volta = Column(
        Date,
        nullable=True
    )


    # QUANTIDADE DE VIAJANTES

    quantidade_viajantes = Column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1")
    )


    # PERFIL DA VIAGEM
    # SOLO, CASAL, FAMÍLIA, AMIGOS ETC.

    perfil_viagem = Column(
        String(50),
        nullable=True
    )


    # ESTILO DA VIAGEM
    # ECONÔMICA, INTERMEDIÁRIA, CONFORTÁVEL ETC.

    estilo_viagem = Column(
        String(50),
        nullable=True
    )


    # ORÇAMENTO TOTAL PLANEJADO

    orcamento_planejado = Column(
        Numeric(12, 2),
        nullable=True
    )


    # OBSERVAÇÕES DO VIAJANTE

    observacoes = Column(
        Text,
        nullable=True
    )


    # STATUS DO PLANEJAMENTO

    status = Column(
        String(30),
        nullable=False,
        default="planejada",
        server_default=text("'planejada'")
    )


    # IDENTIFICADOR DE VIAGENS ANTIGAS
    # UTILIZADO NA MIGRAÇÃO DO LOCALSTORAGE

    identificador_legado = Column(
        String(150),
        nullable=True
    )


    # DATA DE CRIAÇÃO

    data_criacao = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


    # DATA DA ÚLTIMA ATUALIZAÇÃO

    data_atualizacao = Column(
        DateTime,
        nullable=True,
        onupdate=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTO COM USUÁRIO

    usuario = relationship(
        "Usuario",
        back_populates="planejamentos_viagem"
    )


    # RELACIONAMENTO COM DESPESAS

    despesas = relationship(
        "DespesaViagem",
        back_populates="planejamento",
        cascade="all, delete-orphan",
        order_by="DespesaViagem.data_despesa.desc()"
    )


# =====================================================
# DESPESAS DE VIAGEM
# =====================================================

class DespesaViagem(Base):

    __tablename__ = "despesas_viagem"


    # REGRAS DE VALIDAÇÃO

    __table_args__ = (

        CheckConstraint(
            "valor > 0",
            name="ck_despesa_valor_positivo"
        ),

        CheckConstraint(
            "categoria IN ("
            "'hospedagem', "
            "'alimentacao', "
            "'transporte', "
            "'passeios', "
            "'compras', "
            "'documentacao', "
            "'saude', "
            "'outros'"
            ")",
            name="ck_despesa_categoria"
        ),

    )


    # IDENTIFICADOR DA DESPESA

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    # PLANEJAMENTO AO QUAL A DESPESA PERTENCE

    planejamento_id = Column(
        Integer,
        ForeignKey(
            "planejamentos_viagem.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )


    # DESCRIÇÃO DA DESPESA

    descricao = Column(
        String(150),
        nullable=False
    )


    # CATEGORIA DA DESPESA

    categoria = Column(
        String(50),
        nullable=False
    )


    # VALOR REAL PAGO

    valor = Column(
        Numeric(12, 2),
        nullable=False
    )


    # DATA DA DESPESA

    data_despesa = Column(
        Date,
        nullable=False
    )


    # FORMA DE PAGAMENTO

    forma_pagamento = Column(
        String(50),
        nullable=True
    )


    # OBSERVAÇÕES ADICIONAIS

    observacoes = Column(
        Text,
        nullable=True
    )


    # DATA DO REGISTRO

    data_criacao = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


    # DATA DA ÚLTIMA ATUALIZAÇÃO

    data_atualizacao = Column(
        DateTime,
        nullable=True,
        onupdate=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTO COM PLANEJAMENTO

    planejamento = relationship(
        "PlanejamentoViagem",
        back_populates="despesas"
    )


# =====================================================
# RECUPERAÇÃO DE SENHA
# =====================================================

class RecuperacaoSenha(Base):

    __tablename__ = "recuperacao_senhas"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )


    # ARMAZENA SOMENTE O HASH DO TOKEN

    token_hash = Column(
        String(64),
        nullable=False,
        unique=True
    )


    # DATA DE EXPIRAÇÃO

    expira_em = Column(
        DateTime,
        nullable=False
    )


    # DATA DE UTILIZAÇÃO DO TOKEN

    usado_em = Column(
        DateTime,
        nullable=True
    )


    # DATA DE CRIAÇÃO

    criado_em = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
