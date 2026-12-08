
const API_DESTINOS = "http://127.0.0.1:8000";

/* =====================================================
   VERIFICAR USUÁRIO LOGADO
===================================================== */

let usuario = null;

try {
    usuario = JSON.parse(localStorage.getItem("usuario"));
} catch (erro) {
    localStorage.removeItem("usuario");
}

if (!usuario || !usuario.id) {
    window.location.href = "login.html";
}


/* =====================================================
   IDENTIFICADORES DOS DESTINOS
===================================================== */

const slugsDestinos = {
    "Gramado": "gramado",
    "Porto de Galinhas": "porto-de-galinhas",
    "Salvador": "salvador",
    "Rio de Janeiro": "rio-de-janeiro",
    "Foz do Iguaçu": "foz-do-iguacu",
    "Maragogi": "maragogi",
    "Lençóis Maranhenses": "lencois-maranhenses",
    "Bonito": "bonito",
    "Campos do Jordão": "campos-do-jordao"
};


/* =====================================================
   DADOS DOS DESTINOS
===================================================== */

const destinos = {

    "Gramado": {
        estado: "RIO GRANDE DO SUL",
        imagem: "../image/destinos/gramado.jpg",
        resumo: "Um destino conhecido pelo clima de serra, pela arquitetura charmosa e pela gastronomia.",

        descricao: "Gramado está localizada na Serra Gaúcha, no Rio Grande do Sul. A cidade é conhecida por sua arquitetura inspirada em construções europeias, ruas arborizadas, gastronomia e atrações turísticas. É uma opção para quem procura passeios culturais, contato com a natureza e experiências gastronômicas.",

        pontos: [
            {
                nome: "Lago Negro",
                descricao: "Um dos cartões-postais da cidade, com paisagem arborizada, trilhas ao redor do lago e passeios de pedalinho."
            },
            {
                nome: "Rua Coberta",
                descricao: "Espaço turístico com restaurantes, cafeterias e eventos, localizado no centro da cidade."
            },
            {
                nome: "Mini Mundo",
                descricao: "Parque com réplicas em miniatura de construções e cenários de diferentes lugares."
            },
            {
                nome: "Igreja Matriz São Pedro",
                descricao: "Construção localizada no centro de Gramado, conhecida por sua arquitetura e vitrais."
            }
        ],

        atividades: [
            {
                nome: "Passeios pelo centro",
                descricao: "Explore as lojas, cafeterias, restaurantes e construções características da cidade."
            },
            {
                nome: "Contato com a natureza",
                descricao: "Conheça parques, lagos e espaços ao ar livre."
            },
            {
                nome: "Experiências gastronômicas",
                descricao: "Experimente pratos da culinária regional, chocolates e cafés."
            }
        ],

        epoca: "Gramado pode ser visitada durante todo o ano. O inverno costuma atrair visitantes interessados no clima frio. A primavera e o outono também são boas opções para aproveitar passeios ao ar livre. No fim do ano, a cidade recebe a programação do Natal Luz.",

        transporte: "O acesso mais comum é por meio dos aeroportos de Porto Alegre ou Caxias do Sul, seguido de deslocamento por carro, ônibus ou transfer até Gramado.",

        hospedagem: "A cidade possui hotéis, pousadas e outras opções de hospedagem. A região central facilita o acesso a restaurantes e atrações. Reservar com antecedência é recomendado em períodos de alta procura.",

        orcamento: "Os gastos variam conforme a época da viagem, o tipo de hospedagem, a alimentação e os passeios escolhidos. O inverno e os eventos de fim de ano podem apresentar maior procura.",

        custos: {
            duracao: "7 dias e 6 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 2300,
                maximo: 3800,
                categorias: [
                    ["Hospedagem", 840, 1260],
                    ["Alimentação", 560, 805],
                    ["Transporte local", 70, 175],
                    ["Passeios", 0, 245],
                    ["Outros gastos", 830, 1315]
                ]
            },

            familia: {
                minimo: 5800,
                maximo: 10000,
                categorias: [
                    ["Hospedagem", 1680, 2520],
                    ["Alimentação", 2240, 3220],
                    ["Transporte local", 280, 700],
                    ["Passeios", 0, 980],
                    ["Outros gastos", 1600, 2580]
                ]
            }
        }
    },


    "Porto de Galinhas": {
        estado: "PERNAMBUCO",
        imagem: "../image/destinos/porto-de-galinhas.jpg",
        resumo: "Um destino litorâneo conhecido pelas piscinas naturais e pelas águas claras.",

        descricao: "Porto de Galinhas está localizado no município de Ipojuca, em Pernambuco. O destino é conhecido pelas praias de águas claras, piscinas naturais, recifes de corais e passeios pelo litoral. É uma opção para quem procura descanso, atividades aquáticas e contato com a natureza.",

        pontos: [
            {
                nome: "Praia de Porto de Galinhas",
                descricao: "Praia principal da região, com piscinas naturais, restaurantes e comércio próximo."
            },
            {
                nome: "Praia de Muro Alto",
                descricao: "Conhecida pelas águas mais tranquilas em determinados trechos, formadas pela proteção dos recifes."
            },
            {
                nome: "Praia do Cupe",
                descricao: "Trecho do litoral com paisagens bonitas e áreas procuradas para banho e hospedagem."
            },
            {
                nome: "Pontal de Maracaípe",
                descricao: "Região conhecida pelo encontro do rio com o mar e pelos passeios de jangada."
            }
        ],

        atividades: [
            {
                nome: "Passeio de jangada",
                descricao: "Conheça as piscinas naturais e observe a vida marinha, respeitando as orientações ambientais."
            },
            {
                nome: "Passeios de buggy",
                descricao: "Explore diferentes praias e paisagens da região."
            },
            {
                nome: "Mergulho e atividades aquáticas",
                descricao: "Aproveite atividades no mar conforme as condições de segurança e do clima."
            }
        ],

        epoca: "O destino pode ser visitado durante todo o ano. Os períodos mais secos costumam favorecer os passeios de praia. Para conhecer as piscinas naturais, é importante consultar a tábua de marés e as condições do mar.",

        transporte: "O acesso mais comum é pelo Aeroporto Internacional do Recife, seguido de deslocamento por carro, ônibus ou transfer até Porto de Galinhas.",

        hospedagem: "Existem pousadas, hotéis e resorts em diferentes regiões. A escolha depende da proximidade desejada das praias, do centro e do orçamento disponível.",

        orcamento: "Os gastos dependem da temporada, da hospedagem, dos passeios contratados e da alimentação. Transporte entre praias e atividades aquáticas também devem entrar no planejamento.",

        custos: {
            duracao: "7 dias e 6 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 1700,
                maximo: 2900,
                categorias: [
                    ["Hospedagem", 660, 990],
                    ["Alimentação", 385, 595],
                    ["Transporte local", 70, 105],
                    ["Passeios", 0, 210],
                    ["Outros gastos", 585, 1000]
                ]
            },

            familia: {
                minimo: 4400,
                maximo: 7600,
                categorias: [
                    ["Hospedagem", 1320, 1980],
                    ["Alimentação", 1540, 2380],
                    ["Transporte local", 280, 420],
                    ["Passeios", 0, 840],
                    ["Outros gastos", 1260, 1980]
                ]
            }
        }
    },


    "Salvador": {
        estado: "BAHIA",
        imagem: "../image/destinos/salvador.jpg",
        resumo: "Uma cidade marcada pela história, cultura, gastronomia e paisagens litorâneas.",

        descricao: "Salvador é a capital da Bahia e possui grande importância histórica e cultural para o Brasil. A cidade reúne construções históricas, manifestações culturais, culinária típica e praias. É um destino interessante para quem deseja conhecer a história brasileira e aproveitar experiências culturais e naturais.",

        pontos: [
            {
                nome: "Pelourinho",
                descricao: "Centro histórico conhecido pelas construções coloridas, igrejas e importância cultural."
            },
            {
                nome: "Elevador Lacerda",
                descricao: "Um dos símbolos da cidade, conecta a Cidade Alta à Cidade Baixa."
            },
            {
                nome: "Farol da Barra",
                descricao: "Ponto turístico localizado na região da Barra, com vista para o mar."
            },
            {
                nome: "Mercado Modelo",
                descricao: "Espaço tradicional de comércio de artesanato e produtos regionais."
            }
        ],

        atividades: [
            {
                nome: "Passeios históricos",
                descricao: "Conheça construções, igrejas e espaços importantes da história da cidade."
            },
            {
                nome: "Experiências gastronômicas",
                descricao: "Experimente pratos típicos da culinária baiana, como acarajé e moqueca."
            },
            {
                nome: "Passeios pelas praias",
                descricao: "Conheça diferentes trechos do litoral e aproveite as paisagens da cidade."
            }
        ],

        epoca: "Salvador possui clima tropical e pode ser visitada durante todo o ano. Os períodos com menor volume de chuvas costumam favorecer os passeios ao ar livre. Eventos culturais e festas populares também influenciam a escolha da data.",

        transporte: "O Aeroporto Internacional de Salvador recebe voos de diferentes regiões. Na cidade, é possível utilizar transporte público, aplicativos, táxis e aluguel de veículos.",

        hospedagem: "Há opções de hotéis, pousadas e hospedagens em bairros como Barra, Ondina, Rio Vermelho e regiões próximas ao centro histórico.",

        orcamento: "Os gastos variam conforme a localização da hospedagem, a época da viagem, os deslocamentos e os passeios escolhidos.",

        custos: {
            duracao: "7 dias e 6 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 2200,
                maximo: 3500,
                categorias: [
                    ["Hospedagem", 900, 1260],
                    ["Alimentação", 560, 770],
                    ["Transporte local", 140, 245],
                    ["Passeios", 100, 350],
                    ["Outros gastos", 500, 875]
                ]
            },

            familia: {
                minimo: 5800,
                maximo: 9200,
                categorias: [
                    ["Hospedagem", 1800, 2520],
                    ["Alimentação", 2240, 3080],
                    ["Transporte local", 400, 700],
                    ["Passeios", 400, 1000],
                    ["Outros gastos", 960, 1900]
                ]
            }
        }
    },


    "Rio de Janeiro": {
        estado: "RIO DE JANEIRO",
        imagem: "../image/destinos/rio-de-janeiro.jpg",
        resumo: "Uma cidade conhecida por suas praias, paisagens naturais e atrações culturais.",

        descricao: "O Rio de Janeiro é um dos destinos turísticos mais conhecidos do Brasil. A cidade reúne praias famosas, montanhas, áreas verdes, construções históricas e espaços culturais. Suas paisagens naturais e atrações fazem dela uma opção para diferentes estilos de viagem.",

        pontos: [
            {
                nome: "Cristo Redentor",
                descricao: "Monumento localizado no alto do Corcovado, com vista panorâmica da cidade."
            },
            {
                nome: "Pão de Açúcar",
                descricao: "Complexo de montanhas conhecido pelo passeio de bondinho e pelas vistas da Baía de Guanabara."
            },
            {
                nome: "Praia de Copacabana",
                descricao: "Uma das praias mais conhecidas do Brasil, com calçadão, quiosques e atividades ao ar livre."
            },
            {
                nome: "Jardim Botânico",
                descricao: "Área verde com grande variedade de espécies vegetais e espaços para caminhadas."
            }
        ],

        atividades: [
            {
                nome: "Passeios pelas praias",
                descricao: "Conheça as praias de Copacabana, Ipanema e outras regiões do litoral."
            },
            {
                nome: "Passeios culturais",
                descricao: "Visite museus, centros culturais e construções históricas."
            },
            {
                nome: "Trilhas e paisagens",
                descricao: "Explore parques e trilhas, sempre respeitando as orientações de segurança."
            }
        ],

        epoca: "O Rio de Janeiro pode ser visitado durante todo o ano. O verão é marcado por temperaturas elevadas e maior movimento nas praias. Outono e primavera podem oferecer condições agradáveis para passeios.",

        transporte: "A cidade possui dois aeroportos principais, além de rodoviária e rede de transporte público. Metrô, ônibus, aplicativos e táxis são opções para os deslocamentos.",

        hospedagem: "Há opções em bairros como Copacabana, Ipanema, Botafogo e Centro. A localização deve ser escolhida considerando os passeios e os meios de transporte.",

        orcamento: "O orçamento depende principalmente da hospedagem, dos deslocamentos, dos ingressos para atrações e da alimentação.",

        custos: {
            duracao: "7 dias e 6 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 2500,
                maximo: 4400,
                categorias: [
                    ["Hospedagem", 1050, 1680],
                    ["Alimentação", 630, 910],
                    ["Transporte local", 140, 280],
                    ["Passeios", 200, 630],
                    ["Outros gastos", 480, 900]
                ]
            },

            familia: {
                minimo: 6500,
                maximo: 11900,
                categorias: [
                    ["Hospedagem", 2100, 3360],
                    ["Alimentação", 2520, 3640],
                    ["Transporte local", 560, 1120],
                    ["Passeios", 500, 1800],
                    ["Outros gastos", 820, 1980]
                ]
            }
        }
    },


    "Foz do Iguaçu": {
        estado: "PARANÁ",
        imagem: "../image/destinos/foz-do-iguacu.jpg",
        resumo: "Um destino conhecido pelas Cataratas do Iguaçu e pela diversidade de atrações naturais.",

        descricao: "Foz do Iguaçu está localizada no oeste do Paraná, na região da tríplice fronteira entre Brasil, Argentina e Paraguai. O destino é conhecido principalmente pelas Cataratas do Iguaçu, além de atrações culturais, parques e experiências relacionadas à natureza.",

        pontos: [
            {
                nome: "Cataratas do Iguaçu",
                descricao: "Conjunto de quedas d'água localizado no Parque Nacional do Iguaçu, reconhecido internacionalmente."
            },
            {
                nome: "Parque das Aves",
                descricao: "Espaço de conservação que permite conhecer diferentes espécies de aves da Mata Atlântica."
            },
            {
                nome: "Itaipu Binacional",
                descricao: "Usina hidrelétrica que oferece visitas e atividades de turismo."
            },
            {
                nome: "Marco das Três Fronteiras",
                descricao: "Local onde é possível observar a região de encontro entre Brasil, Argentina e Paraguai."
            }
        ],

        atividades: [
            {
                nome: "Visita às Cataratas",
                descricao: "Explore as trilhas e passarelas do parque para observar as quedas d'água."
            },
            {
                nome: "Turismo ecológico",
                descricao: "Conheça espaços de preservação ambiental e iniciativas de conservação."
            },
            {
                nome: "Passeios culturais",
                descricao: "Visite atrações relacionadas à história e à integração entre os países da fronteira."
            }
        ],

        epoca: "Foz do Iguaçu pode ser visitada durante todo o ano. Em períodos mais quentes, o volume de água das Cataratas pode ser maior. Em épocas mais secas, as trilhas podem apresentar condições diferentes. Vale conferir a previsão do tempo antes da viagem.",

        transporte: "O Aeroporto Internacional de Foz do Iguaçu recebe voos de diferentes regiões. Na cidade, é possível utilizar ônibus, aplicativos, táxis e aluguel de veículos.",

        hospedagem: "A cidade possui hotéis, pousadas e resorts em diferentes regiões, com opções próximas ao centro e às principais atrações.",

        orcamento: "Considere hospedagem, transporte, alimentação e ingressos para as atrações. Passeios internacionais podem envolver custos adicionais.",

        custos: {
            duracao: "7 dias e 6 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 2300,
                maximo: 3900,
                categorias: [
                    ["Hospedagem", 900, 1380],
                    ["Alimentação", 560, 770],
                    ["Transporte local", 140, 280],
                    ["Passeios", 250, 700],
                    ["Outros gastos", 450, 770]
                ]
            },

            familia: {
                minimo: 5700,
                maximo: 10400,
                categorias: [
                    ["Hospedagem", 1800, 2760],
                    ["Alimentação", 2240, 3080],
                    ["Transporte local", 400, 800],
                    ["Passeios", 800, 2000],
                    ["Outros gastos", 460, 1760]
                ]
            }
        }
    },


    "Maragogi": {
        estado: "ALAGOAS",
        imagem: "../image/destinos/maragogi.jpg",
        resumo: "Um destino litorâneo conhecido pelas piscinas naturais e pelas águas transparentes.",

        descricao: "Maragogi está localizada no litoral norte de Alagoas e faz parte da região conhecida como Costa dos Corais. O destino é procurado por suas praias, piscinas naturais e paisagens litorâneas. É uma opção para quem deseja aproveitar o mar e atividades em contato com a natureza.",

        pontos: [
            {
                nome: "Galés de Maragogi",
                descricao: "Piscinas naturais formadas entre os recifes, visitadas em passeios autorizados conforme as condições da maré."
            },
            {
                nome: "Praia de Antunes",
                descricao: "Praia conhecida pelas águas claras e paisagens de coqueiros."
            },
            {
                nome: "Praia de Barra Grande",
                descricao: "Região procurada por suas águas tranquilas e passeios em períodos de maré baixa."
            },
            {
                nome: "Praia de São Bento",
                descricao: "Praia com paisagens naturais e características mais tranquilas em alguns trechos."
            }
        ],

        atividades: [
            {
                nome: "Passeios às piscinas naturais",
                descricao: "Conheça as formações naturais durante os períodos adequados de maré."
            },
            {
                nome: "Passeios de barco",
                descricao: "Explore trechos do litoral e observe as paisagens da região."
            },
            {
                nome: "Praias e descanso",
                descricao: "Aproveite o litoral e os espaços de descanso próximos ao mar."
            }
        ],

        epoca: "Maragogi pode ser visitada durante todo o ano. Os períodos menos chuvosos costumam favorecer atividades de praia. Para visitar as piscinas naturais, é importante consultar a tábua de marés e as orientações dos operadores autorizados.",

        transporte: "O acesso pode ser feito pelos aeroportos de Maceió ou Recife, seguido de deslocamento por carro, ônibus ou transfer.",

        hospedagem: "A região possui pousadas, hotéis e resorts próximos às praias. A localização deve considerar os passeios que pretende realizar.",

        orcamento: "Os gastos dependem da hospedagem, do transporte até a região, da alimentação e dos passeios contratados.",

        custos: {
            duracao: "7 dias",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 2170,
                maximo: 2940,
                categorias: [
                    ["Hospedagem", 1120, 1820],
                    ["Alimentação", 630, 630],
                    ["Transporte local", 0, 140],
                    ["Passeios", 420, 560],
                    ["Outros gastos", 0, 0]
                ]
            },

            familia: {
                minimo: 6200,
                maximo: 10000,
                categorias: [
                    ["Hospedagem", 2240, 3640],
                    ["Alimentação", 2520, 2520],
                    ["Transporte local", 0, 560],
                    ["Passeios", 1680, 2240],
                    ["Outros gastos", 0, 1040]
                ]
            }
        }
    },


    "Lençóis Maranhenses": {
        estado: "MARANHÃO",
        imagem: "../image/destinos/lencois-maranhenses.jpg",
        resumo: "Uma paisagem natural formada por dunas de areia branca e lagoas de água doce.",

        descricao: "O Parque Nacional dos Lençóis Maranhenses está localizado no Maranhão e possui uma paisagem marcada por extensos campos de dunas e lagoas sazonais. A região é conhecida por sua beleza natural e pelas experiências de turismo de natureza.",

        pontos: [
            {
                nome: "Lagoa Azul",
                descricao: "Uma das lagoas conhecidas da região, visitada em roteiros turísticos conforme as condições ambientais."
            },
            {
                nome: "Lagoa Bonita",
                descricao: "Local procurado por suas paisagens de dunas e lagoas."
            },
            {
                nome: "Atins",
                descricao: "Vila que serve como base para passeios e experiências na região dos Lençóis."
            },
            {
                nome: "Barreirinhas",
                descricao: "Uma das principais cidades de acesso ao parque e ponto de partida para diversos passeios."
            }
        ],

        atividades: [
            {
                nome: "Passeios pelas dunas",
                descricao: "Explore a paisagem do parque em roteiros conduzidos por profissionais autorizados."
            },
            {
                nome: "Banho nas lagoas",
                descricao: "Aproveite as lagoas quando estiverem formadas e liberadas para visitação."
            },
            {
                nome: "Passeios de barco",
                descricao: "Conheça trechos dos rios e comunidades da região."
            }
        ],

        epoca: "O período entre os meses de maior formação das lagoas costuma ser bastante procurado. A paisagem muda ao longo do ano, por isso é importante verificar as condições das lagoas e a programação de visitação antes de viajar.",

        transporte: "O acesso mais comum é pelo Aeroporto de São Luís, seguido de deslocamento terrestre até Barreirinhas ou outras bases da região.",

        hospedagem: "Barreirinhas, Santo Amaro e Atins oferecem opções de pousadas e hospedagens. A escolha depende do roteiro e dos passeios planejados.",

        orcamento: "O planejamento deve considerar deslocamentos, hospedagem, alimentação e passeios em veículos autorizados. Os custos variam conforme a cidade escolhida como base.",

        custos: {
            duracao: "4 dias e 3 noites",
            passagens: "Não incluídas",
            estilo: "Moderado",

            solo: {
                minimo: 1750,
                maximo: 2300,
                categorias: [
                    ["Hospedagem", 450, 650],
                    ["Alimentação", 300, 400],
                    ["Transporte e transfers", 450, 600],
                    ["Passeios", 450, 550],
                    ["Outros gastos", 100, 100]
                ]
            },

            familia: {
                minimo: 7000,
                maximo: 9200,
                categorias: [
                    ["Hospedagem", 900, 1300],
                    ["Alimentação", 1200, 1600],
                    ["Transporte e transfers", 1800, 2400],
                    ["Passeios", 2700, 3500],
                    ["Outros gastos", 400, 400]
                ]
            }
        }
    },


    "Bonito": {
        estado: "MATO GROSSO DO SUL",
        imagem: "../image/destinos/bonito.jpg",
        resumo: "Um destino conhecido pelos rios de águas cristalinas, grutas e atividades de ecoturismo.",

        descricao: "Bonito está localizado no Mato Grosso do Sul e é reconhecido pelo turismo de natureza. A região possui rios de águas transparentes, cachoeiras, cavernas e áreas de preservação. É um destino indicado para quem procura atividades ao ar livre e experiências de ecoturismo.",

        pontos: [
            {
                nome: "Gruta do Lago Azul",
                descricao: "Caverna conhecida por seu lago de coloração azulada e formações geológicas."
            },
            {
                nome: "Rio da Prata",
                descricao: "Local conhecido pelas atividades de flutuação em águas transparentes."
            },
            {
                nome: "Aquário Natural",
                descricao: "Atrativo de ecoturismo com atividades de flutuação e observação da vida aquática."
            },
            {
                nome: "Buraco das Araras",
                descricao: "Dolina de grande dimensão que serve de habitat para diferentes espécies de aves."
            }
        ],

        atividades: [
            {
                nome: "Flutuação",
                descricao: "Observe peixes e a vegetação subaquática em rios de águas transparentes."
            },
            {
                nome: "Trilhas e cachoeiras",
                descricao: "Conheça trilhas naturais e aproveite os banhos em cachoeiras autorizadas."
            },
            {
                nome: "Visitas a cavernas",
                descricao: "Explore formações geológicas em passeios acompanhados por profissionais."
            }
        ],

        epoca: "Bonito pode ser visitado durante todo o ano. As condições dos rios, a transparência da água e o volume das cachoeiras variam conforme as chuvas e a época. É importante verificar as condições dos atrativos antes de reservar.",

        transporte: "O acesso pode ser feito pelo Aeroporto Regional de Bonito ou pelo Aeroporto de Campo Grande, seguido de deslocamento terrestre.",

        hospedagem: "A cidade possui pousadas, hotéis e outras opções de hospedagem. É recomendado organizar os passeios com antecedência, pois algumas atividades possuem limite de visitantes.",

        orcamento: "Os gastos devem incluir hospedagem, transporte, alimentação e ingressos dos atrativos. Muitos passeios possuem valores próprios e exigem reserva antecipada.",

        custos: {
            duracao: "7 dias e 6 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 2100,
                maximo: 3900,
                categorias: [
                    ["Hospedagem", 720, 1200],
                    ["Alimentação", 560, 770],
                    ["Transporte local", 140, 350],
                    ["Passeios", 500, 1100],
                    ["Outros gastos", 180, 480]
                ]
            },

            familia: {
                minimo: 6400,
                maximo: 12100,
                categorias: [
                    ["Hospedagem", 1440, 2400],
                    ["Alimentação", 2240, 3080],
                    ["Transporte local", 400, 800],
                    ["Passeios", 2000, 4400],
                    ["Outros gastos", 320, 1420]
                ]
            }
        }
    },


    "Campos do Jordão": {
        estado: "SÃO PAULO",
        imagem: "../image/destinos/campos-do-jordao.jpg",
        resumo: "Um destino de serra conhecido pelo clima ameno, arquitetura e paisagens naturais.",

        descricao: "Campos do Jordão está localizada na Serra da Mantiqueira, no estado de São Paulo. A cidade é conhecida pelo clima de montanha, arquitetura característica, gastronomia e atrações naturais. É bastante procurada por visitantes que desejam aproveitar o clima mais frio e passeios ao ar livre.",

        pontos: [
            {
                nome: "Vila Capivari",
                descricao: "Região central com restaurantes, lojas, cafeterias e movimento turístico."
            },
            {
                nome: "Parque Amantikir",
                descricao: "Parque conhecido por seus jardins e diferentes paisagens inspiradas em estilos de jardinagem."
            },
            {
                nome: "Horto Florestal",
                descricao: "Área de preservação com trilhas, espaços verdes e atividades ao ar livre."
            },
            {
                nome: "Morro do Elefante",
                descricao: "Ponto turístico com vista panorâmica da cidade e acesso por diferentes meios."
            }
        ],

        atividades: [
            {
                nome: "Passeios pelo centro",
                descricao: "Conheça lojas, restaurantes e construções da Vila Capivari."
            },
            {
                nome: "Contato com a natureza",
                descricao: "Visite parques, jardins e trilhas da região."
            },
            {
                nome: "Experiências gastronômicas",
                descricao: "Experimente pratos, chocolates, cafés e outras opções da gastronomia local."
            }
        ],

        epoca: "O inverno é bastante procurado por visitantes interessados nas temperaturas mais baixas. Primavera e verão também permitem aproveitar os parques e as paisagens naturais, embora as condições climáticas sejam diferentes.",

        transporte: "O acesso pode ser feito por carro ou ônibus a partir de cidades como São Paulo. O deslocamento dentro da região pode ser realizado por carro, táxi ou aplicativos, conforme a disponibilidade.",

        hospedagem: "A cidade possui pousadas, hotéis e chalés em diferentes regiões. A escolha deve considerar a proximidade do centro e das atrações que deseja visitar.",

        orcamento: "Os gastos variam conforme a temporada, hospedagem, alimentação e passeios. Períodos de inverno e feriados podem ter maior procura.",

        custos: {
            duracao: "3 dias e 2 noites",
            passagens: "Não incluídas",
            estilo: "Econômico",

            solo: {
                minimo: 800,
                maximo: 1400,
                categorias: [
                    ["Hospedagem", 300, 500],
                    ["Alimentação", 240, 360],
                    ["Transporte local", 80, 150],
                    ["Passeios", 80, 200],
                    ["Outros gastos", 100, 190]
                ]
            },

            familia: {
                minimo: 2600,
                maximo: 4800,
                categorias: [
                    ["Hospedagem", 600, 1000],
                    ["Alimentação", 960, 1440],
                    ["Transporte local", 240, 450],
                    ["Passeios", 320, 800],
                    ["Outros gastos", 480, 1110]
                ]
            }
        }
    }

};


