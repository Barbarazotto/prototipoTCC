
from datetime import date, datetime
from decimal import Decimal
from typing import Optional, Literal, Annotated, Any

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
    "campos-do-jordao",
    "sao-paulo",
    "florianopolis",
    "fortaleza",
    "natal",
    "recife-e-olinda",
    "brasilia",
    "buzios",
    "manaus",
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
# CATEGORIAS DE DESPESAS REAIS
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
# CONFIGURAÇÕES DA CALCULADORA
# =====================================================

EstiloEstimativa = Literal[
    "economico",
    "intermediario",
    "confortavel"
]

TemporadaViagem = Literal[
    "baixa",
    "alta",
    "indefinida"
]

CategoriaEstimativa = Literal[
    "hospedagem",
    "alimentacao",
    "transporte",
    "passeios",
    "passagens",
    "taxas",
    "outros"
]

TipoTransporte = Literal[
    "estimativa_padrao",
    "transporte_publico",
    "aplicativo",
    "carro_proprio",
    "carro_alugado",
    "transfer",
    "personalizado",
    "sem_custo"
]

SituacaoEstimativa = Literal[
    "sem_estimativa",
    "estimativa_parcial",
    "abaixo_da_estimativa",
    "dentro_da_estimativa",
    "acima_da_estimativa"
]

ValorMonetario = Annotated[
    Decimal,
    Field(
        ge=0,
        max_digits=12,
        decimal_places=2,
        allow_inf_nan=False
    )
]

IdadeCrianca = Annotated[
    int,
    Field(
        ge=0,
        le=17,
        strict=True
    )
]


# =====================================================
# USUÁRIOS
# =====================================================

