/* =========================================================
   TRIPINSIGHT | CABEÇALHO PADRÃO
========================================================= */

(function () {

    "use strict";

    const API_URL = window.TripAuth.API_URL;

    const CHAVE_USUARIO = "usuario";


    /* =====================================================
       MENUS DE NAVEGAÇÃO
    ===================================================== */

    const MENU_VISITANTE = [

        {
            pagina: "index.html",
            texto: "Início"
        },

        {
            pagina: "destinos.html",
            texto: "Destinos"
        },

        {
            pagina: "dicas.html",
            texto: "Dicas"
        },

        {
            pagina: "sobre.html",
            texto: "Sobre nós"
        }

    ];


    const MENU_USUARIO = [

        {
            pagina: "index.html",
            texto: "Início"
        },

        {
            pagina: "dashboard.html",
            texto: "Meu TripInsight"
        },

        {
            pagina: "destinos.html",
            texto: "Destinos"
        },

        {
            pagina: "experiencias.html",
            texto: "Experiências"
        },

        {
            pagina: "dicas.html",
            texto: "Dicas"
        }

    ];


    /* =====================================================
       BUSCAR USUÁRIO LOGADO
    ===================================================== */

    function buscarUsuarioLogado() {

        try {

            const dados = localStorage.getItem(
                CHAVE_USUARIO
            );

            if (!dados) {
                return null;
            }

            const usuario = JSON.parse(dados);

            if (
                !usuario ||
                typeof usuario !== "object" ||
                !["number", "string"].includes(
                    typeof usuario.id
                )
            ) {

                return null;

            }

            const id = Number(usuario.id);

            if (
                !Number.isSafeInteger(id) ||
                id <= 0
            ) {

                return null;

            }

            return usuario;

        } catch (erro) {

            console.warn(
                "Erro ao identificar usuário:",
                erro
            );

            return null;

        }

    }


    /* =====================================================
       IDENTIFICAR PÁGINA ATUAL
    ===================================================== */

    function identificarPaginaAtual() {

        const pagina = window.location.pathname
            .split("/")
            .pop();

        return pagina || "index.html";

    }


    /* =====================================================
       DEFINIR PÁGINA ATIVA
    ===================================================== */

    function paginaEstaAtiva(
        pagina,
        paginaAtual
    ) {

        if (pagina === paginaAtual) {
            return true;
        }


        /* DETALHES DE DESTINOS */

        if (
            pagina === "destinos.html" &&
            paginaAtual === "destino-detalhe.html"
        ) {

            return true;

        }


        /* PLANEJAMENTO DE VIAGENS */

        if (
            pagina === "dashboard.html" &&
            paginaAtual === "planejamento.html"
        ) {

            return true;

        }

        return false;

    }


    /* =====================================================
       CRIAR LINK DO MENU
    ===================================================== */

    function criarLinkMenu(
        pagina,
        texto,
        paginaAtual
    ) {

        const ativo = paginaEstaAtiva(
            pagina,
            paginaAtual
        );

        const paginaExata =
            pagina === paginaAtual;

        return `

            <a
                href="${pagina}"
                class="${ativo ? "ativo" : ""}"
                ${
                    paginaExata
                        ? 'aria-current="page"'
                        : ativo
                            ? 'aria-current="location"'
                            : ""
                }
            >

                ${texto}

            </a>

        `;

    }


    /* =====================================================
       CRIAR LINKS DE NAVEGAÇÃO
    ===================================================== */

    function criarLinksNavegacao(
        usuarioLogado,
        paginaAtual
    ) {

        const menu = usuarioLogado
            ? MENU_USUARIO
            : MENU_VISITANTE;

        return menu
            .map((item) => {

                return criarLinkMenu(

                    item.pagina,

                    item.texto,

                    paginaAtual

                );

            })
            .join("");

    }


    /* =====================================================
       CRIAR CABEÇALHO
    ===================================================== */

    function criarCabecalho() {

        const container = document.getElementById(
            "headerTripInsight"
        );

        if (!container) {
            return;
        }

        const usuario = buscarUsuarioLogado();

        const paginaAtual =
            identificarPaginaAtual();

        const usuarioLogado = Boolean(usuario);


        /* IDENTIFICAR TIPO DE SESSÃO */

        document.documentElement.dataset.usuarioLogado =
            usuarioLogado ? "true" : "false";


        /* DEFINIR DESTINO DA LOGO */

        const destinoLogo = usuarioLogado
            ? "dashboard.html"
            : "index.html";


        /* DEFINIR LINKS DO MENU */

        const linksMenu = criarLinksNavegacao(

            usuarioLogado,

            paginaAtual

        );


        /* ESTRUTURA DO CABEÇALHO */

        container.innerHTML = `

            <header
                class="trip-header ${
                    usuarioLogado
                        ? "trip-header-logado"
                        : "trip-header-visitante"
                }"
            >

                <!-- LOGOTIPO -->

                <a
                    href="${destinoLogo}"
                    class="trip-logo"
                    aria-label="${
                        usuarioLogado
                            ? "TripInsight — Meu TripInsight"
                            : "TripInsight — Página inicial"
                    }"
                >

                    <span
                        class="trip-logo-icon"
                        aria-hidden="true"
                    >

                        ✈

                    </span>

                    <span class="trip-logo-text">

                        TripInsight

                    </span>

                </a>


                <!-- MENU PRINCIPAL -->

                <nav
                    class="trip-nav"
                    aria-label="Menu principal"
                >

                    ${linksMenu}

                </nav>


                <!-- PERFIL DO USUÁRIO -->

                <div
                    class="trip-area-usuario"
                    ${usuarioLogado ? "" : "hidden"}
                >

                    <a
                        href="perfil.html"
                        class="trip-botao-perfil ${
                            paginaAtual === "perfil.html"
                                ? "ativo"
                                : ""
                        }"
                        aria-label="Acessar meu perfil"
                        title="Meu perfil"
                        ${
                            paginaAtual === "perfil.html"
                                ? 'aria-current="page"'
                                : ""
                        }
                    >

                        <img
                            id="tripFotoUsuario"
                            alt=""
                            hidden
                        >

                        <span
                            id="tripInicialUsuario"
                            class="trip-inicial-usuario"
                            aria-hidden="true"
                        >

                            V

                        </span>

                    </a>

                </div>


                <!-- ÁREA DO VISITANTE -->

                <div
                    class="trip-area-visitante"
                    ${usuarioLogado ? "hidden" : ""}
                >

                    <a
                        href="login.html"
                        class="trip-btn-entrar ${
                            paginaAtual === "login.html"
                                ? "ativo"
                                : ""
                        }"
                        ${
                            paginaAtual === "login.html"
                                ? 'aria-current="page"'
                                : ""
                        }
                    >

                        Entrar

                    </a>

                    <a
                        href="cadastro.html"
                        class="trip-btn-cadastro ${
                            paginaAtual === "cadastro.html"
                                ? "ativo"
                                : ""
                        }"
                        ${
                            paginaAtual === "cadastro.html"
                                ? 'aria-current="page"'
                                : ""
                        }
                    >

                        Criar conta

                    </a>

                </div>

            </header>

        `;


        /* CARREGAR FOTO DO USUÁRIO */

        if (usuarioLogado) {

            carregarFotoUsuario(usuario);

        }

    }


    /* =====================================================
       CARREGAR FOTO E INICIAL DO USUÁRIO
    ===================================================== */

    function carregarFotoUsuario(usuario) {

        const fotoUsuario = document.getElementById(
            "tripFotoUsuario"
        );

        const inicialUsuario = document.getElementById(
            "tripInicialUsuario"
        );

        if (
            !fotoUsuario ||
            !inicialUsuario
        ) {

            return;

        }


        /* DEFINIR INICIAL DO NOME */

        const nome = String(

            usuario.nome || "Viajante"

        ).trim();


        inicialUsuario.textContent =

            Array.from(nome)[0]?.toUpperCase() || "V";


        /* MOSTRAR INICIAL COMO PADRÃO */

        fotoUsuario.hidden = true;

        inicialUsuario.hidden = false;


        /* VERIFICAR SE POSSUI FOTO */

        if (
            typeof usuario.foto_perfil !== "string" ||
            !usuario.foto_perfil.trim()
        ) {

            fotoUsuario.removeAttribute("src");

            return;

        }


        /* TRATAR CAMINHO DA FOTO */

        const caminhoFoto =
            usuario.foto_perfil.trim();

        let urlFoto;

        try {

            urlFoto = new URL(

                caminhoFoto,

                API_URL + "/"

            );

            if (
                urlFoto.protocol !== "http:" &&
                urlFoto.protocol !== "https:"
            ) {

                return;

            }

        } catch (erro) {

            console.warn(

                "Caminho da foto inválido:",

                erro

            );

            return;

        }


        /* FOTO CARREGADA COM SUCESSO */

        fotoUsuario.onload = function () {

            fotoUsuario.hidden = false;

            inicialUsuario.hidden = true;

        };


        /* ERRO AO CARREGAR FOTO */

        fotoUsuario.onerror = function () {

            fotoUsuario.hidden = true;

            inicialUsuario.hidden = false;

        };


        /* EXIBIR FOTO */

        fotoUsuario.src = urlFoto.href;

    }


    /* =====================================================
       ATUALIZAÇÃO MANUAL DO CABEÇALHO
    ===================================================== */

    window.addEventListener("tripinsight:sessaoAtualizada", () => criarCabecalho());

    window.atualizarHeaderTripInsight = function () {

        criarCabecalho();

    };


    /* =====================================================
       SINCRONIZAÇÃO ENTRE ABAS
    ===================================================== */

    window.addEventListener(

        "storage",

        function (evento) {

            if (
                evento.key === CHAVE_USUARIO ||
                evento.key === null
            ) {

                criarCabecalho();

            }

        }

    );


    /* =====================================================
       ATUALIZAR AO RETORNAR PARA A PÁGINA
    ===================================================== */

    window.addEventListener(

        "pageshow",

        function (evento) {

            if (evento.persisted) {

                criarCabecalho();

            }

        }

    );


    /* =====================================================
       INICIALIZAÇÃO DO CABEÇALHO
    ===================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            criarCabecalho,

            {
                once: true
            }

        );

    } else {

        criarCabecalho();

    }

})();


/* =========================================================
   FIM DO HEADER.JS
========================================================= */