/* =====================================================
   VARIÁVEIS DE CONTROLE
===================================================== */

let perfilOrcamentoAtual = "solo";
let destinoAtual = null;
let nomeDestinoAtual = null;
let slugDestinoAtual = null;

let notaSelecionada = 0;
let avaliacaoEditando = null;
let minhaAvaliacaoAtual = null;
let avaliacoesDestino = [];

let carregandoAvaliacoes = false;
let salvandoAvaliacao = false;
let avaliacoesCarregadas = false;

let limiteAvaliacoes = 5;


/* =====================================================
   FUNÇÕES AUXILIARES
===================================================== */

function elemento(id) {
    return document.getElementById(id);
}


function definirTexto(id, texto) {

    const item = elemento(id);

    if (item) {
        item.textContent = texto;
    }

}


function definirOculto(id, oculto) {

    const item = elemento(id);

    if (item) {
        item.hidden = oculto;
    }

}


function definirDesabilitado(id, desabilitado) {

    const item = elemento(id);

    if (item) {
        item.disabled = desabilitado;
    }

}


/* =====================================================
   VERIFICAR SESSÃO
===================================================== */

function mesmaContaDestino() {

    try {

        const contaAtual = JSON.parse(
            localStorage.getItem("usuario")
        );

        return Boolean(
            contaAtual &&
            usuario &&
            contaAtual.id &&
            String(contaAtual.id) === String(usuario.id)
        );

    } catch (erro) {

        return false;

    }

}


