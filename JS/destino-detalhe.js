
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
   MOSTRAR FOTO OU INICIAL DO USUÁRIO
===================================================== */

const fotoUsuario = document.getElementById("fotoUsuario");
const inicialUsuario = document.getElementById("inicialUsuario");

if (usuario && usuario.id) {
    if (inicialUsuario) {
        inicialUsuario.textContent =
            usuario.nome?.charAt(0).toUpperCase() || "U";
    }

    if (usuario.foto_perfil && fotoUsuario) {
        fotoUsuario.src =
            "http://127.0.0.1:8000/" + usuario.foto_perfil;

        fotoUsuario.style.display = "block";

        if (inicialUsuario) {
            inicialUsuario.style.display = "none";
        }
    }
}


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
   CRIAR CARDS DE PONTOS TURÍSTICOS E ATIVIDADES
===================================================== */

function mostrarItens(containerId, itens) {
    const container = document.getElementById(containerId);

    if (!container) return;

    container.innerHTML = "";

    itens.forEach((item, indice) => {
        const artigo = document.createElement("article");
        artigo.className = "card-informacao";

        const numero = document.createElement("span");
        numero.className = "numero-informacao";
        numero.textContent = String(indice + 1).padStart(2, "0");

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

let perfilOrcamentoAtual = "solo";
let destinoAtual = null;

function carregarOrcamento(destino) {
    const custos = destino.custos;

    if (!custos) return;

    const perfil = custos[perfilOrcamentoAtual];

    const titulo = document.getElementById("tituloPerfilOrcamento");
    const descricao = document.getElementById("descricaoPerfilOrcamento");
    const valor = document.getElementById("valorOrcamento");
    const tabela = document.getElementById("tabelaCustos");
    const duracao = document.getElementById("duracaoOrcamento");
    const passagens = document.getElementById("passagensOrcamento");
    const estilo = document.getElementById("estiloOrcamento");

    if (!perfil || !tabela) return;

    if (perfilOrcamentoAtual === "solo") {
        titulo.textContent = "Viajante solo";
        descricao.textContent =
            "Estimativa para uma pessoa durante a viagem de referência.";
    } else {
        titulo.textContent = "Família (4 pessoas)";
        descricao.textContent =
            "Estimativa para dois adultos e duas crianças durante a viagem de referência.";
    }

    valor.textContent = formatarFaixa(perfil.minimo, perfil.maximo);

    if (duracao) duracao.textContent = custos.duracao;
    if (passagens) passagens.textContent = custos.passagens;
    if (estilo) estilo.textContent = custos.estilo;

    tabela.innerHTML = "";

    perfil.categorias.forEach((categoria) => {
        const linha = document.createElement("tr");

        const nomeCategoria = document.createElement("td");
        nomeCategoria.textContent = categoria[0];

        const valorCategoria = document.createElement("td");
        valorCategoria.textContent =
            formatarFaixa(categoria[1], categoria[2]);

        linha.appendChild(nomeCategoria);
        linha.appendChild(valorCategoria);

        tabela.appendChild(linha);
    });
}


function configurarSeletorOrcamento() {
    const botoes = document.querySelectorAll(".opcao-orcamento");

    botoes.forEach((botao) => {
        botao.addEventListener("click", () => {
            perfilOrcamentoAtual = botao.dataset.perfil;

            botoes.forEach((item) => {
                item.classList.remove("ativa");
            });

            botao.classList.add("ativa");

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
    const container = document.getElementById("fontesPrecos");

    if (!container) return;

    container.innerHTML = `
        <p>
            Os valores são referências de pesquisa para planejamento.
            Não representam reservas, cotações garantidas ou preços em tempo real.
            As estimativas podem variar conforme a temporada, a hospedagem,
            a alimentação e os passeios escolhidos.
        </p>
        <p>
            As passagens aéreas não estão incluídas nos valores apresentados.
            Consulte as fontes e condições de cada pesquisa antes de tomar
            uma decisão.
        </p>
    `;
}


/* =====================================================
   ADICIONAR DESTINO AO PLANO DE VIAGEM
===================================================== */

function configurarBotaoPlano(nomeDestino) {
    const botao = document.getElementById("btnAdicionarPlano");

    if (!botao) return;

    botao.addEventListener("click", () => {
        if (!usuario || !usuario.id) {
            window.location.href = "login.html";
            return;
        }

        let plano = [];

        try {
            plano = JSON.parse(
                localStorage.getItem("planoViagem") || "[]"
            );
        } catch (erro) {
            plano = [];
        }

        const destinoJaAdicionado = plano.some((item) =>
            item.destino === nomeDestino &&
            String(item.usuario_id) === String(usuario.id)
        );

        if (destinoJaAdicionado) {
            alert("Esse destino já está no seu Plano de viagem.");
            return;
        }

        plano.push({
            destino: nomeDestino,
            usuario_id: usuario.id,
            data_adicao: new Date().toISOString()
        });

        localStorage.setItem("planoViagem", JSON.stringify(plano));

        alert(
            nomeDestino +
            " foi adicionado ao seu Plano de viagem!"
        );
    });
}


/* =====================================================
   AVALIAÇÕES: SELEÇÃO DE ESTRELAS
===================================================== */

let notaSelecionada = 0;

function configurarEstrelas() {
    const botoes = document.querySelectorAll(
        "#seletorEstrelas button"
    );

    const campoNota = document.getElementById("notaAvaliacao");

    botoes.forEach((botao) => {
        botao.addEventListener("click", () => {
            notaSelecionada = Number(botao.dataset.nota);

            if (campoNota) {
                campoNota.value = notaSelecionada;
            }

            botoes.forEach((estrela) => {
                const nota = Number(estrela.dataset.nota);

                estrela.classList.toggle(
                    "selecionada",
                    nota <= notaSelecionada
                );

                estrela.textContent =
                    nota <= notaSelecionada ? "★" : "☆";
            });
        });
    });
}


/* =====================================================
   ENVIO DE AVALIAÇÃO
===================================================== */

function configurarFormularioAvaliacao() {
    const formulario = document.getElementById("formAvaliacao");
    const mensagem = document.getElementById("mensagemAvaliacao");

    if (!formulario) return;

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        if (!notaSelecionada) {
            if (mensagem) {
                mensagem.textContent =
                    "Selecione uma nota de uma a cinco estrelas.";
            }

            return;
        }

        if (mensagem) {
            mensagem.textContent =
                "Sua nota foi selecionada, mas o envio de avaliações ainda está sendo conectado ao sistema. Ela não foi salva.";
        }
    });
}


/* =====================================================
   CARREGAR AVALIAÇÕES
===================================================== */

function carregarAvaliacoes() {
    const media = document.getElementById("mediaAvaliacoes");
    const estrelas = document.getElementById("estrelasMedia");
    const total = document.getElementById("totalAvaliacoes");
    const lista = document.getElementById("listaAvaliacoes");

    if (media) media.textContent = "--";

    if (estrelas) {
        estrelas.textContent = "☆ ☆ ☆ ☆ ☆";
    }

    if (total) {
        total.textContent = "Nenhuma avaliação cadastrada";
    }

    if (lista) {
        lista.innerHTML = `
            <p class="mensagem-vazia">
                Ainda não existem avaliações cadastradas para este destino.
                As notas serão exibidas aqui quando a integração com o
                banco de dados estiver disponível.
            </p>
        `;
    }
}


/* =====================================================
   RELATOS DE VIAJANTES
===================================================== */

function carregarRelatos() {
    const container = document.getElementById("listaRelatos");

    if (!container) return;

    container.innerHTML = `
        <p class="mensagem-vazia">
            Os relatos de viajantes serão adicionados aqui com seus
            respectivos links de origem. Eles serão apresentados
            separadamente das avaliações feitas pelos usuários do TripInsight.
        </p>
    `;
}


/* =====================================================
   CARREGAR DESTINO SELECIONADO
===================================================== */

function carregarDestino() {
    const parametros = new URLSearchParams(window.location.search);
    const nome = parametros.get("destino");

    const destino = destinos[nome];

    if (!destino) {
        document.getElementById("nomeDestino").textContent =
            "Destino não encontrado";

        document.getElementById("resumoDestino").textContent =
            "Não foi possível localizar as informações deste destino.";

        document.getElementById("imagemDestino").style.display = "none";

        return;
    }

    destinoAtual = destino;

    document.title = nome + " | TripInsight";

    document.getElementById("nomeDestino").textContent = nome;

    document.getElementById("estadoDestino").textContent =
        destino.estado;

    document.getElementById("resumoDestino").textContent =
        destino.resumo;

    document.getElementById("descricaoDestino").textContent =
        destino.descricao;

    const imagem = document.getElementById("imagemDestino");

    imagem.src = destino.imagem;
    imagem.alt = "Paisagem de " + nome;

    document.getElementById("melhorEpoca").textContent =
        destino.epoca;

    document.getElementById("transporteDestino").textContent =
        destino.transporte;

    document.getElementById("hospedagemDestino").textContent =
        destino.hospedagem;

    const orcamentoAntigo = document.getElementById("orcamentoDestino");

    if (orcamentoAntigo) {
        orcamentoAntigo.textContent = destino.orcamento;
    }

    mostrarItens("pontosTuristicos", destino.pontos);
    mostrarItens("atividadesDestino", destino.atividades);

    carregarOrcamento(destino);
    carregarFontesOrcamento();
    carregarAvaliacoes();
    carregarRelatos();
    configurarBotaoPlano(nome);
}


/* =====================================================
   INICIAR PÁGINA
===================================================== */

if (usuario && usuario.id) {
    configurarSeletorOrcamento();
    configurarEstrelas();
    configurarFormularioAvaliacao();
    carregarDestino();
}
