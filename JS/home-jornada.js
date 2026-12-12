
/* ==========================================
   TRIPINSIGHT — CINEMATIC FINAL EDITION
========================================== */

(function () {

    "use strict";

    function iniciar() {

        const html = document.documentElement;
        const main = document.getElementById("conteudoPrincipal");
        const hero = document.querySelector(".hero");

        if (!main || !hero) return;
        if (html.classList.contains("jornada-ativa")) return;

        const preferencia = matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const NS = "http://www.w3.org/2000/svg";

        const limitar = (n, min, max) =>
            Math.max(min, Math.min(max, n));

        /* PREFERÊNCIAS */

        function reduzido() {

            return (
                preferencia.matches ||
                html.dataset.reduzirAnimacoes === "true" ||
                html.dataset.altoContraste === "true"
            );

        }

        function pausado() {

            return (
                reduzido() ||
                document.hidden ||
                hero.classList.contains("home-pausada")
            );

        }

        /* PAISAGEM */

        const paisagem = document.createElement("div");

        paisagem.className = "jornada-paisagem";
        paisagem.setAttribute("aria-hidden", "true");

        hero.prepend(paisagem);

        const luz = document.createElement("div");

        luz.className = "jornada-luz";
        luz.setAttribute("aria-hidden", "true");

        hero.appendChild(luz);

        /* NUVENS */

        const ceu = document.createElement("div");

        ceu.className = "jornada-ceu";
        ceu.setAttribute("aria-hidden", "true");

        const nuvens = [

            [8, 320, 23, -.1, .55],
            [28, 450, 34, -12, .45],
            [60, 380, 29, -19, .70],
            [75, 280, 22, -8, .55],
            [42, 500, 40, -25, .35],
            [3, 220, 19, -14, .50]

        ];

        nuvens.forEach(config => {

            const [topo, largura, tempo, atraso, opacidade] =
                config;

            const nuvem = document.createElement("div");

            nuvem.className = "jornada-nuvem";

            nuvem.style.setProperty(
                "--nuvem-topo", `${topo}%`
            );

            nuvem.style.setProperty(
                "--nuvem-largura", `${largura}px`
            );

            nuvem.style.setProperty(
                "--nuvem-tempo", `${tempo}s`
            );

            nuvem.style.setProperty(
                "--nuvem-atraso", `${atraso}s`
            );

            nuvem.style.setProperty(
                "--nuvem-opacidade", opacidade
            );

            nuvem.innerHTML =
                "<span></span><span></span><span></span>";

            ceu.appendChild(nuvem);

        });

        hero.appendChild(ceu);

        /* FOTOGRAFIAS FLUTUANTES */

        const fotografias = [

            {
                nome: "Rio de Janeiro",
                imagem: "rio-de-janeiro.jpg",
                texto: "Seu próximo destino"
            },

            {
                nome: "Lençóis Maranhenses",
                imagem: "lencois-maranhenses.jpg",
                texto: "Descubra novos horizontes"
            }

        ];

        fotografias.forEach((foto, i) => {

            const card = document.createElement("div");

            card.className =
                `jornada-flutuante jornada-flutuante-${i + 1}`;

            card.setAttribute("aria-hidden", "true");

            card.innerHTML = `
                <img
                    src="../image/destinos/${foto.imagem}"
                    alt=""
                >
                <strong>${foto.nome}</strong>
                <small>${foto.texto}</small>
            `;

            card.querySelector("img").addEventListener(
                "error",
                () => card.remove(),
                { once: true }
            );

            hero.appendChild(card);

        });

        /* INTERAÇÃO DAS FOTOGRAFIAS */

        const fotos = hero.querySelectorAll(
            ".jornada-flutuante"
        );

        const mouse = matchMedia(
            "(hover: hover) and (pointer: fine)"
        );

        let quadroFotos = 0;
        let movimentoX = 0;
        let movimentoY = 0;

        function restaurarFotos() {

            if (quadroFotos) {
                cancelAnimationFrame(quadroFotos);
            }

            quadroFotos = 0;

            fotos.forEach(foto => {

                foto.style.setProperty(
                    "--foto-x", "0px"
                );

                foto.style.setProperty(
                    "--foto-y", "0px"
                );

            });

        }

        hero.addEventListener("pointermove", evento => {

            if (
                pausado() ||
                !mouse.matches ||
                innerWidth < 1200
            ) return;

            const rect = hero.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            movimentoX = (
                (evento.clientX - rect.left) /
                rect.width - .5
            ) * 30;

            movimentoY = (
                (evento.clientY - rect.top) /
                rect.height - .5
            ) * 24;

            if (!quadroFotos) {

                quadroFotos = requestAnimationFrame(() => {

                    quadroFotos = 0;

                    if (pausado()) return;

                    fotos.forEach((foto, i) => {

                        const intensidade = i === 0
                            ? 1
                            : -.6;

                        foto.style.setProperty(
                            "--foto-x",
                            `${movimentoX * intensidade}px`
                        );

                        foto.style.setProperty(
                            "--foto-y",
                            `${movimentoY * intensidade}px`
                        );

                    });

                });

            }

        }, { passive: true });

        hero.addEventListener(
            "pointerleave",
            restaurarFotos
        );

        preferencia.addEventListener(
            "change",
            restaurarFotos
        );

        /* ILUMINAÇÃO DO HORIZONTE */

        const secaoFinal = main.querySelector(
            ".chamada-final"
        );

        if (
            secaoFinal &&
            !secaoFinal.querySelector(".jornada-horizonte")
        ) {

            const horizonte = document.createElement("div");

            horizonte.className = "jornada-horizonte";

            horizonte.setAttribute(
                "aria-hidden",
                "true"
            );

            secaoFinal.prepend(horizonte);

            if ("IntersectionObserver" in window) {

                const observador = new IntersectionObserver(
                    entradas => {

                        entradas.forEach(entrada => {

                            horizonte.style.animationPlayState =
                                entrada.isIntersecting
                                    ? "running"
                                    : "paused";

                        });

                    }
                );

                observador.observe(secaoFinal);

            }

        }

        /* AVIÃO VETORIAL */

        const voo = document.createElement("div");

        voo.className = "jornada-voo";
        voo.setAttribute("aria-hidden", "true");

        voo.innerHTML = `

            <svg xmlns="${NS}">

                <defs>

                    <linearGradient id="jornadaFuselagem"
                        x1="0%" y1="0%"
                        x2="100%" y2="0%">

                        <stop offset="0%" stop-color="#9eafc2"/>
                        <stop offset="25%" stop-color="#edf4fa"/>
                        <stop offset="50%" stop-color="#ffffff"/>
                        <stop offset="75%" stop-color="#f2f6fa"/>
                        <stop offset="100%" stop-color="#9eafc2"/>

                    </linearGradient>

                    <linearGradient id="jornadaAsa"
                        x1="0%" y1="0%"
                        x2="0%" y2="100%">

                        <stop offset="0%" stop-color="#ffffff"/>
                        <stop offset="100%" stop-color="#a7b9cd"/>

                    </linearGradient>

                    <linearGradient id="jornadaAzul"
                        x1="0%" y1="0%"
                        x2="100%" y2="100%">

                        <stop offset="0%" stop-color="#60a5fa"/>
                        <stop offset="100%" stop-color="#06438e"/>

                    </linearGradient>

                    <mask id="jornadaMascara"
                          maskUnits="userSpaceOnUse">

                        <path id="jornadaMascaraLinha"
                              fill="none"
                              stroke="white"
                              stroke-width="10"/>

                    </mask>

                </defs>

                <path id="jornadaCaminho"
                      fill="none"
                      stroke="none"/>

                <path id="jornadaRota"
                      class="jornada-rota"
                      mask="url(#jornadaMascara)"/>

                <g id="jornadaAviao" class="jornada-aviao">

                    <!-- ESTABILIZADORES TRASEIROS -->

                    <path
                        d="M-7 53 L-42 80 L-41 89
                           L-5 76 Z"
                        fill="url(#jornadaAsa)"
                        stroke="#91a5ba"
                        stroke-width=".6"/>

                    <path
                        d="M7 53 L42 80 L41 89
                           L5 76 Z"
                        fill="url(#jornadaAsa)"
                        stroke="#91a5ba"
                        stroke-width=".6"/>

                    <!-- ASAS PRINCIPAIS -->

                    <path
                        d="M-9 -24 L-102 34
                           Q-108 38 -105 43
                           L-92 44 L-9 10 Z"
                        fill="url(#jornadaAsa)"
                        stroke="#a1b3c6"
                        stroke-width=".7"/>

                    <path
                        d="M9 -24 L102 34
                           Q108 38 105 43
                           L92 44 L9 10 Z"
                        fill="url(#jornadaAsa)"
                        stroke="#a1b3c6"
                        stroke-width=".7"/>

                    <!-- PONTAS AZUIS -->

                    <path
                        d="M-102 34 L-110 25
                           L-108 43 L-92 44 Z"
                        fill="url(#jornadaAzul)"/>

                    <path
                        d="M102 34 L110 25
                           L108 43 L92 44 Z"
                        fill="url(#jornadaAzul)"/>

                    <!-- DETALHES DAS ASAS -->

                    <path
                        d="M-13 5 L-91 37
                           M13 5 L91 37"
                        stroke="#8fa5bc"
                        stroke-width="1"
                        fill="none"/>

                    <!-- TURBINAS -->

                    <g>

                        <rect x="-40" y="-13"
                              width="19" height="40"
                              rx="8"
                              fill="url(#jornadaFuselagem)"
                              stroke="#91a5ba"
                              stroke-width=".7"/>

                        <ellipse cx="-30.5" cy="-9"
                                 rx="7" ry="4"
                                 fill="#25374b"/>

                        <rect x="21" y="-13"
                              width="19" height="40"
                              rx="8"
                              fill="url(#jornadaFuselagem)"
                              stroke="#91a5ba"
                              stroke-width=".7"/>

                        <ellipse cx="30.5" cy="-9"
                                 rx="7" ry="4"
                                 fill="#25374b"/>

                    </g>

                    <!-- FUSELAGEM -->

                    <path
                        d="M0 -110
                           C-10 -108 -13 -88 -13 -70
                           L-13 42
                           C-12 64 -7 88 0 104
                           C7 88 12 64 13 42
                           L13 -70
                           C13 -88 10 -108 0 -110 Z"
                        fill="url(#jornadaFuselagem)"
                        stroke="#b0c0cf"
                        stroke-width=".7"/>

                    <!-- CABINE DOS PILOTOS -->

                    <path
                        d="M-8 -87
                           Q0 -94 8 -87
                           L9 -80
                           Q0 -85 -9 -80 Z"
                        fill="#172b42"/>

                    <path
                        d="M0 -91 L0 -83"
                        stroke="#dbeafe"
                        stroke-width="1.2"/>

                    <!-- FAIXAS LATERAIS -->

                    <path
                        d="M-10 -66 L-10 54
                           M10 -66 L10 54"
                        stroke="#2563eb"
                        stroke-width="1.7"
                        opacity=".8"/>

                    <!-- IDENTIDADE VISUAL -->

                    <text
                        transform="rotate(90)"
                        x="-43" y="3"
                        font-family="Arial, sans-serif"
                        font-size="9"
                        font-weight="bold"
                        fill="#0755ad">

                        TripInsight

                    </text>

                    <!-- CAUDA -->

                    <path
                        d="M0 42
                           L-4 87
                           L0 104
                           L4 87 Z"
                        fill="url(#jornadaAzul)"/>

                    <!-- LUZES -->

                    <circle cx="-107" cy="39"
                            r="1.7" fill="#ef4444"/>

                    <circle cx="107" cy="39"
                            r="1.7" fill="#22c55e"/>

                </g>

            </svg>

        `;

        main.appendChild(voo);

        const svg = voo.querySelector("svg");

        const caminho =
            voo.querySelector("#jornadaCaminho");

        const rota =
            voo.querySelector("#jornadaRota");

        const mascara =
            voo.querySelector("#jornadaMascaraLinha");

        const aviao =
            voo.querySelector("#jornadaAviao");

        /* ETAPAS DA VIAGEM */

        const etapas = [

            [".hero", "Decolagem"],
            [".pesquisa", "Escolhendo o destino"],
            [".experiencias", "Explorando o Brasil"],
            [".estilos-viagem", "Novas aventuras"],
            [".sobre", "Conhecendo o TripInsight"],
            [".funcionalidades", "Planejando a viagem"],
            [".dicas", "Preparando a bagagem"],
            [".comunidade", "Colecionando memórias"],
            [".contato", "Conectando viajantes"],
            [".chamada-final", "Até a próxima aventura"]

        ].map(([seletor, nome]) => ({

            elemento: main.querySelector(seletor),
            nome

        })).filter(etapa => etapa.elemento);

        /* TRANSIÇÕES DE NUVENS */

        etapas.forEach((etapa, i) => {

            if (i === 0 || i % 2 !== 0) return;

            const transicao = document.createElement("div");

            transicao.className = "jornada-transicao";

            transicao.setAttribute(
                "aria-hidden",
                "true"
            );

            if (
                getComputedStyle(etapa.elemento).position ===
                "static"
            ) {

                etapa.elemento.style.position = "relative";

            }

            etapa.elemento.appendChild(transicao);

        });

        /* CARTÃO DE EMBARQUE */

        const funcionalidades = main.querySelector(
            ".funcionalidades"
        );

        if (
            funcionalidades &&
            !main.querySelector(".jornada-embarque")
        ) {

            const embarque = document.createElement("div");

            embarque.className = "jornada-embarque";

            embarque.innerHTML = `

                <div class="jornada-passagem">

                    <small>TRIPINSIGHT • BOARDING PASS</small>

                    <h3>Sua próxima aventura</h3>

                    <div class="jornada-aeroportos">

                        <span>BRA</span>

                        <i class="fa-solid fa-plane"
                           aria-hidden="true"></i>

                        <span>EXPLORE</span>

                    </div>

                    <a href="cadastro.html"
                       id="jornadaPlanejar">

                        Planejar minha viagem

                    </a>

                </div>

                <div class="jornada-canhoto"
                     aria-hidden="true">

                    <i class="fa-solid fa-barcode"></i>

                    <span>TRIP 001</span>

                </div>

            `;

            funcionalidades.appendChild(embarque);

        }

        /* ATUALIZAR LINK DO CARTÃO */

        function atualizarLink() {

            const link = document.getElementById(
                "jornadaPlanejar"
            );

            if (!link) return;

            let usuario = null;

            try {

                usuario = JSON.parse(
                    localStorage.getItem("usuario")
                );

            } catch {

                usuario = null;

            }

            link.href = Number(usuario?.id) > 0
                ? "planejamento.html"
                : "cadastro.html";

        }

        atualizarLink();

        window.addEventListener(
            "storage",
            atualizarLink
        );

        window.addEventListener(
            "tripinsight:sessaoAtualizada",
            atualizarLink
        );

        /* INDICADOR DE PROGRESSO */

        const painel = document.createElement("div");

        painel.className = "jornada-progresso";

        painel.setAttribute("aria-hidden", "true");

        painel.innerHTML = `

            <small>✈ SUA JORNADA</small>

            <strong>Decolagem</strong>

            <div class="jornada-barra">
                <span></span>
            </div>

        `;

        document.body.appendChild(painel);

        const etapaAtual = painel.querySelector("strong");

        const barra = painel.querySelector(
            ".jornada-barra span"
        );

        /* ESTADO DA ANIMAÇÃO */

        let comprimento = 1;
        let amostras = [];
        let distanciaAtual = 0;
        let quadro = 0;
        let redimensionamento = 0;
        let ultimoTempo = 0;
        let tempoVoo = 0;
        let ultimaReacao = 0;

        const cardsReagidos = new WeakSet();

        /* TRAJETÓRIA DO AVIÃO */

        function desenharCaminho() {

            const largura = main.clientWidth;
            const altura = main.scrollHeight;

            if (!largura || !altura) return;

            svg.setAttribute(
                "viewBox",
                `0 0 ${largura} ${altura}`
            );

            const mascaraElemento =
                voo.querySelector("#jornadaMascara");

            mascaraElemento.setAttribute("x", "0");
            mascaraElemento.setAttribute("y", "0");
            mascaraElemento.setAttribute("width", largura);
            mascaraElemento.setAttribute("height", altura);

            const mainRect = main.getBoundingClientRect();

            const mobile = largura < 768;

            const pontos = [{

                x: largura * .83,
                y: hero.offsetHeight * .22

            }];

            etapas.slice(1).forEach((etapa, i) => {

                const rect =
                    etapa.elemento.getBoundingClientRect();

                const y =
                    rect.top -
                    mainRect.top +
                    Math.min(rect.height * .45, 280);

                const x = mobile
                    ? largura * .88
                    : largura * (i % 2 === 0 ? .90 : .10);

                pontos.push({ x, y });

            });

            pontos.push({

                x: largura * .90,
                y: altura - 30

            });

            let d = `M ${pontos[0].x} ${pontos[0].y}`;

            for (let i = 1; i < pontos.length; i++) {

                const anterior = pontos[i - 1];
                const atual = pontos[i];

                const meioY =
                    (anterior.y + atual.y) / 2;

                d += `
                    C ${anterior.x} ${meioY},
                      ${atual.x} ${meioY},
                      ${atual.x} ${atual.y}
                `;

            }

            caminho.setAttribute("d", d);
            rota.setAttribute("d", d);
            mascara.setAttribute("d", d);

            comprimento = caminho.getTotalLength();

            mascara.style.strokeDasharray =
                `${comprimento} ${comprimento}`;

            /* MAPEAR A ROTA PELA ALTURA DA PÁGINA */

            amostras = [];

            for (let i = 0; i <= 350; i++) {

                const distancia = comprimento * i / 350;

                const ponto = caminho.getPointAtLength(
                    distancia
                );

                amostras.push({

                    y: ponto.y,
                    distancia

                });

            }

            amostras.sort((a, b) => a.y - b.y);

            distanciaAtual = limitar(
                distanciaAtual,
                0,
                comprimento
            );

        }

        function distanciaPorAltura(y) {

            if (!amostras.length) return 0;

            if (y <= amostras[0].y) return 0;

            for (let i = 1; i < amostras.length; i++) {

                const anterior = amostras[i - 1];
                const atual = amostras[i];

                if (y > atual.y) continue;

                const proporcao = limitar(

                    (y - anterior.y) /
                    Math.max(atual.y - anterior.y, .001),

                    0,
                    1

                );

                return anterior.distancia +

                    (atual.distancia - anterior.distancia) *
                    proporcao;

            }

            return comprimento;

        }

        /* REAÇÃO DOS CARDS */

        function reagirCards(x, y, agora) {

            if (agora - ultimaReacao < 180) return;

            ultimaReacao = agora;

            const cards = main.querySelectorAll(

                ".card-destino, .estilo-card, " +
                ".funcionalidade-card, .dica-card"

            );

            for (const card of cards) {

                if (cardsReagidos.has(card)) continue;

                const rect = card.getBoundingClientRect();

                if (
                    rect.bottom < 0 ||
                    rect.top > innerHeight
                ) continue;

                const distanciaX = Math.max(

                    rect.left - x,
                    0,
                    x - rect.right

                );

                const distanciaY = Math.max(

                    rect.top - y,
                    0,
                    y - rect.bottom

                );

                if (
                    Math.hypot(distanciaX, distanciaY) > 95
                ) continue;

                if (
                    card.getAnimations?.().some(
                        a => a.playState === "running"
                    )
                ) continue;

                cardsReagidos.add(card);

                card.classList.add("jornada-reacao");

                setTimeout(() => {

                    card.classList.remove("jornada-reacao");

                }, 900);

            }

        }

        /* ANIMAÇÃO PRINCIPAL */

        function animar(agora) {

            quadro = 0;

            if (pausado()) return;

            const delta = ultimoTempo

                ? Math.min((agora - ultimoTempo) / 1000, .05)

                : .016;

            ultimoTempo = agora;

            tempoVoo += delta;

            const rect = main.getBoundingClientRect();

            const altura = Math.max(
                main.scrollHeight - innerHeight,
                1
            );

            const progresso = limitar(
                -rect.top / altura,
                0,
                1
            );

            const yDesejado =

                -rect.top +

                innerHeight * .43 +

                Math.sin(tempoVoo * .65) * 12;

            const destino = distanciaPorAltura(yDesejado);

            distanciaAtual +=

                (destino - distanciaAtual) *

                (1 - Math.exp(-delta * 5));

            const ponto = caminho.getPointAtLength(
                distanciaAtual
            );

            const anterior = caminho.getPointAtLength(
                Math.max(0, distanciaAtual - 2)
            );

            const seguinte = caminho.getPointAtLength(
                Math.min(comprimento, distanciaAtual + 2)
            );

            const angulo = Math.atan2(

                seguinte.y - anterior.y,

                seguinte.x - anterior.x

            ) * 180 / Math.PI + 90;

            /* TAMANHO E PROFUNDIDADE DO AVIÃO */

            let escala = innerWidth < 768 ? .26 : .55;

            if (progresso < .12) {

                escala *= 1.25;

            }

            escala *= 1 +

                Math.sin(tempoVoo * .8) * .045;

            /* ENCERRAMENTO CINEMATOGRÁFICO */

            let opacidade = 1;
            let posicaoX = ponto.x;
            let posicaoY = ponto.y;
            let rotacao = angulo;

            if (progresso > .88) {

                const final = limitar(
                    (progresso - .88) / .12,
                    0,
                    1
                );

                const suavidade =
                    final * final * (3 - 2 * final);

                posicaoX +=
                    Math.min(innerWidth * .08, 90) *
                    suavidade;

                posicaoY -=
                    innerHeight * .42 * suavidade;

                const diferenca =
                    ((45 - angulo + 540) % 360) - 180;

                rotacao += diferenca * suavidade;

                escala *= Math.max(
                    .04,
                    1 - suavidade * .96
                );

                opacidade = 1 - suavidade;

            }

            aviao.setAttribute(

                "transform",

                `translate(${posicaoX} ${posicaoY})
                 rotate(${rotacao})
                 scale(${escala})`

            );

            aviao.style.opacity = String(opacidade);

            /* TRILHA CURTA */

            const inicioRastro = Math.max(
                0,
                distanciaAtual - innerHeight * .65
            );

            const trechoVisivel = Math.max(
                0,
                distanciaAtual - inicioRastro
            );

            mascara.style.strokeDasharray =
                `0 ${inicioRastro} ${trechoVisivel} ${comprimento}`;

            mascara.style.strokeDashoffset = "0";

            rota.style.opacity = String(
                .48 * opacidade * opacidade
            );

            /* PARALLAX DA PAISAGEM */

            const heroRect = hero.getBoundingClientRect();

            hero.style.setProperty(

                "--jornada-parallax",

                `${limitar(-heroRect.top * .12, 0, 85)}px`

            );

            /* ATUALIZAR ETAPA DA JORNADA */

            let nome = etapas[0]?.nome || "Decolagem";

            for (const etapa of etapas) {

                if (
                    etapa.elemento.getBoundingClientRect().top
                    <= innerHeight * .50
                ) {

                    nome = etapa.nome;

                }

            }

            if (etapaAtual.textContent !== nome) {

                etapaAtual.textContent = nome;

            }

            barra.style.transform =
                `scaleX(${progresso})`;

            painel.hidden =

                rect.bottom < innerHeight * .25 ||
                rect.top > innerHeight;

            /* REAÇÃO À PASSAGEM DO AVIÃO */

            reagirCards(

                posicaoX + rect.left,

                posicaoY + rect.top,

                agora

            );

            quadro = requestAnimationFrame(animar);

        }

        /* ANIMAÇÃO DO CARTÃO DE EMBARQUE */

        const embarque = main.querySelector(
            ".jornada-embarque"
        );

        if (embarque && "IntersectionObserver" in window) {

            const observador = new IntersectionObserver(

                entradas => {

                    entradas.forEach(entrada => {

                        if (!entrada.isIntersecting) return;

                        if (!pausado()) {

                            entrada.target.classList.add(
                                "jornada-pousar"
                            );

                        }

                        observador.unobserve(entrada.target);

                    });

                },

                { threshold: .15 }

            );

            observador.observe(embarque);

        }

        /* PAUSAR E RETOMAR ANIMAÇÕES */

        function atualizarEstado() {

            const parado = pausado();

            html.classList.toggle(
                "jornada-pausada",
                parado
            );

            voo.hidden = reduzido();

            painel.hidden = reduzido();

            if (parado) {

                restaurarFotos();

                if (quadro) {

                    cancelAnimationFrame(quadro);

                    quadro = 0;

                }

                ultimoTempo = 0;

                return;

            }

            if (!quadro) {

                ultimoTempo = 0;

                quadro = requestAnimationFrame(animar);

            }

        }

        /* REDIMENSIONAMENTO DA PÁGINA */

        function agendarRedimensionamento() {

            clearTimeout(redimensionamento);

            redimensionamento = setTimeout(() => {

                desenharCaminho();

                atualizarEstado();

            }, 120);

        }

        window.addEventListener(
            "resize",
            agendarRedimensionamento
        );

        window.addEventListener(
            "load",
            agendarRedimensionamento,
            { once: true }
        );

        if ("ResizeObserver" in window) {

            const observador = new ResizeObserver(
                agendarRedimensionamento
            );

            observador.observe(main);

        }

        /* MONITORAR PREFERÊNCIAS */

        const observadorHero = new MutationObserver(
            atualizarEstado
        );

        observadorHero.observe(hero, {

            attributes: true,

            attributeFilter: ["class"]

        });

        const observadorPreferencias = new MutationObserver(
            atualizarEstado
        );

        observadorPreferencias.observe(html, {

            attributes: true,

            attributeFilter: [

                "data-reduzir-animacoes",

                "data-alto-contraste"

            ]

        });

        preferencia.addEventListener(
            "change",
            atualizarEstado
        );

        document.addEventListener(
            "visibilitychange",
            atualizarEstado
        );

        /* CONTROLE AO SAIR DA PÁGINA */

        window.addEventListener("pagehide", () => {

            cancelAnimationFrame(quadro);

            quadro = 0;

            ultimoTempo = 0;

        });

        window.addEventListener("pageshow", () => {

            atualizarLink();

            agendarRedimensionamento();

        });

        /* INICIALIZAÇÃO */

        html.classList.add("jornada-ativa");

        desenharCaminho();

        distanciaAtual = distanciaPorAltura(

            -main.getBoundingClientRect().top +

            innerHeight * .43

        );

        atualizarEstado();

    }

    /* AGUARDAR CARREGAMENTO DO HTML */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            iniciar,

            { once: true }

        );

    } else {

        iniciar();

    }

})();