function verificarSessaoDestino() {

    if (!mesmaContaDestino()) {

        window.location.href = "login.html";

        return false;

    }

    return true;

}


/* =====================================================
   REQUISIÇÕES PARA A API
===================================================== */

async function requisitarDestino(url, opcoes = {}) {

    const resposta = await fetch(url, {
        cache: "no-store",
        ...opcoes
    });

    const dados = await resposta.json().catch(() => null);

    if (!resposta.ok) {

        let mensagem =
            "Não foi possível concluir a operação.";

        if (typeof dados?.detail === "string") {

            mensagem = dados.detail;

        } else if (Array.isArray(dados?.detail)) {

            mensagem = dados.detail
                .map(item => item.msg)
                .join(" ");

        }

        const erro = new Error(mensagem);

        erro.status = resposta.status;

        throw erro;

    }

    return dados;

}


/* =====================================================
   FORMATAÇÃO DE VALORES
===================================================== */

function formatarMoeda(valor) {

    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0
    });

}


function formatarFaixa(minimo, maximo) {

    return `${formatarMoeda(minimo)} a ${formatarMoeda(maximo)}`;

}


/* =====================================================
   FORMATAÇÃO DE DATAS
===================================================== */

function formatarDataAvaliacao(valor) {

    if (!valor) return "";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
        return "";
    }

    return data.toLocaleDateString("pt-BR");

}


