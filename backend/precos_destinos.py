

# ==========================================================
# TRIPINSIGHT - BASE CENTRALIZADA DE PREÇOS DOS DESTINOS
# ==========================================================

from copy import deepcopy
from decimal import Decimal


# ==========================================================
# CONFIGURAÇÕES GERAIS
# ==========================================================

MOEDA = "BRL"

DATA_REFERENCIA = "2026-12-09"

ESTILOS_VIAGEM = (
    "economico",
    "intermediario",
    "confortavel"
)

CATEGORIAS_ESTIMATIVA = (
    "hospedagem",
    "alimentacao",
    "transporte",
    "passeios",
    "passagens",
    "taxas",
    "outros"
)


# ==========================================================
# FUNÇÕES AUXILIARES PARA CADASTRO DOS PREÇOS
# ==========================================================

def faixa(minimo, maximo=None):

    return {
        "minimo": Decimal(str(minimo)),
        "maximo": (
            Decimal(str(maximo))
            if maximo is not None
            else None
        )
    }


def passeio(
    identificador,
    nome,
    minimo,
    maximo=None,
    unidade="pessoa",
    gratuito=False,
    capacidade=None,
    infantil=None,
    observacao=None
):

    return {
        "id": identificador,
        "nome": nome,
        "preco": faixa(minimo, maximo),
        "unidade": unidade,
        "gratuito": gratuito,
        "capacidade": capacidade,
        "infantil": infantil,
        "observacao": observacao
    }


def tarifa_infantil(
    idade_minima,
    idade_maxima,
    minimo,
    maximo=None
):

    return {
        "idade_minima": idade_minima,
        "idade_maxima": idade_maxima,
        "preco": faixa(minimo, maximo)
    }


# ==========================================================
# BASE DE PREÇOS
# ==========================================================

