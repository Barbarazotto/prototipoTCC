/* =========================================================
   TRIPINSIGHT | SISTEMA GLOBAL DE ANIMAÇÕES
========================================================= */

(() => {

    "use strict";

    if (window.TripAnimacoes) return;

    const html = document.documentElement;

    const preferenciaSistema = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const elementosAnimados = new WeakSet();

    let inicializado = false;
    let atualizacaoAgendada = false;
    let conteudoPrincipal = null;


/* =========================================================
   SELETORES DOS CARDS
========================================================= */

    const seletoresCards = [

        /* DESTINOS */

        ".card-destino",
        ".destino-card",

        /* EXPERIÊNCIAS */

        ".card-experiencia",
        ".experiencia-card",

        /* DICAS */

        ".card-dica",
        ".dica-card",

        /* VIAGENS */

        ".card-viagem",
        ".viagem-card",

        /* DASHBOARD */

        ".boas-vindas",
        ".indicador",
        ".card-estatistica",
        ".estatistica-card",
        ".card-resumo",
        ".resumo-card",
        ".card-financeiro",
        ".card-categorias",
        ".comparacao-indicador",
        ".secao-comparacao-financeira",
        ".experiencias-banner",
        ".dicas-banner",

        /* PERFIL */

        ".card-favorito",
        ".card-avaliacao",

        /* PÁGINA INICIAL */

        ".card-recurso",
        ".recurso-card",
        ".feature-card",
        ".stat-card"

    ].join(", ");


/* =========================================================
   SELETORES DOS BOTÕES
========================================================= */

    const seletoresBotoes = [

        ".botao",
        ".btn",
        ".btn-principal",
        ".btn-primario",
        ".btn-secundario",
        ".botao-publicar",
        ".botao-explorar",
        ".botao-destino",
        ".botao-planejar",
        ".botao-login",
        ".botao-cadastro",
        ".btn-gerenciar-viagem",
        ".btn-comunidade",
        ".btn-hero-secundario"

    ].join(", ");


/* =========================================================
   BARRAS DE PROGRESSO
========================================================= */

    const seletoresProgresso = [

        ".barra-progresso-preenchimento",
        ".barra-financeira-preenchimento",
        ".progresso-preenchimento",
        ".preenchimento-progresso",
        ".progresso-fill",
        ".progress-fill",
        ".barra-preenchida"

    ].join(", ");


/* =========================================================
   ACESSIBILIDADE
========================================================= */

    function deveReduzirAnimacoes() {

        return (
            html.dataset.reduzirAnimacoes === "true" ||
            preferenciaSistema.matches
        );

    }


/* =========================================================
   CONTEÚDO PRINCIPAL
========================================================= */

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

            const elemento = document.querySelector(seletor);

            if (!elemento) continue;

            if (elemento.closest("header, nav, dialog")) {
                continue;
            }

            if (elemento.querySelector("#headerTripInsight")) {
                continue;
            }

            return elemento;

        }

        return null;

    }


/* =========================================================
   TRANSIÇÃO ENTRE PÁGINAS
========================================================= */

    function animarEntradaPagina() {

        if (deveReduzirAnimacoes()) return;

        conteudoPrincipal = obterConteudoPrincipal();

        if (!conteudoPrincipal) return;

        conteudoPrincipal.classList.add(
            "trip-entrada-pagina"
        );

        const elemento = conteudoPrincipal;

        window.setTimeout(() => {

            elemento.classList.remove(
                "trip-entrada-pagina"
            );

        }, 350);

    }


/* =========================================================
   ANIMAÇÃO INDIVIDUAL DOS CARDS
========================================================= */

    function configurarCards() {

        if (deveReduzirAnimacoes()) return;

        const cards = document.querySelectorAll(
            seletoresCards
        );

        const indicesPorGrupo = new Map();

        cards.forEach(card => {

            if (elementosAnimados.has(card)) return;

            if (card.closest("header, nav, footer, dialog")) {
                return;
            }

            if (card.closest("[hidden]")) return;

            if (!card.getClientRects().length) return;

            elementosAnimados.add(card);

            const grupo = card.parentElement;

            const indice = indicesPorGrupo.get(grupo) || 0;

            indicesPorGrupo.set(grupo, indice + 1);

            const atraso = Math.min(indice * 65, 195);

            card.style.setProperty(
                "--trip-delay",
                `${atraso}ms`
            );

            card.classList.add("trip-card-animado");

            window.setTimeout(() => {

                card.classList.remove(
                    "trip-card-animado"
                );

                card.style.removeProperty("--trip-delay");

            }, 500 + atraso);

        });

    }


/* =========================================================
   BOTÕES
========================================================= */

    function configurarBotoes() {

        document.querySelectorAll(
            seletoresBotoes
        ).forEach(botao => {

            botao.classList.add(
                "trip-botao-animado"
            );

        });

    }


/* =========================================================
   INDICADORES FINANCEIROS
========================================================= */

    function configurarIndicadores() {

        document.querySelectorAll(
            seletoresProgresso
        ).forEach(barra => {

            barra.classList.add(
                "trip-progresso-animado"
            );

        });

    }


/* =========================================================
   ATUALIZAR ANIMAÇÕES
========================================================= */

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


/* =========================================================
   CONTEÚDO CARREGADO PELA API
========================================================= */

    function monitorarConteudo() {

        if (!("MutationObserver" in window)) return;

        const observador = new MutationObserver(registros => {

            const houveAlteracao = registros.some(registro => {

                if (registro.type === "attributes") {
                    return true;
                }

                return Array.from(
                    registro.addedNodes
                ).some(no => no.nodeType === 1);

            });

            if (houveAlteracao) {

                agendarAtualizacao();

            }

        });

        observador.observe(document.body, {

            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["hidden"]

        });

    }


/* =========================================================
   PREFERÊNCIAS
========================================================= */

    function atualizarPreferencias() {

        if (deveReduzirAnimacoes()) {

            document.querySelectorAll(

                ".trip-entrada-pagina, .trip-card-animado"

            ).forEach(elemento => {

                elemento.classList.remove(
                    "trip-entrada-pagina",
                    "trip-card-animado"
                );

                elemento.style.removeProperty(
                    "--trip-delay"
                );

            });

        }

    }

    window.addEventListener(

        "tripinsight:preferencias-alteradas",

        atualizarPreferencias

    );

    preferenciaSistema.addEventListener(

        "change",

        atualizarPreferencias

    );


/* =========================================================
   NAVEGAÇÃO
========================================================= */

    function navegar(destino) {

        window.location.assign(destino);

    }


/* =========================================================
   REMOVER TRANSIÇÕES ANTIGAS
========================================================= */

    function limparTransicoesAntigas() {

        document.querySelectorAll(
            ".trip-cortina-pagina"
        ).forEach(elemento => {

            elemento.remove();

        });

        try {

            sessionStorage.removeItem(
                "tripinsight_transicao_pagina"
            );

        } catch {

            // Mantém a navegação funcionando.

        }

    }


/* =========================================================
   INICIALIZAÇÃO
========================================================= */

    function inicializar() {

        if (inicializado) return;

        inicializado = true;

        limparTransicoesAntigas();

        animarEntradaPagina();

        atualizarAnimacoes();

        monitorarConteudo();

    }


/* =========================================================
   API GLOBAL
========================================================= */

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