class UsuarioCreate(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    nome: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    senha: str = Field(min_length=8, max_length=256)
    consentimento_privacidade: bool = True

    @field_validator("email")
    @classmethod
    def validar_email_cadastro(cls, valor):
        import re
        valor = valor.strip().lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", valor):
            raise ValueError("Informe um e-mail válido.")
        return valor

    @field_validator("consentimento_privacidade")
    @classmethod
    def validar_consentimento_cadastro(cls, valor):
        if not valor:
            raise ValueError(
                "É necessário aceitar a Política de Privacidade e os Termos de Uso."
            )
        return valor


class UsuarioResponse(SchemaBase):

    id: int
    nome: str
    email: Optional[str] = None

    foto_perfil: Optional[str] = None
    data_cadastro: Optional[datetime] = None
    tem_senha_local: bool = True


class LoginSchema(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    email: str = Field(min_length=3, max_length=150)
    senha: str = Field(min_length=1, max_length=256)

    @field_validator("email")
    @classmethod
    def normalizar_email_login(cls, valor):
        return valor.strip().lower()


class AlterarSenhaSchema(BaseModel):

    senha_atual: Optional[str] = Field(default=None, max_length=256)
    nova_senha: str = Field(min_length=8, max_length=256)


class ExcluirContaSchema(BaseModel):

    confirmacao: str = Field(min_length=2, max_length=50)
    senha_atual: Optional[str] = Field(default=None, max_length=256)


# =====================================================
# RECUPERAÇÃO DE SENHA
# =====================================================

class RecuperarSenhaSchema(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    email: str = Field(min_length=5, max_length=150)

    @field_validator("email")
    @classmethod
    def normalizar_email_rec(cls, valor):
        return valor.strip().lower()


class RedefinirSenhaSchema(BaseModel):

    token: str = Field(min_length=10, max_length=256)
    nova_senha: str = Field(min_length=8, max_length=256)


# =====================================================
# EXPERIÊNCIAS
# =====================================================

TipoViagemExperiencia = Literal[
    "sozinho",
    "casal",
    "familia",
    "amigos",
    "grupo",
    "negocios"
]


class ExperienciaCreate(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    destino: str = Field(min_length=2, max_length=100)
    destino_slug: Optional[str] = Field(default=None, max_length=100)
    titulo: str = Field(min_length=3, max_length=150)
    relato: str = Field(min_length=10, max_length=5000)

    gasto_total: Optional[Decimal] = Field(default=None, ge=0, max_digits=10, decimal_places=2)

    avaliacao: Optional[int] = Field(
        default=None,
        ge=1,
        le=5
    )

    periodo_viagem: Optional[str] = Field(default=None, max_length=60)
    duracao_dias: Optional[int] = Field(default=None, ge=1, le=365)
    quantidade_viajantes: Optional[int] = Field(default=None, ge=1, le=100)
    tipo_viagem: Optional[TipoViagemExperiencia] = None
    categorias_despesas: list[str] = Field(default_factory=list, max_length=10)
    o_que_inclui: Optional[str] = Field(default=None, max_length=500)


class ExperienciaResponse(SchemaBase):

    id: int
    usuario_id: int
    destino: str
    destino_slug: Optional[str] = None
    titulo: str
    relato: str

    gasto_total: Optional[Decimal] = None
    avaliacao: Optional[int] = None
    periodo_viagem: Optional[str] = None
    duracao_dias: Optional[int] = None
    quantidade_viajantes: Optional[int] = None
    tipo_viagem: Optional[str] = None
    categorias_despesas: Optional[list[str]] = None
    o_que_inclui: Optional[str] = None
    imagem_url: Optional[str] = None
    data_publicacao: Optional[datetime] = None
    data_atualizacao: Optional[datetime] = None


class DenunciaExperienciaCreate(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    motivo: Literal[
        "spam",
        "conteudo_ofensivo",
        "informacao_falsa",
        "dados_sensiveis",
        "outro"
    ]
    detalhes: Optional[str] = Field(default=None, max_length=500)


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
# AVALIAÇÕES DE DESTINOS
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

    @field_validator("comentario", mode="before")
    @classmethod
    def validar_comentario(cls, valor):

        if isinstance(valor, str):

            valor = valor.strip()

            return valor or None

        return valor


class AvaliacaoDestinoCreate(AvaliacaoDestinoBase):

    destino_slug: DestinoSlug


class AvaliacaoDestinoUpdate(AvaliacaoDestinoBase):

    pass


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

    uma_estrela: int = Field(default=0, ge=0)

    duas_estrelas: int = Field(default=0, ge=0)

    tres_estrelas: int = Field(default=0, ge=0)

    quatro_estrelas: int = Field(default=0, ge=0)

    cinco_estrelas: int = Field(default=0, ge=0)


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
# COMENTÁRIOS
# =====================================================

class ComentarioCreate(BaseModel):

    comentario: str = Field(
        min_length=1,
        max_length=1000,
        strict=True,
        description="Conteúdo do comentário da experiência."
    )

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


class ComentarioResponse(SchemaBase):

    id: int
    experiencia_id: int
    usuario_id: int
    comentario: str

    data_comentario: Optional[datetime] = None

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
# CALCULADORA - FAIXAS DE PREÇOS
# =====================================================

class FaixaPrecoResponse(BaseModel):

    minimo: ValorMonetario

    maximo: Optional[ValorMonetario] = None

    @model_validator(mode="after")
    def validar_faixa(self):

        if (
            self.maximo is not None
            and self.maximo < self.minimo
        ):

            raise ValueError(
                "O valor máximo não pode ser "
                "inferior ao valor mínimo."
            )

        return self


# =====================================================
# CALCULADORA - TARIFAS INFANTIS
# =====================================================

class TarifaInfantilResponse(BaseModel):

    idade_minima: IdadeCrianca

    idade_maxima: IdadeCrianca

    preco: FaixaPrecoResponse

    @model_validator(mode="after")
    def validar_idades(self):

        if self.idade_maxima < self.idade_minima:

            raise ValueError(
                "A idade máxima não pode ser "
                "inferior à idade mínima."
            )

        return self


# =====================================================
# CALCULADORA - PREÇOS POR ESTILO
# =====================================================

class PrecosPorEstiloResponse(BaseModel):

    unidade: str

    capacidade_referencia: Optional[int] = Field(
        default=None,
        ge=1
    )

    economico: Optional[FaixaPrecoResponse] = None

    intermediario: Optional[FaixaPrecoResponse] = None

    confortavel: Optional[FaixaPrecoResponse] = None


# =====================================================
# CALCULADORA - PASSEIOS DISPONÍVEIS
# =====================================================

class PasseioDestinoResponse(BaseModel):

    id: str

    nome: str

    descricao: Optional[str] = None

    preco: FaixaPrecoResponse

    unidade: Literal[
        "pessoa",
        "veiculo",
        "grupo"
    ] = "pessoa"

    gratuito: bool = False

    capacidade: Optional[int] = Field(
        default=None,
        ge=1
    )

    infantil: Optional[TarifaInfantilResponse] = None

    observacao: Optional[str] = None
# =====================================================
# CALCULADORA - TRANSFERS DISPONÍVEIS
# =====================================================

class TransferDestinoResponse(BaseModel):

    id: str

    nome: str

    preco: FaixaPrecoResponse

    unidade: Literal[
        "pessoa",
        "veiculo",
        "grupo"
    ]

    capacidade: Optional[int] = Field(
        default=None,
        ge=1
    )

    trechos_incluidos: int = Field(
        default=1,
        ge=1,
        le=2
    )

    observacao: Optional[str] = None


# =====================================================
# CALCULADORA - TAXAS ADICIONAIS
# =====================================================

class TaxaDestinoResponse(BaseModel):

    id: str

    nome: str

    preco: FaixaPrecoResponse

    unidade: str

    observacao: Optional[str] = None


# =====================================================
# CALCULADORA - PASSAGENS
# =====================================================

class PassagensDestinoResponse(BaseModel):

    unidade: str = "valor_total"

    preco: Optional[FaixaPrecoResponse] = None

    informado_pelo_usuario: bool = True


# =====================================================
# FONTES DE REFERÊNCIA
# =====================================================

class FontePrecoResponse(BaseModel):

    nome: str

    url: Optional[str] = None

    data_publicacao: Optional[date] = None

    data_consulta: Optional[date] = None

    observacao: Optional[str] = None


# =====================================================
# RELATOS EXTERNOS DE VIAJANTES
# =====================================================

class RelatoRealDestinoResponse(BaseModel):

    autor: str

    titulo: str

    fonte: str

    url: str

    data_viagem: Optional[str] = None

    data_publicacao: Optional[date] = None

    quantidade_dias: Optional[int] = Field(
        default=None,
        ge=1
    )

    quantidade_viajantes: Optional[int] = Field(
        default=None,
        ge=1
    )

    perfil_viagem: Optional[str] = None

    gasto_total: Optional[ValorMonetario] = None

    gasto_por_pessoa: Optional[ValorMonetario] = None

    gasto_diario: Optional[ValorMonetario] = None

    relato_resumido: Optional[str] = None

    inclui_passagens: Optional[bool] = None

    gasto_parcial: bool = False

    despesas_incluidas: list[str] = Field(
        default_factory=list
    )

    observacao: Optional[str] = None

    moeda: Literal["BRL"] = "BRL"


# =====================================================
# CALCULADORA - BASE DE PREÇOS DO DESTINO
# =====================================================

class PrecosDestinoResponse(BaseModel):

    slug: DestinoSlug

    nome: str

    estado: str

    uf: str

    imagem: Optional[str] = None

    cidade_base_referencia: Optional[str] = None

    moeda: Literal["BRL"] = "BRL"

    data_referencia: date

    status_verificacao: str = "preliminar"

    hospedagem: PrecosPorEstiloResponse

    alimentacao: PrecosPorEstiloResponse

    transporte: PrecosPorEstiloResponse

    passeios: list[PasseioDestinoResponse] = Field(
        default_factory=list
    )

    transfers: list[TransferDestinoResponse] = Field(
        default_factory=list
    )

    taxas: list[TaxaDestinoResponse] = Field(
        default_factory=list
    )

    passagens: PassagensDestinoResponse = Field(
        default_factory=PassagensDestinoResponse
    )

    fontes_referencia: list[
        str | FontePrecoResponse
    ] = Field(
        default_factory=list
    )

    relatos_reais: list[
        RelatoRealDestinoResponse
    ] = Field(
        default_factory=list
    )

    permite_hospedagem_gratuita: bool = True

    permite_alimentacao_inclusa: bool = True

    permite_valores_personalizados: bool = True

    aviso: str


# =====================================================
# CALCULADORA - LISTAGEM DOS DESTINOS
# =====================================================

class ListaPrecosDestinosResponse(BaseModel):

    total_destinos: int = Field(ge=0)

    destinos: list[PrecosDestinoResponse] = Field(
        default_factory=list
    )


# =====================================================
# CALCULADORA - PASSEIO SELECIONADO
# =====================================================

class PasseioSelecionadoSchema(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    passeio_id: str = Field(
        min_length=1,
        max_length=100
    )

    quantidade_visitas: int = Field(
        default=1,
        ge=1,
        le=366,
        strict=True
    )

    quantidade_adultos: Optional[int] = Field(
        default=None,
        ge=0,
        le=100,
        strict=True
    )

    indices_criancas: Optional[list[int]] = Field(
        default=None,
        max_length=99
    )

    quantidade_grupos: Optional[int] = Field(
        default=None,
        ge=1,
        le=100,
        strict=True
    )

    # Valor total personalizado para este passeio,
    # considerando todos os participantes e visitas.

    valor_personalizado: Optional[ValorMonetario] = None

    @field_validator("indices_criancas")
    @classmethod
    def validar_indices_criancas(cls, valor):

        if valor is None:
            return valor

        if any(indice < 0 for indice in valor):

            raise ValueError(
                "Os índices das crianças não "
                "podem ser negativos."
            )

        if len(valor) != len(set(valor)):

            raise ValueError(
                "Uma criança não pode ser "
                "selecionada duas vezes."
            )

        return valor


# =====================================================
# CALCULADORA - TRANSFER SELECIONADO
# =====================================================

class TransferSelecionadoSchema(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    transfer_id: str = Field(
        min_length=1,
        max_length=100
    )

    quantidade_trechos: int = Field(
        default=2,
        ge=1,
        le=20,
        strict=True
    )

    quantidade_viajantes: Optional[int] = Field(
        default=None,
        ge=1,
        le=100,
        strict=True
    )

    quantidade_veiculos: Optional[int] = Field(
        default=None,
        ge=1,
        le=100,
        strict=True
    )

    # Valor total personalizado para o transfer.

    valor_personalizado: Optional[ValorMonetario] = None


# =====================================================
# CALCULADORA - VALORES PERSONALIZADOS
# =====================================================

class ValoresPersonalizadosSchema(BaseModel):

    model_config = ConfigDict(extra="forbid")

    # Todos os valores representam o custo total
    # da categoria durante a viagem inteira.
    #
    # None = utilizar a base de preços.
    # Zero = usuário informou que não terá esse custo.

    hospedagem: Optional[ValorMonetario] = None

    alimentacao: Optional[ValorMonetario] = None

    transporte: Optional[ValorMonetario] = None

    passeios: Optional[ValorMonetario] = None

    taxas: Optional[ValorMonetario] = None


# =====================================================
# CALCULADORA - SOLICITAÇÃO DE SIMULAÇÃO
# =====================================================

class EstimativaViagemCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    destino_slug: DestinoSlug

    cidade_base: Optional[str] = Field(
        default=None,
        max_length=100
    )

    # A pessoa pode informar as datas ou
    # diretamente a quantidade de dias.

    data_ida: Optional[date] = None

    data_volta: Optional[date] = None

    quantidade_dias: Optional[int] = Field(
        default=None,
        ge=1,
        le=366,
        strict=True
    )

    quantidade_noites: Optional[int] = Field(
        default=None,
        ge=0,
        le=365,
        strict=True
    )

    quantidade_adultos: int = Field(
        default=1,
        ge=1,
        le=100,
        strict=True
    )

    quantidade_criancas: int = Field(
        default=0,
        ge=0,
        le=99,
        strict=True
    )

    idades_criancas: list[IdadeCrianca] = Field(
        default_factory=list,
        max_length=99
    )

    perfil_viagem: Optional[str] = Field(
        default=None,
        max_length=50
    )

    estilo_viagem: EstiloEstimativa = "economico"

    temporada: TemporadaViagem = "indefinida"

    quantidade_quartos: Optional[int] = Field(
        default=None,
        ge=0,
        le=100,
        strict=True
    )

    hospedagem_gratuita: bool = Field(
        default=False,
        strict=True
    )

    alimentacao_inclusa: bool = Field(
        default=False,
        strict=True
    )

    tipo_transporte: TipoTransporte = (
        "estimativa_padrao"
    )

    passeios_selecionados: list[
        PasseioSelecionadoSchema
    ] = Field(
        default_factory=list,
        max_length=100
    )

    transfers_selecionados: list[
        TransferSelecionadoSchema
    ] = Field(
        default_factory=list,
        max_length=100
    )

    dias_passeios: int = Field(
        default=0,
        ge=0,
        le=366,
        strict=True
    )

    # Valor total das passagens de todos
    # os viajantes, considerando ida e volta.

    valor_passagens: Optional[ValorMonetario] = None

    valor_outros: ValorMonetario = Decimal("0.00")

    valores_personalizados: ValoresPersonalizadosSchema = Field(
        default_factory=ValoresPersonalizadosSchema
    )


    # =================================================
    # VALIDAR DURAÇÃO DA VIAGEM
    # =================================================

    @model_validator(mode="after")
    def validar_duracao(self):

        possui_ida = self.data_ida is not None

        possui_volta = self.data_volta is not None

        if possui_ida != possui_volta:

            raise ValueError(
                "Informe a data de ida e a data "
                "de volta juntas."
            )

        if possui_ida and possui_volta:

            if self.data_volta < self.data_ida:

                raise ValueError(
                    "A data de volta não pode ser "
                    "anterior à data de ida."
                )

            dias_calculados = (
                self.data_volta - self.data_ida
            ).days + 1

            if dias_calculados > 366:

                raise ValueError(
                    "A simulação permite viagens "
                    "de até 366 dias."
                )

            if (
                self.quantidade_dias is not None
                and self.quantidade_dias != dias_calculados
            ):

                raise ValueError(
                    "A quantidade de dias não "
                    "corresponde às datas informadas."
                )

            self.quantidade_dias = dias_calculados

        if self.quantidade_dias is None:

            raise ValueError(
                "Informe a duração ou as datas da viagem."
            )

        if self.quantidade_noites is None:

            self.quantidade_noites = (
                self.quantidade_dias - 1
            )

        if self.quantidade_noites >= self.quantidade_dias:

            raise ValueError(
                "A quantidade de noites deve ser "
                "menor que a quantidade de dias."
            )

        if self.dias_passeios > self.quantidade_dias:

            raise ValueError(
                "Os dias de passeios não podem "
                "ultrapassar a duração da viagem."
            )

        return self


    # =================================================
    # VALIDAR VIAJANTES
    # =================================================

    @model_validator(mode="after")
    def validar_viajantes(self):

        total = (
            self.quantidade_adultos
            + self.quantidade_criancas
        )

        if total > 100:

            raise ValueError(
                "O limite é de 100 viajantes."
            )

        if (
            len(self.idades_criancas)
            != self.quantidade_criancas
        ):

            raise ValueError(
                "Informe a idade de todas as crianças."
            )

        return self


    # =================================================
    # VALIDAR HOSPEDAGEM
    # =================================================

    @model_validator(mode="after")
    def validar_hospedagem(self):

        total_viajantes = (
            self.quantidade_adultos
            + self.quantidade_criancas
        )

        sem_hospedagem_paga = (
            self.quantidade_noites == 0
            or self.hospedagem_gratuita
        )

        if sem_hospedagem_paga:

            if (
                self.valores_personalizados.hospedagem
                not in (None, Decimal("0.00"))
            ):

                raise ValueError(
                    "A hospedagem gratuita ou sem "
                    "pernoite não pode ter custo."
                )

            self.quantidade_quartos = 0

        else:

            if self.quantidade_quartos is None:

                # Referência inicial:
                # dois viajantes por quarto.

                self.quantidade_quartos = (
                    total_viajantes + 1
                ) // 2

            if self.quantidade_quartos < 1:

                raise ValueError(
                    "Informe pelo menos um quarto "
                    "para hospedagem paga."
                )

        if self.alimentacao_inclusa:

            if (
                self.valores_personalizados.alimentacao
                not in (None, Decimal("0.00"))
            ):

                raise ValueError(
                    "Desmarque alimentação totalmente "
                    "inclusa para informar gastos "
                    "adicionais com refeições."
                )

        return self


    # =================================================
    # VALIDAR TRANSPORTE
    # =================================================

    @model_validator(mode="after")
    def validar_transporte(self):

        valor = self.valores_personalizados.transporte

        if self.tipo_transporte == "personalizado":

            if valor is None:

                raise ValueError(
                    "Informe o valor personalizado "
                    "do transporte."
                )

        if self.tipo_transporte == "sem_custo":

            if valor not in (None, Decimal("0.00")):

                raise ValueError(
                    "O transporte sem custo não "
                    "pode possuir valor positivo."
                )

            if self.transfers_selecionados:

                raise ValueError(
                    "Remova os transfers ou altere "
                    "o tipo de transporte."
                )

        return self


    # =================================================
    # VALIDAR PASSEIOS SELECIONADOS
    # =================================================

    @model_validator(mode="after")
    def validar_passeios(self):

        identificadores = set()

        for passeio in self.passeios_selecionados:

            if passeio.passeio_id in identificadores:

                raise ValueError(
                    "Não selecione o mesmo passeio "
                    "mais de uma vez. Utilize a "
                    "quantidade de visitas."
                )

            identificadores.add(passeio.passeio_id)

            if (
                passeio.quantidade_visitas
                > self.quantidade_dias
            ):

                raise ValueError(
                    "A quantidade de visitas não "
                    "pode ultrapassar os dias da viagem."
                )

            adultos = (
                self.quantidade_adultos
                if passeio.quantidade_adultos is None
                else passeio.quantidade_adultos
            )

            if adultos > self.quantidade_adultos:

                raise ValueError(
                    "O número de adultos no passeio "
                    "ultrapassa o total de viajantes."
                )

            indices = passeio.indices_criancas

            if indices is not None:

                for indice in indices:

                    if indice >= self.quantidade_criancas:

                        raise ValueError(
                            "Criança selecionada "
                            "não encontrada."
                        )

                total_criancas = len(indices)

            else:

                total_criancas = self.quantidade_criancas

            if adultos + total_criancas == 0:

                raise ValueError(
                    "Cada passeio deve possuir "
                    "pelo menos um participante."
                )

        if self.passeios_selecionados:

            if self.dias_passeios == 0:

                raise ValueError(
                    "Informe a quantidade de dias "
                    "em que serão realizados passeios."
                )

            maior_quantidade_visitas = max(
                passeio.quantidade_visitas
                for passeio in self.passeios_selecionados
            )

            if maior_quantidade_visitas > self.dias_passeios:

                raise ValueError(
                    "A quantidade de visitas não "
                    "pode ultrapassar os dias "
                    "reservados para passeios."
                )

        return self


    # =================================================
    # VALIDAR TRANSFERS
    # =================================================

    @model_validator(mode="after")
    def validar_transfers(self):

        total_viajantes = (
            self.quantidade_adultos
            + self.quantidade_criancas
        )

        identificadores = set()

        for transfer in self.transfers_selecionados:

            if transfer.transfer_id in identificadores:

                raise ValueError(
                    "Não selecione o mesmo transfer "
                    "mais de uma vez."
                )

            identificadores.add(transfer.transfer_id)

            if (
                transfer.quantidade_viajantes is not None
                and transfer.quantidade_viajantes
                > total_viajantes
            ):

                raise ValueError(
                    "O número de passageiros do "
                    "transfer ultrapassa o total "
                    "de viajantes."
                )

        return self


# =====================================================
# CALCULADORA - CUSTO DE UMA CATEGORIA
# =====================================================

class CustoCategoriaEstimativaResponse(BaseModel):

    minimo: Optional[ValorMonetario] = None

    maximo: Optional[ValorMonetario] = None

    referencia: Optional[ValorMonetario] = None

    status: Literal[
        "calculado",
        "gratuito",
        "personalizado",
        "indisponivel",
        "nao_incluido",
        "parcial"
    ] = "indisponivel"

    unidade: Optional[str] = None

    descricao: Optional[str] = None

    observacao: Optional[str] = None

    @model_validator(mode="after")
    def validar_valores(self):

        if (
            self.minimo is not None
            and self.maximo is not None
            and self.maximo < self.minimo
        ):

            raise ValueError(
                "Faixa de custos inválida."
            )

        if self.referencia is not None:

            if (
                self.minimo is not None
                and self.referencia < self.minimo
            ):

                raise ValueError(
                    "Referência inferior ao mínimo."
                )

            if (
                self.maximo is not None
                and self.referencia > self.maximo
            ):

                raise ValueError(
                    "Referência superior ao máximo."
                )

        return self


# =====================================================
# CALCULADORA - RESUMO POR CATEGORIA
# =====================================================

class CustosEstimativaResponse(BaseModel):

    hospedagem: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )

    alimentacao: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )

    transporte: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )

    passeios: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )

    passagens: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )

    taxas: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )

    outros: CustoCategoriaEstimativaResponse = Field(
        default_factory=CustoCategoriaEstimativaResponse
    )


# =====================================================
# CALCULADORA - RESULTADO DA SIMULAÇÃO
# =====================================================

class EstimativaViagemResponse(SchemaBase):

    destino: str

    destino_slug: Optional[DestinoSlug] = None

    cidade_base: Optional[str] = None

    quantidade_dias: int = Field(ge=1)

    quantidade_noites: int = Field(ge=0)

    data_ida: Optional[date] = None

    data_volta: Optional[date] = None

    quantidade_adultos: int = Field(ge=1)

    quantidade_criancas: int = Field(ge=0)

    idades_criancas: list[IdadeCrianca] = Field(
        default_factory=list
    )

    perfil_viagem: Optional[str] = None

    estilo_viagem: EstiloEstimativa

    temporada: TemporadaViagem = "indefinida"

    quantidade_quartos: int = Field(
        default=0,
        ge=0
    )

    hospedagem_gratuita: bool = False

    alimentacao_inclusa: bool = False

    tipo_transporte: Optional[str] = None

    passeios_selecionados: list[
        dict[str, Any]
    ] = Field(
        default_factory=list
    )

    transfers_selecionados: list[
        dict[str, Any]
    ] = Field(
        default_factory=list
    )

    dias_passeios: int = Field(
        default=0,
        ge=0
    )

    valor_passagens: Optional[ValorMonetario] = None

    valor_outros: ValorMonetario = Decimal("0.00")

    valores_personalizados: ValoresPersonalizadosSchema = Field(
        default_factory=ValoresPersonalizadosSchema
    )

    custos_categorias: CustosEstimativaResponse

    total_minimo: ValorMonetario

    total_maximo: Optional[ValorMonetario] = None

    total_referencia: Optional[ValorMonetario] = None

    estimativa_parcial: bool = True

    categorias_pendentes: list[CategoriaEstimativa] = Field(
        default_factory=list
    )

    moeda: Literal["BRL"] = "BRL"

    data_referencia_precos: Optional[date] = None

    fontes_referencia: list[
        str | FontePrecoResponse
    ] = Field(
        default_factory=list
    )

    precos_utilizados: dict[str, Any] = Field(
        default_factory=dict
    )

    avisos: list[str] = Field(
        default_factory=list
    )

    # Informações adicionais calculadas pelo backend.

    quantidade_viajantes: Optional[int] = Field(
        default=None,
        ge=1
    )

    estimativa_por_pessoa: Optional[ValorMonetario] = None

    estimativa_por_dia: Optional[ValorMonetario] = None

    @model_validator(mode="after")
    def validar_totais(self):

        if (
            self.total_maximo is not None
            and self.total_maximo < self.total_minimo
        ):

            raise ValueError(
                "O total máximo não pode ser "
                "inferior ao total mínimo."
            )

        if self.total_referencia is not None:

            if self.total_referencia < self.total_minimo:

                raise ValueError(
                    "O total de referência não pode "
                    "ser inferior ao mínimo."
                )

            if (
                self.total_maximo is not None
                and self.total_referencia > self.total_maximo
            ):

                raise ValueError(
                    "O total de referência não pode "
                    "ser superior ao máximo."
                )

        if self.estimativa_parcial:

            if (
                self.total_maximo is not None
                or self.total_referencia is not None
            ):

                raise ValueError(
                    "Uma estimativa parcial não deve "
                    "apresentar um total completo "
                    "como referência."
                )

        return self


# =====================================================
# CALCULADORA - ESTIMATIVA SALVA
# =====================================================

class EstimativaViagemSalvaResponse(
    EstimativaViagemResponse
):

    id: int

    planejamento_id: int

    versao: int = Field(ge=1)

    data_criacao: datetime


# =====================================================
# CALCULADORA - HISTÓRICO DE ESTIMATIVAS
# =====================================================

class HistoricoEstimativasResponse(BaseModel):

    planejamento_id: int

    total_estimativas: int = Field(
        default=0,
        ge=0
    )

    estimativa_original: Optional[
        EstimativaViagemSalvaResponse
    ] = None

    estimativa_atual: Optional[
        EstimativaViagemSalvaResponse
    ] = None

    estimativas: list[
        EstimativaViagemSalvaResponse
    ] = Field(
        default_factory=list
    )


# =====================================================
# PLANEJAMENTO DE VIAGEM - DADOS BASE
# =====================================================

class PlanejamentoViagemBase(BaseModel):

    model_config = ConfigDict(extra="forbid")

    nome_viagem: str = Field(
        min_length=1,
        max_length=150
    )

    destino: str = Field(
        min_length=1,
        max_length=100
    )

    destino_slug: Optional[DestinoSlug] = None

    cidade_origem: Optional[str] = Field(
        default=None,
        max_length=100
    )

    data_ida: Optional[date] = None

    data_volta: Optional[date] = None

    quantidade_viajantes: int = Field(
        default=1,
        ge=1,
        le=100,
        strict=True
    )

    perfil_viagem: Optional[str] = Field(
        default=None,
        max_length=50
    )

    estilo_viagem: Optional[str] = Field(
        default=None,
        max_length=50
    )

    orcamento_planejado: Optional[Decimal] = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2,
        allow_inf_nan=False
    )

    observacoes: Optional[str] = Field(
        default=None,
        max_length=3000
    )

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
# PLANEJAMENTO - INTEGRAÇÃO COM ESTIMATIVA
# =====================================================

