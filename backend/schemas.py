
from datetime import date, datetime
from decimal import Decimal
from typing import Optional, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator
)


# =====================================================
# CONFIGURAÇÃO BASE
# =====================================================

class SchemaBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# =====================================================
# DESTINOS DISPONÍVEIS
# =====================================================

DestinoSlug = Literal[
    "gramado",
    "porto-de-galinhas",
    "salvador",
    "rio-de-janeiro",
    "foz-do-iguacu",
    "maragogi",
    "lencois-maranhenses",
    "bonito",
    "campos-do-jordao"
]


# =====================================================
# STATUS DOS PLANEJAMENTOS
# =====================================================

StatusViagem = Literal[
    "planejada",
    "em_andamento",
    "concluida",
    "cancelada"
]


# =====================================================
# CATEGORIAS DE DESPESAS
# =====================================================

CategoriaDespesa = Literal[
    "hospedagem",
    "alimentacao",
    "transporte",
    "passeios",
    "compras",
    "documentacao",
    "saude",
    "outros"
]


# =====================================================
# USUÁRIOS
# =====================================================

class UsuarioCreate(BaseModel):
    nome: str
    email: str
    senha: str = Field(min_length=8)


class UsuarioResponse(SchemaBase):
    id: int
    nome: str
    email: str
    foto_perfil: Optional[str] = None
    data_cadastro: Optional[datetime] = None


class LoginSchema(BaseModel):
    email: str
    senha: str


# =====================================================
# RECUPERAÇÃO DE SENHA
# =====================================================

class RecuperarSenhaSchema(BaseModel):
    email: str


class RedefinirSenhaSchema(BaseModel):
    token: str
    nova_senha: str = Field(min_length=8)


# =====================================================
# EXPERIÊNCIAS
# =====================================================

class ExperienciaCreate(BaseModel):
    destino: str
    titulo: str
    relato: str
    gasto_total: Optional[Decimal] = None

    avaliacao: Optional[int] = Field(
        default=None,
        ge=1,
        le=5
    )


class ExperienciaResponse(SchemaBase):
    id: int
    usuario_id: int
    destino: str
    titulo: str
    relato: str
    gasto_total: Optional[Decimal] = None
    avaliacao: Optional[int] = None
    data_publicacao: Optional[datetime] = None


# =====================================================
# FAVORITOS DE EXPERIÊNCIAS
# =====================================================

class FavoritoCreate(BaseModel):
    experiencia_id: int = Field(gt=0)


class FavoritoResponse(SchemaBase):
    id: int
    usuario_id: int
    experiencia_id: int


# =====================================================
# FAVORITOS DE DESTINOS
# =====================================================

class FavoritoDestinoCreate(BaseModel):
    destino_slug: DestinoSlug


class FavoritoDestinoResponse(SchemaBase):
    id: int
    usuario_id: int
    destino_slug: DestinoSlug
    data_adicao: datetime


# =====================================================
# AVALIAÇÕES DE DESTINOS - DADOS BASE
# =====================================================

