
/* =====================================================
   TRIPINSIGHT - PREFERÊNCIAS GLOBAIS
===================================================== */

(function () {

    "use strict";


    /* =====================================================
       CONFIGURAÇÕES PADRÃO
    ===================================================== */

    const CHAVE_PREFERENCIAS =
        "tripinsight_preferencias";

    const PREFERENCIAS_PADRAO = Object.freeze({

        tema: "claro",

        tamanhoFonte: "normal",

        altoContraste: false,

        reduzirAnimacoes: false

    });


    /* =====================================================
       PREFERÊNCIAS DO SISTEMA
    ===================================================== */

    const temaSistema = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    const movimentoSistema = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* =====================================================
       VALIDAR PREFERÊNCIAS
    ===================================================== */

    function validarPreferencias(dados) {

        const preferencias = {
            ...PREFERENCIAS_PADRAO
        };

        if (!dados || typeof dados !== "object") {

            return preferencias;

        }

        const temasPermitidos = [
            "claro",
            "escuro",
            "sistema"
        ];

        const tamanhosPermitidos = [
            "pequeno",
            "normal",
            "grande",
            "extra-grande"
        ];

        if (temasPermitidos.includes(dados.tema)) {

            preferencias.tema = dados.tema;

        }

        if (
            tamanhosPermitidos.includes(
                dados.tamanhoFonte
            )
        ) {

            preferencias.tamanhoFonte =
                dados.tamanhoFonte;

        }

        if (
            typeof dados.altoContraste === "boolean"
        ) {

            preferencias.altoContraste =
                dados.altoContraste;

        }

        if (
            typeof dados.reduzirAnimacoes === "boolean"
        ) {

            preferencias.reduzirAnimacoes =
                dados.reduzirAnimacoes;

        }

        return preferencias;

    }


    /* =====================================================
       RECUPERAR PREFERÊNCIAS SALVAS
    ===================================================== */

    function carregarPreferencias() {

        try {

            const dadosSalvos = localStorage.getItem(
                CHAVE_PREFERENCIAS
            );

            if (!dadosSalvos) {

                return {
                    ...PREFERENCIAS_PADRAO
                };

            }

            return validarPreferencias(
                JSON.parse(dadosSalvos)
            );

        } catch (erro) {

            console.warn(
                "Não foi possível carregar as preferências.",
                erro
            );

            return {
                ...PREFERENCIAS_PADRAO
            };

        }

    }


    /* =====================================================
       PREFERÊNCIAS ATUAIS
    ===================================================== */

    let preferenciasAtuais =
        carregarPreferencias();


    /* =====================================================
       IDENTIFICAR TEMA ATIVO
    ===================================================== */

    function obterTemaAtivo() {

        if (preferenciasAtuais.tema === "sistema") {

            return temaSistema.matches
                ? "escuro"
                : "claro";

        }

        return preferenciasAtuais.tema;

    }


    /* =====================================================
       APLICAR PREFERÊNCIAS NO HTML
    ===================================================== */

    function aplicarPreferencias() {

        const html = document.documentElement;

        const temaAtivo = obterTemaAtivo();

        const reduzirMovimento =
            preferenciasAtuais.reduzirAnimacoes ||
            movimentoSistema.matches;


        /* TEMA */

        html.setAttribute(
            "data-tema",
            temaAtivo
        );

        html.setAttribute(
            "data-preferencia-tema",
            preferenciasAtuais.tema
        );


        /* TAMANHO DO TEXTO */

        html.setAttribute(
            "data-tamanho-texto",
            preferenciasAtuais.tamanhoFonte
        );


        /* ALTO CONTRASTE */

        html.setAttribute(
            "data-alto-contraste",
            String(
                preferenciasAtuais.altoContraste
            )
        );


        /* REDUÇÃO DE ANIMAÇÕES */

        html.setAttribute(
            "data-reduzir-animacoes",
            String(reduzirMovimento)
        );

        return {
            ...preferenciasAtuais
        };

    }


    /* =====================================================
       NOTIFICAR ALTERAÇÕES
    ===================================================== */

    function notificarAlteracao() {

        window.dispatchEvent(

            new CustomEvent(
                "tripinsight:preferencias-alteradas",
                {

                    detail: {

                        preferencias: {
                            ...preferenciasAtuais
                        },

                        temaAtivo: obterTemaAtivo()

                    }

                }
            )

        );

    }


    /* =====================================================
       SALVAR PREFERÊNCIAS
    ===================================================== */

    function salvarPreferencias(novasPreferencias) {

        const preferenciasValidadas =
            validarPreferencias({

                ...preferenciasAtuais,

                ...novasPreferencias

            });

        try {

            localStorage.setItem(

                CHAVE_PREFERENCIAS,

                JSON.stringify(
                    preferenciasValidadas
                )

            );

        } catch (erro) {

            console.error(
                "Erro ao salvar preferências.",
                erro
            );

            return {

                sucesso: false,

                mensagem:
                    "Não foi possível salvar suas preferências.",

                preferencias: {
                    ...preferenciasAtuais
                }

            };

        }

        preferenciasAtuais =
            preferenciasValidadas;

        aplicarPreferencias();

        notificarAlteracao();

        return {

            sucesso: true,

            mensagem:
                "Preferências salvas com sucesso!",

            preferencias: {
                ...preferenciasAtuais
            }

        };

    }


    /* =====================================================
       ALTERAR TEMA
    ===================================================== */

    function alterarTema(tema) {

        const temasPermitidos = [

            "claro",

            "escuro",

            "sistema"

        ];

        if (!temasPermitidos.includes(tema)) {

            return {

                sucesso: false,

                mensagem: "Tema inválido."

            };

        }

        return salvarPreferencias({

            tema: tema

        });

    }


    /* =====================================================
       ALTERNAR ENTRE CLARO E ESCURO
    ===================================================== */

    function alternarTema() {

        const temaAtual = obterTemaAtivo();

        const novoTema =
            temaAtual === "escuro"
                ? "claro"
                : "escuro";

        return alterarTema(novoTema);

    }


    /* =====================================================
       ALTERAR TAMANHO DO TEXTO
    ===================================================== */

    function alterarTamanhoFonte(tamanho) {

        const tamanhosPermitidos = [

            "pequeno",

            "normal",

            "grande",

            "extra-grande"

        ];

        if (!tamanhosPermitidos.includes(tamanho)) {

            return {

                sucesso: false,

                mensagem:
                    "Tamanho de texto inválido."

            };

        }

        return salvarPreferencias({

            tamanhoFonte: tamanho

        });

    }


    /* =====================================================
       ALTERAR ALTO CONTRASTE
    ===================================================== */

    function alterarAltoContraste(ativado) {

        return salvarPreferencias({

            altoContraste: Boolean(ativado)

        });

    }


    /* =====================================================
       ALTERAR REDUÇÃO DE ANIMAÇÕES
    ===================================================== */

    function alterarReducaoAnimacoes(ativado) {

        return salvarPreferencias({

            reduzirAnimacoes: Boolean(ativado)

        });

    }


    /* =====================================================
       RESTAURAR PREFERÊNCIAS PADRÃO
    ===================================================== */

    function restaurarPreferencias() {

        const resultado = salvarPreferencias({

            ...PREFERENCIAS_PADRAO

        });

        if (resultado.sucesso) {

            resultado.mensagem =
                "Preferências restauradas com sucesso!";

        }

        return resultado;

    }


    /* =====================================================
       OBTER PREFERÊNCIAS ATUAIS
    ===================================================== */

    function obterPreferencias() {

        return {

            ...preferenciasAtuais

        };

    }


    /* =====================================================
       OBTER PREFERÊNCIAS PADRÃO
    ===================================================== */

    function obterPreferenciasPadrao() {

        return {

            ...PREFERENCIAS_PADRAO

        };

    }


    /* =====================================================
       VERIFICAR SE O TEMA ESCURO ESTÁ ATIVO
    ===================================================== */

    function temaEscuroAtivo() {

        return obterTemaAtivo() === "escuro";

    }


    /* =====================================================
       MONITORAR ALTERAÇÕES NO TEMA DO SISTEMA
    ===================================================== */

    function atualizarTemaSistema() {

        if (preferenciasAtuais.tema === "sistema") {

            aplicarPreferencias();

            notificarAlteracao();

        }

    }


    /* =====================================================
       MONITORAR PREFERÊNCIAS DE MOVIMENTO
    ===================================================== */

    function atualizarMovimentoSistema() {

        aplicarPreferencias();

        notificarAlteracao();

    }


    /* =====================================================
       CONFIGURAR EVENTOS DO SISTEMA
    ===================================================== */

    if (
        typeof temaSistema.addEventListener ===
        "function"
    ) {

        temaSistema.addEventListener(

            "change",

            atualizarTemaSistema

        );

    } else if (
        typeof temaSistema.addListener === "function"
    ) {

        temaSistema.addListener(
            atualizarTemaSistema
        );

    }


    if (
        typeof movimentoSistema.addEventListener ===
        "function"
    ) {

        movimentoSistema.addEventListener(

            "change",

            atualizarMovimentoSistema

        );

    } else if (
        typeof movimentoSistema.addListener === "function"
    ) {

        movimentoSistema.addListener(
            atualizarMovimentoSistema
        );

    }


    /* =====================================================
       SINCRONIZAR ENTRE ABAS DO NAVEGADOR
    ===================================================== */

    window.addEventListener("storage", evento => {

        if (

            evento.key === CHAVE_PREFERENCIAS ||

            evento.key === null

        ) {

            preferenciasAtuais =
                carregarPreferencias();

            aplicarPreferencias();

            notificarAlteracao();

        }

    });


    /* =====================================================
       ATUALIZAR AO RETORNAR PARA A PÁGINA
    ===================================================== */

    window.addEventListener("pageshow", evento => {

        if (evento.persisted) {

            preferenciasAtuais =
                carregarPreferencias();

            aplicarPreferencias();

            notificarAlteracao();

        }

    });


    /* =====================================================
       DISPONIBILIZAR FUNÇÕES PARA OUTRAS PÁGINAS
    ===================================================== */

    window.TripInsightPreferencias = Object.freeze({

        obter: obterPreferencias,

        obterPadrao: obterPreferenciasPadrao,

        salvar: salvarPreferencias,

        aplicar: aplicarPreferencias,

        restaurar: restaurarPreferencias,

        alterarTema: alterarTema,

        alternarTema: alternarTema,

        obterTemaAtivo: obterTemaAtivo,

        temaEscuroAtivo: temaEscuroAtivo,

        alterarTamanhoFonte: alterarTamanhoFonte,

        alterarAltoContraste: alterarAltoContraste,

        alterarReducaoAnimacoes:
            alterarReducaoAnimacoes

    });

        /* =====================================================
       CARREGAR SISTEMA GLOBAL DE ANIMAÇÕES
    ===================================================== */

    function carregarSistemaAnimacoes() {

        const scriptPreferencias = document.currentScript;

        if (!scriptPreferencias || !scriptPreferencias.src) {

            console.warn(
                "Não foi possível localizar o sistema de animações."
            );

            return;

        }

        const urlCSS = new URL(
            "../css/animacoes.css",
            scriptPreferencias.src
        ).href;

        const urlJS = new URL(
            "animacoes.js",
            scriptPreferencias.src
        ).href;


        /* CARREGAR CSS */

        const cssExistente = Array.from(
            document.querySelectorAll('link[rel="stylesheet"]')
        ).some(link => link.href === urlCSS);

        if (!cssExistente) {

            const estilo = document.createElement("link");

            estilo.id = "tripInsightAnimacoesCSS";

            estilo.rel = "stylesheet";

            estilo.href = urlCSS;

            estilo.addEventListener("error", () => {

                console.warn(
                    "Não foi possível carregar animacoes.css."
                );

            });

            document.head.appendChild(estilo);

        }


        /* CARREGAR JAVASCRIPT */

        const jsExistente = Array.from(
            document.querySelectorAll("script[src]")
        ).some(script => script.src === urlJS);

        if (!window.TripAnimacoes && !jsExistente) {

            const script = document.createElement("script");

            script.id = "tripInsightAnimacoesJS";

            script.src = urlJS;

            script.async = true;

            script.addEventListener("error", () => {

                console.warn(
                    "Não foi possível carregar animacoes.js."
                );

            });

            document.head.appendChild(script);

        }

    }


    /* =====================================================
       APLICAR PREFERÊNCIAS IMEDIATAMENTE
    ===================================================== */

    aplicarPreferencias();

    carregarSistemaAnimacoes();

})();