class PlanejamentoComEstimativaBase(
    PlanejamentoViagemBase
):

    # O frontend envia somente os dados da simulação.
    # Os valores finais serão calculados pelo backend.

    estimativa: Optional[EstimativaViagemCreate] = None

    @model_validator(mode="after")
    def validar_estimativa_planejamento(self):

        if self.estimativa is None:

            return self

        estimativa = self.estimativa

        if self.destino_slug is None:

            raise ValueError(
                "Selecione um destino cadastrado "
                "para utilizar a calculadora."
            )

        if estimativa.destino_slug != self.destino_slug:

            raise ValueError(
                "O destino da estimativa deve "
                "corresponder ao planejamento."
            )

        total_viajantes = (
            estimativa.quantidade_adultos
            + estimativa.quantidade_criancas
        )

        if total_viajantes != self.quantidade_viajantes:

            raise ValueError(
                "A quantidade de viajantes da "
                "estimativa deve corresponder "
                "ao planejamento."
            )

        if self.data_ida is None or self.data_volta is None:

            raise ValueError(
                "Informe as datas do planejamento "
                "para salvar a estimativa."
            )

        dias = (
            self.data_volta - self.data_ida
        ).days + 1

        if estimativa.quantidade_dias != dias:

            raise ValueError(
                "A duração da estimativa deve "
                "corresponder ao planejamento."
            )

        if (
            estimativa.data_ida is not None
            and estimativa.data_ida != self.data_ida
        ):

            raise ValueError(
                "A data de ida da estimativa "
                "não corresponde ao planejamento."
            )

        if (
            estimativa.data_volta is not None
            and estimativa.data_volta != self.data_volta
        ):

            raise ValueError(
                "A data de volta da estimativa "
                "não corresponde ao planejamento."
            )

        if self.estilo_viagem is not None:

            estilo_normalizado = (
                self.estilo_viagem.strip().lower()
                .replace("ô", "o")
                .replace("á", "a")
            )

            estilos_equivalentes = {
                "economica": "economico",
                "intermediaria": "intermediario"
            }

            estilo_normalizado = estilos_equivalentes.get(
                estilo_normalizado,
                estilo_normalizado
            )

            if estilo_normalizado != estimativa.estilo_viagem:

                raise ValueError(
                    "O estilo da estimativa deve "
                    "corresponder ao planejamento."
                )

        estimativa.data_ida = self.data_ida

        estimativa.data_volta = self.data_volta

        return self


