/* =========================================================
   TRIPINSIGHT — PÁGINA INICIAL
========================================================= */

(function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const API_URL =
        window.TripAuth?.API_URL ||
        "http://127.0.0.1:8000";

    const html = document.documentElement;

    const preferenciaSistema = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let usuario = null;
    let enviandoContato = false;
    let elementoAnterior = null;


/* =========================================================
   DESTINOS DISPONÍVEIS
========================================================= */

    const destinos = [

        {
            nome: "Gramado",
            slug: "gramado",
            estado: "Rio Grande do Sul",
            palavras: "serra frio inverno casal gastronomia"
        },

        {
            nome: "Porto de Galinhas",
            slug: "porto-de-galinhas",
            estado: "Pernambuco",
            palavras: "praia piscinas naturais litoral"
        },

        {
            nome: "Salvador",
            slug: "salvador",
            estado: "Bahia",
            palavras: "praia cultura historia gastronomia"
        },

        {
            nome: "Rio de Janeiro",
            slug: "rio-de-janeiro",
            estado: "Rio de Janeiro",
            palavras: "praia cristo redentor copacabana"
        },

        {
            nome: "Foz do Iguaçu",
            slug: "foz-do-iguacu",
            estado: "Paraná",
            palavras: "cataratas natureza familia"
        },

        {
            nome: "Maragogi",
            slug: "maragogi",
            estado: "Alagoas",
            palavras: "praia mar piscinas naturais"
        },

        {
            nome: "Lençóis Maranhenses",
            slug: "lencois-maranhenses",
            estado: "Maranhão",
            palavras: "dunas lagoas natureza aventura"
        },

        {
            nome: "Bonito",
            slug: "bonito",
            estado: "Mato Grosso do Sul",
            palavras: "natureza aventura ecoturismo"
        },

        {
            nome: "Campos do Jordão",
            slug: "campos-do-jordao",
            estado: "São Paulo",
            palavras: "serra frio inverno romantico casal"
        },

        {
            nome: "São Paulo",
            slug: "sao-paulo",
            estado: "São Paulo",
            palavras: "cidade museus gastronomia cultura"
        },

        {
            nome: "Florianópolis",
            slug: "florianopolis",
            estado: "Santa Catarina",
            palavras: "praia trilhas lagoas natureza"
        },

        {
            nome: "Fortaleza",
            slug: "fortaleza",
            estado: "Ceará",
            palavras: "praia orla cultura litoral"
        },

        {
            nome: "Natal",
            slug: "natal",
            estado: "Rio Grande do Norte",
            palavras: "praia dunas litoral natureza"
        },

        {
            nome: "Recife e Olinda",
            slug: "recife-e-olinda",
            estado: "Pernambuco",
            palavras: "historia arquitetura cultura carnaval"
        },

        {
            nome: "Brasília",
            slug: "brasilia",
            estado: "Distrito Federal",
            palavras: "arquitetura modernismo cultura"
        },

        {
            nome: "Búzios",
            slug: "buzios",
            estado: "Rio de Janeiro",
            palavras: "praia casal litoral peninsula"
        },

        {
            nome: "Manaus",
            slug: "manaus",
            estado: "Amazonas",
            palavras: "amazonia floresta natureza cultura"
        }

    ];


/* =========================================================
   FUNÇÕES AUXILIARES
========================================================= */

    function normalizarTexto(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }


    function definirTexto(id, texto) {

        const elemento = $(id);

        if (elemento) {

            elemento.textContent = texto;

        }

    }


    function definirBotao(id, texto, href) {

        const botao = $(id);

        if (!botao) return;

        const rotulo = botao.querySelector("span");

        if (rotulo) {

            rotulo.textContent = texto;

        } else {

            const icone = botao.querySelector("i");

            botao.replaceChildren();

            if (icone) {

                botao.appendChild(icone);

            }

            botao.appendChild(
                document.createTextNode(" " + texto)
            );

        }

        if (href) {

            botao.href = href;

        }

    }


    function reduzirAnimacoes() {

        return (
            html.dataset.reduzirAnimacoes === "true" ||
            preferenciaSistema.matches
        );

    }


    function rolarPara(elemento) {

        if (!elemento) return;

        elemento.scrollIntoView({

            behavior: reduzirAnimacoes()
                ? "instant"
                : "smooth",

            block: "start"

        });

    }


/* =========================================================
   USUÁRIO LOGADO
========================================================= */

    function obterUsuario() {

        try {

            const dados = localStorage.getItem("usuario");

            if (!dados) return null;

            const usuarioSalvo = JSON.parse(dados);

            if (
                !usuarioSalvo ||
                !Number.isInteger(Number(usuarioSalvo.id)) ||
                Number(usuarioSalvo.id) <= 0
            ) {

                return null;

            }

            return usuarioSalvo;

        } catch {

            return null;

        }

    }


    function obterPrimeiroNome() {

        const nome = String(
            usuario?.nome || ""
        ).trim();

        return nome.split(/\s+/)[0] || "Viajante";

    }


/* =========================================================
   PERSONALIZAÇÃO DO BANNER
========================================================= */

    function atualizarBanner() {

        const titulo = $("heroTitulo");

        if (usuario) {

            definirTexto(

                "heroEtiqueta",

                "SUA PRÓXIMA AVENTURA ESPERA POR VOCÊ"

            );

            if (titulo) {

                titulo.textContent =
                    `Olá, ${obterPrimeiroNome()}!`;

                const destaque =
                    document.createElement("span");

                destaque.textContent =
                    "Qual será sua próxima aventura?";

                titulo.appendChild(destaque);

            }

            definirTexto(

                "heroDescricao",

                "Continue explorando novos destinos, organize suas próximas viagens e compartilhe suas histórias com outros viajantes."

            );

            definirBotao(

                "heroBotaoPrincipal",

                "Planejar uma viagem",

                "planejamento.html"

            );

        } else {

            definirTexto(

                "heroEtiqueta",

                "SUA PRÓXIMA VIAGEM COMEÇA AQUI"

            );

            if (titulo) {

                titulo.textContent =
                    "Sua próxima história";

                const destaque =
                    document.createElement("span");

                destaque.textContent =
                    "começa com uma viagem.";

                titulo.appendChild(destaque);

            }

            definirTexto(

                "heroDescricao",

                "Descubra lugares incríveis, inspire-se com experiências de outros viajantes e encontre novas possibilidades para sua próxima aventura."

            );

            definirBotao(

                "heroBotaoPrincipal",

                "Comece sua jornada",

                "cadastro.html"

            );

        }

        definirBotao(

            "botaoExplorar",

            "Explorar destinos",

            "destinos.html"

        );

    }


/* =========================================================
   PERSONALIZAÇÃO DA CHAMADA FINAL
========================================================= */

    function atualizarChamadaFinal() {

        const chamadaLogin = $("chamadaLogin");

        if (usuario) {

            definirTexto(

                "chamadaEtiqueta",

                "CONTINUE SUA JORNADA"

            );

            definirTexto(

                "chamadaTitulo",

                "Sua próxima aventura está esperando."

            );

            definirTexto(

                "chamadaDescricao",

                "Explore novas possibilidades e transforme seus próximos planos em experiências inesquecíveis."

            );

            definirBotao(

                "botaoChamadaFinal",

                "Acessar Meu TripInsight",

                "dashboard.html"

            );

            if (chamadaLogin) {

                chamadaLogin.hidden = true;

            }

        } else {

            definirTexto(

                "chamadaEtiqueta",

                "O MUNDO ESPERA POR VOCÊ"

            );

            definirTexto(

                "chamadaTitulo",

                "Toda grande viagem começa com uma ideia."

            );

            definirTexto(

                "chamadaDescricao",

                "Faça parte do TripInsight e descubra uma nova maneira de planejar, explorar e compartilhar suas viagens."

            );

            definirBotao(

                "botaoChamadaFinal",

                "Criar minha conta",

                "cadastro.html"

            );

            if (chamadaLogin) {

                chamadaLogin.hidden = false;

            }

        }

    }


/* =========================================================
   LINKS E NAVEGAÇÃO
========================================================= */

    function atualizarLinks() {

        document.querySelectorAll(
            "[data-requer-login]"
        ).forEach(link => {

            const destino = link.dataset.requerLogin;

            if (!destino) return;

            link.href = usuario
                ? destino
                : "cadastro.html";

        });

        definirBotao(

            "botaoCadastro",

            "Conheça nossa história",

            "sobre.html"

        );

        definirBotao(

            "botaoCompartilharExperiencia",

            usuario
                ? "Compartilhar minha experiência"
                : "Faça parte da comunidade",

            usuario
                ? "experiencias.html#publicar"
                : "cadastro.html"

        );

        document.querySelectorAll(

            '.footer a[href="#sobre"]'

        ).forEach(link => {

            link.href = "sobre.html";

        });

    }


    function atualizarSessao() {

        usuario = obterUsuario();

        atualizarBanner();

        atualizarChamadaFinal();

        atualizarLinks();

    }


/* =========================================================
   AVISOS
========================================================= */

    function mostrarAviso(mensagem, tipo = "info") {

        if (
            window.TripAvisos &&
            typeof window.TripAvisos.mostrar === "function"
        ) {

            try {

                window.TripAvisos.mostrar(
                    mensagem,
                    tipo
                );

                return;

            } catch (erro) {

                console.warn(erro);

            }

        }

        window.alert(mensagem);

    }


/* =========================================================
   ABRIR DESTINO
========================================================= */

    function abrirDestino(slug) {

        const destino = destinos.find(
            item => item.slug === slug
        );

        if (!destino) return;

        if (!obterUsuario()) {

            const mensagem =
                "Entre na sua conta para conhecer todos os detalhes deste destino.";

            if (
                window.TripAvisos &&
                typeof window.TripAvisos.redirecionar === "function"
            ) {

                try {

                    const redirecionou =
                        window.TripAvisos.redirecionar(

                            "login.html",

                            mensagem,

                            "info"

                        );

                    if (redirecionou) return;

                } catch (erro) {

                    console.warn(erro);

                }

            }

            window.location.href = "login.html";

            return;

        }

        window.location.href =
            "destino-detalhe.html?destino=" +
            encodeURIComponent(slug);

    }


    function configurarLinksDestinos() {

        document.addEventListener("click", evento => {

            const link = evento.target.closest(

                'a[href*="destino-detalhe.html"]'

            );

            if (!link) return;

            const url = new URL(

                link.href,

                window.location.href

            );

            const slug =
                url.searchParams.get("destino");

            if (!slug) return;

            evento.preventDefault();

            abrirDestino(slug);

        });

    }


/* =========================================================
   PESQUISA DE DESTINOS
========================================================= */

    const pesquisaForm = $("pesquisaForm");

    const campoPesquisa = $("campoPesquisa");

    const cardsDestinos = $("cardsDestinos");

    const mensagemPesquisa = $("mensagemPesquisa");

    const semResultados = $("semResultados");


    const cardsOriginais = cardsDestinos

        ? Array.from(cardsDestinos.children).map(

            card => card.cloneNode(true)

        )

        : [];


    function buscarDestinos(termo) {

        const pesquisa = normalizarTexto(termo);

        if (!pesquisa) return [];

        const palavras = pesquisa.split(/\s+/);

        return destinos.filter(destino => {

            const conteudo = normalizarTexto(

                `${destino.nome} ${destino.estado} ${destino.palavras}`

            );

            return palavras.every(

                palavra => conteudo.includes(palavra)

            );

        });

    }


/* =========================================================
   CRIAR CARD DE RESULTADO
========================================================= */

    function criarCardResultado(destino) {

        const card = document.createElement("article");

        card.className = "card card-destino";

        card.dataset.destino = destino.slug;


        const imagemContainer =
            document.createElement("div");

        imagemContainer.className =
            "card-imagem-container";


        const imagem = document.createElement("img");

        imagem.className = "card-imagem";

        imagem.src =
            `../image/destinos/${destino.slug}.jpg`;

        imagem.alt =
            `Paisagem de ${destino.nome}`;

        imagem.loading = "lazy";


        imagem.addEventListener("error", () => {

            imagem.hidden = true;

            imagemContainer.style.background =
                "linear-gradient(135deg, #dbeafe, #93c5fd)";

            imagemContainer.setAttribute(
                "role",
                "img"
            );

            imagemContainer.setAttribute(

                "aria-label",

                `Imagem de ${destino.nome} indisponível`

            );

        }, { once: true });


        imagemContainer.appendChild(imagem);


        const conteudo =
            document.createElement("div");

        conteudo.className = "card-conteudo";


        const local =
            document.createElement("span");

        local.className = "card-local";


        const marcador =
            document.createElement("i");

        marcador.className =
            "fa-solid fa-location-dot";

        marcador.setAttribute(
            "aria-hidden",
            "true"
        );

        local.append(

            marcador,

            document.createTextNode(
                " " + destino.estado
            )

        );


        const titulo =
            document.createElement("h3");

        titulo.textContent = destino.nome;


        const descricao =
            document.createElement("p");

        descricao.textContent =
            `Conheça ${destino.nome} e descubra novas possibilidades para sua próxima viagem.`;


        const link =
            document.createElement("a");

        link.className = "card-link";

        link.href =
            `destino-detalhe.html?destino=${encodeURIComponent(destino.slug)}`;

        link.textContent = "Explorar destino ";


        const seta =
            document.createElement("i");

        seta.className =
            "fa-solid fa-arrow-right";

        seta.setAttribute(
            "aria-hidden",
            "true"
        );

        link.appendChild(seta);


        conteudo.append(

            local,

            titulo,

            descricao,

            link

        );

        card.append(

            imagemContainer,

            conteudo

        );

        return card;

    }


/* =========================================================
   RESTAURAR DESTINOS ORIGINAIS
========================================================= */

    function restaurarDestinos() {

        if (!cardsDestinos) return;

        cardsDestinos.replaceChildren(

            ...cardsOriginais.map(

                card => card.cloneNode(true)

            )

        );

        cardsDestinos.hidden = false;

        if (semResultados) {

            semResultados.hidden = true;

        }

        if (mensagemPesquisa) {

            mensagemPesquisa.textContent = "";

        }

    }


/* =========================================================
   REALIZAR PESQUISA
========================================================= */

    function realizarPesquisa(rolar = false) {

        if (!campoPesquisa || !cardsDestinos) {

            return;

        }

        const termo = campoPesquisa.value.trim();

        if (!termo) {

            restaurarDestinos();

            return;

        }

        const resultados = buscarDestinos(termo);

        cardsDestinos.replaceChildren();

        if (!resultados.length) {

            cardsDestinos.hidden = true;

            if (semResultados) {

                semResultados.hidden = false;

            }

            if (mensagemPesquisa) {

                mensagemPesquisa.textContent =
                    `Nenhum destino encontrado para "${termo}".`;

            }

        } else {

            cardsDestinos.hidden = false;

            if (semResultados) {

                semResultados.hidden = true;

            }

            const fragmento =
                document.createDocumentFragment();

            resultados.forEach(destino => {

                fragmento.appendChild(

                    criarCardResultado(destino)

                );

            });

            cardsDestinos.appendChild(fragmento);

            if (mensagemPesquisa) {

                mensagemPesquisa.textContent =
                    resultados.length === 1

                        ? "1 destino encontrado."

                        : `${resultados.length} destinos encontrados.`;

            }

        }

        if (rolar) {

            rolarPara($("experiencias"));

        }

    }


    function configurarPesquisa() {

        if (!pesquisaForm || !campoPesquisa) {

            return;

        }

        pesquisaForm.addEventListener(

            "submit",

            evento => {

                evento.preventDefault();

                realizarPesquisa(true);

            }

        );

        campoPesquisa.addEventListener(

            "input",

            () => {

                if (!campoPesquisa.value.trim()) {

                    restaurarDestinos();

                }

            }

        );

        document.querySelectorAll(

            "[data-pesquisa]"

        ).forEach(botao => {

            botao.addEventListener("click", () => {

                campoPesquisa.value =
                    botao.dataset.pesquisa;

                realizarPesquisa(true);

            });

        });

    }


/* =========================================================
   FORMULÁRIO DE CONTATO
========================================================= */

    const modalContato = $("modalContato");

    const formContato = $("formContato");

    const tipoContato = $("tipoContato");

    const nomeContato = $("nomeContato");

    const emailContato = $("emailContato");

    const assuntoContato = $("assuntoContato");

    const mensagemContato = $("mensagemContato");

    const consentimentoContato =
        $("consentimentoContato");

    const websiteContato = $("websiteContato");

    const campoAvaliacaoSite =
        $("campoAvaliacaoSite");

    const descricaoAvaliacaoSite =
        $("descricaoAvaliacaoSite");

    const contadorMensagemContato =
        $("contadorMensagemContato");

    const mensagemFormContato =
        $("mensagemFormContato");

    const botaoEnviarContato =
        $("botaoEnviarContato");


/* =========================================================
   CONFIGURAÇÕES DOS TIPOS DE CONTATO
========================================================= */

    const configuracoesContato = {

        melhoria: {

            titulo: "Vamos melhorar juntos?",

            descricao:
                "Compartilhe sua ideia para tornar o TripInsight ainda melhor.",

            assunto: "Sugestão de melhoria"

        },

        contato: {

            titulo: "Fale conosco",

            descricao:
                "Envie sua mensagem para nossa equipe.",

            assunto: ""

        },

        problema: {

            titulo: "Encontrou algum problema?",

            descricao:
                "Conte-nos o que aconteceu para que possamos ajudar.",

            assunto: "Relato de problema"

        },

        feedback: {

            titulo: "Como foi sua experiência?",

            descricao:
                "Sua avaliação é muito importante para o TripInsight.",

            assunto: "Avaliação do TripInsight"

        }

    };


/* =========================================================
   MENSAGENS DO FORMULÁRIO
========================================================= */

    function mostrarMensagemContato(

        mensagem = "",

        tipo = ""

    ) {

        if (!mensagemFormContato) return;

        mensagemFormContato.className =
            "mensagem-form-contato";

        if (tipo) {

            mensagemFormContato.classList.add(tipo);

        }

        mensagemFormContato.textContent = mensagem;

    }


/* =========================================================
   AVALIAÇÃO POR ESTRELAS
========================================================= */

    const descricoesAvaliacao = {

        1: "Muito ruim",

        2: "Ruim",

        3: "Regular",

        4: "Muito boa",

        5: "Excelente"

    };


    function obterAvaliacao() {

        const selecionado = formContato?.querySelector(

            'input[name="avaliacao"]:checked'

        );

        return selecionado

            ? Number(selecionado.value)

            : null;

    }


    function atualizarAvaliacao() {

        const nota = obterAvaliacao();

        if (descricaoAvaliacaoSite) {

            descricaoAvaliacaoSite.textContent = nota

                ? `${nota} de 5 — ${descricoesAvaliacao[nota]}`

                : "Selecione uma avaliação.";

        }

    }


    function atualizarTipoContato(

        preencherAssunto = false

    ) {

        if (!tipoContato) return;

        const tipo = tipoContato.value;

        const configuracao =

            configuracoesContato[tipo] ||

            configuracoesContato.contato;

        definirTexto(

            "tituloModalContato",

            configuracao.titulo

        );

        definirTexto(

            "descricaoModalContato",

            configuracao.descricao

        );

        if (preencherAssunto && assuntoContato) {

            assuntoContato.value =
                configuracao.assunto;

        }

        if (campoAvaliacaoSite) {

            campoAvaliacaoSite.hidden =
                tipo !== "feedback";

        }

        formContato?.querySelectorAll(

            'input[name="avaliacao"]'

        ).forEach(radio => {

            radio.disabled = tipo !== "feedback";

            if (tipo !== "feedback") {

                radio.checked = false;

            }

        });

        atualizarAvaliacao();

        atualizarBotaoEnvio();

    }


/* =========================================================
   CONTADOR DE CARACTERES
========================================================= */

    function atualizarContadorMensagem() {

        if (
            !mensagemContato ||
            !contadorMensagemContato
        ) {

            return;

        }

        contadorMensagemContato.textContent =
            `${mensagemContato.value.length} / 2000 caracteres`;

    }


/* =========================================================
   ABRIR MODAL DE CONTATO
========================================================= */

    function abrirModalContato(tipo = "contato") {

        if (
            !modalContato ||
            !formContato ||
            enviandoContato
        ) {

            return;

        }

        elementoAnterior = document.activeElement;

        formContato.reset();

        formContato.querySelectorAll(

            "[aria-invalid]"

        ).forEach(campo => {

            campo.removeAttribute("aria-invalid");

        });

        mostrarMensagemContato();

        if (tipoContato) {

            tipoContato.value =

                Object.hasOwn(configuracoesContato, tipo)

                    ? tipo

                    : "contato";

        }

        const usuarioAtual = obterUsuario();

        if (usuarioAtual) {

            if (nomeContato) {

                nomeContato.value =
                    usuarioAtual.nome || "";

            }

            if (emailContato) {

                emailContato.value =
                    usuarioAtual.email || "";

            }

        }

        atualizarTipoContato(true);

        atualizarContadorMensagem();

        atualizarBotaoEnvio();

        if (!modalContato.open) {

            modalContato.showModal();

        }

        nomeContato?.focus();

    }


/* =========================================================
   FECHAR MODAL DE CONTATO
========================================================= */

    function fecharModalContato() {

        if (enviandoContato) return;

        if (modalContato?.open) {

            modalContato.close();

        }

    }


    function restaurarFoco() {

        if (
            elementoAnterior &&
            elementoAnterior.isConnected
        ) {

            elementoAnterior.focus({

                preventScroll: true

            });

        }

        elementoAnterior = null;

    }


/* =========================================================
   BOTÃO DE ENVIO
========================================================= */

    function atualizarBotaoEnvio() {

        if (!botaoEnviarContato) return;

        botaoEnviarContato.disabled =

            enviandoContato ||

            !consentimentoContato?.checked;

        const rotulo =
            botaoEnviarContato.querySelector("span");

        const icone =
            botaoEnviarContato.querySelector("i");

        if (rotulo) {

            rotulo.textContent = enviandoContato

                ? "Enviando mensagem..."

                : "Enviar mensagem";

        }

        if (icone) {

            icone.className = enviandoContato

                ? "fa-solid fa-spinner fa-spin"

                : "fa-regular fa-paper-plane";

        }

        const fechar = $("fecharModalContato");

        if (fechar) {

            fechar.disabled = enviandoContato;

        }

    }


/* =========================================================
   VALIDAÇÃO DO FORMULÁRIO
========================================================= */

    function invalidarCampo(campo, mensagem) {

        campo?.setAttribute(

            "aria-invalid",

            "true"

        );

        mostrarMensagemContato(

            mensagem,

            "erro"

        );

        campo?.focus();

        return false;

    }


    function validarContato() {

        formContato?.querySelectorAll(

            "[aria-invalid]"

        ).forEach(campo => {

            campo.removeAttribute("aria-invalid");

        });

        if (

            !tipoContato ||

            !nomeContato ||

            !emailContato ||

            !assuntoContato ||

            !mensagemContato ||

            !consentimentoContato

        ) {

            mostrarMensagemContato(

                "O formulário não foi carregado corretamente.",

                "erro"

            );

            return false;

        }

        if (

            !Object.hasOwn(

                configuracoesContato,

                tipoContato.value

            )

        ) {

            return invalidarCampo(

                tipoContato,

                "Selecione um tipo de mensagem válido."

            );

        }

        const nome = nomeContato.value.trim();

        const email = emailContato.value.trim();

        const assunto = assuntoContato.value.trim();

        const mensagem = mensagemContato.value.trim();

        if (nome.length < 2 || nome.length > 100) {

            return invalidarCampo(

                nomeContato,

                "Informe um nome válido."

            );

        }

        if (

            !email ||

            !emailContato.validity.valid ||

            email.length > 254

        ) {

            return invalidarCampo(

                emailContato,

                "Informe um e-mail válido."

            );

        }

        if (

            tipoContato.value === "feedback" &&

            ![1, 2, 3, 4, 5].includes(obterAvaliacao())

        ) {

            return invalidarCampo(

                formContato.querySelector(

                    'input[name="avaliacao"]'

                ),

                "Selecione uma avaliação de 1 a 5 estrelas."

            );

        }

        if (

            assunto.length < 3 ||

            assunto.length > 150

        ) {

            return invalidarCampo(

                assuntoContato,

                "Informe um assunto válido."

            );

        }

        if (

            mensagem.length < 10 ||

            mensagem.length > 2000

        ) {

            return invalidarCampo(

                mensagemContato,

                "Sua mensagem deve ter entre 10 e 2000 caracteres."

            );

        }

        if (!consentimentoContato.checked) {

            return invalidarCampo(

                consentimentoContato,

                "É necessário autorizar o uso das informações para o atendimento."

            );

        }

        return true;

    }


/* =========================================================
   ENVIAR CONTATO PARA O BACKEND
========================================================= */

    async function enviarContato(evento) {

        evento.preventDefault();

        if (enviandoContato) return;

        mostrarMensagemContato();

        if (!validarContato()) return;

        if (

            !window.TripAuth ||

            typeof window.TripAuth.apiFetch !== "function"

        ) {

            mostrarMensagemContato(

                "Não foi possível conectar ao serviço de contato.",

                "erro"

            );

            return;

        }

        const dados = {

            tipo: tipoContato.value,

            nome: nomeContato.value.trim(),

            email: emailContato.value.trim(),

            assunto: assuntoContato.value.trim(),

            mensagem: mensagemContato.value.trim(),

            avaliacao:

                tipoContato.value === "feedback"

                    ? obterAvaliacao()

                    : null,

            consentimento:

                consentimentoContato.checked,

            website:

                websiteContato?.value || ""

        };

        enviandoContato = true;

        atualizarBotaoEnvio();

        mostrarMensagemContato(

            "Enviando sua mensagem...",

            "info"

        );

        const controlador = new AbortController();

        const temporizador = setTimeout(

            () => controlador.abort(),

            30000

        );

        try {

            const resposta =

                await window.TripAuth.apiFetch(

                    `${API_URL}/contato`,

                    {

                        method: "POST",

                        headers: {

                            "Content-Type": "application/json"

                        },

                        body: JSON.stringify(dados),

                        signal: controlador.signal

                    }

                );

            const resultado =

                await resposta.json().catch(() => null);

            if (!resposta.ok) {

                if (resposta.status === 429) {

                    throw new Error(

                        "Muitas tentativas de envio. Aguarde alguns minutos."

                    );

                }

                throw new Error(

                    typeof resultado?.detail === "string"

                        ? resultado.detail

                        : "Não foi possível enviar sua mensagem."

                );

            }

            if (resultado?.sucesso !== true) {

                throw new Error(

                    "Não foi possível confirmar o recebimento da mensagem."

                );

            }

            enviandoContato = false;

            formContato.reset();

            atualizarContadorMensagem();

            atualizarAvaliacao();

            modalContato.close();

            mostrarAviso(

                "Mensagem enviada com sucesso! Obrigado por contribuir com o TripInsight.",

                "sucesso"

            );

        } catch (erro) {

            const mensagem = erro.name === "AbortError"

                ? "O servidor demorou para responder. Verifique se a mensagem foi recebida antes de tentar novamente."

                : erro.message ||

                    "Não foi possível enviar sua mensagem.";

            mostrarMensagemContato(

                mensagem,

                "erro"

            );

        } finally {

            clearTimeout(temporizador);

            enviandoContato = false;

            atualizarBotaoEnvio();

        }

    }


/* =========================================================
   EVENTOS DO FORMULÁRIO
========================================================= */

    function configurarContato() {

        if (!modalContato || !formContato) {

            return;

        }

        document.querySelectorAll(

            "[data-abrir-contato]"

        ).forEach(botao => {

            botao.addEventListener("click", () => {

                abrirModalContato(

                    botao.dataset.abrirContato

                );

            });

        });

        $("fecharModalContato")?.addEventListener(

            "click",

            fecharModalContato

        );

        tipoContato?.addEventListener(

            "change",

            () => atualizarTipoContato(true)

        );

        mensagemContato?.addEventListener(

            "input",

            atualizarContadorMensagem

        );

        consentimentoContato?.addEventListener(

            "change",

            atualizarBotaoEnvio

        );

        formContato.querySelectorAll(

            'input[name="avaliacao"]'

        ).forEach(radio => {

            radio.addEventListener(

                "change",

                atualizarAvaliacao

            );

        });

        formContato.addEventListener(

            "input",

            evento => {

                evento.target.removeAttribute(

                    "aria-invalid"

                );

            }

        );

        formContato.addEventListener(

            "submit",

            enviarContato

        );

        modalContato.addEventListener(

            "cancel",

            evento => {

                if (enviandoContato) {

                    evento.preventDefault();

                }

            }

        );

        modalContato.addEventListener(

            "close",

            restaurarFoco

        );

        modalContato.addEventListener(

            "click",

            evento => {

                if (

                    evento.target !== modalContato ||

                    enviandoContato

                ) {

                    return;

                }

                const limites =

                    modalContato.getBoundingClientRect();

                const fora =

                    evento.clientX < limites.left ||

                    evento.clientX > limites.right ||

                    evento.clientY < limites.top ||

                    evento.clientY > limites.bottom;

                if (fora) {

                    fecharModalContato();

                }

            }

        );

    }


/* =========================================================
   MODAL DE PRIVACIDADE
========================================================= */

    function configurarPrivacidade() {

        const modal = $("modalPrivacidade");

        const abrir = $("botaoPrivacidade");

        const fechar = $("fecharModalPrivacidade");

        if (!modal || !abrir || !fechar) {

            return;

        }

        abrir.addEventListener("click", () => {

            if (!modal.open) {

                modal.showModal();

            }

            fechar.focus();

        });

        fechar.addEventListener("click", () => {

            modal.close();

        });

        modal.addEventListener("close", () => {

            abrir.focus({

                preventScroll: true

            });

        });

        modal.addEventListener("click", evento => {

            if (evento.target !== modal) return;

            const limites =

                modal.getBoundingClientRect();

            const fora =

                evento.clientX < limites.left ||

                evento.clientX > limites.right ||

                evento.clientY < limites.top ||

                evento.clientY > limites.bottom;

            if (fora) {

                modal.close();

            }

        });

    }


/* =========================================================
   ANIMAÇÕES EXCLUSIVAS DA HOME
========================================================= */

    const hero = document.querySelector(".hero");

    const botaoPausar =

        document.querySelector(".home-pausar");

    const elementosRevelados = new WeakSet();

    let observadorRevelacao = null;

    let observadorBanner = null;

    let observadorCards = null;


/* =========================================================
   ELEMENTOS ANIMADOS DURANTE A ROLAGEM
========================================================= */

    const seletoresRevelacao = [

        ".secao-cabecalho",

        ".secao-centralizada",

        ".pesquisa-conteudo",

        ".card-destino",

        ".estilo-card",

        ".sobre-imagem",

        ".sobre-conteudo",

        ".funcionalidade-card",

        ".dica-card",

        ".comunidade-conteudo",

        ".comunidade-imagem",

        ".contato-card",

        ".chamada-conteudo"

    ].join(", ");


/* =========================================================
   PAUSAR AVIÃO E NUVENS
========================================================= */

    function atualizarBotaoPausa() {

        if (!hero || !botaoPausar) return;

        const pausada =

            hero.classList.contains("home-pausada");

        botaoPausar.setAttribute(

            "aria-pressed",

            String(pausada)

        );

        botaoPausar.setAttribute(

            "aria-label",

            pausada

                ? "Retomar animações decorativas"

                : "Pausar animações decorativas"

        );

        botaoPausar.title = pausada

            ? "Retomar animações"

            : "Pausar animações";

        const icone =

            botaoPausar.querySelector("i");

        if (icone) {

            icone.className = pausada

                ? "fa-solid fa-play"

                : "fa-solid fa-pause";

        }

    }


    function configurarPausa() {

        if (!hero || !botaoPausar) return;

        try {

            if (

                sessionStorage.getItem(

                    "tripinsight_home_pausada"

                ) === "true"

            ) {

                hero.classList.add("home-pausada");

            }

        } catch {

            // A página continua funcionando.

        }

        atualizarBotaoPausa();

        botaoPausar.addEventListener("click", () => {

            const pausada =

                hero.classList.toggle("home-pausada");

            try {

                sessionStorage.setItem(

                    "tripinsight_home_pausada",

                    String(pausada)

                );

            } catch {

                // Mantém o controle funcionando.

            }

            atualizarBotaoPausa();

        });

    }


/* =========================================================
   REVELAR ELEMENTOS
========================================================= */

    function revelarElemento(elemento) {

        if (

            !elemento ||

            elementosRevelados.has(elemento)

        ) {

            return;

        }

        elementosRevelados.add(elemento);

        if (reduzirAnimacoes()) return;

        elemento.classList.remove(

            "trip-card-animado"

        );

        elemento.style.removeProperty(

            "--trip-delay"

        );

        elemento.classList.add(

            "home-revelar"

        );

    }


/* =========================================================
   OBSERVAR ELEMENTOS
========================================================= */

    function observarElementos(raiz = document) {

        if (!observadorRevelacao || !raiz) {

            return;

        }

        if (

            raiz.matches?.(seletoresRevelacao) &&

            !elementosRevelados.has(raiz)

        ) {

            observadorRevelacao.observe(raiz);

        }

        raiz.querySelectorAll?.(

            seletoresRevelacao

        ).forEach(elemento => {

            if (!elementosRevelados.has(elemento)) {

                observadorRevelacao.observe(elemento);

            }

        });

    }


/* =========================================================
   ANIMAÇÕES DURANTE A ROLAGEM
========================================================= */

    function configurarRevelacao() {

        if (

            !("IntersectionObserver" in window)

        ) {

            return;

        }

        observadorRevelacao =

            new IntersectionObserver(

                entradas => {

                    entradas.forEach(entrada => {

                        if (!entrada.isIntersecting) {

                            return;

                        }

                        const elemento = entrada.target;

                        observadorRevelacao.unobserve(

                            elemento

                        );

                        revelarElemento(elemento);

                    });

                },

                {

                    threshold: 0.12,

                    rootMargin: "0px 0px 0px 0px"

                }

            );

        observarElementos(

            $("conteudoPrincipal") || document

        );

    }


/* =========================================================
   CARDS CRIADOS PELA PESQUISA
========================================================= */

    function monitorarCards() {

        if (

            !cardsDestinos ||

            !observadorRevelacao ||

            !("MutationObserver" in window)

        ) {

            return;

        }

        observadorCards = new MutationObserver(

            registros => {

                registros.forEach(registro => {

                    registro.removedNodes.forEach(no => {

                        if (no.nodeType !== 1) return;

                        observadorRevelacao.unobserve(no);

                        no.querySelectorAll(

                            seletoresRevelacao

                        ).forEach(elemento => {

                            observadorRevelacao.unobserve(

                                elemento

                            );

                        });

                    });

                    registro.addedNodes.forEach(no => {

                        if (no.nodeType === 1) {

                            observarElementos(no);

                        }

                    });

                });

            }

        );

        observadorCards.observe(

            cardsDestinos,

            {

                childList: true

            }

        );

    }


/* =========================================================
   DESEMPENHO DO BANNER
========================================================= */

    function configurarDesempenhoBanner() {

        if (

            !hero ||

            !("IntersectionObserver" in window)

        ) {

            return;

        }

        let bannerVisivel = true;

        function atualizarVisibilidade() {

            hero.classList.toggle(

                "home-fora",

                !bannerVisivel || document.hidden

            );

        }

        observadorBanner =

            new IntersectionObserver(

                entradas => {

                    bannerVisivel =

                        entradas[0]?.isIntersecting ?? true;

                    atualizarVisibilidade();

                },

                {

                    threshold: 0

                }

            );

        observadorBanner.observe(hero);

        document.addEventListener(

            "visibilitychange",

            atualizarVisibilidade

        );

    }


/* =========================================================
   PREFERÊNCIAS DE ACESSIBILIDADE
========================================================= */

    function atualizarPreferenciasAnimacao() {

        if (reduzirAnimacoes()) {

            document.querySelectorAll(

                ".home-revelar"

            ).forEach(elemento => {

                elemento.classList.remove(

                    "home-revelar"

                );

            });

        }

        atualizarBotaoPausa();

    }


    function configurarPreferenciasAnimacao() {

        window.addEventListener(

            "tripinsight:preferencias-alteradas",

            atualizarPreferenciasAnimacao

        );

        preferenciaSistema.addEventListener(

            "change",

            atualizarPreferenciasAnimacao

        );

    }


/* =========================================================
   SINCRONIZAÇÃO DA SESSÃO
========================================================= */

    window.addEventListener(

        "storage",

        evento => {

            if (

                evento.key === "usuario" ||

                evento.key === null

            ) {

                atualizarSessao();

            }

        }

    );

    window.addEventListener(

        "tripinsight:sessaoAtualizada",

        atualizarSessao

    );

    window.addEventListener(

        "pageshow",

        evento => {

            if (evento.persisted) {

                atualizarSessao();

                atualizarPreferenciasAnimacao();

            }

        }

    );


/* =========================================================
   INICIALIZAÇÃO DA PÁGINA
========================================================= */

    function inicializar() {

        atualizarSessao();

        configurarLinksDestinos();

        configurarPesquisa();

        configurarContato();

        configurarPrivacidade();

        atualizarContadorMensagem();

        atualizarBotaoEnvio();

        configurarPausa();

        configurarRevelacao();

        monitorarCards();

        configurarDesempenhoBanner();

        configurarPreferenciasAnimacao();

        atualizarPreferenciasAnimacao();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            inicializar,

            {

                once: true

            }

        );

    } else {

        inicializar();

    }

})();


/* =========================================================
   FIM DO INDEX.JS — TRIPINSIGHT
========================================================= */