class AvaliacaoDestinoBase(BaseModel):

    nota: int = Field(
        ge=1,
        le=5,
        strict=True
    )

    comentario: Optional[str] = Field(
        default=None,
        max_length=1000
    )


    # REMOVER ESPAÇOS DESNECESSÁRIOS DO COMENTÁRIO

    @field_validator("comentario", mode="before")
    @classmethod
    def validar_comentario(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            return valor or None

        return valor


# =====================================================
# CRIAR AVALIAÇÃO DE DESTINO
# =====================================================

class AvaliacaoDestinoCreate(AvaliacaoDestinoBase):

    destino_slug: DestinoSlug


# =====================================================
# ATUALIZAR AVALIAÇÃO DE DESTINO
# =====================================================

class AvaliacaoDestinoUpdate(AvaliacaoDestinoBase):

    pass


# =====================================================
# RETORNAR AVALIAÇÃO DE DESTINO
# =====================================================

class AvaliacaoDestinoResponse(SchemaBase):

    id: int

    usuario_id: int

    destino_slug: DestinoSlug

    nota: int = Field(
        ge=1,
        le=5
    )

    comentario: Optional[str] = None

    data_avaliacao: datetime

    data_atualizacao: Optional[datetime] = None

    nome_usuario: Optional[str] = None

    foto_perfil_usuario: Optional[str] = None


# =====================================================
# DISTRIBUIÇÃO DAS ESTRELAS
# =====================================================

class DistribuicaoAvaliacoes(BaseModel):

    uma_estrela: int = Field(
        default=0,
        ge=0
    )

    duas_estrelas: int = Field(
        default=0,
        ge=0
    )

    tres_estrelas: int = Field(
        default=0,
        ge=0
    )

    quatro_estrelas: int = Field(
        default=0,
        ge=0
    )

    cinco_estrelas: int = Field(
        default=0,
        ge=0
    )


# =====================================================
# RESUMO DAS AVALIAÇÕES DO DESTINO
# =====================================================

class ResumoAvaliacoesDestinoResponse(BaseModel):

    destino_slug: DestinoSlug

    media_avaliacoes: Optional[float] = Field(
        default=None,
        ge=1,
        le=5
    )

    total_avaliacoes: int = Field(
        default=0,
        ge=0
    )

    distribuicao: DistribuicaoAvaliacoes = Field(
        default_factory=DistribuicaoAvaliacoes
    )

    avaliacoes: list[AvaliacaoDestinoResponse] = Field(
        default_factory=list
    )


# =====================================================
# COMENTÁRIOS - CRIAR COMENTÁRIO
# =====================================================

class ComentarioCreate(BaseModel):

    comentario: str = Field(
        min_length=1,
        max_length=1000,
        strict=True,
        description="Conteúdo do comentário da experiência."
    )


    # VALIDAR CONTEÚDO DO COMENTÁRIO

    @field_validator("comentario", mode="before")
    @classmethod
    def validar_comentario(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            if not valor:

                raise ValueError(
                    "O comentário não pode estar vazio."
                )

        return valor


# =====================================================
# COMENTÁRIOS - RETORNAR COMENTÁRIO
# =====================================================

class ComentarioResponse(SchemaBase):

    id: int

    experiencia_id: int

    usuario_id: int

    comentario: str

    data_comentario: Optional[datetime] = None


    # INFORMAÇÕES DO AUTOR DO COMENTÁRIO

    nome_usuario: Optional[str] = None

    foto_perfil_usuario: Optional[str] = None


# =====================================================
# CONTROLE FINANCEIRO
# ESTRUTURA ANTERIOR PRESERVADA
# =====================================================

class ControleFinanceiroCreate(BaseModel):

    nome_viagem: str

    orcamento_planejado: Decimal = Field(ge=0)

    gasto_atual: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )


class ControleFinanceiroResponse(SchemaBase):

    id: int

    usuario_id: int

    nome_viagem: str

    orcamento_planejado: Decimal

    gasto_atual: Optional[Decimal] = None


# =====================================================
# PLANEJAMENTO DE VIAGEM - DADOS BASE
# =====================================================

class PlanejamentoViagemBase(BaseModel):

    model_config = ConfigDict(extra="forbid")


    # NOME PERSONALIZADO DA VIAGEM

    nome_viagem: str = Field(
        min_length=1,
        max_length=150
    )


    # DESTINO ESCOLHIDO

    destino: str = Field(
        min_length=1,
        max_length=100
    )


    # IDENTIFICADOR DO DESTINO CADASTRADO

    destino_slug: Optional[DestinoSlug] = None


    # CIDADE DE ORIGEM

    cidade_origem: Optional[str] = Field(
        default=None,
        max_length=100
    )


    # DATAS DA VIAGEM

    data_ida: Optional[date] = None

    data_volta: Optional[date] = None


    # QUANTIDADE DE VIAJANTES

    quantidade_viajantes: int = Field(
        default=1,
        ge=1,
        le=100,
        strict=True
    )


    # PERFIL DA VIAGEM

    perfil_viagem: Optional[str] = Field(
        default=None,
        max_length=50
    )


    # ESTILO DA VIAGEM

    estilo_viagem: Optional[str] = Field(
        default=None,
        max_length=50
    )


    # ORÇAMENTO TOTAL

    orcamento_planejado: Optional[Decimal] = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2,
        allow_inf_nan=False
    )


    # OBSERVAÇÕES

    observacoes: Optional[str] = Field(
        default=None,
        max_length=3000
    )


    # STATUS DA VIAGEM

    status: StatusViagem = "planejada"


    # VALIDAR CAMPOS OBRIGATÓRIOS

    @field_validator(
        "nome_viagem",
        "destino",
        mode="before"
    )
    @classmethod
    def validar_textos_obrigatorios(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            if not valor:

                raise ValueError(
                    "Este campo não pode estar vazio."
                )

        return valor


    # LIMPAR CAMPOS OPCIONAIS

    @field_validator(
        "cidade_origem",
        "perfil_viagem",
        "estilo_viagem",
        "observacoes",
        mode="before"
    )
    @classmethod
    def validar_textos_opcionais(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            return valor or None

        return valor


    # VALIDAR ORDEM DAS DATAS

    @model_validator(mode="after")
    def validar_datas(self):

        if (
            self.data_ida is not None
            and self.data_volta is not None
            and self.data_volta < self.data_ida
        ):

            raise ValueError(
                "A data de volta não pode ser "
                "anterior à data de ida."
            )

        return self


# =====================================================
# CRIAR PLANEJAMENTO DE VIAGEM
# =====================================================

class PlanejamentoViagemCreate(PlanejamentoViagemBase):

    cidade_origem: str = Field(
        min_length=1,
        max_length=100
    )

    data_ida: date

    data_volta: date


    # IMPEDIR A CRIAÇÃO DE NOVAS VIAGENS
    # COM DATA DE IDA NO PASSADO

    @model_validator(mode="after")
    def validar_novo_planejamento(self):

        if self.data_ida < date.today():

            raise ValueError(
                "A data de ida não pode ser anterior a hoje."
            )

        return self


# =====================================================
# ATUALIZAR PLANEJAMENTO DE VIAGEM
# =====================================================

class PlanejamentoViagemUpdate(PlanejamentoViagemBase):

    pass


# =====================================================
# IMPORTAR PLANEJAMENTOS ANTIGOS
# =====================================================

class PlanejamentoViagemImport(PlanejamentoViagemBase):

    identificador_legado: str = Field(
        min_length=1,
        max_length=150
    )


    # VALIDAR IDENTIFICADOR DA VIAGEM ANTIGA

    @field_validator(
        "identificador_legado",
        mode="before"
    )
    @classmethod
    def validar_identificador(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            if not valor:

                raise ValueError(
                    "O identificador da viagem é obrigatório."
                )

        return valor


# =====================================================
# DESPESAS DE VIAGEM - DADOS BASE
# =====================================================

class DespesaViagemBase(BaseModel):

    model_config = ConfigDict(extra="forbid")


    # DESCRIÇÃO DA DESPESA

    descricao: str = Field(
        min_length=1,
        max_length=150
    )


    # CATEGORIA

    categoria: CategoriaDespesa


    # VALOR REAL DA DESPESA

    valor: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2,
        allow_inf_nan=False
    )


    # DATA EM QUE O GASTO OCORREU

    data_despesa: date


    # FORMA DE PAGAMENTO

    forma_pagamento: Optional[str] = Field(
        default=None,
        max_length=50
    )


    # OBSERVAÇÕES DA DESPESA

    observacoes: Optional[str] = Field(
        default=None,
        max_length=1000
    )


    # VALIDAR DESCRIÇÃO

    @field_validator(
        "descricao",
        mode="before"
    )
    @classmethod
    def validar_descricao(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            if not valor:

                raise ValueError(
                    "Informe uma descrição para a despesa."
                )

        return valor


    # LIMPAR CAMPOS OPCIONAIS

    @field_validator(
        "forma_pagamento",
        "observacoes",
        mode="before"
    )
    @classmethod
    def validar_campos_opcionais(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            return valor or None

        return valor


    # VALIDAR DATA DO GASTO REAL

    @field_validator("data_despesa")
    @classmethod
    def validar_data_despesa(cls, valor):

        if valor > date.today():

            raise ValueError(
                "A data de uma despesa realizada "
                "não pode estar no futuro."
            )

        return valor


# =====================================================
# CRIAR DESPESA DE VIAGEM
# =====================================================

class DespesaViagemCreate(DespesaViagemBase):

    pass


# =====================================================
# ATUALIZAR DESPESA DE VIAGEM
# =====================================================

class DespesaViagemUpdate(DespesaViagemBase):

    pass


# =====================================================
# RETORNAR DESPESA DE VIAGEM
# =====================================================

class DespesaViagemResponse(SchemaBase):

    id: int

    planejamento_id: int

    descricao: str

    categoria: CategoriaDespesa

    valor: Decimal

    data_despesa: date

    forma_pagamento: Optional[str] = None

    observacoes: Optional[str] = None

    data_criacao: datetime

    data_atualizacao: Optional[datetime] = None


# =====================================================
# RESUMO DAS DESPESAS POR CATEGORIA
# =====================================================

class DespesasPorCategoriaResponse(BaseModel):

    hospedagem: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    alimentacao: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    transporte: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    passeios: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    compras: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    documentacao: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    saude: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    outros: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )


# =====================================================
# SITUAÇÃO FINANCEIRA DA VIAGEM
# =====================================================

SituacaoOrcamento = Literal[
    "sem_orcamento",
    "dentro_do_limite",
    "proximo_do_limite",
    "limite_atingido",
    "orcamento_ultrapassado"
]


# =====================================================
# RESUMO FINANCEIRO DA VIAGEM
# =====================================================

class ResumoFinanceiroViagemResponse(BaseModel):

    orcamento_planejado: Optional[Decimal] = None

    gasto_total: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    saldo_disponivel: Optional[Decimal] = None

    percentual_utilizado: Optional[float] = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    total_despesas: int = Field(
        default=0,
        ge=0
    )

    gasto_por_pessoa: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    gasto_por_dia: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    orcamento_por_pessoa: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    orcamento_por_dia: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    situacao_orcamento: SituacaoOrcamento = "sem_orcamento"

    despesas_por_categoria: DespesasPorCategoriaResponse = Field(
        default_factory=DespesasPorCategoriaResponse
    )


# =====================================================
# RETORNAR PLANEJAMENTO DE VIAGEM
# =====================================================

class PlanejamentoViagemResponse(SchemaBase):

    id: int

    usuario_id: int

    nome_viagem: str

    destino: str

    destino_slug: Optional[DestinoSlug] = None

    cidade_origem: Optional[str] = None

    data_ida: Optional[date] = None

    data_volta: Optional[date] = None

    quantidade_viajantes: int

    perfil_viagem: Optional[str] = None

    estilo_viagem: Optional[str] = None

    orcamento_planejado: Optional[Decimal] = None

    observacoes: Optional[str] = None

    status: StatusViagem

    identificador_legado: Optional[str] = None

    data_criacao: datetime

    data_atualizacao: Optional[datetime] = None


    # INFORMAÇÕES CALCULADAS PELO BACKEND

    duracao_dias: Optional[int] = Field(
        default=None,
        ge=1
    )

    duracao_noites: Optional[int] = Field(
        default=None,
        ge=0
    )

    imagem: Optional[str] = None

    resumo_financeiro: ResumoFinanceiroViagemResponse


# =====================================================
# RETORNAR PLANEJAMENTO COMPLETO
# COM TODAS AS DESPESAS
# =====================================================

class PlanejamentoViagemDetalheResponse(
    PlanejamentoViagemResponse
):

    despesas: list[DespesaViagemResponse] = Field(
        default_factory=list
    )


# =====================================================
# RESUMO GERAL DOS PLANEJAMENTOS
# =====================================================

class ResumoPlanejamentosResponse(BaseModel):

    total_viagens: int = Field(
        default=0,
        ge=0
    )

    viagens_planejadas: int = Field(
        default=0,
        ge=0
    )

    viagens_em_andamento: int = Field(
        default=0,
        ge=0
    )

    viagens_concluidas: int = Field(
        default=0,
        ge=0
    )

    viagens_canceladas: int = Field(
        default=0,
        ge=0
    )

    viagens_sem_orcamento: int = Field(
        default=0,
        ge=0
    )

    orcamento_total: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    gasto_total: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    gasto_viagens_com_orcamento: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    gasto_viagens_sem_orcamento: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    saldo_total: Optional[Decimal] = None

    percentual_utilizado: Optional[float] = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    total_despesas: int = Field(
        default=0,
        ge=0
    )

    despesas_por_categoria: DespesasPorCategoriaResponse = Field(
        default_factory=DespesasPorCategoriaResponse
    )