# =====================================================
# CRIAR PLANEJAMENTO DE VIAGEM
# =====================================================

class PlanejamentoViagemCreate(
    PlanejamentoComEstimativaBase
):

    cidade_origem: str = Field(
        min_length=1,
        max_length=100
    )

    data_ida: date

    data_volta: date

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

class PlanejamentoViagemUpdate(
    PlanejamentoComEstimativaBase
):

    pass


# =====================================================
# IMPORTAR PLANEJAMENTOS ANTIGOS
# =====================================================

class PlanejamentoViagemImport(
    PlanejamentoViagemBase
):

    identificador_legado: str = Field(
        min_length=1,
        max_length=150
    )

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

    descricao: str = Field(
        min_length=1,
        max_length=150
    )

    categoria: CategoriaDespesa

    valor: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2,
        allow_inf_nan=False
    )

    data_despesa: date

    forma_pagamento: Optional[str] = Field(
        default=None,
        max_length=50
    )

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
# CRIAR DESPESA
# =====================================================

class DespesaViagemCreate(DespesaViagemBase):

    pass


# =====================================================
# ATUALIZAR DESPESA
# =====================================================

class DespesaViagemUpdate(DespesaViagemBase):

    pass


# =====================================================
# RETORNAR DESPESA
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
# COMPARAÇÃO FINANCEIRA COM ESTIMATIVAS
# =====================================================