/* =====================================================
   FORMATAÇÃO DE ESTRELAS
===================================================== */

function gerarEstrelas(nota) {

    const quantidade = Math.max(
        0,
        Math.min(5, Math.round(Number(nota) || 0))
    );

    return (
        "★ ".repeat(quantidade) +
        "☆ ".repeat(5 - quantidade)
    ).trim();

}


/* =====================================================
   CRIAR CARDS DE PONTOS TURÍSTICOS E ATIVIDADES
===================================================== */

function mostrarItens(containerId, itens) {

    const container = elemento(containerId);

    if (!container) return;

    container.innerHTML = "";

    itens.forEach((item, indice) => {

        const artigo = document.createElement("article");

        artigo.className = "card-informacao";

        const numero = document.createElement("span");

        numero.className = "numero-informacao";

        numero.textContent =
            String(indice + 1).padStart(2, "0");

        const titulo = document.createElement("h3");

        titulo.textContent = item.nome;

        const descricao = document.createElement("p");

        descricao.textContent = item.descricao;

        artigo.appendChild(numero);
        artigo.appendChild(titulo);
        artigo.appendChild(descricao);

        container.appendChild(artigo);

    });

}


/* =====================================================
   COMPARAÇÃO DE ORÇAMENTOS
===================================================== */

function carregarOrcamento(destino) {

    const custos = destino.custos;

    if (!custos) return;

    const perfil = custos[perfilOrcamentoAtual];

    const tabela = elemento("tabelaCustos");

    if (!perfil || !tabela) return;

    if (perfilOrcamentoAtual === "solo") {

        definirTexto(
            "tituloPerfilOrcamento",
            "Viajante solo"
        );

        definirTexto(
            "descricaoPerfilOrcamento",
            "Estimativa para uma pessoa durante a viagem de referência."
        );

    } else {

        definirTexto(
            "tituloPerfilOrcamento",
            "Família (4 pessoas)"
        );

        definirTexto(
            "descricaoPerfilOrcamento",
            "Estimativa para dois adultos e duas crianças durante a viagem de referência."
        );

    }

    definirTexto(
        "valorOrcamento",
        formatarFaixa(perfil.minimo, perfil.maximo)
    );

    definirTexto(
        "duracaoOrcamento",
        custos.duracao
    );

    definirTexto(
        "passagensOrcamento",
        custos.passagens
    );

    definirTexto(
        "estiloOrcamento",
        custos.estilo
    );

    tabela.innerHTML = "";

    perfil.categorias.forEach(categoria => {

        const linha = document.createElement("tr");

        const nomeCategoria =
            document.createElement("td");

        nomeCategoria.textContent = categoria[0];

        const valorCategoria =
            document.createElement("td");

        valorCategoria.textContent = formatarFaixa(
            categoria[1],
            categoria[2]
        );

        linha.appendChild(nomeCategoria);
        linha.appendChild(valorCategoria);

        tabela.appendChild(linha);

    });

}


/* =====================================================
   SELETOR DE ORÇAMENTO
===================================================== */

function configurarSeletorOrcamento() {

    const botoes = document.querySelectorAll(
        ".opcao-orcamento"
    );

    botoes.forEach(botao => {

        botao.setAttribute(
            "aria-pressed",
            String(
                botao.dataset.perfil ===
                perfilOrcamentoAtual
            )
        );

        botao.addEventListener("click", () => {

            const perfil = botao.dataset.perfil;

            if (
                perfil !== "solo" &&
                perfil !== "familia"
            ) {
                return;
            }

            perfilOrcamentoAtual = perfil;

            botoes.forEach(item => {

                const ativo =
                    item.dataset.perfil ===
                    perfilOrcamentoAtual;

                item.classList.toggle(
                    "ativa",
                    ativo
                );

                item.setAttribute(
                    "aria-pressed",
                    String(ativo)
                );

            });

            if (destinoAtual) {

                carregarOrcamento(destinoAtual);

            }

        });

    });

}


/* =====================================================
   FONTES E AVISO DOS ORÇAMENTOS
===================================================== */

function carregarFontesOrcamento() {

    const container = elemento("fontesPrecos");

    if (!container) return;

    container.innerHTML = `
        <p>
            Os valores apresentados são estimativas preliminares
            para planejamento e ainda precisam de validação por
            fontes de pesquisa.
        </p>

        <p>
            Não representam reservas, cotações garantidas
            ou preços em tempo real.
        </p>

        <p>
            As estimativas podem variar conforme a temporada,
            a hospedagem, a alimentação e os passeios escolhidos.
        </p>

        <p>
            As passagens aéreas não estão incluídas nos valores
            apresentados.
        </p>

        <p>
            Os links das fontes serão adicionados após a
            conclusão da pesquisa e da conferência dos preços.
        </p>
    `;

}


/* =====================================================
   ADICIONAR DESTINO AO PLANO DE VIAGEM
===================================================== */

function configurarBotaoPlano(nomeDestino) {

    const botao = elemento("btnAdicionarPlano");

    if (!botao) return;

    const slug = slugsDestinos[nomeDestino];

    if (!slug) {

        botao.disabled = true;

        return;

    }

    botao.addEventListener("click", (evento) => {

        evento.preventDefault();

        if (!verificarSessaoDestino()) {
            return;
        }

        const parametros = new URLSearchParams({
            destino: nomeDestino,
            slug: slug
        });

        window.location.href =
            `planejamento.html?${parametros.toString()}`;

    });

}

/* =====================================================
   FAVORITOS DOS DESTINOS
===================================================== */