PRECOS_DESTINOS = {

    # ======================================================
    # GRAMADO
    # ======================================================

    "gramado": {

        "nome": "Gramado",
        "estado": "Rio Grande do Sul",
        "uf": "RS",

        "imagem": "../image/destinos/gramado.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(250, 420),
            "intermediario": faixa(450, 800),
            "confortavel": faixa(800, 1620)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(80, 115),
            "intermediario": None,
            "confortavel": None

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(10, 25),
            "intermediario": None,
            "confortavel": None

        },

        "passeios": [

            passeio(
                "lago-negro",
                "Lago Negro",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "mini-mundo",
                "Mini Mundo",
                156,
                156,
                infantil=tarifa_infantil(
                    3, 15, 78, 78
                )
            ),

            passeio(
                "snowland",
                "Snowland",
                259.90,
                259.90,
                infantil=tarifa_infantil(
                    4, 17, 164.50, 164.50
                )
            ),

            passeio(
                "parque-caracol",
                "Parque do Caracol",
                114,
                114
            ),

            passeio(
                "bondinhos-aereos",
                "Bondinhos Aéreos",
                120,
                120
            ),

            passeio(
                "rua-coberta",
                "Rua Coberta",
                0,
                0,
                gratuito=True
            )

        ],

        "transfers": [

            {
                "id": "transfer-privativo",
                "nome": "Transfer privativo ida e volta",
                "preco": faixa(699, 699),
                "unidade": "veiculo",
                "capacidade": 4,
                "trechos_incluidos": 2
            }

        ],

        "taxas": [],

        "fontes_referencia": [
            "Maro",
            "Gramado RS",
            "Guia Gramado",
            "Quanto Custa Gramado",
            "Dstour"
        ]

    },


    # ======================================================
    # PORTO DE GALINHAS
    # ======================================================

    "porto-de-galinhas": {

        "nome": "Porto de Galinhas",
        "estado": "Pernambuco",
        "uf": "PE",

        "imagem": "../image/destinos/porto-de-galinhas.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(220, 330),
            "intermediario": faixa(350, 520),
            "confortavel": faixa(1200, 3000)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(55, 85),
            "intermediario": faixa(140, 140),
            "confortavel": None

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(10, 15),
            "intermediario": None,
            "confortavel": None

        },

        "passeios": [

            passeio(
                "piscinas-naturais",
                "Passeio de jangada",
                60,
                69
            ),

            passeio(
                "buggy",
                "Passeio de buggy",
                350,
                550,
                unidade="veiculo",
                capacidade=4
            ),

            passeio(
                "praia-muro-alto",
                "Praia de Muro Alto",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "praia-maracaipe",
                "Praia de Maracaípe",
                0,
                0,
                gratuito=True
            )

        ],

        "transfers": [

            {
                "id": "onibus-aeroporto",
                "nome": "Ônibus saindo do aeroporto",
                "preco": faixa(25, 25),
                "unidade": "pessoa",
                "trechos_incluidos": 1
            },

            {
                "id": "aplicativo-aeroporto",
                "nome": "Transporte por aplicativo",
                "preco": faixa(120, 120),
                "unidade": "veiculo",
                "capacidade": 4,
                "trechos_incluidos": 1
            }

        ],

        "taxas": [],

        "fontes_referencia": [
            "Maro",
            "Brasil Viagem",
            "Tripvelio"
        ]

    },


    # ======================================================
    # SALVADOR
    # ======================================================

    "salvador": {

        "nome": "Salvador",
        "estado": "Bahia",
        "uf": "BA",

        "imagem": "../image/destinos/salvador.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(200, 400),
            "intermediario": faixa(400, 800),
            "confortavel": faixa(800, 1500)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(40, 70),
            "intermediario": faixa(80, 140),
            "confortavel": faixa(130, 220)

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(10, 20),
            "intermediario": faixa(25, 50),
            "confortavel": faixa(50, 90)

        },

        "passeios": [

            passeio(
                "pelourinho",
                "Pelourinho",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "porto-barra",
                "Praia do Porto da Barra",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "museu-nautico",
                "Museu Náutico da Bahia",
                25,
                25
            ),

            passeio(
                "casa-rio-vermelho",
                "Casa do Rio Vermelho",
                20,
                20
            ),

            passeio(
                "projeto-tamar",
                "Projeto Tamar - Praia do Forte",
                54,
                54,
                observacao=(
                    "Transporte até Praia do Forte "
                    "não incluído."
                )
            ),

            passeio(
                "escuna",
                "Passeio de escuna",
                100,
                200
            )

        ],

        "transfers": [],

        "taxas": [],

        "fontes_referencia": [
            "Brasil Viagem",
            "TripMundão",
            "Tripvelio",
            "Maro"
        ]

    },


    # ======================================================
    # RIO DE JANEIRO
    # ======================================================

    "rio-de-janeiro": {

        "nome": "Rio de Janeiro",
        "estado": "Rio de Janeiro",
        "uf": "RJ",

        "imagem": "../image/destinos/rio-de-janeiro.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(150, 300),
            "intermediario": faixa(350, 700),
            "confortavel": faixa(900)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(70, 110),
            "intermediario": faixa(150, 250),
            "confortavel": faixa(300)

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(20, 40),
            "intermediario": faixa(60, 100),
            "confortavel": faixa(150)

        },

        "passeios": [

            passeio(
                "cristo-redentor",
                "Cristo Redentor",
                85,
                140
            ),

            passeio(
                "pao-de-acucar",
                "Bondinho do Pão de Açúcar",
                180,
                220
            ),

            passeio(
                "copacabana",
                "Praia de Copacabana",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "ipanema",
                "Praia de Ipanema",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "escadaria-selaron",
                "Escadaria Selarón",
                0,
                0,
                gratuito=True
            )

        ],

        "transfers": [],

        "taxas": [],

        "fontes_referencia": [
            "Brasil Viagem"
        ]

    },


    # ======================================================
    # FOZ DO IGUAÇU
    # ======================================================

    "foz-do-iguacu": {

        "nome": "Foz do Iguaçu",
        "estado": "Paraná",
        "uf": "PR",

        "imagem": "../image/destinos/foz-do-iguacu.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(290, 440),
            "intermediario": faixa(500, 670),
            "confortavel": faixa(820, 1170)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(70, 105),
            "intermediario": faixa(120, 170),
            "confortavel": faixa(170, 340)

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(10, 20),
            "intermediario": faixa(25, 40),
            "confortavel": faixa(30, 80)

        },

        "passeios": [

            passeio(
                "cataratas",
                "Cataratas do Iguaçu",
                134,
                134,
                observacao="Tarifa Brasil/Mercosul."
            ),

            passeio(
                "parque-aves",
                "Parque das Aves",
                120,
                120
            ),

            passeio(
                "itaipu",
                "Itaipu Panorâmica",
                66,
                66
            ),

            passeio(
                "marco-fronteiras",
                "Marco das Três Fronteiras",
                73.50,
                73.50
            ),

            passeio(
                "macuco-safari",
                "Macuco Safari",
                384,
                384
            )

        ],

        "transfers": [],

        "taxas": [],

        "fontes_referencia": [
            "Maro",
            "Guia 3"
        ]

    },


    # ======================================================
    # MARAGOGI
    # ======================================================

    "maragogi": {

        "nome": "Maragogi",
        "estado": "Alagoas",
        "uf": "AL",

        "imagem": "../image/destinos/maragogi.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(180, 350),
            "intermediario": faixa(400, 800),
            "confortavel": faixa(1200)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(80, 120),
            "intermediario": faixa(150, 250),
            "confortavel": faixa(300)

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": None,
            "intermediario": None,
            "confortavel": None

        },

        "passeios": [

            passeio(
                "piscinas-gales",
                "Piscinas naturais das Galés",
                130,
                180
            ),

            passeio(
                "lancha-privativa",
                "Passeio de lancha privativa",
                600,
                unidade="grupo",
                observacao=(
                    "Confirmar capacidade e valor "
                    "com o fornecedor."
                )
            ),

            passeio(
                "praia-antunes",
                "Praia de Antunes",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "barra-grande",
                "Praia de Barra Grande",
                0,
                0,
                gratuito=True
            )

        ],

        "transfers": [

            {
                "id": "transfer-compartilhado",
                "nome": "Transfer compartilhado",
                "preco": faixa(100, 150),
                "unidade": "pessoa",
                "trechos_incluidos": 1
            },

            {
                "id": "transfer-privativo",
                "nome": "Transfer privativo",
                "preco": faixa(450, 800),
                "unidade": "veiculo",
                "capacidade": None,
                "trechos_incluidos": 1
            }

        ],

        "taxas": [],

        "fontes_referencia": [
            "Jericar Viagens"
        ]

    },


    # ======================================================
    # LENÇÓIS MARANHENSES
    # ======================================================

    "lencois-maranhenses": {

        "nome": "Lençóis Maranhenses",
        "estado": "Maranhão",
        "uf": "MA",

        "imagem": (
            "../image/destinos/lencois-maranhenses.jpg"
        ),

        "cidade_base_referencia": "Barreirinhas",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(185, 304),
            "intermediario": None,
            "confortavel": None

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(40, 130),
            "intermediario": None,
            "confortavel": None

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": None,
            "intermediario": None,
            "confortavel": None

        },

        "passeios": [

            passeio(
                "lagoa-azul",
                "Circuito Lagoa Azul",
                120,
                155
            ),

            passeio(
                "rio-preguicas",
                "Passeio pelo Rio Preguiças",
                140,
                140
            ),

            passeio(
                "betania",
                "Passeio Betânia",
                170,
                170
            ),

            passeio(
                "parque-nacional",
                "Parque Nacional",
                0,
                0,
                gratuito=True,
                observacao=(
                    "Entrada gratuita. Deslocamentos "
                    "e serviços podem ser cobrados."
                )
            )

        ],

        "transfers": [

            {
                "id": "onibus-barreirinhas",
                "nome": "Ônibus até Barreirinhas",
                "preco": faixa(75.20, 75.20),
                "unidade": "pessoa",
                "trechos_incluidos": 1
            },

            {
                "id": "transfer-compartilhado",
                "nome": "Transfer compartilhado",
                "preco": faixa(110, 110),
                "unidade": "pessoa",
                "trechos_incluidos": 1
            }

        ],

        "taxas": [],

        "fontes_referencia": [
            "Viaja na Milha",
            "Guia Lençóis Maranhenses"
        ]

    },


    # ======================================================
    # BONITO
    # ======================================================

    "bonito": {

        "nome": "Bonito",
        "estado": "Mato Grosso do Sul",
        "uf": "MS",

        "imagem": "../image/destinos/bonito.jpg",

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(190, 280),
            "intermediario": faixa(320, 400),
            "confortavel": faixa(540, 780)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(70, 105),
            "intermediario": faixa(120, 170),
            "confortavel": faixa(170, 340)

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(10, 20),
            "intermediario": faixa(25, 40),
            "confortavel": faixa(30, 80)

        },

        "passeios": [

            passeio(
                "gruta-lago-azul",
                "Gruta do Lago Azul",
                120,
                180,
                observacao=(
                    "Valor varia conforme a temporada."
                )
            ),

            passeio(
                "rio-da-prata",
                "Flutuação no Rio da Prata",
                470,
                570,
                observacao=(
                    "Valor varia conforme a temporada."
                )
            )

        ],

        "transfers": [],

        "taxas": [

            {
                "id": "taxa-ambiental",
                "nome": "Taxa de Conservação Ambiental",
                "preco": faixa(15, 15),
                "unidade": "pessoa_dia_passeio",
                "observacao": (
                    "Confirmar regras vigentes "
                    "e possíveis isenções."
                )
            }

        ],

        "fontes_referencia": [
            "Maro",
            "Viaja na Milha",
            "Bonitour"
        ]

    },


    # ======================================================
    # CAMPOS DO JORDÃO
    # ======================================================

    "campos-do-jordao": {

        "nome": "Campos do Jordão",
        "estado": "São Paulo",
        "uf": "SP",

        "imagem": (
            "../image/destinos/campos-do-jordao.jpg"
        ),

        "hospedagem": {

            "unidade": "quarto_noite",
            "capacidade_referencia": 2,

            "economico": faixa(250, 400),
            "intermediario": faixa(400, 800),
            "confortavel": faixa(800)

        },

        "alimentacao": {

            "unidade": "pessoa_dia",

            "economico": faixa(80, 120),
            "intermediario": faixa(130, 200),
            "confortavel": faixa(200, 350)

        },

        "transporte": {

            "unidade": "pessoa_dia",

            "economico": faixa(10, 20),
            "intermediario": faixa(25, 50),
            "confortavel": faixa(50, 100)

        },

        "passeios": [

            passeio(
                "amantikir",
                "Parque Amantikir",
                100,
                100
            ),

            passeio(
                "horto-florestal",
                "Horto Florestal",
                27,
                27
            ),

            passeio(
                "teleferico",
                "Teleférico",
                99,
                99
            ),

            passeio(
                "ducha-prata",
                "Ducha de Prata",
                0,
                0,
                gratuito=True
            ),

            passeio(
                "palacio-boa-vista",
                "Palácio Boa Vista",
                0,
                0,
                gratuito=True
            )

        ],

        "transfers": [],

        "taxas": [],

        "fontes_referencia": [
            "Procon-SP",
            "TripMundão",
            "Viaja na Milha",
            "C6 Bank"
        ]

    }

}

