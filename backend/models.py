
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Date,
    DateTime,
    Numeric,
    Boolean,
    JSON,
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
        nullable=True
    )

    senha = Column(String(255), nullable=True)

    consentimento_privacidade = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default=text("1")
    )

    consentimento_em = Column(
        DateTime,
        nullable=True
    )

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
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM FAVORITOS DE EXPERIÊNCIAS

    favoritos = relationship(
        "Favorito",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM FAVORITOS DE DESTINOS

    favoritos_destinos = relationship(
        "FavoritoDestino",
        back_populates="usuario",
        cascade="all, delete-orphan"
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
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM CONTROLE FINANCEIRO

    controles_financeiros = relationship(
        "ControleFinanceiro",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM PLANEJAMENTOS DE VIAGEM

    planejamentos_viagem = relationship(
        "PlanejamentoViagem",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM SESSÕES

    sessoes = relationship(
        "SessaoUsuario",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM IDENTIDADES SOCIAIS

    identidades_sociais = relationship(
        "IdentidadeSocial",
        back_populates="usuario",
        cascade="all, delete-orphan"
    )


    # RELACIONAMENTO COM RECUPERAÇÕES DE SENHA

    recuperacoes_senha = relationship(
        "RecuperacaoSenha",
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
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    destino = Column(
        String(100),
        nullable=False,
        index=True
    )

    destino_slug = Column(
        String(100),
        nullable=True,
        index=True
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

    periodo_viagem = Column(
        String(60),
        nullable=True
    )

    duracao_dias = Column(
        Integer,
        nullable=True
    )

    quantidade_viajantes = Column(
        Integer,
        nullable=True
    )

    tipo_viagem = Column(
        String(50),
        nullable=True
    )

    categorias_despesas = Column(
        JSON,
        nullable=True
    )

    o_que_inclui = Column(
        Text,
        nullable=True
    )

    imagem_url = Column(
        String(255),
        nullable=True
    )

    data_publicacao = Column(
        DateTime,
        nullable=True,
        server_default=text("CURRENT_TIMESTAMP")
    )

    data_atualizacao = Column(
        DateTime,
        nullable=True
    )


    # RELACIONAMENTOS

    usuario = relationship(
        "Usuario",
        back_populates="experiencias"
    )

    favoritos = relationship(
        "Favorito",
        back_populates="experiencia",
        cascade="all, delete-orphan"
    )

    comentarios = relationship(
        "Comentario",
        back_populates="experiencia",
        cascade="all, delete-orphan"
    )

    denuncias = relationship(
        "DenunciaExperiencia",
        back_populates="experiencia",
        cascade="all, delete-orphan"
    )


# =====================================================
# FAVORITOS DE EXPERIÊNCIAS
# =====================================================

class Favorito(Base):

    __tablename__ = "favoritos"

    __table_args__ = (
        UniqueConstraint(
            "usuario_id",
            "experiencia_id",
            name="uq_usuario_experiencia_favorito"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    experiencia_id = Column(
        Integer,
        ForeignKey("experiencias.id", ondelete="CASCADE"),
        nullable=False,
        index=True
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

    perfil_viagem = Column(
        String(50),
        nullable=True
    )


    # ESTILO DA VIAGEM

    estilo_viagem = Column(
        String(50),
        nullable=True
    )


    # ORÇAMENTO DEFINIDO PELO USUÁRIO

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


    # NOVO RELACIONAMENTO COM ESTIMATIVAS
    #
    # A viagem poderá existir sem estimativa.
    # O histórico permite preservar a primeira
    # simulação e futuras revisões.

    estimativas = relationship(
        "EstimativaViagem",
        back_populates="planejamento",
        cascade="all, delete-orphan",
        order_by="EstimativaViagem.versao.asc()"
    )


# =====================================================
# ESTIMATIVAS DE VIAGEM
# CALCULADORA DINÂMICA DO TRIPINSIGHT
# =====================================================

class EstimativaViagem(Base):

    __tablename__ = "estimativas_viagem"


    # REGRAS DE VALIDAÇÃO

    __table_args__ = (

        UniqueConstraint(
            "planejamento_id",
            "versao",
            name="uq_estimativa_planejamento_versao"
        ),

        CheckConstraint(
            "versao >= 1",
            name="ck_estimativa_versao"
        ),

        CheckConstraint(
            "quantidade_dias >= 1",
            name="ck_estimativa_dias"
        ),

        CheckConstraint(
            "quantidade_noites >= 0 "
            "AND quantidade_noites < quantidade_dias",
            name="ck_estimativa_noites"
        ),

        CheckConstraint(
            "quantidade_adultos >= 1 "
            "AND quantidade_criancas >= 0 "
            "AND quantidade_adultos + "
            "quantidade_criancas <= 100",
            name="ck_estimativa_viajantes"
        ),

        CheckConstraint(
            "quantidade_quartos >= 0",
            name="ck_estimativa_quartos"
        ),

        CheckConstraint(
            "estilo_viagem IN ("
            "'economico', "
            "'intermediario', "
            "'confortavel'"
            ")",
            name="ck_estimativa_estilo"
        ),

        CheckConstraint(
            "temporada IN ("
            "'baixa', "
            "'alta', "
            "'indefinida'"
            ")",
            name="ck_estimativa_temporada"
        ),

        CheckConstraint(
            "total_minimo >= 0",
            name="ck_estimativa_total_minimo"
        ),

        CheckConstraint(
            "total_maximo IS NULL "
            "OR total_maximo >= total_minimo",
            name="ck_estimativa_total_maximo"
        ),

        CheckConstraint(
            "total_referencia IS NULL "
            "OR (total_referencia >= total_minimo "
            "AND (total_maximo IS NULL "
            "OR total_referencia <= total_maximo))",
            name="ck_estimativa_total_referencia"
        ),

        CheckConstraint(
            "valor_passagens IS NULL "
            "OR valor_passagens >= 0",
            name="ck_estimativa_passagens"
        ),

        CheckConstraint(
            "valor_outros >= 0",
            name="ck_estimativa_outros"
        ),

        CheckConstraint(
            "dias_passeios >= 0 "
            "AND dias_passeios <= quantidade_dias",
            name="ck_estimativa_dias_passeios"
        ),

    )


    # IDENTIFICADOR DA ESTIMATIVA

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    # PLANEJAMENTO AO QUAL PERTENCE

    planejamento_id = Column(
        Integer,
        ForeignKey(
            "planejamentos_viagem.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )


    # VERSÃO DA ESTIMATIVA
    #
    # Versão 1: estimativa original.
    # Versões seguintes: novas simulações.
    #
    # A estimativa original não deverá ser
    # sobrescrita pelas atualizações de preços.

    versao = Column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1")
    )


    # DESTINO UTILIZADO NA SIMULAÇÃO

    destino = Column(
        String(100),
        nullable=False
    )

    destino_slug = Column(
        String(100),
        nullable=True,
        index=True
    )


    # CIDADE-BASE, QUANDO APLICÁVEL

    cidade_base = Column(
        String(100),
        nullable=True
    )


    # DURAÇÃO DA VIAGEM

    quantidade_dias = Column(
        Integer,
        nullable=False
    )

    quantidade_noites = Column(
        Integer,
        nullable=False
    )


    # DATAS CONSIDERADAS NA SIMULAÇÃO

    data_ida = Column(
        Date,
        nullable=True
    )

    data_volta = Column(
        Date,
        nullable=True
    )


    # QUANTIDADE DE ADULTOS

    quantidade_adultos = Column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1")
    )


    # QUANTIDADE DE CRIANÇAS

    quantidade_criancas = Column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0")
    )


    # IDADES DAS CRIANÇAS
    #
    # Exemplo: [5, 10]
    #
    # Utilizado para identificar tarifas infantis.

    idades_criancas = Column(
        JSON,
        nullable=False,
        default=list
    )


    # PERFIL E ESTILO DA VIAGEM

    perfil_viagem = Column(
        String(50),
        nullable=True
    )

    estilo_viagem = Column(
        String(30),
        nullable=False,
        default="economico",
        server_default=text("'economico'")
    )


    # TEMPORADA

    temporada = Column(
        String(20),
        nullable=False,
        default="indefinida",
        server_default=text("'indefinida'")
    )


    # QUANTIDADE DE QUARTOS

    quantidade_quartos = Column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0")
    )


    # HOSPEDAGEM GRATUITA

    hospedagem_gratuita = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("0")
    )


    # ALIMENTAÇÃO INCLUSA NA HOSPEDAGEM

    alimentacao_inclusa = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("0")
    )


    # TIPO DE TRANSPORTE
    #
    # Exemplos:
    # transporte_publico
    # aplicativo
    # carro_proprio
    # carro_alugado
    # transfer
    # personalizado

    tipo_transporte = Column(
        String(50),
        nullable=True
    )


    # PASSEIOS SELECIONADOS
    #
    # Armazena os passeios escolhidos e os
    # valores utilizados na simulação.

    passeios_selecionados = Column(
        JSON,
        nullable=False,
        default=list
    )


    # TRANSFERS SELECIONADOS

    transfers_selecionados = Column(
        JSON,
        nullable=False,
        default=list
    )


    # QUANTIDADE DE DIAS COM PASSEIOS
    #
    # Utilizado em destinos que possuem
    # taxas ambientais por dia de visitação.

    dias_passeios = Column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0")
    )


    # VALOR TOTAL DAS PASSAGENS
    #
    # NULL significa que o usuário não informou.
    # Zero significa que não haverá esse custo.

    valor_passagens = Column(
        Numeric(12, 2),
        nullable=True
    )


    # OUTROS GASTOS ESTIMADOS

    valor_outros = Column(
        Numeric(12, 2),
        nullable=False,
        default=0,
        server_default=text("0.00")
    )


    # VALORES PERSONALIZADOS
    #
    # Permite substituir valores de referência
    # por preços conhecidos pelo próprio usuário.

    valores_personalizados = Column(
        JSON,
        nullable=False,
        default=dict
    )


    # DETALHAMENTO DOS CUSTOS POR CATEGORIA
    #
    # Hospedagem
    # Alimentação
    # Transporte
    # Passeios
    # Passagens
    # Taxas
    # Outros
    #
    # Os valores monetários armazenados no JSON
    # deverão ser convertidos para strings
    # decimais pelo backend.

    custos_categorias = Column(
        JSON,
        nullable=False,
        default=dict
    )


    # MENOR VALOR ESTIMADO CONHECIDO

    total_minimo = Column(
        Numeric(12, 2),
        nullable=False
    )


    # MAIOR VALOR ESTIMADO
    #
    # Pode ser nulo quando não houver um
    # limite máximo conhecido.

    total_maximo = Column(
        Numeric(12, 2),
        nullable=True
    )


    # VALOR DE REFERÊNCIA DA ESTIMATIVA
    #
    # Utilizado na comparação financeira.
    # Pode ser nulo quando a estimativa não
    # possuir dados suficientes.

    total_referencia = Column(
        Numeric(12, 2),
        nullable=True
    )


    # ESTIMATIVA PARCIAL
    #
    # Verdadeiro quando algum custo necessário
    # não pôde ser calculado.

    estimativa_parcial = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default=text("1")
    )


    # CATEGORIAS SEM PREÇOS DISPONÍVEIS

    categorias_pendentes = Column(
        JSON,
        nullable=False,
        default=list
    )


    # MOEDA UTILIZADA

    moeda = Column(
        String(3),
        nullable=False,
        default="BRL",
        server_default=text("'BRL'")
    )


    # DATA DE REFERÊNCIA DA BASE DE PREÇOS

    data_referencia_precos = Column(
        Date,
        nullable=True
    )


    # FONTES UTILIZADAS NA ESTIMATIVA

    fontes_referencia = Column(
        JSON,
        nullable=False,
        default=list
    )


    # CÓPIA DOS PREÇOS UTILIZADOS
    #
    # Preserva os valores da época da simulação,
    # mesmo que a base centralizada seja alterada.

    precos_utilizados = Column(
        JSON,
        nullable=False,
        default=dict
    )


    # AVISOS E LIMITAÇÕES DA ESTIMATIVA

    avisos = Column(
        JSON,
        nullable=False,
        default=list
    )


    # DATA DE CRIAÇÃO DA ESTIMATIVA

    data_criacao = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


    # RELACIONAMENTO COM PLANEJAMENTO

    planejamento = relationship(
        "PlanejamentoViagem",
        back_populates="estimativas"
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

    usuario = relationship(
        "Usuario",
        back_populates="recuperacoes_senha"
    )


# =====================================================
# SESSÕES AUTENTICADAS
# =====================================================

class SessaoUsuario(Base):

    __tablename__ = "sessoes_usuarios"

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    token_hash = Column(
        String(64),
        nullable=False,
        unique=True,
        index=True
    )

    csrf_token = Column(
        String(64),
        nullable=False
    )

    expira_em = Column(DateTime, nullable=False, index=True)

    ultimo_acesso = Column(DateTime, nullable=False)

    criado_em = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    revogada_em = Column(DateTime, nullable=True)

    ip_origem = Column(String(64), nullable=True)

    user_agent = Column(String(255), nullable=True)

    usuario = relationship(
        "Usuario",
        back_populates="sessoes"
    )


# =====================================================
# IDENTIDADES SOCIAIS (GOOGLE / FACEBOOK)
# =====================================================

class IdentidadeSocial(Base):

    __tablename__ = "identidades_sociais"

    __table_args__ = (
        UniqueConstraint(
            "provedor",
            "provedor_usuario_id",
            name="uq_identidade_provedor_uid"
        ),
        UniqueConstraint(
            "usuario_id",
            "provedor",
            name="uq_usuario_provedor_social"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    provedor = Column(String(30), nullable=False)

    provedor_usuario_id = Column(String(150), nullable=False)

    email_provedor = Column(String(150), nullable=True)

    email_verificado = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("0")
    )

    nome_provedor = Column(String(150), nullable=True)

    foto_provedor = Column(String(500), nullable=True)

    criado_em = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    atualizado_em = Column(DateTime, nullable=True)

    usuario = relationship(
        "Usuario",
        back_populates="identidades_sociais"
    )


# =====================================================
# ESTADOS OAUTH TEMPORÁRIOS (CSRF / PKCE / NONCE)
# =====================================================

class EstadoOAuth(Base):

    __tablename__ = "estados_oauth"

    id = Column(Integer, primary_key=True, index=True)

    state_hash = Column(
        String(64),
        nullable=False,
        unique=True,
        index=True
    )

    provedor = Column(String(30), nullable=False)

    acao = Column(String(20), nullable=False, default="login")

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=True
    )

    nonce = Column(String(128), nullable=True)

    code_verifier = Column(String(128), nullable=True)

    redirect_to = Column(String(255), nullable=True)

    expira_em = Column(DateTime, nullable=False)

    usado_em = Column(DateTime, nullable=True)

    criado_em = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# =====================================================
# CONTROLE DE TAXA / SEGURANÇA PERSISTENTE
# =====================================================

class TentativaSeguranca(Base):

    __tablename__ = "tentativas_seguranca"

    __table_args__ = (
        UniqueConstraint(
            "categoria",
            "chave",
            name="uq_tentativa_categoria_chave"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    categoria = Column(String(50), nullable=False, index=True)

    chave = Column(String(150), nullable=False, index=True)

    tentativas = Column(Integer, nullable=False, default=0)

    janela_inicio = Column(DateTime, nullable=False)

    bloqueado_ate = Column(DateTime, nullable=True)

    atualizado_em = Column(DateTime, nullable=False)


# =====================================================
# DENÚNCIAS DE EXPERIÊNCIAS (MODERAÇÃO)
# =====================================================

class DenunciaExperiencia(Base):

    __tablename__ = "denuncias_experiencias"

    __table_args__ = (
        UniqueConstraint(
            "usuario_id",
            "experiencia_id",
            name="uq_denuncia_usuario_experiencia"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    experiencia_id = Column(
        Integer,
        ForeignKey("experiencias.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    motivo = Column(String(50), nullable=False)

    detalhes = Column(String(500), nullable=True)

    status = Column(
        String(30),
        nullable=False,
        default="pendente",
        server_default=text("'pendente'")
    )

    criado_em = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    experiencia = relationship(
        "Experiencia",
        back_populates="denuncias"
    )