async function configurarFavoritoDestino(nome) {

    const botao = elemento("btnFavoritarDestino");

    const mensagem = elemento("mensagemFavorito");

    if (!botao || !mensagem || !usuario?.id) {
        return;
    }

    const slug = slugsDestinos[nome];

    if (!slug) return;

    const url =
        `${API_DESTINOS}/usuarios/${encodeURIComponent(usuario.id)}/favoritos-destinos`;

    let favoritado = false;
    let estadoConhecido = false;
    let ocupado = false;


    /* EXIBIR MENSAGENS */

    function informar(texto, tipo = "info") {

        mensagem.className =
            `mensagem-favorito ${tipo}`;

        mensagem.textContent = texto;

    }


    /* ATUALIZAR CORAÇÃO */

    function atualizarBotao() {

        botao.classList.toggle(
            "favoritado",
            favoritado
        );

        botao.setAttribute(
            "aria-pressed",
            String(favoritado)
        );

        botao.title = favoritado
            ? "Remover dos favoritos"
            : "Adicionar aos favoritos";

        botao.setAttribute(
            "aria-label",
            "Favoritar destino"
        );

    }


    /* BLOQUEAR CLIQUES */

    function bloquear(valor) {

        ocupado = valor;

        botao.disabled =
            valor || !mesmaContaDestino();

        botao.classList.toggle(
            "carregando",
            valor
        );

        botao.setAttribute(
            "aria-busy",
            String(valor)
        );

    }


    /* CONSULTAR FAVORITOS */

    async function consultar() {

        const lista = await requisitarDestino(url);

        if (!Array.isArray(lista)) {

            throw new Error(
                "Resposta inválida da API."
            );

        }

        if (!mesmaContaDestino()) {

            throw new Error(
                "Sessão alterada."
            );

        }

        favoritado = lista.some(
            item => item.destino_slug === slug
        );

        estadoConhecido = true;

        atualizarBotao();

    }


    /* SINCRONIZAR FAVORITOS */

    async function sincronizar() {

        if (ocupado || !mesmaContaDestino()) {
            return;
        }

        bloquear(true);

        try {

            await consultar();

            informar("");

        } catch (erro) {

            estadoConhecido = false;

            informar(
                "Não foi possível consultar os favoritos. Clique no coração para tentar novamente.",
                "erro"
            );

        } finally {

            bloquear(false);

        }

    }


    /* ADICIONAR OU REMOVER FAVORITO */

    botao.addEventListener("click", async () => {

        if (ocupado) return;

        if (!verificarSessaoDestino()) {
            return;
        }

        if (!estadoConhecido) {

            await sincronizar();

            return;

        }

        bloquear(true);

        const adicionar = !favoritado;

        try {

            if (adicionar) {

                await requisitarDestino(url, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        destino_slug: slug
                    })

                });

            } else {

                await requisitarDestino(
                    `${url}/${encodeURIComponent(slug)}`,
                    {
                        method: "DELETE"
                    }
                );

            }

            if (!mesmaContaDestino()) {
                return;
            }

            favoritado = adicionar;

            atualizarBotao();

            informar(
                adicionar
                    ? "Destino adicionado aos favoritos!"
                    : "Destino removido dos favoritos!",
                "sucesso"
            );

            if (adicionar) {

                botao.classList.add("animando");

                setTimeout(() => {

                    botao.classList.remove("animando");

                }, 400);

            }

        } catch (erro) {

            estadoConhecido = false;

            try {

                await consultar();

            } catch {

                /* Permite nova consulta no próximo clique. */

            }

            if (mesmaContaDestino()) {

                informar(
                    "Não foi possível confirmar a alteração. Verifique o coração e tente novamente.",
                    "erro"
                );

            }

        } finally {

            bloquear(false);

        }

    });


    /* ATUALIZAR AO RETORNAR À PÁGINA */

    window.addEventListener("pageshow", evento => {

        if (!verificarSessaoDestino()) {
            return;
        }

        if (evento.persisted) {

            sincronizar();

        }

    });


    /* CONSULTA INICIAL */

    await sincronizar();

}


/* =====================================================
   SISTEMA DE AVALIAÇÕES
===================================================== */


/* URL DAS AVALIAÇÕES DO USUÁRIO */

function obterUrlAvaliacoesUsuario() {

    return `${API_DESTINOS}/usuarios/${encodeURIComponent(usuario.id)}/avaliacoes-destinos`;

}


/* =====================================================
   MENSAGENS DAS AVALIAÇÕES
===================================================== */

function mostrarMensagemAvaliacao(
    texto,
    tipo = "info"
) {

    const mensagem = elemento("mensagemAvaliacao");

    if (!mensagem) return;

    mensagem.textContent = texto;

    mensagem.className =
        `mensagem-formulario ${tipo}`;

}


/* =====================================================
   ATUALIZAR CONTROLES DO FORMULÁRIO
===================================================== */

function atualizarControlesAvaliacao() {

    const bloqueado =
        carregandoAvaliacoes ||
        salvandoAvaliacao ||
        !avaliacoesCarregadas ||
        !slugDestinoAtual ||
        !mesmaContaDestino();

    const notaValida =
        Number.isInteger(notaSelecionada) &&
        notaSelecionada >= 1 &&
        notaSelecionada <= 5;

    definirDesabilitado(
        "btnEnviarAvaliacao",
        bloqueado || !notaValida
    );

    definirDesabilitado(
        "comentarioAvaliacao",
        bloqueado
    );

    definirDesabilitado(
        "btnEditarMinhaAvaliacao",
        bloqueado
    );

    definirDesabilitado(
        "btnExcluirMinhaAvaliacao",
        bloqueado
    );

    definirDesabilitado(
        "btnCancelarEdicaoAvaliacao",
        bloqueado
    );

    definirDesabilitado(
        "btnRecarregarAvaliacoes",
        carregandoAvaliacoes || salvandoAvaliacao
    );

    definirDesabilitado(
        "ordenarAvaliacoes",
        bloqueado || avaliacoesDestino.length === 0
    );

    definirDesabilitado(
        "btnMaisAvaliacoes",
        bloqueado
    );

    document.querySelectorAll(
        "#seletorEstrelas button"
    ).forEach(botao => {

        botao.disabled = bloqueado;

    });

    definirTexto(
        "btnEnviarAvaliacao",
        salvandoAvaliacao
            ? "Aguarde..."
            : avaliacaoEditando
                ? "Salvar alterações"
                : "Publicar avaliação"
    );

    const formulario = elemento("formAvaliacao");

    if (formulario) {

        formulario.setAttribute(
            "aria-busy",
            String(salvandoAvaliacao)
        );

    }

}


/* =====================================================
   SELECIONAR ESTRELAS
===================================================== */

function selecionarNotaAvaliacao(nota) {

    const valor = Number(nota);

    notaSelecionada =
        Number.isInteger(valor) &&
        valor >= 1 &&
        valor <= 5
            ? valor
            : 0;

    const campoNota = elemento("notaAvaliacao");

    if (campoNota) {

        campoNota.value =
            notaSelecionada || "";

    }

    const descricoes = {
        1: "Muito ruim",
        2: "Ruim",
        3: "Regular",
        4: "Muito bom",
        5: "Excelente"
    };

    document.querySelectorAll(
        "#seletorEstrelas button"
    ).forEach(estrela => {

        const valorEstrela =
            Number(estrela.dataset.nota);

        const selecionada =
            valorEstrela <= notaSelecionada;

        estrela.classList.toggle(
            "selecionada",
            selecionada
        );

        estrela.textContent =
            selecionada ? "★" : "☆";

        estrela.setAttribute(
            "aria-pressed",
            String(
                valorEstrela === notaSelecionada
            )
        );

    });

    const descricao = elemento(
        "descricaoNotaAvaliacao"
    );

    if (descricao) {

        descricao.textContent = notaSelecionada
            ? `${notaSelecionada}/5 - ${descricoes[notaSelecionada]}`
            : "Selecione uma nota de 1 a 5 estrelas.";

        descricao.classList.toggle(
            "selecionada",
            notaSelecionada > 0
        );

    }

    atualizarControlesAvaliacao();

}


/* =====================================================
   CONFIGURAR EVENTOS DAS ESTRELAS
===================================================== */

function configurarEstrelas() {

    const botoes = document.querySelectorAll(
        "#seletorEstrelas button"
    );

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            if (
                salvandoAvaliacao ||
                carregandoAvaliacoes ||
                !avaliacoesCarregadas
            ) {
                return;
            }

            selecionarNotaAvaliacao(
                Number(botao.dataset.nota)
            );

        });

    });

}


/* =====================================================
   CONTADOR DE CARACTERES
===================================================== */

function atualizarContadorComentario() {

    const campo = elemento("comentarioAvaliacao");

    const contador = elemento(
        "contadorComentarioAvaliacao"
    );

    if (!campo || !contador) return;

    const quantidade = campo.value.length;

    contador.textContent =
        `${quantidade}/1000`;

    contador.classList.toggle(
        "limite",
        quantidade >= 1000
    );

}


/* =====================================================
   LIMPAR FORMULÁRIO DE AVALIAÇÃO
===================================================== */