# ==========================================================
# DESCRIÇÕES DOS PASSEIOS DE TODOS OS DESTINOS
# ==========================================================

DESCRICOES_PASSEIOS = {

    "gramado": {

        "lago-negro": (
            "Lago cercado por jardins e árvores, ideal para "
            "caminhadas, fotografias e passeios de pedalinho."
        ),

        "mini-mundo": (
            "Parque ao ar livre com réplicas em miniatura "
            "de construções famosas de diferentes países."
        ),

        "snowland": (
            "Parque de neve coberto com atividades como "
            "patinação no gelo, esqui e snowboard."
        ),

        "parque-caracol": (
            "Parque natural em Canela com trilhas, mirantes "
            "e vista para a famosa Cascata do Caracol."
        ),

        "bondinhos-aereos": (
            "Passeio de teleférico com vista panorâmica "
            "da Cascata do Caracol e da natureza da região."
        ),

        "rua-coberta": (
            "Espaço turístico no centro de Gramado com "
            "restaurantes, cafeterias, lojas e eventos."
        )

    },

    "porto-de-galinhas": {

        "piscinas-naturais": (
            "Passeio de jangada até as piscinas naturais "
            "formadas pelos recifes durante a maré baixa."
        ),

        "buggy": (
            "Passeio em veículo aberto para conhecer "
            "diferentes praias e paisagens do litoral."
        ),

        "praia-muro-alto": (
            "Praia protegida por uma barreira de arrecifes, "
            "com águas tranquilas e piscinas naturais."
        ),

        "praia-maracaipe": (
            "Praia conhecida pelas ondas, pelos coqueiros "
            "e pelas paisagens naturais do litoral."
        )

    },

    "salvador": {

        "pelourinho": (
            "Centro histórico com construções coloniais, "
            "igrejas, manifestações culturais e artesanato."
        ),

        "porto-barra": (
            "Praia urbana de águas geralmente tranquilas, "
            "conhecida pelo banho de mar e pelo pôr do sol."
        ),

        "museu-nautico": (
            "Museu localizado no Farol da Barra, com "
            "exposições sobre navegação e história marítima."
        ),

        "casa-rio-vermelho": (
            "Antiga residência de Jorge Amado e Zélia Gattai, "
            "transformada em espaço cultural e memorial."
        ),

        "projeto-tamar": (
            "Centro de visitação na Praia do Forte dedicado "
            "à conservação e ao conhecimento das tartarugas marinhas."
        ),

        "escuna": (
            "Passeio de barco pela Baía de Todos-os-Santos, "
            "com paisagens marítimas e possíveis paradas em ilhas."
        )

    },

    "rio-de-janeiro": {

        "cristo-redentor": (
            "Visita ao monumento localizado no Corcovado, "
            "com vista panorâmica da cidade do Rio de Janeiro."
        ),

        "pao-de-acucar": (
            "Passeio de bondinho entre o Morro da Urca "
            "e o Pão de Açúcar, com vistas da cidade e do mar."
        ),

        "copacabana": (
            "Praia famosa pelo calçadão, pela extensa faixa "
            "de areia e pelas atividades à beira-mar."
        ),

        "ipanema": (
            "Praia conhecida pelas paisagens, pelo ambiente "
            "movimentado e pelo pôr do sol no Arpoador."
        ),

        "escadaria-selaron": (
            "Escadaria artística decorada com azulejos "
            "coloridos, localizada entre a Lapa e Santa Teresa."
        )

    },

    "foz-do-iguacu": {

        "cataratas": (
            "Visita ao Parque Nacional do Iguaçu, com "
            "trilhas e mirantes para as famosas quedas-d'água."
        ),

        "parque-aves": (
            "Parque dedicado à conservação de aves da "
            "Mata Atlântica, com viveiros e contato com a natureza."
        ),

        "itaipu": (
            "Visita panorâmica à usina hidrelétrica de Itaipu, "
            "com vistas da barragem e informações sobre sua história."
        ),

        "marco-fronteiras": (
            "Complexo turístico com vista para a região "
            "de encontro entre Brasil, Argentina e Paraguai."
        ),

        "macuco-safari": (
            "Passeio de aventura pela natureza que inclui "
            "navegação próxima às Cataratas do Iguaçu."
        )

    },

    "maragogi": {

        "piscinas-gales": (
            "Passeio de embarcação até piscinas naturais "
            "de águas cristalinas, acessíveis conforme a maré."
        ),

        "lancha-privativa": (
            "Passeio de lancha reservado para o próprio grupo, "
            "com roteiro definido conforme o serviço contratado."
        ),

        "praia-antunes": (
            "Praia conhecida pelas águas claras, areia branca "
            "e coqueiros ao longo da orla."
        ),

        "barra-grande": (
            "Praia famosa pelas águas rasas e pelo Caminho "
            "de Moisés, banco de areia visível em marés favoráveis."
        )

    },

    "lencois-maranhenses": {

        "lagoa-azul": (
            "Circuito pelas dunas e lagoas naturais dos "
            "Lençóis Maranhenses, com caminhadas e banhos "
            "quando as lagoas estão cheias."
        ),

        "rio-preguicas": (
            "Passeio de barco pelo Rio Preguiças, com "
            "paisagens naturais e possíveis paradas em comunidades."
        ),

        "betania": (
            "Passeio pela região de Betânia, em Santo Amaro, "
            "com dunas, lagoas e paisagens naturais."
        ),

        "parque-nacional": (
            "Área de conservação conhecida pelas extensas "
            "dunas de areia branca e lagoas sazonais."
        )

    },

    "bonito": {

        "gruta-lago-azul": (
            "Visita guiada a uma caverna com formações "
            "rochosas e um lago de coloração azul intensa."
        ),

        "rio-da-prata": (
            "Atividade de flutuação em águas cristalinas, "
            "com observação de peixes e da vegetação aquática."
        )

    },

    "campos-do-jordao": {

        "amantikir": (
            "Parque com jardins inspirados em diferentes "
            "países, labirintos e paisagens da Serra da Mantiqueira."
        ),

        "horto-florestal": (
            "Parque natural com trilhas, araucárias, "
            "áreas verdes e atividades ao ar livre."
        ),

        "teleferico": (
            "Passeio de teleférico entre a região do "
            "Capivari e o Morro do Elefante, com vista da cidade."
        ),

        "ducha-prata": (
            "Complexo de quedas-d'água artificiais com "
            "passarelas, espaços para fotografias e comércio local."
        ),

        "palacio-boa-vista": (
            "Residência oficial de inverno do governo paulista, "
            "com arquitetura histórica e acervo artístico."
        )

    }

}


