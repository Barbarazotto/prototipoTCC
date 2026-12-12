/* =========================================================
   TRIPINSIGHT | AUTENTICAÇÃO SOCIAL
========================================================= */

(function () {

    "use strict";

    if (window.TripSocialAuth) {
        return;
    }


    /* =====================================================
       PROVEDORES HABILITADOS
    ===================================================== */

    const PROVEDORES_HABILITADOS = {
        google: true,
        facebook: false
    };


    /* =====================================================
       MENSAGENS DE ERRO
    ===================================================== */

    const MENSAGENS_ERRO_SOCIAL = {

        cancelado:
            "Autenticação cancelada antes da conclusão.",

        estado_invalido:
            "A verificação de segurança da autenticação expirou. Tente novamente.",

        codigo_ausente:
            "O provedor não retornou o código de autorização.",

        falha_provedor:
            "Não foi possível validar sua conta junto ao provedor no momento.",

        conta_existente_vincular:
            "Já existe uma conta cadastrada com este e-mail. Por segurança, faça login com sua conta existente e vincule o login social em Meu Perfil.",

        sessao_necessaria:
            "Faça login primeiro para vincular uma conta social.",

        conta_social_em_uso:
            "Esta conta social já está vinculada a outro usuário.",

        provedor_ja_vinculado:
            "Este provedor já está vinculado à sua conta.",

        conta_nao_encontrada:
            "Não foi possível localizar a conta vinculada."

    };


    /* =====================================================
       ENDEREÇO DA API
    ===================================================== */

    function obterApiUrl() {

        return window.TripAuth
            ? window.TripAuth.API_URL
            : "http://127.0.0.1:8000";

    }


    /* =====================================================
       OBTER MENSAGEM DE ERRO
    ===================================================== */

    function obterMensagemErroSocial(codigo) {

        return (
            MENSAGENS_ERRO_SOCIAL[codigo] ||
            "Não foi possível concluir o acesso social. Tente novamente."
        );

    }


    /* =====================================================
       INICIALIZAR AUTENTICAÇÃO SOCIAL
    ===================================================== */

    async function inicializarBotoesSociais(opcoes = {}) {

        const btnGoogle =
            document.getElementById("btnGoogleAuth");

        const btnFacebook =
            document.getElementById("btnFacebookAuth");

        const avisoContainer =
            document.getElementById("avisoSocialConfig");


        /* OCULTAR FACEBOOK */

        if (
            btnFacebook &&
            !PROVEDORES_HABILITADOS.facebook
        ) {

            btnFacebook.hidden = true;
            btnFacebook.disabled = true;
            btnFacebook.onclick = null;

            btnFacebook.setAttribute(
                "aria-disabled",
                "true"
            );

        }


        /* OCULTAR AVISO INICIAL */

        if (avisoContainer) {

            avisoContainer.hidden = true;
            avisoContainer.textContent = "";

            avisoContainer.classList.add(
                "aviso-social-config"
            );

        }


        /* VERIFICAR BOTÕES EXISTENTES */

        if (
            !btnGoogle &&
            (
                !btnFacebook ||
                !PROVEDORES_HABILITADOS.facebook
            )
        ) {
            return;
        }


        const redirectTo =
            opcoes.redirectTo || "dashboard.html";


        let status = {

            google: {
                disponivel: false
            },

            facebook: {
                disponivel: false
            }

        };


        let consultaConcluida = false;


        /* ESTADO INICIAL */

        if (btnGoogle) {

            btnGoogle.disabled = true;
            btnGoogle.onclick = null;

            btnGoogle.setAttribute(
                "aria-disabled",
                "true"
            );

            btnGoogle.setAttribute(
                "aria-busy",
                "true"
            );

        }


        /* CONSULTAR DISPONIBILIDADE */

        try {

            const resp = await fetch(
                `${obterApiUrl()}/auth/sociais/status`,
                {
                    credentials: "include",
                    cache: "no-store"
                }
            );

            if (resp.ok) {

                const dados = await resp.json();

                if (
                    dados &&
                    typeof dados === "object"
                ) {

                    status = dados;
                    consultaConcluida = true;

                }

            }

        } catch {

            // O login tradicional continua disponível.
            // Nenhum dado sensível é registrado.

        }


        /* =================================================
           CONFIGURAR BOTÃO
        ================================================= */

        function configurarBotao(
            botao,
            provedor,
            info
        ) {

            if (!botao) {
                return false;
            }


            botao.removeAttribute("aria-busy");


            /* PROVEDOR DESABILITADO */

            if (!PROVEDORES_HABILITADOS[provedor]) {

                botao.hidden = true;
                botao.disabled = true;
                botao.onclick = null;

                botao.setAttribute(
                    "aria-disabled",
                    "true"
                );

                return false;

            }


            botao.hidden = false;


            const disponivel =
                info?.disponivel === true;


            const badge = botao.querySelector(
                ".social-badge-status"
            );


            /* PROVEDOR DISPONÍVEL */

            if (disponivel) {

                botao.disabled = false;

                botao.setAttribute(
                    "aria-disabled",
                    "false"
                );

                botao.classList.remove(
                    "social-aguardando"
                );

                botao.removeAttribute("title");


                if (badge) {
                    badge.hidden = true;
                }


                /* REDIRECIONAR PARA O PROVEDOR */

                botao.onclick = function () {

                    if (botao.disabled) {
                        return;
                    }

                    botao.disabled = true;

                    botao.setAttribute(
                        "aria-disabled",
                        "true"
                    );

                    botao.setAttribute(
                        "aria-busy",
                        "true"
                    );

                    const url =
                        `${obterApiUrl()}/auth/${provedor}` +
                        `?redirect_to=${encodeURIComponent(redirectTo)}`;

                    window.location.href = url;

                };

                return true;

            }


            /* PROVEDOR INDISPONÍVEL */

            botao.disabled = true;
            botao.onclick = null;

            botao.setAttribute(
                "aria-disabled",
                "true"
            );

            botao.classList.add(
                "social-aguardando"
            );

            botao.title =
                "Autenticação social temporariamente indisponível.";


            if (badge) {
                badge.hidden = true;
            }

            return false;

        }


        /* =================================================
           GOOGLE
        ================================================= */

        const googleDisponivel = configurarBotao(

            btnGoogle,
            "google",
            status.google

        );


        /* =================================================
           FACEBOOK — IMPLEMENTAÇÃO FUTURA
        ================================================= */

        configurarBotao(

            btnFacebook,
            "facebook",
            status.facebook

        );


        /* =================================================
           AVISO DE INDISPONIBILIDADE
        ================================================= */

        if (avisoContainer) {

            const exibirAviso =
                Boolean(btnGoogle) &&
                PROVEDORES_HABILITADOS.google &&
                !googleDisponivel;


            if (exibirAviso) {

                avisoContainer.textContent =
                    consultaConcluida
                        ? "O acesso com Google está temporariamente indisponível. Você ainda pode entrar com e-mail e senha."
                        : "Não foi possível verificar o acesso com Google. Confira sua conexão e tente novamente.";

                avisoContainer.hidden = false;

            } else {

                avisoContainer.textContent = "";
                avisoContainer.hidden = true;

            }

        }

    }


    /* =====================================================
       VERIFICAR RETORNO DA AUTENTICAÇÃO
    ===================================================== */

    function verificarRetornoSocial(onMensagem) {

        const params = new URLSearchParams(
            window.location.search
        );

        const erro = params.get("erro_social");


        if (!erro) {
            return;
        }


        const texto =
            obterMensagemErroSocial(erro);


        if (typeof onMensagem === "function") {

            onMensagem(
                texto,
                "atencao"
            );

        } else if (window.TripAvisos) {

            window.TripAvisos.mostrar(
                texto,
                {
                    tipo: "atencao"
                }
            );

        }


        /* LIMPAR PARÂMETROS DA URL */

        params.delete("erro_social");
        params.delete("provedor");


        const novaUrl =
            window.location.pathname +
            (
                params.toString()
                    ? "?" + params.toString()
                    : ""
            ) +
            window.location.hash;


        window.history.replaceState(
            {},
            "",
            novaUrl
        );

    }


    /* =====================================================
       RECUPERAR BOTÕES AO VOLTAR PELO NAVEGADOR
    ===================================================== */

    window.addEventListener(
        "pageshow",
        function (evento) {

            if (!evento.persisted) {
                return;
            }

            const botoes = document.querySelectorAll(
                ".botao-social[aria-busy='true']"
            );

            botoes.forEach(function (botao) {

                botao.removeAttribute("aria-busy");

                if (
                    !botao.hidden &&
                    !botao.classList.contains(
                        "social-aguardando"
                    ) &&
                    typeof botao.onclick === "function"
                ) {

                    botao.disabled = false;

                    botao.setAttribute(
                        "aria-disabled",
                        "false"
                    );

                }

            });

        }
    );


    /* =====================================================
       DISPONIBILIZAR FUNCIONALIDADES
    ===================================================== */

    window.TripSocialAuth = {

        inicializarBotoesSociais,
        verificarRetornoSocial,
        obterMensagemErroSocial

    };

})();