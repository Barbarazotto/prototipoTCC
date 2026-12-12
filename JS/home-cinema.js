/* =====================================================
   TRIPINSIGHT — CINEMATIC EXPERIENCE 2.0
===================================================== */

(function () {

    "use strict";

    const main = document.querySelector("main");
    const hero = document.querySelector(".hero");
    const html = document.documentElement;

    if (!main || !hero) return;

    if (document.querySelector(".cinema-jornada")) return;

    const mediaMovimento = matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const mediaMouse = matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const svgNS = "http://www.w3.org/2000/svg";

    function reduzir() {

        return (
            mediaMovimento.matches ||
            html.dataset.reduzirAnimacoes === "true" ||
            html.dataset.altoContraste === "true"
        );

    }

    function pausado() {

        return (
            reduzir() ||
            document.hidden ||
            hero.classList.contains("home-pausada")
        );

    }


    /* =================================================
       NUVENS
    ================================================= */

    const ceu = document.createElement("div");

    ceu.className = "cinema-ceu";

    ceu.setAttribute("aria-hidden", "true");

    const nuvens = [

        [330, 12, .35, 24, -10],
        [220, 30, .22, 32, -19],
        [400, 68, .30, 28, -12],
        [180, 48, .20, 22, -5],
        [310, 82, .35, 19, -15],
        [260, 5, .22, 35, -28]

    ];

    nuvens.forEach(config => {

        const [largura, topo, opacidade, tempo, atraso] =
            config;

        const nuvem = document.createElement("div");

        nuvem.className = "cinema-nuvem";

        nuvem.style.setProperty(
            "--nuvem-largura", largura + "px"
        );

        nuvem.style.setProperty(
            "--nuvem-topo", topo + "%"
        );

        nuvem.style.setProperty(
            "--nuvem-opacidade", opacidade
        );

        nuvem.style.setProperty(
            "--nuvem-tempo", tempo + "s"
        );

        nuvem.style.setProperty(
            "--nuvem-atraso", atraso + "s"
        );

        for (let i = 0; i < 3; i++) {

            nuvem.appendChild(
                document.createElement("span")
            );

        }

        ceu.appendChild(nuvem);

    });

    hero.appendChild(ceu);


    /* =================================================
       ETAPAS DA VIAGEM
    ================================================= */

    const etapas = [

        [".hero", "Decolagem", "fa-plane-departure"],

        [".pesquisa", "Escolhendo o destino", "fa-map"],

        [".experiencias", "Explorando o Brasil", "fa-location-dot"],

        [".estilos-viagem", "Novas aventuras", "fa-mountain-sun"],

        [".sobre", "Conhecendo o TripInsight", "fa-compass"],

        [".funcionalidades", "Planejando a viagem", "fa-suitcase"],

        [".dicas", "Preparando a bagagem", "fa-list-check"],

        [".comunidade", "Colecionando memórias", "fa-camera"],

        [".contato", "Conectando viajantes", "fa-comments"],

        [".chamada-final", "Próxima aventura", "fa-plane"]

    ].map(([seletor, nome, icone]) => ({

        elemento: document.querySelector(seletor),

        nome,

        icone

    })).filter(etapa => etapa.elemento);


    /* MARCADORES DAS SEÇÕES */

    etapas.forEach((etapa, indice) => {

        if (indice === 0) return;

        const cabecalho = etapa.elemento.querySelector(

            ".secao-cabecalho > div, " +
            ".secao-centralizada, " +
            ".pesquisa-texto, " +
            ".sobre-conteudo, " +
            ".comunidade-conteudo, " +
            ".chamada-conteudo"

        );

        if (!cabecalho) return;

        const marcador = document.createElement("span");

        marcador.className = "cinema-parada";

        marcador.innerHTML = `

            <i class="fa-solid ${etapa.icone}"
               aria-hidden="true"></i>

            PARADA ${String(indice).padStart(2, "0")}

        `;

        cabecalho.prepend(marcador);

    });


    /* =================================================
       OBJETOS DECORATIVOS
    ================================================= */

    const objetos = [

        [".pesquisa", "fa-compass", "esquerda"],

        [".experiencias", "fa-map-location-dot", "direita"],

        [".estilos-viagem", "fa-suitcase-rolling", "esquerda"],

        [".sobre", "fa-passport", "direita"],

        [".funcionalidades", "fa-earth-americas", "esquerda"],

        [".dicas", "fa-ticket", "direita"],

        [".comunidade", "fa-camera-retro", "esquerda"],

        [".contato", "fa-paper-plane", "direita"]

    ];

    objetos.forEach(([seletor, icone, lado], i) => {

        const secao = document.querySelector(seletor);

        if (!secao) return;

        const objeto = document.createElement("span");

        objeto.className =

            `cinema-objeto cinema-objeto-${lado}`;

        objeto.setAttribute("aria-hidden", "true");

        objeto.style.setProperty(

            "--objeto-atraso",

            `${-i * .6}s`

        );

        objeto.innerHTML =

            `<i class="fa-solid ${icone}"></i>`;

        secao.appendChild(objeto);

    });


    /* =================================================
       ROTA PONTILHADA
    ================================================= */

    const rota = document.createElementNS(svgNS, "svg");

    rota.classList.add("cinema-rota");

    rota.setAttribute("aria-hidden", "true");

    rota.setAttribute("preserveAspectRatio", "none");

    const caminhoBase = document.createElementNS(

        svgNS, "path"

    );

    caminhoBase.classList.add("cinema-rota-base");

    const caminhoProgresso = document.createElementNS(

        svgNS, "path"

    );

    caminhoProgresso.classList.add(

        "cinema-rota-progresso"

    );

    rota.append(caminhoBase, caminhoProgresso);

    main.prepend(rota);

    let comprimentoRota = 0;

    function desenharRota() {

        const largura = main.clientWidth;

        const altura = main.scrollHeight;

        if (!largura || !altura) return;

        rota.setAttribute(

            "viewBox",

            `0 0 ${largura} ${altura}`

        );

        const pontos = etapas.map((etapa, i) => {

            const retangulo =
                etapa.elemento.getBoundingClientRect();

            const inicio =
                main.getBoundingClientRect().top;

            return {

                x: i % 2 === 0

                    ? largura * .965

                    : largura * .035,

                y: retangulo.top - inicio +
                    retangulo.height * .5

            };

        });

        if (!pontos.length) return;

        let d = `M ${pontos[0].x} ${pontos[0].y}`;

        for (let i = 1; i < pontos.length; i++) {

            const anterior = pontos[i - 1];

            const atual = pontos[i];

            const meio =

                (anterior.y + atual.y) / 2;

            d += ` C ${anterior.x} ${meio},

                ${atual.x} ${meio},

                ${atual.x} ${atual.y}`;

        }

        caminhoBase.setAttribute("d", d);

        caminhoProgresso.setAttribute("d", d);

        comprimentoRota =

            caminhoProgresso.getTotalLength();

        caminhoProgresso.style.strokeDasharray =

            `${comprimentoRota}`;

    }


    /* =================================================
       PAINEL DE PROGRESSO
    ================================================= */

    const jornada = document.createElement("div");

    jornada.className = "cinema-jornada";

    jornada.setAttribute("aria-hidden", "true");

    jornada.innerHTML = `

        <div class="cinema-jornada-titulo">

            <i class="fa-solid fa-plane"></i>

            SUA JORNADA

        </div>

        <span class="cinema-jornada-local">

            Decolagem

        </span>

        <div class="cinema-jornada-barra">

            <span class="cinema-jornada-progresso"></span>

        </div>

    `;

    document.body.appendChild(jornada);

    const localJornada = jornada.querySelector(

        ".cinema-jornada-local"

    );

    const progressoJornada = jornada.querySelector(

        ".cinema-jornada-progresso"

    );


    /* =================================================
       CARDS VOADORES
    ================================================= */

    const seletorCards = [

        ".card-destino",

        ".estilo-card",

        ".funcionalidade-card",

        ".dica-card",

        ".contato-card"

    ].join(",");

    const cardsAnimados = new WeakSet();

    let observadorCards = null;

    function configurarCard(card) {

        if (cardsAnimados.has(card)) return;

        cardsAnimados.add(card);

        card.classList.remove("home-revelar");

        card.classList.remove("trip-card-animado");

        if (reduzir()) return;

        const irmaos = Array.from(

            card.parentElement.children

        );

        const indice = irmaos.indexOf(card);

        const lado = indice % 2 === 0 ? -1 : 1;

        const distancia = innerWidth < 768 ? 35 : 130;

        card.style.setProperty(

            "--cinema-x",

            `${lado * distancia}px`

        );

        card.style.setProperty(

            "--cinema-giro",

            `${lado * 22}deg`

        );

        card.style.setProperty(

            "--cinema-inclinacao",

            `${lado * 7}deg`

        );

        card.style.setProperty(

            "--cinema-atraso",

            `${Math.min(indice * 110, 330)}ms`

        );

        card.classList.add("cinema-pousar");

        const finalizar = () => {

            card.classList.remove("cinema-pousar");

            card.classList.remove("home-revelar");

            card.classList.add("cinema-card");

        };

        card.addEventListener(

            "animationend",

            evento => {

                if (evento.animationName === "cinemaPousar") {

                    finalizar();

                }

            }

        );

        setTimeout(finalizar, 1600);

    }


    if ("IntersectionObserver" in window) {

        observadorCards = new IntersectionObserver(

            entradas => {

                entradas.forEach(entrada => {

                    if (!entrada.isIntersecting) return;

                    observadorCards.unobserve(

                        entrada.target

                    );

                    configurarCard(entrada.target);

                });

            },

            {

                threshold: .12

            }

        );

        document.querySelectorAll(

            seletorCards

        ).forEach(card => {

            observadorCards.observe(card);

        });

    }


    /* CARDS DA PESQUISA */

    const resultados = document.getElementById(

        "cardsDestinos"

    );

    if (resultados && observadorCards) {

        new MutationObserver(registros => {

            registros.forEach(registro => {

                registro.removedNodes.forEach(no => {

                    if (no.nodeType === 1) {

                        observadorCards.unobserve(no);

                    }

                });

                registro.addedNodes.forEach(no => {

                    if (

                        no.nodeType === 1 &&

                        no.matches(seletorCards)

                    ) {

                        observadorCards.observe(no);

                    }

                });

            });

        }).observe(resultados, {

            childList: true

        });

    }


    /* =================================================
       INCLINAÇÃO DOS CARDS COM O MOUSE
    ================================================= */

    main.addEventListener("pointermove", evento => {

        if (

            reduzir() ||

            pausado() ||

            !mediaMouse.matches

        ) return;

        const card = evento.target.closest(".cinema-card");

        if (!card) return;

        const limites = card.getBoundingClientRect();

        const x =

            (evento.clientX - limites.left) /

            limites.width - .5;

        const y =

            (evento.clientY - limites.top) /

            limites.height - .5;

        card.style.setProperty(

            "--cinema-rx",

            `${-y * 12}deg`

        );

        card.style.setProperty(

            "--cinema-ry",

            `${x * 12}deg`

        );

    }, { passive: true });


    main.addEventListener("pointerout", evento => {

        const card = evento.target.closest(".cinema-card");

        if (!card) return;

        if (card.contains(evento.relatedTarget)) return;

        card.style.setProperty("--cinema-rx", "0deg");

        card.style.setProperty("--cinema-ry", "0deg");

    });


    /* =================================================
       PARTÍCULAS DO FINAL
    ================================================= */

    const final = document.querySelector(".chamada-final");

    if (final) {

        for (let i = 0; i < 18; i++) {

            const particula = document.createElement("span");

            particula.className = "cinema-particula";

            particula.setAttribute("aria-hidden", "true");

            particula.style.setProperty(

                "--particula-x",

                `${(i * 37) % 100}%`

            );

            particula.style.setProperty(

                "--particula-tamanho",

                `${3 + i % 5}px`

            );

            particula.style.setProperty(

                "--particula-tempo",

                `${7 + i % 6}s`

            );

            particula.style.setProperty(

                "--particula-atraso",

                `${-i * .7}s`

            );

            final.appendChild(particula);

        }

    }


    /* =================================================
       RASTRO DINÂMICO DO AVIÃO
    ================================================= */

    const canvas = document.createElement("canvas");

    canvas.id = "cinemaRastro";

    canvas.setAttribute("aria-hidden", "true");

    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    const pontosRastro = [];

    let ultimoProgresso = -1;

    let progressoSuave = 0;

    let frameRastro = null;

    let ultimoTempo = 0;

    function redimensionarCanvas() {

        canvas.width = innerWidth;

        canvas.height = innerHeight;

        pontosRastro.length = 0;

    }

    redimensionarCanvas();


    function obterProgresso() {

        const altura = Math.max(

            1,

            html.scrollHeight - innerHeight

        );

        return Math.max(

            0,

            Math.min(1, scrollY / altura)

        );

    }


    function desenharRastro(agora) {

        frameRastro = null;

        if (!ctx || pausado()) return;

        const delta = ultimoTempo

            ? Math.min((agora - ultimoTempo) / 1000, .05)

            : .016;

        ultimoTempo = agora;

        const progresso = obterProgresso();

        progressoSuave +=

            (progresso - progressoSuave) *

            (1 - Math.exp(-delta * 5));

        const p = progressoSuave;

        ctx.clearRect(

            0, 0, canvas.width, canvas.height

        );

        if (

            html.classList.contains("trip-3d-ativo") &&

            Math.abs(p - ultimoProgresso) > .0004 &&

            p < .93

        ) {

            const x = innerWidth / 2 +

                Math.cos(p * Math.PI * 5) *

                innerWidth *

                (innerWidth < 768 ? .29 : .33);

            const y = innerHeight / 2 -

                Math.sin(p * Math.PI * 4) *

                innerHeight * .095;

            pontosRastro.push({

                x,

                y,

                vida: 1

            });

            ultimoProgresso = p;

        }

        while (pontosRastro.length > 65) {

            pontosRastro.shift();

        }

        for (let i = pontosRastro.length - 1; i >= 0; i--) {

            const ponto = pontosRastro[i];

            ponto.vida -= delta * .65;

            if (ponto.vida <= 0) {

                pontosRastro.splice(i, 1);

                continue;

            }

            ctx.beginPath();

            ctx.arc(

                ponto.x,

                ponto.y,

                2 + (1 - ponto.vida) * 4,

                0,

                Math.PI * 2

            );

            ctx.fillStyle =

                `rgba(147,197,253,${ponto.vida * .55})`;

            ctx.fill();

        }

        if (

            pontosRastro.length ||

            Math.abs(progresso - progressoSuave) > .0001

        ) {

            frameRastro = requestAnimationFrame(

                desenharRastro

            );

        }

    }


    function iniciarRastro() {

        if (frameRastro !== null || pausado()) return;

        ultimoTempo = 0;

        frameRastro = requestAnimationFrame(desenharRastro);

    }


    /* =================================================
       ATUALIZAR JORNADA DURANTE A ROLAGEM
    ================================================= */

    let frameRolagem = null;

    function atualizarJornada() {

        frameRolagem = null;

        const progresso = obterProgresso();

        progressoJornada.style.transform =

            `scaleX(${progresso})`;

        caminhoProgresso.style.strokeDashoffset =

            `${comprimentoRota * (1 - progresso)}`;

        const centro = innerHeight * .45;

        let etapaAtual = etapas[0];

        etapas.forEach(etapa => {

            const limites =

                etapa.elemento.getBoundingClientRect();

            if (limites.top <= centro) {

                etapaAtual = etapa;

            }

        });

        if (etapaAtual) {

            localJornada.textContent = etapaAtual.nome;

        }

        if (!pausado()) {

            hero.style.setProperty(

                "--cinema-parallax",

                `${Math.min(scrollY * .16, 100)}px`

            );

            iniciarRastro();

        }

    }


    window.addEventListener("scroll", () => {

        if (frameRolagem !== null) return;

        frameRolagem = requestAnimationFrame(

            atualizarJornada

        );

    }, { passive: true });


    /* =================================================
       PAUSAR SEÇÕES FORA DA TELA
    ================================================= */

    if ("IntersectionObserver" in window) {

        const observadorSecoes =

            new IntersectionObserver(entradas => {

                entradas.forEach(entrada => {

                    entrada.target.classList.toggle(

                        "cinema-fora",

                        !entrada.isIntersecting

                    );

                });

            });

        etapas.forEach(etapa => {

            observadorSecoes.observe(etapa.elemento);

        });

    }


    /* =================================================
       PAUSA E ACESSIBILIDADE
    ================================================= */

    function atualizarEstado() {

        html.classList.toggle(

            "cinema-pausado",

            pausado()

        );

        if (pausado()) {

            if (frameRastro !== null) {

                cancelAnimationFrame(frameRastro);

                frameRastro = null;

            }

            pontosRastro.length = 0;

            ctx?.clearRect(

                0, 0, canvas.width, canvas.height

            );

            main.querySelectorAll(".cinema-card").forEach(card => {

                card.style.setProperty("--cinema-rx", "0deg");

                card.style.setProperty("--cinema-ry", "0deg");

            });

        } else {

            iniciarRastro();

        }

    }

    document.querySelector(".home-pausar")

        ?.addEventListener("click", () => {

            queueMicrotask(atualizarEstado);

        });

    document.addEventListener(

        "visibilitychange",

        atualizarEstado

    );

    window.addEventListener(

        "tripinsight:preferencias-alteradas",

        atualizarEstado

    );

    mediaMovimento.addEventListener(

        "change",

        atualizarEstado

    );


    /* =================================================
       REDIMENSIONAMENTO
    ================================================= */

    let timerResize;

    function atualizarDimensoes() {

        clearTimeout(timerResize);

        timerResize = setTimeout(() => {

            desenharRota();

            redimensionarCanvas();

            atualizarJornada();

        }, 150);

    }

    window.addEventListener(

        "resize",

        atualizarDimensoes

    );

    window.addEventListener(

        "load",

        atualizarDimensoes

    );

    if ("ResizeObserver" in window) {

        new ResizeObserver(

            atualizarDimensoes

        ).observe(main);

    }


    /* INICIALIZAR */

    progressoSuave = obterProgresso();

    desenharRota();

    atualizarJornada();

    atualizarEstado();

})();