# ==========================================================
# INTEGRAR DESCRIÇÕES À BASE DE PREÇOS
# ==========================================================

for slug_destino, dados_destino in PRECOS_DESTINOS.items():

    descricoes = DESCRICOES_PASSEIOS.get(
        slug_destino,
        {}
    )

    for item_passeio in dados_destino["passeios"]:

        item_passeio["descricao"] = descricoes.get(
            item_passeio["id"],
            ""
        )
# ==========================================================
# METADADOS E AVISOS
# ==========================================================

for slug, destino in PRECOS_DESTINOS.items():

    destino["slug"] = slug

    destino["moeda"] = MOEDA

    destino["data_referencia"] = DATA_REFERENCIA

    destino["status_verificacao"] = "preliminar"

    destino["aviso"] = (
        "Os valores apresentados são referências "
        "para planejamento financeiro e podem variar "
        "conforme a temporada, disponibilidade, "
        "idade dos viajantes e fornecedores. "
        "Não representam uma cotação em tempo real."
    )

    destino["passagens"] = {
        "unidade": "valor_total",
        "preco": None,
        "informado_pelo_usuario": True
    }

    destino["relatos_reais"] = []

    destino["permite_hospedagem_gratuita"] = True

    destino["permite_alimentacao_inclusa"] = True

    destino["permite_valores_personalizados"] = True

# ==========================================================
# TRIPINSIGHT - ATUALIZAÇÃO CENTRALIZADA DAS REFERÊNCIAS
# ==========================================================

def fonte_preco(nome, url, observacao, data_publicacao=None):

    return {
        "nome": nome,
        "url": url,
        "observacao": observacao,
        "data_consulta": "2026-12-09",
        "data_publicacao": data_publicacao
    }


# ==========================================================
# FONTES CONSULTADAS DOS NOVE DESTINOS
# ==========================================================

FONTES_DESTINOS = {

    "gramado": [

        fonte_preco(
            "Maro - Quanto custa viajar para Gramado",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/gramado/",
            "Referências de hospedagem, alimentação, "
            "transporte e atrações turísticas."
        ),

        fonte_preco(
            "Ouviram - Turismo no Brasil",
            "https://ouviram.com.br/turismo/lugares-para-viajar-no-brasil",
            "Referência secundária dos ingressos do Mini Mundo."
        )

    ],

    "porto-de-galinhas": [

        fonte_preco(
            "Maro - Quanto custa viajar para Porto de Galinhas",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/porto-de-galinhas/",
            "Estimativas de hospedagem, alimentação, transporte, "
            "jangadas, buggy e deslocamentos do aeroporto."
        )

    ],

    "salvador": [

        fonte_preco(
            "Maro - Quanto custa viajar para Salvador",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/salvador/",
            "Referências gerais de custos turísticos "
            "e opções de atrações gratuitas."
        )

    ],

    "rio-de-janeiro": [

        fonte_preco(
            "Maro - Quanto custa viajar para o Rio de Janeiro",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/rio-de-janeiro/",
            "Estimativas gerais de despesas turísticas."
        ),

        fonte_preco(
            "Maro - Calculadora de custos de viagem",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/",
            "Referência do ingresso adulto do Trem do Corcovado."
        )

    ],

    "foz-do-iguacu": [

        fonte_preco(
            "Maro - Quanto custa viajar para Foz do Iguaçu",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/foz-do-iguacu/",
            "Referências de hospedagem, alimentação, transporte "
            "e ingressos das principais atrações."
        )

    ],

    "maragogi": [

        fonte_preco(
            "Destinos Definitivos - Roteiro de quatro dias",
            "https://destinosdefinitivos.com.br/roteiro-4-dias-maragogi-barato/",
            "Estimativas de alimentação, piscinas naturais, "
            "buggy e deslocamentos econômicos.",
            "2026-10-09"
        )

    ],

    "lencois-maranhenses": [

        fonte_preco(
            "Viaja na Milha - Lençóis Maranhenses",
            "https://viajanamilha.com.br/turistometro/lencois-maranhenses",
            "Referências de pousadas, transfers e passeios "
            "consultados em novembro de 2026."
        ),

        fonte_preco(
            "Guia Lençóis Maranhenses",
            "https://visitelencoismaranhenses.com.br/quanto-custa/",
            "Informações sobre custos, deslocamentos "
            "e acesso ao Parque Nacional."
        ),

        fonte_preco(
            "Tripvelio - Quanto custa viajar",
            "https://tripvelio.com/roteiros/lencois-maranhenses/quanto-custa/",
            "Referências complementares de orçamento "
            "por estilo de viagem."
        )

    ],

    "bonito": [

        fonte_preco(
            "Maro - Quanto custa viajar para Bonito",
            "https://www.marotecnologia.com.br/ferramentas/quanto-custa-viajar/bonito/",
            "Referências de hospedagem, alimentação, transporte, "
            "flutuações e taxa ambiental."
        )

    ],

    "campos-do-jordao": [

        fonte_preco(
            "Procon-SP - Pesquisa de preços de inverno",
            "https://www.procon.sp.gov.br/precos-de-hospedagem-e-alimentacao-em-campos-do-jordao-sao-roque-e-serra-negra-procon-sp-divulga-pesquisa-para-auxiliar-o-consumidor-a-planejar-suas-ferias-em-alguns-destinos-de-inverno/",
            "Pesquisa oficial de hospedagem e alimentação "
            "realizada para a temporada de inverno de 2026.",
            "2026-07-03"
        ),

        fonte_preco(
            "Procon-SP - Relatório completo",
            "https://www.procon.sp.gov.br/wp-content/uploads/2026/07/Relatorio-Projeto-Inverno-2026.pdf",
            "Relatório da pesquisa de preços disponibilizado "
            "pelo Procon-SP."
        )

    ]

}


# ==========================================================
# ATUALIZAR REFERÊNCIAS DOS DESTINOS
# ==========================================================

for slug_fonte, lista_fontes in FONTES_DESTINOS.items():

    if slug_fonte not in PRECOS_DESTINOS:
        continue

    PRECOS_DESTINOS[slug_fonte]["fontes_referencia"] = (
        deepcopy(lista_fontes)
    )

    PRECOS_DESTINOS[slug_fonte]["data_referencia"] = (
        DATA_REFERENCIA
    )

    PRECOS_DESTINOS[slug_fonte]["status_verificacao"] = (
        "preliminar"
    )

    PRECOS_DESTINOS[slug_fonte]["aviso"] = (
        "Valores estimados com referências públicas. "
        "Alguns preços ainda precisam de confirmação. "
        "Consulte os fornecedores antes de reservar."
    )