function limparFormularioAvaliacao() {

    avaliacaoEditando = null;

    const formulario = elemento("formAvaliacao");

    const campoId = elemento("avaliacaoEditandoId");

    const comentario = elemento("comentarioAvaliacao");

    if (formulario) {

        formulario.reset();

    }

    if (campoId) {

        campoId.value = "";

    }

    if (comentario) {

        comentario.value = "";

    }

    definirOculto(
        "btnCancelarEdicaoAvaliacao",
        true
    );

    selecionarNotaAvaliacao(0);

    atualizarContadorComentario();

}


/* =====================================================
   EXIBIR FORMULÁRIO OU AVALIAÇÃO EXISTENTE
===================================================== */

function atualizarMinhaAvaliacao() {

    definirOculto("formAvaliacao", true);

    definirOculto("minhaAvaliacao", true);

    definirOculto("avisoLoginAvaliacao", true);

    if (!usuario || !usuario.id) {

        definirOculto(
            "avisoLoginAvaliacao",
            false
        );

        return;

    }

    if (!avaliacoesCarregadas) {

        return;

    }


    /* EDITANDO UMA AVALIAÇÃO */

    if (avaliacaoEditando !== null) {

        definirOculto(
            "formAvaliacao",
            false
        );

        definirTexto(
            "tituloFormularioAvaliacao",
            "Editar avaliação"
        );

        definirTexto(
            "descricaoFormularioAvaliacao",
            "Atualize sua nota e seu comentário sobre este destino."
        );

        atualizarControlesAvaliacao();

        return;

    }


    /* USUÁRIO JÁ POSSUI UMA AVALIAÇÃO */

    if (minhaAvaliacaoAtual) {

        definirTexto(
            "tituloFormularioAvaliacao",
            "Sua avaliação"
        );

        definirTexto(
            "descricaoFormularioAvaliacao",
            "Você já avaliou este destino. Edite ou exclua sua avaliação quando quiser."
        );

        definirOculto(
            "minhaAvaliacao",
            false
        );

        const estrelas = elemento(
            "estrelasMinhaAvaliacao"
        );

        if (estrelas) {

            estrelas.textContent = gerarEstrelas(
                minhaAvaliacaoAtual.nota
            );

            estrelas.setAttribute(
                "aria-label",
                `${minhaAvaliacaoAtual.nota} de 5 estrelas`
            );

        }

        definirTexto(
            "dataMinhaAvaliacao",
            formatarDataAvaliacao(
                minhaAvaliacaoAtual.data_avaliacao
            )
        );

        definirTexto(
            "comentarioMinhaAvaliacao",
            minhaAvaliacaoAtual.comentario ||
            "Avaliação sem comentário."
        );

    } else {


        /* USUÁRIO AINDA NÃO AVALIOU */

        definirTexto(
            "tituloFormularioAvaliacao",
            "Avalie este destino"
        );

        definirTexto(
            "descricaoFormularioAvaliacao",
            "Já visitou este lugar? Compartilhe sua opinião e ajude outras pessoas a planejarem suas viagens."
        );

        definirOculto(
            "formAvaliacao",
            false
        );

    }

    atualizarControlesAvaliacao();

}


/* =====================================================
   ATUALIZAR MÉDIA DAS AVALIAÇÕES
===================================================== */

function atualizarResumoAvaliacoes(dados) {

    const total =
        Number(dados.total_avaliacoes) || 0;

    const media = dados.media_avaliacoes;

    const mediaValida =
        media !== null &&
        media !== undefined &&
        Number.isFinite(Number(media)) &&
        Number(media) >= 1 &&
        Number(media) <= 5;

    definirTexto(
        "mediaAvaliacoes",
        total > 0 && mediaValida
            ? Number(media).toLocaleString("pt-BR", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1
            })
            : "--"
    );

    const estrelas = elemento("estrelasMedia");

    if (estrelas) {

        estrelas.textContent = gerarEstrelas(
            mediaValida ? media : 0
        );

        estrelas.setAttribute(
            "aria-label",
            total > 0 && mediaValida
                ? `Média de ${media} de 5 estrelas`
                : "Nenhuma avaliação disponível"
        );

    }

    definirTexto(
        "totalAvaliacoes",
        total === 0
            ? "Nenhuma avaliação cadastrada"
            : total === 1
                ? "1 avaliação cadastrada"
                : `${total} avaliações cadastradas`
    );


    /* DISTRIBUIÇÃO DAS NOTAS */

    const chaves = {
        1: "uma_estrela",
        2: "duas_estrelas",
        3: "tres_estrelas",
        4: "quatro_estrelas",
        5: "cinco_estrelas"
    };

    for (let nota = 1; nota <= 5; nota++) {

        const quantidade =
            Number(
                dados.distribuicao?.[chaves[nota]]
            ) || 0;

        const porcentagem =
            total > 0
                ? (quantidade / total) * 100
                : 0;

        const barra = elemento(`barraNota${nota}`);

        if (barra) {

            barra.style.width =
                `${porcentagem}%`;

            barra.parentElement?.setAttribute(
                "aria-valuenow",
                String(Math.round(porcentagem))
            );

        }

        definirTexto(
            `quantidadeNota${nota}`,
            quantidade
        );

    }

}


/* =====================================================
   CONFIGURAR FOTO DO AUTOR DA AVALIAÇÃO
===================================================== */

function configurarFotoAutorAvaliacao(
    card,
    avaliacao
) {

    const inicial = card.querySelector(
        ".inicial-autor-avaliacao"
    );

    const foto = card.querySelector(
        ".foto-autor-avaliacao"
    );

    if (!inicial || !foto) return;

    inicial.textContent = (
        avaliacao.nome_usuario || "Viajante"
    ).charAt(0).toUpperCase();

    inicial.hidden = false;

    foto.hidden = true;

    if (!avaliacao.foto_perfil_usuario) {
        return;
    }

    try {

        const url = new URL(
            avaliacao.foto_perfil_usuario,
            API_DESTINOS + "/"
        );

        if (
            url.origin !== new URL(API_DESTINOS).origin ||
            !url.pathname.startsWith("/uploads/")
        ) {
            return;
        }

        foto.onload = () => {

            foto.hidden = false;

            inicial.hidden = true;

        };

        foto.onerror = () => {

            foto.hidden = true;

            inicial.hidden = false;

        };

        foto.src = url.href;

    } catch (erro) {

        foto.hidden = true;

        inicial.hidden = false;

    }

}


/* =====================================================
   CRIAR CARD DE AVALIAÇÃO
===================================================== */

function criarCardAvaliacao(avaliacao) {

    const template = elemento(
        "templateAvaliacaoDestino"
    );

    if (!template) {

        const card = document.createElement("article");

        card.className = "card-avaliacao";

        const nome = document.createElement("h4");

        nome.textContent =
            avaliacao.nome_usuario || "Viajante";

        const estrelas = document.createElement("p");

        estrelas.textContent =
            gerarEstrelas(avaliacao.nota);

        const comentario = document.createElement("p");

        comentario.textContent =
            avaliacao.comentario || "";

        card.append(nome, estrelas, comentario);

        return card;

    }

    const card = template.content.cloneNode(true);

    const nomeAutor = card.querySelector(
        ".nome-autor-avaliacao"
    );

    if (nomeAutor) {

        nomeAutor.textContent =
            avaliacao.nome_usuario || "Viajante";

    }

    const selo = card.querySelector(
        ".selo-avaliacao-propria"
    );

    if (selo) {

        selo.hidden =
            !usuario ||
            String(avaliacao.usuario_id) !==
            String(usuario.id);

    }

    const data = card.querySelector(
        ".data-avaliacao"
    );

    if (data) {

        data.textContent = formatarDataAvaliacao(
            avaliacao.data_avaliacao
        );

        if (avaliacao.data_avaliacao) {

            data.dateTime =
                avaliacao.data_avaliacao;

        }

    }

    const editada = card.querySelector(
        ".avaliacao-editada"
    );

    if (editada) {

        editada.hidden =
            !avaliacao.data_atualizacao;

    }

    const valorNota = card.querySelector(
        ".valor-nota-avaliacao"
    );

    if (valorNota) {

        valorNota.textContent =
            `${avaliacao.nota}/5`;

    }

    const estrelas = card.querySelector(
        ".estrelas-card-avaliacao"
    );

    if (estrelas) {

        estrelas.textContent =
            gerarEstrelas(avaliacao.nota);

        estrelas.setAttribute(
            "aria-label",
            `${avaliacao.nota} de 5 estrelas`
        );

    }

    const texto = card.querySelector(
        ".texto-avaliacao"
    );

    if (texto) {

        texto.textContent =
            avaliacao.comentario || "";

    }

    const conteudo = card.querySelector(
        ".conteudo-card-avaliacao"
    );

    if (conteudo) {

        conteudo.hidden =
            !avaliacao.comentario;

    }

    configurarFotoAutorAvaliacao(
        card,
        avaliacao
    );

    return card;

}


/* =====================================================
   LISTAR AVALIAÇÕES PUBLICADAS
===================================================== */

