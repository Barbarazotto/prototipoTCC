
/* =========================================================
   TRIPINSIGHT | CABEÇALHO PADRÃO
========================================================= */

(function () {

    "use strict";

    const API_URL = "http://127.0.0.1:8000";


    /* BUSCAR USUÁRIO LOGADO */

    function buscarUsuarioLogado() {

        try {

            const usuario = JSON.parse(
                localStorage.getItem("usuario")
            );

            if (usuario && usuario.id) {
                return usuario;
            }

            return null;

        } catch (erro) {

            console.error(
                "Erro ao identificar usuário:",
                erro
            );

            return null;

        }

    }


    /* IDENTIFICAR PÁGINA ATUAL */

    function identificarPaginaAtual() {

        const pagina = window.location.pathname
            .split("/")
            .pop();

        return pagina || "index.html";

    }


    /* DEFINIR PÁGINA ATIVA */

    function paginaEstaAtiva(pagina, paginaAtual) {

        if (
            pagina === "destinos.html" &&
            paginaAtual === "destino-detalhe.html"
        ) {
            return true;
        }

        return pagina === paginaAtual;

    }


    /* CRIAR LINK DO MENU */

    function criarLinkMenu(pagina, texto, paginaAtual) {

        const ativo = paginaEstaAtiva(
            pagina,
            paginaAtual
        );

        return `
            <a
                href="${pagina}"
                class="${ativo ? "ativo" : ""}"
                ${ativo ? 'aria-current="page"' : ""}
            >
                ${texto}
            </a>
        `;

    }


    /* CRIAR CABEÇALHO */

    function criarCabecalho() {

        const container = document.getElementById(
            "headerTripInsight"
        );

        if (!container) {
            return;
        }

        const usuario = buscarUsuarioLogado();

        const paginaAtual = identificarPaginaAtual();

        const usuarioLogado = Boolean(usuario);


        /* DEFINIR DESTINO DA LOGO */

        const destinoLogo = usuarioLogado
            ? "dashboard.html"
            : "index.html";


        /* ESTRUTURA DO CABEÇALHO */

        container.innerHTML = `

            <header class="trip-header">

                <a
                    href="${destinoLogo}"
                    class="trip-logo"
                    aria-label="TripInsight"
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


                <!-- MENU DO USUÁRIO LOGADO -->

                <nav
                    class="trip-nav"
                    aria-label="Menu principal"
                    ${usuarioLogado ? "" : "hidden"}
                >

                    ${criarLinkMenu(
                        "index.html",
                        "Início",
                        paginaAtual
                    )}

                    ${criarLinkMenu(
                        "dashboard.html",
                        "Dashboard",
                        paginaAtual
                    )}

                    ${criarLinkMenu(
                        "destinos.html",
                        "Destinos",
                        paginaAtual
                    )}

                    ${criarLinkMenu(
                        "experiencias.html",
                        "Experiências",
                        paginaAtual
                    )}

                    ${criarLinkMenu(
                        "dicas.html",
                        "Dicas",
                        paginaAtual
                    )}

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
                    >

                        <img
                            id="tripFotoUsuario"
                            alt="Foto de perfil"
                            hidden
                        >

                        <span
                            id="tripInicialUsuario"
                            class="trip-inicial-usuario"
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
                        class="trip-btn-entrar"
                    >
                        Entrar
                    </a>

                    <a
                        href="cadastro.html"
                        class="trip-btn-cadastro"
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


    /* CARREGAR FOTO E INICIAL */

    function carregarFotoUsuario(usuario) {

        const fotoUsuario = document.getElementById(
            "tripFotoUsuario"
        );

        const inicialUsuario = document.getElementById(
            "tripInicialUsuario"
        );

        if (!fotoUsuario || !inicialUsuario) {
            return;
        }


        /* DEFINIR INICIAL DO NOME */

        const nome = String(
            usuario.nome || "Viajante"
        ).trim();

        inicialUsuario.textContent =
            nome.charAt(0).toUpperCase() || "V";


        /* MOSTRAR INICIAL COMO PADRÃO */

        fotoUsuario.hidden = true;

        inicialUsuario.hidden = false;


        /* VERIFICAR SE POSSUI FOTO */

        if (!usuario.foto_perfil) {

            fotoUsuario.removeAttribute("src");

            return;

        }


        /* TRATAR CAMINHO DA FOTO */

        const caminhoFoto = String(
            usuario.foto_perfil
        ).trim();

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

            console.error(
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


    /* ATUALIZAR CABEÇALHO */

    window.atualizarHeaderTripInsight = function () {

        criarCabecalho();

    };


    /* ATUALIZAR AO ALTERAR USUÁRIO EM OUTRA ABA */

    window.addEventListener("storage", function (evento) {

        if (
            evento.key === "usuario" ||
            evento.key === null
        ) {

            criarCabecalho();

        }

    });


    /* ATUALIZAR AO RETORNAR PARA A PÁGINA */

    window.addEventListener("pageshow", function () {

        criarCabecalho();

    });


    /* INICIAR CABEÇALHO */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            criarCabecalho
        );

    } else {

        criarCabecalho();

    }

})();