class ComparacaoEstimativasResponse(BaseModel):

    possui_estimativa: bool = False

    total_estimativas: int = Field(
        default=0,
        ge=0
    )

    estimativa_original_minima: Optional[
        ValorMonetario
    ] = None

    estimativa_original_maxima: Optional[
        ValorMonetario
    ] = None

    estimativa_original: Optional[
        ValorMonetario
    ] = None

    estimativa_original_parcial: bool = False

    estimativa_atual_minima: Optional[
        ValorMonetario
    ] = None

    estimativa_atual_maxima: Optional[
        ValorMonetario
    ] = None

    estimativa_atual: Optional[
        ValorMonetario
    ] = None

    estimativa_atual_parcial: bool = False

    orcamento_planejado: Optional[Decimal] = None

    gasto_real: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    # Diferenças podem ser positivas ou negativas.
    #
    # Diferença = gasto real - valor de comparação.
    #
    # Positivo: gasto superior.
    # Negativo: gasto inferior.

    diferenca_estimativa_original: Optional[
        Decimal
    ] = None

    diferenca_estimativa_atual: Optional[
        Decimal
    ] = None

    diferenca_orcamento: Optional[
        Decimal
    ] = None

    percentual_estimativa_original: Optional[
        float
    ] = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    percentual_estimativa_atual: Optional[
        float
    ] = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    situacao_estimativa_original: SituacaoEstimativa = (
        "sem_estimativa"
    )

    situacao_estimativa_atual: SituacaoEstimativa = (
        "sem_estimativa"
    )

    # Indica se o planejamento foi concluído.
    # Durante a viagem, gastar menos não significa
    # necessariamente que houve economia definitiva.

    comparacao_finalizada: bool = False

    # Indica se os dados atuais da viagem ainda
    # correspondem à simulação realizada.

    estimativa_atual_compativel: Optional[bool] = None

    avisos: list[str] = Field(
        default_factory=list
    )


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

    situacao_orcamento: SituacaoOrcamento = (
        "sem_orcamento"
    )

    despesas_por_categoria: DespesasPorCategoriaResponse = Field(
        default_factory=DespesasPorCategoriaResponse
    )

    comparacao_estimativas: ComparacaoEstimativasResponse = Field(
        default_factory=ComparacaoEstimativasResponse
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


    # NOVAS INFORMAÇÕES DA CALCULADORA

    possui_estimativa: bool = False

    total_estimativas: int = Field(
        default=0,
        ge=0
    )

    estimativa_original: Optional[
        EstimativaViagemSalvaResponse
    ] = None

    estimativa_atual: Optional[
        EstimativaViagemSalvaResponse
    ] = None


# =====================================================
# RETORNAR PLANEJAMENTO COMPLETO
# =====================================================

class PlanejamentoViagemDetalheResponse(
    PlanejamentoViagemResponse
):

    despesas: list[DespesaViagemResponse] = Field(
        default_factory=list
    )

    estimativas: list[
        EstimativaViagemSalvaResponse
    ] = Field(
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


    # NOVOS INDICADORES DE ESTIMATIVAS

    viagens_com_estimativa: int = Field(
        default=0,
        ge=0
    )

    viagens_sem_estimativa: int = Field(
        default=0,
        ge=0
    )

    viagens_com_estimativa_parcial: int = Field(
        default=0,
        ge=0
    )

    viagens_com_estimativa_comparavel: int = Field(
        default=0,
        ge=0
    )

    estimativa_original_total: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    estimativa_atual_total: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    gasto_viagens_com_estimativa: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    gasto_viagens_com_estimativa_comparavel: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    diferenca_estimativas_total: Optional[Decimal] = None

# =====================================================
# TRIPINSIGHT - CONTATO, SUPORTE E FEEDBACK
# =====================================================

TipoContato = Literal[
    "melhoria",
    "contato",
    "problema",
    "feedback"
]


class ContatoCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    tipo: TipoContato

    nome: str = Field(
        min_length=2,
        max_length=100
    )

    email: str = Field(
        min_length=5,
        max_length=254
    )

    assunto: str = Field(
        min_length=3,
        max_length=150
    )

    mensagem: str = Field(
        min_length=5,
        max_length=2000
    )

    avaliacao: Optional[int] = Field(
        default=None,
        ge=1,
        le=5,
        strict=True
    )

    consentimento: bool = Field(
        strict=True
    )

    website: str = Field(
        default="",
        max_length=500
    )


    # VALIDAR E-MAIL

    @field_validator("email")
    @classmethod
    def validar_email(cls, valor):

        import re

        valor = valor.strip()

        padrao = r"[^@\s]+@[^@\s]+\.[^@\s]+"

        if not re.fullmatch(padrao, valor):

            raise ValueError(
                "Informe um e-mail válido."
            )

        return valor


    # PROTEGER CAMPOS DE CABEÇALHO DO E-MAIL

    @field_validator("nome", "email", "assunto")
    @classmethod
    def validar_cabecalho(cls, valor):

        if any(
            ord(caractere) < 32 or ord(caractere) == 127
            for caractere in valor
        ):

            raise ValueError(
                "O campo contém caracteres inválidos."
            )

        return valor


    # VALIDAR CONSENTIMENTO

    @field_validator("consentimento")
    @classmethod
    def validar_consentimento(cls, valor):

        if not valor:

            raise ValueError(
                "É necessário autorizar o uso dos "
                "dados para responder à mensagem."
            )

        return valor


    # PROTEÇÃO BÁSICA CONTRA ROBÔS

    @field_validator("website")
    @classmethod
    def validar_antispam(cls, valor):

        if valor:

            raise ValueError(
                "Não foi possível validar o envio."
            )

        return valor


    # VALIDAR AVALIAÇÃO DO SITE

    @model_validator(mode="after")
    def validar_avaliacao(self):

        if self.tipo != "feedback":

            self.avaliacao = None

        return self


# =====================================================
# RESPOSTA DO ENVIO DE CONTATO
# =====================================================

class ContatoResponse(BaseModel):

    sucesso: bool

    mensagem: str


# =====================================================
# FIM DO SCHEMAS.PY
# =====================================================