# ==========================================================
# FUNÇÕES PARA ATUALIZAÇÃO DOS VALORES
# ==========================================================

def atualizar_faixa_destino(
    slug,
    categoria,
    estilo,
    minimo,
    maximo=None
):

    destino = PRECOS_DESTINOS.get(slug)

    if destino is None:
        return

    if categoria not in destino:
        return

    destino[categoria][estilo] = faixa(
        minimo,
        maximo
    )


def atualizar_preco_passeio(
    slug,
    passeio_id,
    minimo,
    maximo=None,
    observacao=None
):

    destino = PRECOS_DESTINOS.get(slug)

    if destino is None:
        return

    for item in destino["passeios"]:

        if item["id"] != passeio_id:
            continue

        item["preco"] = faixa(
            minimo,
            maximo
        )

        if observacao is not None:
            item["observacao"] = observacao

        break


def atualizar_observacao_passeio(
    slug,
    passeio_id,
    observacao
):

    destino = PRECOS_DESTINOS.get(slug)

    if destino is None:
        return

    for item in destino["passeios"]:

        if item["id"] == passeio_id:

            item["observacao"] = observacao

            break


# ==========================================================
# GRAMADO
# ==========================================================

atualizar_observacao_passeio(
    "gramado",
    "mini-mundo",
    "Referência de ingresso adulto de R$ 156,00. "
    "Tarifa infantil sujeita às regras da atração."
)

atualizar_observacao_passeio(
    "gramado",
    "snowland",
    "Estimativa preliminar. O preço depende da data "
    "selecionada e das atividades contratadas."
)

atualizar_observacao_passeio(
    "gramado",
    "parque-caracol",
    "Valor preliminar. Confirmar ingresso "
    "e condições de visitação."
)

atualizar_observacao_passeio(
    "gramado",
    "bondinhos-aereos",
    "Valor preliminar. Confirmar tarifas "
    "e possíveis descontos."
)


# ==========================================================
# PORTO DE GALINHAS
# ==========================================================

atualizar_faixa_destino(
    "porto-de-galinhas",
    "hospedagem",
    "confortavel",
    1020,
    1820
)

atualizar_faixa_destino(
    "porto-de-galinhas",
    "alimentacao",
    "intermediario",
    125,
    190
)

atualizar_faixa_destino(
    "porto-de-galinhas",
    "alimentacao",
    "confortavel",
    190,
    380
)

atualizar_faixa_destino(
    "porto-de-galinhas",
    "transporte",
    "intermediario",
    20,
    30
)

atualizar_faixa_destino(
    "porto-de-galinhas",
    "transporte",
    "confortavel",
    20,
    65
)

atualizar_preco_passeio(
    "porto-de-galinhas",
    "piscinas-naturais",
    60,
    65,
    "Referência por adulto. Passeio condicionado "
    "à maré e às condições climáticas."
)

atualizar_observacao_passeio(
    "porto-de-galinhas",
    "buggy",
    "Referência pesquisada de aproximadamente R$ 450 "
    "por veículo para até quatro pessoas. "
    "O roteiro contratado pode alterar o preço."
)


# ==========================================================
# SALVADOR
# ==========================================================

atualizar_observacao_passeio(
    "salvador",
    "museu-nautico",
    "Estimativa preliminar de ingresso. "
    "Confirmar tarifas vigentes."
)

atualizar_observacao_passeio(
    "salvador",
    "casa-rio-vermelho",
    "Existem referências de visitação gratuita "
    "às quartas-feiras. Confirmar a programação atual."
)

atualizar_observacao_passeio(
    "salvador",
    "projeto-tamar",
    "Valor preliminar do ingresso. "
    "Transporte até Praia do Forte não incluído."
)

atualizar_observacao_passeio(
    "salvador",
    "escuna",
    "Estimativa por pessoa. O preço depende do "
    "roteiro, embarcação e serviços incluídos."
)


# ==========================================================
# RIO DE JANEIRO
# ==========================================================

atualizar_observacao_passeio(
    "rio-de-janeiro",
    "cristo-redentor",
    "Referência de R$ 139,00 para adulto no Trem "
    "do Corcovado em novembro de 2026. "
    "Outras formas de acesso possuem preços diferentes."
)

atualizar_observacao_passeio(
    "rio-de-janeiro",
    "pao-de-acucar",
    "Estimativa preliminar. Ingressos podem variar "
    "conforme a modalidade e a data."
)


# ==========================================================
# FOZ DO IGUAÇU
# ==========================================================

atualizar_preco_passeio(
    "foz-do-iguacu",
    "cataratas",
    118,
    134,
    "Faixa de referência para visitantes brasileiros "
    "e do Mercosul. Estacionamento não incluído."
)

atualizar_observacao_passeio(
    "foz-do-iguacu",
    "parque-aves",
    "Referência anterior de R$ 110 válida até "
    "30/11/2026. O valor atual precisa de confirmação."
)

atualizar_preco_passeio(
    "foz-do-iguacu",
    "itaipu",
    63,
    63,
    "Referência de ingresso inteiro "
    "para a visita panorâmica."
)

atualizar_preco_passeio(
    "foz-do-iguacu",
    "marco-fronteiras",
    70.50,
    73.50,
    "Faixa de referência. Confirmar preço "
    "e descontos na data da visita."
)

atualizar_observacao_passeio(
    "foz-do-iguacu",
    "macuco-safari",
    "Estimativa preliminar. Confirmar modalidade "
    "do passeio e serviços incluídos."
)


# ==========================================================
# MARAGOGI
# ==========================================================

atualizar_preco_passeio(
    "maragogi",
    "piscinas-gales",
    80,
    180,
    "Faixa indicativa de passeios às piscinas naturais. "
    "O preço específico das Galés depende do operador, "
    "embarcação, roteiro e condições da maré."
)

atualizar_observacao_passeio(
    "maragogi",
    "lancha-privativa",
    "Valor inicial preliminar por grupo. "
    "Confirmar capacidade, roteiro e preço total "
    "com o fornecedor."
)


# ==========================================================
# LENÇÓIS MARANHENSES
# ==========================================================

atualizar_faixa_destino(
    "lencois-maranhenses",
    "hospedagem",
    "economico",
    185,
    304
)

atualizar_preco_passeio(
    "lencois-maranhenses",
    "lagoa-azul",
    120,
    155,
    "Referência de novembro de 2026 para passeio "
    "em veículo 4x4. As condições das lagoas "
    "dependem da época do ano."
)

atualizar_preco_passeio(
    "lencois-maranhenses",
    "rio-preguicas",
    140,
    140,
    "Referência por adulto. "
    "Alimentação durante o passeio não incluída."
)

atualizar_observacao_passeio(
    "lencois-maranhenses",
    "betania",
    "Estimativa preliminar de passeio na região "
    "de Santo Amaro. O deslocamento desde "
    "Barreirinhas pode ser cobrado separadamente."
)

atualizar_observacao_passeio(
    "lencois-maranhenses",
    "parque-nacional",
    "O Parque Nacional não cobra ingresso. "
    "Transportes e serviços de operadores "
    "credenciados podem ser cobrados."
)


