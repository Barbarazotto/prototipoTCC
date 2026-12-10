/* =========================================================
   TRIPINSIGHT | SISTEMA GLOBAL DE ANIMAÇÕES
   FADE + SLIDE RESPONSIVO
========================================================= */

(function () {

    "use strict";

    if (window.TripAnimacoes) return;

    const html = document.documentElement;

    const preferenciaSistema = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let inicializado = false;

    let atualizacaoAgendada = false;

    let observadorConteudo = null;

    let observadorPreferencias = null;

    let conteudoAnimado = null;

    let temporizadorEntrada = null;


    /* =====================================================
       SELETORES DOS CARDS
    ===================================================== */

    const seletoresCards = [

        ".card-destino",
        ".destino-card",
        ".card-experiencia",
        ".experiencia-card",
        ".card-viagem",
        ".viagem-card",
        ".card-dica",
        ".dica-card",
        ".card-estatistica",
        ".estatistica-card",
        ".card-resumo",
        ".resumo-card",
        ".card-financeiro",
        ".card-favorito",
        ".card-avaliacao",
        ".card-recurso",
        ".recurso-card",
        ".feature-card",
        ".stat-card"

    ].join(", ");


    /* =====================================================
       SELETORES DOS BOTÕES
    ===================================================== */

    const seletoresBotoes = [

        ".botao",
        ".btn",
        ".botao-publicar",
        ".botao-explorar",
        ".botao-destino",
        ".botao-planejar",
        ".botao-login",
        ".botao-cadastro",
        ".btn-primario",
        ".btn-secundario",
        "a[role='button']"

    ].join(", ");


    /* =====================================================
       SELETORES DOS INDICADORES
    ===================================================== */

    const seletoresProgresso = [

        ".barra-progresso-preenchimento",
        ".progresso-preenchimento",
        ".preenchimento-progresso",
        ".progresso-fill",
        ".progress-fill",
        ".barra-preenchida"

    ].join(", ");


    /* =====================================================
       ACESSIBILIDADE
    ===================================================== */

    function deveReduzirAnimacoes() {

        return (

            html.dataset.reduzirAnimacoes === "true" ||

            preferenciaSistema.matches

        );

    }


    /* =====================================================
       IDENTIFICAR CONTEÚDO PRINCIPAL
    ===================================================== */

    function obterConteudoPrincipal() {

        const seletores = [

            "main",
            "[role='main']",
            ".pagina-dashboard",
            ".pagina-planejamento",
            ".pagina-perfil",
            ".pagina-destinos",
            ".pagina-experiencias",
            ".pagina-dicas",
            ".login-container",
            ".cadastro-container",
            ".container-principal",
            ".conteudo-principal"

        ];

        for (const seletor of seletores) {

            const elemento = document.querySelector(
                seletor
            );

            if (!elemento) continue;

            if (!elemento.getClientRects().length) {

                continue;

            }

            if (

                elemento.closest("header, nav, dialog") ||

                elemento.querySelector(
                    "#headerTripInsight, header"
                )

            ) {

                continue;

            }

            return elemento;

        }

        return null;

    }


    /* =====================================================
       FINALIZAR ANIMAÇÃO
    ===================================================== */

    function finalizarEntradaPagina() {

        window.clearTimeout(
            temporizadorEntrada
        );

        if (!conteudoAnimado) return;

        conteudoAnimado.classList.remove(
            "trip-entrada-pagina"
        );

        conteudoAnimado.removeEventListener(

            "animationend",

            verificarFimAnimacao

        );

        conteudoAnimado = null;

    }


    function verificarFimAnimacao(evento) {

        if (evento.target !== conteudoAnimado) {

            return;

        }

        if (

            evento.animationName !== "tripEntradaDesktop" &&

            evento.animationName !== "tripEntradaMobile"

        ) {

            return;

        }

        finalizarEntradaPagina();

    }


    /* =====================================================
       ANIMAR ENTRADA DA PÁGINA
    ===================================================== */

    function animarEntradaPagina() {

        if (deveReduzirAnimacoes()) return;

        finalizarEntradaPagina();

        const conteudo = obterConteudoPrincipal();

        if (!conteudo) return;

        conteudoAnimado = conteudo;

        conteudo.addEventListener(

            "animationend",

            verificarFimAnimacao

        );

        conteudo.classList.add(
            "trip-entrada-pagina"
        );

        temporizadorEntrada = window.setTimeout(

            finalizarEntradaPagina,

            450

        );

    }


    /* =====================================================
       CONFIGURAR CARDS
    ===================================================== */

    function configurarCards() {

        document.querySelectorAll(

            seletoresCards

        ).forEach(card => {

            card.classList.add(
                "trip-card-animado"
            );

        });

    }


    /* =====================================================
       CONFIGURAR BOTÕES
    ===================================================== */

    function configurarBotoes() {

        document.querySelectorAll(

            seletoresBotoes

        ).forEach(botao => {

            botao.classList.add(
                "trip-botao-animado"
            );

        });

    }


    /* =====================================================
       CONFIGURAR INDICADORES
    ===================================================== */

    function configurarIndicadores() {

        document.querySelectorAll(

            seletoresProgresso

        ).forEach(barra => {

            barra.classList.add(
                "trip-progresso-animado"
            );

        });

    }


    /* =====================================================
       ATUALIZAR MICROINTERAÇÕES
    ===================================================== */

    function atualizarAnimacoes() {

        configurarCards();

        configurarBotoes();

        configurarIndicadores();

    }


    function agendarAtualizacao() {

        if (atualizacaoAgendada) return;

        atualizacaoAgendada = true;

        window.requestAnimationFrame(() => {

            atualizacaoAgendada = false;

            atualizarAnimacoes();

        });

    }


    /* =====================================================
       MONITORAR CONTEÚDO DINÂMICO
    ===================================================== */

    function monitorarConteudo() {

        if (!("MutationObserver" in window)) return;

        observadorConteudo = new MutationObserver(

            registros => {

                const houveAlteracao = registros.some(

                    registro =>

                        Array.from(registro.addedNodes)

                            .some(no => no.nodeType === 1)

                );

                if (houveAlteracao) {

                    agendarAtualizacao();

                }

            }

        );

        observadorConteudo.observe(document.body, {

            childList: true,

            subtree: true

        });

    }


    /* =====================================================
       ATUALIZAR PREFERÊNCIAS DE ACESSIBILIDADE
    ===================================================== */

    function atualizarPreferencias() {

        if (deveReduzirAnimacoes()) {

            finalizarEntradaPagina();

        }

    }


    function monitorarPreferencias() {

        window.addEventListener(

            "tripinsight:preferencias-alteradas",

            atualizarPreferencias

        );

        if ("MutationObserver" in window) {

            observadorPreferencias = new MutationObserver(

                atualizarPreferencias

            );

            observadorPreferencias.observe(html, {

                attributes: true,

                attributeFilter: [

                    "data-reduzir-animacoes"

                ]

            });

        }

        if (preferenciaSistema.addEventListener) {

            preferenciaSistema.addEventListener(

                "change",

                atualizarPreferencias

            );

        } else if (preferenciaSistema.addListener) {

            preferenciaSistema.addListener(

                atualizarPreferencias

            );

        }

    }


    /* =====================================================
       NAVEGAÇÃO SEM ATRASOS ARTIFICIAIS
    ===================================================== */

    function navegar(destino) {

        window.location.assign(destino);

    }


    /* =====================================================
       LIMPAR TRANSIÇÃO ANTIGA
    ===================================================== */

    function limparTransicaoAntiga() {

        try {

            sessionStorage.removeItem(
                "tripinsight_transicao_pagina"
            );

        } catch (erro) {

            // A navegação continua normalmente.

        }

        document.querySelectorAll(

            ".trip-cortina-pagina"

        ).forEach(elemento => {

            elemento.remove();

        });

    }


    /* =====================================================
       RESTAURAR PÁGINA AO VOLTAR
    ===================================================== */

    window.addEventListener("pageshow", evento => {

        if (!evento.persisted) return;

        finalizarEntradaPagina();

        agendarAtualizacao();

        animarEntradaPagina();

    });


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    function inicializar() {

        if (inicializado) return;

        inicializado = true;

        limparTransicaoAntiga();

        atualizarAnimacoes();

        monitorarConteudo();

        monitorarPreferencias();

        animarEntradaPagina();

    }


    /* =====================================================
       API GLOBAL
    ===================================================== */

    window.TripAnimacoes = Object.freeze({

        atualizar: agendarAtualizacao,

        reduzir: deveReduzirAnimacoes,

        atualizarPreferencias,

        navegar

    });


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            inicializar,

            { once: true }

        );

    } else {

        inicializar();

    }

})();