function renderizarAvaliacoes() {

    const lista = elemento("listaAvaliacoes");

    const ordenar = elemento("ordenarAvaliacoes");

    if (!lista) return;

    lista.innerHTML = "";

    definirOculto(
        "areaMaisAvaliacoes",
        true
    );

    if (ordenar) {

        ordenar.disabled =
            !avaliacoesCarregadas ||
            avaliacoesDestino.length === 0;

    }


    /* NENHUMA AVALIAÇÃO */

    if (!avaliacoesDestino.length) {

        const template = elemento(
            "templateAvaliacoesVazias"
        );

        if (template) {

            lista.appendChild(
                template.content.cloneNode(true)
            );

        } else {

            const mensagem = document.createElement("p");

            mensagem.className = "mensagem-vazia";

            mensagem.textContent =
                "Ainda não existem avaliações cadastradas para este destino. Seja a primeira pessoa a avaliar!";

            lista.appendChild(mensagem);

        }

        return;

    }


    /* ORDENAR AVALIAÇÕES */

    const avaliacoes = [...avaliacoesDestino];

    const ordenacao =
        ordenar?.value || "recentes";

    avaliacoes.sort((a, b) => {

        const dataA =
            new Date(a.data_avaliacao).getTime() || 0;

        const dataB =
            new Date(b.data_avaliacao).getTime() || 0;

        switch (ordenacao) {

            case "antigas":

                return dataA - dataB;

            case "maiores":

                return (
                    Number(b.nota) - Number(a.nota) ||
                    dataB - dataA
                );

            case "menores":

                return (
                    Number(a.nota) - Number(b.nota) ||
                    dataB - dataA
                );

            default:

                return dataB - dataA;

        }

    });


    /* EXIBIR AVALIAÇÕES */

    const fragmento =
        document.createDocumentFragment();

    avaliacoes
        .slice(0, limiteAvaliacoes)
        .forEach(avaliacao => {

            fragmento.appendChild(
                criarCardAvaliacao(avaliacao)
            );

        });

    lista.appendChild(fragmento);

    definirOculto(
        "areaMaisAvaliacoes",
        avaliacoes.length <= limiteAvaliacoes
    );

}


/* =====================================================
   CARREGAR AVALIAÇÕES DO BANCO DE DADOS
===================================================== */

async function carregarAvaliacoes() {

    if (
        !slugDestinoAtual ||
        carregandoAvaliacoes
    ) {
        return false;
    }

    if (!verificarSessaoDestino()) {
        return false;
    }

    carregandoAvaliacoes = true;

    avaliacoesCarregadas = false;

    const painel = elemento("painelAvaliacoes");

    const lista = elemento("listaAvaliacoes");

    definirOculto(
        "erroAvaliacoes",
        true
    );

    definirOculto(
        "formAvaliacao",
        true
    );

    definirOculto(
        "minhaAvaliacao",
        true
    );

    definirOculto(
        "areaMaisAvaliacoes",
        true
    );

    painel?.setAttribute(
        "aria-busy",
        "true"
    );

    lista?.setAttribute(
        "aria-busy",
        "true"
    );

    definirTexto(
        "totalAvaliacoes",
        "Carregando avaliações..."
    );

    if (lista) {

        lista.innerHTML = `
            <p class="mensagem-vazia">
                Carregando avaliações...
            </p>
        `;

    }

    atualizarControlesAvaliacao();

    let carregamentoConcluido = false;

    try {

        const dados = await requisitarDestino(
            `${API_DESTINOS}/destinos/${encodeURIComponent(slugDestinoAtual)}/avaliacoes`
        );

        if (!Array.isArray(dados?.avaliacoes)) {

            throw new Error(
                "Resposta inválida da API de avaliações."
            );

        }

        if (!verificarSessaoDestino()) {
            return false;
        }

        avaliacoesDestino = dados.avaliacoes;

        minhaAvaliacaoAtual =
            avaliacoesDestino.find(avaliacao =>
                String(avaliacao.usuario_id) ===
                String(usuario.id)
            ) || null;

        avaliacoesCarregadas = true;

        limiteAvaliacoes = 5;

        limparFormularioAvaliacao();

        atualizarResumoAvaliacoes(dados);

        renderizarAvaliacoes();

        carregamentoConcluido = true;

    } catch (erro) {

        console.error(
            "Erro ao carregar avaliações:",
            erro
        );

        avaliacoesCarregadas = false;

        avaliacoesDestino = [];

        minhaAvaliacaoAtual = null;

        atualizarResumoAvaliacoes({
            total_avaliacoes: 0,
            media_avaliacoes: null,
            distribuicao: {}
        });

        definirTexto(
            "totalAvaliacoes",
            "Avaliações indisponíveis"
        );

        definirOculto(
            "erroAvaliacoes",
            false
        );

        if (lista) {

            lista.innerHTML = `
                <p class="mensagem-vazia">
                    Não foi possível carregar as avaliações.
                    Verifique a conexão com o servidor e tente novamente.
                </p>
            `;

        }

    } finally {

        carregandoAvaliacoes = false;

        painel?.setAttribute(
            "aria-busy",
            "false"
        );

        lista?.setAttribute(
            "aria-busy",
            "false"
        );

        atualizarMinhaAvaliacao();

        atualizarControlesAvaliacao();

    }


    /* ABRIR EDIÇÃO PELO PERFIL */

    if (
        carregamentoConcluido &&
        !salvandoAvaliacao &&
        minhaAvaliacaoAtual
    ) {

        const parametros = new URLSearchParams(
            window.location.search
        );

        if (
            parametros.get("editarAvaliacao") === "true"
        ) {

            iniciarEdicaoAvaliacao();

            parametros.delete("editarAvaliacao");

            const consulta = parametros.toString();

            history.replaceState(
                null,
                "",
                window.location.pathname +
                (consulta ? `?${consulta}` : "") +
                window.location.hash
            );

        }

    }

    return carregamentoConcluido;

}


/* =====================================================
   EDITAR MINHA AVALIAÇÃO
===================================================== */

function iniciarEdicaoAvaliacao() {

    if (
        !minhaAvaliacaoAtual ||
        salvandoAvaliacao ||
        carregandoAvaliacoes ||
        !avaliacoesCarregadas
    ) {
        return;
    }

    if (!verificarSessaoDestino()) {
        return;
    }

    avaliacaoEditando =
        minhaAvaliacaoAtual.id;

    const campoId = elemento(
        "avaliacaoEditandoId"
    );

    const comentario = elemento(
        "comentarioAvaliacao"
    );

    if (campoId) {

        campoId.value =
            avaliacaoEditando;

    }

    if (comentario) {

        comentario.value =
            minhaAvaliacaoAtual.comentario || "";

    }

    definirOculto(
        "btnCancelarEdicaoAvaliacao",
        false
    );

    selecionarNotaAvaliacao(
        minhaAvaliacaoAtual.nota
    );

    atualizarContadorComentario();

    atualizarMinhaAvaliacao();

    mostrarMensagemAvaliacao("");

    elemento(
        "areaFormularioAvaliacao"
    )?.scrollIntoView({
        behavior: "auto",
        block: "start"
    });

}


/* =====================================================
   CANCELAR EDIÇÃO DA AVALIAÇÃO
===================================================== */

function cancelarEdicaoAvaliacao() {

    if (
        salvandoAvaliacao ||
        carregandoAvaliacoes
    ) {
        return;
    }

    limparFormularioAvaliacao();

    atualizarMinhaAvaliacao();

    mostrarMensagemAvaliacao("");

}


/* =====================================================
   EXCLUIR MINHA AVALIAÇÃO
===================================================== */

async function excluirMinhaAvaliacao() {

    if (
        !minhaAvaliacaoAtual ||
        salvandoAvaliacao ||
        carregandoAvaliacoes ||
        !avaliacoesCarregadas
    ) {
        return;
    }

    if (!verificarSessaoDestino()) {
        return;
    }

    const confirmar = window.confirm(
        "Tem certeza de que deseja excluir sua avaliação?"
    );

    if (!confirmar) return;

    const avaliacaoId =
        minhaAvaliacaoAtual.id;

    salvandoAvaliacao = true;

    atualizarControlesAvaliacao();

    mostrarMensagemAvaliacao(
        "Excluindo avaliação..."
    );

    try {

        await requisitarDestino(
            `${obterUrlAvaliacoesUsuario()}/${encodeURIComponent(avaliacaoId)}`,
            {
                method: "DELETE"
            }
        );

        if (!verificarSessaoDestino()) {
            return;
        }

        const atualizado =
            await carregarAvaliacoes();

        mostrarMensagemAvaliacao(
            atualizado
                ? "Avaliação excluída com sucesso!"
                : "Avaliação excluída, mas não foi possível atualizar a lista.",
            atualizado ? "sucesso" : "info"
        );

    } catch (erro) {

        if (erro.status === 404) {

            await carregarAvaliacoes();

        }

        mostrarMensagemAvaliacao(
            erro.message ||
            "Não foi possível excluir a avaliação.",
            "erro"
        );

    } finally {

        salvandoAvaliacao = false;

        atualizarControlesAvaliacao();

    }

}


/* =====================================================
   PUBLICAR OU ATUALIZAR AVALIAÇÃO
===================================================== */