# ==========================================================
# BONITO
# ==========================================================

atualizar_observacao_passeio(
    "bonito",
    "gruta-lago-azul",
    "Faixa histórica de R$ 120 a R$ 180, "
    "referente à tabela válida até 30/06/2026. "
    "Confirmar a tarifa atual."
)

atualizar_preco_passeio(
    "bonito",
    "rio-da-prata",
    470,
    570,
    "Referência de R$ 470 na baixa temporada "
    "e R$ 570 na alta temporada, para adultos, "
    "com validade informada até 31/12/2026."
)

for taxa_bonito in PRECOS_DESTINOS["bonito"]["taxas"]:

    if taxa_bonito["id"] == "taxa-ambiental":

        taxa_bonito["observacao"] = (
            "Referência de R$ 15 por pessoa por dia. "
            "Existem isenções. Confirmar as regras "
            "vigentes e a idade dos viajantes antes "
            "de efetuar o pagamento."
        )


# ==========================================================
# CAMPOS DO JORDÃO
# ==========================================================

atualizar_observacao_passeio(
    "campos-do-jordao",
    "amantikir",
    "Estimativa preliminar de ingresso. "
    "Confirmar tarifas e descontos."
)

atualizar_observacao_passeio(
    "campos-do-jordao",
    "horto-florestal",
    "Estimativa preliminar de entrada. "
    "Atividades adicionais podem ser cobradas."
)

atualizar_observacao_passeio(
    "campos-do-jordao",
    "teleferico",
    "Estimativa preliminar. O valor depende "
    "da modalidade de transporte selecionada."
)

atualizar_observacao_passeio(
    "campos-do-jordao",
    "palacio-boa-vista",
    "Visitação sujeita ao calendário, "
    "disponibilidade e regras do local."
)


# ==========================================================
# INFORMAÇÕES COMPLEMENTARES SOBRE OS PREÇOS
# ==========================================================

AVISOS_DESTINOS = {

    "gramado": (
        "Os ingressos dos parques podem variar "
        "conforme a data e a idade dos visitantes."
    ),

    "porto-de-galinhas": (
        "Os passeios marítimos dependem da maré. "
        "Resorts e serviços all-inclusive podem "
        "alterar os gastos com alimentação."
    ),

    "salvador": (
        "Alguns espaços culturais oferecem gratuidade "
        "em determinados dias."
    ),

    "rio-de-janeiro": (
        "Os valores das atrações variam conforme "
        "a modalidade de ingresso e transporte."
    ),

    "foz-do-iguacu": (
        "A estimativa considera principalmente "
        "as atrações do lado brasileiro."
    ),

    "maragogi": (
        "Os passeios às piscinas naturais dependem "
        "da maré e do operador contratado."
    ),

    "lencois-maranhenses": (
        "A hospedagem considera Barreirinhas como "
        "cidade-base. Os preços variam conforme "
        "a temporada e a região escolhida."
    ),

    "bonito": (
        "Os passeios variam entre alta e baixa temporada. "
        "Transfers e taxas ambientais exigem atenção."
    ),

    "campos-do-jordao": (
        "A pesquisa do Procon-SP encontrou médias de "
        "R$ 1.139,80 em hotéis e R$ 772,80 em pousadas "
        "para casal no período de inverno pesquisado. "
        "Essas médias não representam todas as temporadas."
    )

}


for slug_aviso, texto_aviso in AVISOS_DESTINOS.items():

    if slug_aviso in PRECOS_DESTINOS:

        PRECOS_DESTINOS[slug_aviso]["aviso"] = (
            "Valores estimados, sujeitos a alterações. "
            + texto_aviso
        )


# ==========================================================
# AVISO PADRÃO DOS PASSEIOS GRATUITOS
# ==========================================================

for dados_destino in PRECOS_DESTINOS.values():

    for item_passeio in dados_destino["passeios"]:

        if (
            item_passeio["gratuito"]
            and not item_passeio.get("observacao")
        ):

            item_passeio["observacao"] = (
                "Acesso gratuito. Alimentação, estacionamento, "
                "equipamentos e serviços adicionais "
                "podem ser cobrados."
            )

# ==========================================================
# CONSULTAR TODOS OS DESTINOS
# ==========================================================

def listar_precos_destinos():

    return deepcopy(PRECOS_DESTINOS)


# ==========================================================
# CONSULTAR UM DESTINO ESPECÍFICO
# ==========================================================

def obter_precos_destino(slug):

    if not isinstance(slug, str):
        return None

    slug = slug.strip().lower()

    destino = PRECOS_DESTINOS.get(slug)

    if destino is None:
        return None

    return deepcopy(destino)


# ==========================================================
# VERIFICAR SE UM DESTINO EXISTE
# ==========================================================

def destino_possui_estimativa(slug):

    if not isinstance(slug, str):
        return False

    return slug.strip().lower() in PRECOS_DESTINOS


# ==========================================================
# CONSULTAR UM PASSEIO
# ==========================================================

def obter_passeio_destino(slug, passeio_id):

    destino = obter_precos_destino(slug)

    if destino is None:
        return None

    for item in destino["passeios"]:

        if item["id"] == passeio_id:
            return deepcopy(item)

    return None


# ==========================================================
# CONSULTAR UM TRANSFER
# ==========================================================

def obter_transfer_destino(slug, transfer_id):

    destino = obter_precos_destino(slug)

    if destino is None:
        return None

    for item in destino["transfers"]:

        if item["id"] == transfer_id:
            return deepcopy(item)

    return None


# Novos destinos: hipóteses de simulação, não preços pesquisados.
PRECOS_DESTINOS['sao-paulo'] = {"slug": 'sao-paulo', "nome": 'São Paulo', "estado": 'São Paulo', "uf": 'SP', "imagem": "../image/destinos/sao-paulo.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(180,320), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(65,110), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(15,35), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['florianopolis'] = {"slug": 'florianopolis', "nome": 'Florianópolis', "estado": 'Santa Catarina', "uf": 'SC', "imagem": "../image/destinos/florianopolis.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(180,350), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(70,120), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(20,50), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['fortaleza'] = {"slug": 'fortaleza', "nome": 'Fortaleza', "estado": 'Ceará', "uf": 'CE', "imagem": "../image/destinos/fortaleza.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(150,300), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(60,105), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(15,40), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['natal'] = {"slug": 'natal', "nome": 'Natal', "estado": 'Rio Grande do Norte', "uf": 'RN', "imagem": "../image/destinos/natal.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(150,300), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(60,105), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(20,45), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['recife-e-olinda'] = {"slug": 'recife-e-olinda', "nome": 'Recife e Olinda', "estado": 'Pernambuco', "uf": 'PE', "imagem": "../image/destinos/recife-e-olinda.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(160,320), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(65,110), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(15,40), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['brasilia'] = {"slug": 'brasilia', "nome": 'Brasília', "estado": 'Distrito Federal', "uf": 'DF', "imagem": "../image/destinos/brasilia.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(180,340), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(70,120), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(20,45), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['buzios'] = {"slug": 'buzios', "nome": 'Búzios', "estado": 'Rio de Janeiro', "uf": 'RJ', "imagem": "../image/destinos/buzios.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(200,400), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(75,130), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(20,50), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}
PRECOS_DESTINOS['manaus'] = {"slug": 'manaus', "nome": 'Manaus', "estado": 'Amazonas', "uf": 'AM', "imagem": "../image/destinos/manaus.jpg", "moeda": MOEDA, "data_referencia": DATA_REFERENCIA, "status_verificacao": "preliminar", "hospedagem": {"unidade": "quarto_noite", "capacidade_referencia": 2, "economico": faixa(160,320), "intermediario": None, "confortavel": None}, "alimentacao": {"unidade": "pessoa_dia", "economico": faixa(65,115), "intermediario": None, "confortavel": None}, "transporte": {"unidade": "pessoa_dia", "economico": faixa(20,45), "intermediario": None, "confortavel": None}, "passeios": [], "transfers": [], "taxas": [], "passagens": {"unidade": "valor_total", "preco": None, "informado_pelo_usuario": True}, "fontes_referencia": [], "relatos_reais": [], "permite_hospedagem_gratuita": True, "permite_alimentacao_inclusa": True, "permite_valores_personalizados": True, "aviso": "Simulação com hipóteses não verificadas, sem cotação ou relatos reais. Informe preços de ingressos, passagens e outros gastos manualmente."}

# ==========================================================
# PASSEIOS DOS OITO NOVOS DESTINOS
# ==========================================================

NOVOS_PASSEIOS = {

    # ======================================================
    # SÃO PAULO
    # ======================================================

    "sao-paulo": [
        (
            "masp",
            "MASP",
            85, 85,
            "Museu de arte localizado na Avenida Paulista.",
            "https://masp.com.br/pt-br/visite",
            "Possui períodos de visitação gratuita. Confirmar programação."
        ),
        (
            "aquario",
            "Aquário de São Paulo",
            300, 300,
            "Aquário com animais de diferentes ecossistemas.",
            "https://aquariodesp.com.br/site/preco-e-horarios/",
            "Ingresso integral. Atividades extras não incluídas."
        ),
        (
            "ibirapuera",
            "Parque Ibirapuera",
            0, 0,
            "Parque urbano com lagos, jardins e áreas verdes.",
            "",
            "Entrada gratuita. Serviços adicionais podem ser cobrados."
        ),
        (
            "pinacoteca",
            "Pinacoteca",
            40, 40,
            "Museu dedicado à arte brasileira.",
            "https://pinacoteca.org.br/visita/ingresso/",
            "Possui dias gratuitos. Compra online pode incluir taxa."
        ),
        (
            "museu-futebol",
            "Museu do Futebol",
            25, 25,
            "Exposições interativas sobre a história do futebol.",
            "https://museudofutebol.org.br/horarios-e-ingressos/",
            "Confirmar dias gratuitos e descontos."
        )
    ],

    # ======================================================
    # FLORIANÓPOLIS
    # ======================================================

    "florianopolis": [
        (
            "ilha-campeche",
            "Ilha do Campeche - Travessia",
            250, 380,
            "Travessia de barco até a Ilha do Campeche.",
            "https://discoverflorianopolis.org/ilha-do-campeche/",
            "Valor varia conforme temporada e operador. Verificar autorização de acesso."
        ),
        (
            "joaquina",
            "Praia da Joaquina",
            0, 0,
            "Praia conhecida pelas dunas e pela prática de surfe.",
            "",
            "Acesso gratuito. Aluguel de equipamentos não incluído."
        ),
        (
            "lagoa-conceicao",
            "Lagoa da Conceição",
            0, 0,
            "Passeio pela orla, com paisagens naturais e comércio.",
            "",
            "Atividades náuticas podem ser cobradas."
        ),
        (
            "projeto-tamar",
            "Projeto Tamar",
            44, 44,
            "Centro dedicado à conservação das tartarugas marinhas.",
            "https://tamar.com.br/centros_visitantes.php?cod=8",
            "Confirmar tarifas infantis e meia-entrada."
        ),
        (
            "jurere",
            "Praia de Jurerê",
            0, 0,
            "Praia conhecida pela paisagem e estrutura turística.",
            "",
            "Acesso à praia gratuito. Clubes e serviços são pagos."
        )
    ],

    # ======================================================
    # FORTALEZA
    # ======================================================

    "fortaleza": [
        (
            "beach-park",
            "Beach Park - Aqua Park",
            250, 325,
            "Parque aquático localizado em Aquiraz, com piscinas e toboáguas.",
            "https://ingresso.beachpark.com.br/aqua-park/p",
            "Preço varia conforme a data. Transporte não incluído."
        ),
        (
            "cumbuco",
            "Praia do Cumbuco",
            0, 0,
            "Praia conhecida pelas dunas e paisagens naturais.",
            "",
            "Passeios de buggy e transporte não incluídos."
        ),
        (
            "iracema",
            "Praia de Iracema",
            0, 0,
            "Praia urbana com calçadão e espaços turísticos.",
            "",
            "Acesso gratuito."
        ),
        (
            "dragao-mar",
            "Centro Dragão do Mar - Áreas abertas",
            0, 0,
            "Complexo cultural com espaços de convivência.",
            "",
            "Museus, exposições e espetáculos podem cobrar ingresso."
        ),
        (
            "mercado-central",
            "Mercado Central de Fortaleza",
            0, 0,
            "Mercado com artesanato e produtos regionais.",
            "",
            "Entrada gratuita. Compras não incluídas."
        )
    ],

    # ======================================================
    # NATAL
    # ======================================================

    "natal": [
        (
            "genipabu",
            "Praia de Genipabu",
            0, 0,
            "Praia conhecida pelas dunas e paisagens naturais.",
            "",
            "Não inclui buggy ou acesso a áreas pagas."
        ),
        (
            "buggy-genipabu",
            "Passeio de Buggy Compartilhado",
            150, 190,
            "Circuito turístico pelo litoral norte de Natal.",
            "https://passeiosabertos.com/passeios/buggy-litoral-norte",
            "Valor por pessoa. Taxas e opcionais podem ser cobrados."
        ),
        (
            "ponta-negra",
            "Praia de Ponta Negra",
            0, 0,
            "Praia conhecida pela vista do Morro do Careca.",
            "",
            "Acesso gratuito."
        ),
        (
            "forte-reis-magos",
            "Forte dos Reis Magos - Vista externa",
            0, 0,
            "Fortificação histórica localizada próxima ao litoral.",
            "",
            "Não inclui ingresso para visitação interna."
        ),
        (
            "praia-artistas",
            "Praia dos Artistas",
            0, 0,
            "Praia urbana com paisagens e comércio local.",
            "",
            "Acesso gratuito."
        )
    ],

    # ======================================================
    # RECIFE E OLINDA
    # ======================================================

    "recife-e-olinda": [
        (
            "marco-zero",
            "Marco Zero",
            0, 0,
            "Praça histórica localizada no Recife Antigo.",
            "",
            "Acesso gratuito."
        ),
        (
            "ricardo-brennand",
            "Instituto Ricardo Brennand",
            60, 60,
            "Museu com obras de arte, esculturas e acervo histórico.",
            "https://www.institutoricardobrennand.org.br/index.php/horarioseingressos",
            "Ingresso básico. Algumas áreas podem possuir cobrança adicional."
        ),
        (
            "alto-se",
            "Alto da Sé",
            0, 0,
            "Mirante e centro histórico de Olinda.",
            "",
            "Acesso gratuito. Serviços turísticos não incluídos."
        ),
        (
            "oficina-brennand",
            "Oficina Francisco Brennand",
            50, 50,
            "Museu dedicado à arte e às obras em cerâmica.",
            "https://oficinafranciscobrennand.org.br/visite/",
            "Referência de ingresso inteiro."
        ),
        (
            "boa-viagem",
            "Praia de Boa Viagem",
            0, 0,
            "Praia urbana com extensa orla e calçadão.",
            "",
            "Respeitar os avisos de segurança marítima."
        )
    ],

    # ======================================================
    # BRASÍLIA
    # ======================================================

    "brasilia": [
        (
            "congresso",
            "Congresso Nacional - Área externa",
            0, 0,
            "Conjunto arquitetônico representativo da capital federal.",
            "",
            "Visitação interna sujeita a regras e agendamento."
        ),
        (
            "catedral",
            "Catedral Metropolitana - Área externa",
            0, 0,
            "Construção projetada por Oscar Niemeyer.",
            "",
            "Confirmar horários de visitação."
        ),
        (
            "memorial-jk",
            "Memorial JK",
            10, 10,
            "Museu dedicado à história de Juscelino Kubitschek.",
            "https://cadastro.museus.gov.br/museus/memorial-jk/",
            "Referência do cadastro público. Confirmar tarifa vigente."
        ),
        (
            "torre-tv",
            "Torre de TV - Área externa",
            0, 0,
            "Espaço turístico com praça e paisagens do Eixo Monumental.",
            "",
            "Não inclui atrações ou serviços pagos."
        ),
        (
            "pontao",
            "Pontão do Lago Sul",
            0, 0,
            "Complexo de lazer localizado às margens do Lago Paranoá.",
            "",
            "Alimentação e consumo não incluídos."
        )
    ],

    # ======================================================
    # BÚZIOS
    # ======================================================

    "buzios": [
        (
            "escuna",
            "Passeio de Escuna",
            75, 80,
            "Passeio de barco com paradas para banho e paisagens naturais.",
            "https://agenciabuzios.com.br/passeio-escuna-tradicional",
            "Taxas de embarque podem ser cobradas separadamente."
        ),
        (
            "rua-pedras",
            "Rua das Pedras",
            0, 0,
            "Rua turística com lojas, restaurantes e atrações noturnas.",
            "",
            "Acesso gratuito. Consumo não incluído."
        ),
        (
            "orla-bardot",
            "Orla Bardot",
            0, 0,
            "Caminhada à beira-mar com paisagens e esculturas.",
            "",
            "Acesso gratuito."
        ),
        (
            "joao-fernandes",
            "Praia de João Fernandes",
            0, 0,
            "Praia conhecida pelas águas geralmente tranquilas.",
            "",
            "Equipamentos e serviços não incluídos."
        ),
        (
            "geriba",
            "Praia de Geribá",
            0, 0,
            "Praia conhecida pela extensão de areia e prática de surfe.",
            "",
            "Acesso gratuito."
        )
    ],

    # ======================================================
    # MANAUS
    # ======================================================

    "manaus": [
        (
            "teatro-amazonas",
            "Teatro Amazonas",
            20, 20,
            "Visita turística ao teatro histórico de Manaus.",
            "https://teatroamazonas.com.br/horarios/",
            "Não inclui ingressos para espetáculos."
        ),
        (
            "musa",
            "Museu da Amazônia - MUSA",
            50, 50,
            "Museu localizado em uma área de floresta amazônica.",
            "https://museudaamazonia.org.br/visita/",
            "Uso de calçado fechado obrigatório."
        ),
        (
            "trilha-musa",
            "Trilha Guiada no MUSA",
            70, 70,
            "Atividade guiada pela floresta amazônica.",
            "https://museudaamazonia.org.br/visita/",
            "Confirmar agendamento e serviços incluídos."
        ),
        (
            "ponta-negra",
            "Praia da Ponta Negra",
            0, 0,
            "Complexo turístico localizado às margens do Rio Negro.",
            "",
            "Acesso gratuito. Respeitar condições de banho."
        ),
        (
            "largo-sao-sebastiao",
            "Largo de São Sebastião",
            0, 0,
            "Praça histórica localizada em frente ao Teatro Amazonas.",
            "",
            "Acesso gratuito."
        )
    ]
}


# ==========================================================
# INTEGRAR OS NOVOS PASSEIOS À BASE CENTRALIZADA
# ==========================================================

for slug, atracoes in NOVOS_PASSEIOS.items():

    destino = PRECOS_DESTINOS.get(slug)

    if destino is None:
        continue

    destino["passeios"] = []

    DESCRICOES_PASSEIOS[slug] = {}

    FONTES_DESTINOS[slug] = []

    for (
        identificador,
        nome,
        minimo,
        maximo,
        descricao,
        url,
        nota
    ) in atracoes:

        gratuito = minimo == 0 and maximo == 0

        observacao = nota or (
            "Acesso público gratuito. "
            "Serviços adicionais podem ser cobrados."
        )

        item = passeio(
            identificador,
            nome,
            minimo,
            maximo,
            unidade="pessoa",
            gratuito=gratuito,
            observacao=observacao
        )

        item["descricao"] = descricao

        destino["passeios"].append(item)

        DESCRICOES_PASSEIOS[slug][identificador] = (
            descricao
        )

        if url:

            fonte = fonte_preco(
                nome,
                url,
                observacao
            )

            fonte["data_consulta"] = "2026-12-11"

            FONTES_DESTINOS[slug].append(fonte)

    destino["fontes_referencia"] = deepcopy(
        FONTES_DESTINOS[slug]
    )

    destino["status_verificacao"] = "preliminar"

    destino["aviso"] = (
        "Os preços dos passeios são referências "
        "para planejamento financeiro e podem variar "
        "conforme a temporada, disponibilidade, "
        "idade dos viajantes e fornecedores. "
        "Confirme os valores antes de reservar. "
        "As estimativas de hospedagem, alimentação "
        "e transporte ainda não foram verificadas."
    )


# ==========================================================
# FONTE COMPLEMENTAR - PASSEIO DE ESCUNA EM BÚZIOS
# ==========================================================

fonte_escuna = fonte_preco(
    "Nomades - Passeio de Escuna",
    "https://www.nomades.com/pt/buzios/passeio-escuna-id1595",
    "Referência de R$ 75 por pessoa. "
    "O roteiro pode variar conforme o fornecedor."
)

fonte_escuna["data_consulta"] = "2026-12-11"

FONTES_DESTINOS["buzios"].append(
    fonte_escuna
)

PRECOS_DESTINOS["buzios"]["fontes_referencia"].append(
    deepcopy(fonte_escuna)
)