async function enviarAvaliacao(evento) {

    evento.preventDefault();

    if (
        salvandoAvaliacao ||
        carregandoAvaliacoes ||
        !avaliacoesCarregadas ||
        !slugDestinoAtual
    ) {
        return;
    }

    if (!verificarSessaoDestino()) {
        return;
    }


    /* VALIDAR NOTA */

    if (
        !Number.isInteger(notaSelecionada) ||
        notaSelecionada < 1 ||
        notaSelecionada > 5
    ) {

        mostrarMensagemAvaliacao(
            "Selecione uma nota de 1 a 5 estrelas.",
            "erro"
        );

        return;

    }


    /* VALIDAR COMENTÁRIO */

    const comentario = (
        elemento("comentarioAvaliacao")?.value || ""
    ).trim();

    if (comentario.length > 1000) {

        mostrarMensagemAvaliacao(
            "O comentário deve ter até 1000 caracteres.",
            "erro"
        );

        return;

    }

    const editando =
        avaliacaoEditando !== null;

    const dados = {
        nota: notaSelecionada,
        comentario: comentario || null
    };

    if (!editando) {

        dados.destino_slug =
            slugDestinoAtual;

    }

    const url = editando
        ? `${obterUrlAvaliacoesUsuario()}/${encodeURIComponent(avaliacaoEditando)}`
        : obterUrlAvaliacoesUsuario();

    salvandoAvaliacao = true;

    atualizarControlesAvaliacao();

    mostrarMensagemAvaliacao(
        "Salvando sua avaliação..."
    );

    try {

        await requisitarDestino(url, {

            method: editando ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(dados)

        });

        if (!verificarSessaoDestino()) {
            return;
        }

        const atualizado =
            await carregarAvaliacoes();

        mostrarMensagemAvaliacao(
            atualizado
                ? editando
                    ? "Avaliação atualizada com sucesso!"
                    : "Avaliação publicada com sucesso!"
                : "Avaliação salva, mas não foi possível atualizar a lista.",
            atualizado ? "sucesso" : "info"
        );

    } catch (erro) {

        console.error(
            "Erro ao salvar avaliação:",
            erro
        );

        if (
            erro.status === 409 ||
            (editando && erro.status === 404)
        ) {

            await carregarAvaliacoes();

        }

        mostrarMensagemAvaliacao(
            erro.message ||
            "Não foi possível salvar a avaliação. Tente novamente.",
            "erro"
        );

    } finally {

        salvandoAvaliacao = false;

        atualizarControlesAvaliacao();

    }

}


/* =====================================================
   CONFIGURAR FORMULÁRIO DE AVALIAÇÃO
===================================================== */

function configurarFormularioAvaliacao() {

    const formulario = elemento("formAvaliacao");

    if (!formulario) {

        console.error(
            "Formulário de avaliação não encontrado no HTML."
        );

        return;

    }

    formulario.addEventListener(
        "submit",
        enviarAvaliacao
    );

    elemento(
        "comentarioAvaliacao"
    )?.addEventListener(
        "input",
        atualizarContadorComentario
    );

    elemento(
        "btnEditarMinhaAvaliacao"
    )?.addEventListener(
        "click",
        iniciarEdicaoAvaliacao
    );

    elemento(
        "btnExcluirMinhaAvaliacao"
    )?.addEventListener(
        "click",
        excluirMinhaAvaliacao
    );

    elemento(
        "btnCancelarEdicaoAvaliacao"
    )?.addEventListener(
        "click",
        cancelarEdicaoAvaliacao
    );

    elemento(
        "btnRecarregarAvaliacoes"
    )?.addEventListener("click", () => {

        if (!salvandoAvaliacao) {

            carregarAvaliacoes();

        }

    });

    elemento(
        "ordenarAvaliacoes"
    )?.addEventListener("change", () => {

        if (!avaliacoesCarregadas) return;

        limiteAvaliacoes = 5;

        renderizarAvaliacoes();

    });

    elemento(
        "btnMaisAvaliacoes"
    )?.addEventListener("click", () => {

        if (!avaliacoesCarregadas) return;

        limiteAvaliacoes += 5;

        renderizarAvaliacoes();

    });

    atualizarContadorComentario();

    atualizarControlesAvaliacao();

}


/* =====================================================
   RELATOS DE VIAJANTES
===================================================== */

function carregarRelatos() {

    const container = elemento("listaRelatos");

    if (!container) return;

    container.innerHTML = `
        <p class="mensagem-vazia">
            Os relatos de viajantes serão adicionados aqui
            com seus respectivos links de origem.

            Eles serão apresentados separadamente das
            avaliações feitas pelos usuários do TripInsight.
        </p>
    `;

}


/* =====================================================
   CARREGAR DESTINO SELECIONADO
===================================================== */

function carregarDestino() {

    const parametros = new URLSearchParams(
        window.location.search
    );

    const destinoParametro =
        parametros.get("destino") ||
        parametros.get("slug") ||
        "";


    /* ACEITAR NOME OU SLUG DO DESTINO */

    const nome = Object.hasOwn(
        destinos,
        destinoParametro
    )
        ? destinoParametro
        : Object.keys(slugsDestinos).find(
            item =>
                slugsDestinos[item] === destinoParametro
        );

    const destino = nome
        ? destinos[nome]
        : null;


    /* VERIFICAR SE O DESTINO EXISTE */

    if (!destino) {

        definirTexto(
            "nomeDestino",
            "Destino não encontrado"
        );

        definirTexto(
            "resumoDestino",
            "Não foi possível localizar as informações deste destino."
        );

        const imagem = elemento("imagemDestino");

        if (imagem) {

            imagem.style.display = "none";

        }

        definirDesabilitado(
            "btnAdicionarPlano",
            true
        );

        definirDesabilitado(
            "btnFavoritarDestino",
            true
        );

        definirDesabilitado(
            "btnEnviarAvaliacao",
            true
        );

        definirOculto(
            "secaoAvaliacoes",
            true
        );

        return;

    }


    /* DEFINIR DESTINO ATUAL */

    destinoAtual = destino;

    nomeDestinoAtual = nome;

    slugDestinoAtual = slugsDestinos[nome];


    /* TÍTULO DA PÁGINA */

    document.title =
        nome + " | TripInsight";


    /* INFORMAÇÕES PRINCIPAIS */

    definirTexto(
        "nomeDestino",
        nome
    );

    definirTexto(
        "estadoDestino",
        destino.estado
    );

    definirTexto(
        "resumoDestino",
        destino.resumo
    );

    definirTexto(
        "descricaoDestino",
        destino.descricao
    );


    /* IMAGEM PRINCIPAL */

    const imagem = elemento("imagemDestino");

    if (imagem) {

        imagem.src = destino.imagem;

        imagem.alt = "Paisagem de " + nome;

    }


    /* MELHOR ÉPOCA */

    definirTexto(
        "melhorEpoca",
        destino.epoca
    );


    /* TRANSPORTE */

    definirTexto(
        "transporteDestino",
        destino.transporte
    );


    /* HOSPEDAGEM */

    definirTexto(
        "hospedagemDestino",
        destino.hospedagem
    );


    /* ORÇAMENTO */

    definirTexto(
        "orcamentoDestino",
        destino.orcamento
    );


    /* PONTOS TURÍSTICOS */

    mostrarItens(
        "pontosTuristicos",
        destino.pontos
    );


    /* ATIVIDADES */

    mostrarItens(
        "atividadesDestino",
        destino.atividades
    );


    /* CARREGAR ORÇAMENTOS */

    carregarOrcamento(destino);

    carregarFontesOrcamento();


    /* CARREGAR RELATOS */

    carregarRelatos();


    /* CONFIGURAR PLANO DE VIAGEM */

    configurarBotaoPlano(nome);


    /* CONFIGURAR FAVORITOS */

    configurarFavoritoDestino(nome);


    /* CARREGAR AVALIAÇÕES REAIS */

    carregarAvaliacoes();

}


/* =====================================================
   VERIFICAR ALTERAÇÃO DE CONTA
===================================================== */

window.addEventListener("storage", evento => {

    if (
        evento.key === "usuario" ||
        evento.key === null
    ) {

        if (!mesmaContaDestino()) {

            definirDesabilitado(
                "btnFavoritarDestino",
                true
            );

            definirDesabilitado(
                "btnEnviarAvaliacao",
                true
            );

            window.location.href = "login.html";

        }

    }

});


/* =====================================================
   ATUALIZAR AVALIAÇÕES AO RETORNAR À PÁGINA
===================================================== */

window.addEventListener("pageshow", evento => {

    if (!usuario || !usuario.id) {
        return;
    }

    if (!verificarSessaoDestino()) {
        return;
    }

    if (
        evento.persisted &&
        slugDestinoAtual &&
        !salvandoAvaliacao &&
        !carregandoAvaliacoes
    ) {

        carregarAvaliacoes();

    }

});


/* =====================================================
   INICIAR PÁGINA
===================================================== */

function iniciarPaginaDestino() {

    if (!usuario || !usuario.id) {

        window.location.href = "login.html";

        return;

    }

    configurarSeletorOrcamento();

    configurarEstrelas();

    configurarFormularioAvaliacao();

    carregarDestino();

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        iniciarPaginaDestino,
        {
            once: true
        }
    );

} else {

    iniciarPaginaDestino();

}
