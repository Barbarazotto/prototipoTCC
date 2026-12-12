














/* =========================================================
   TRIPINSIGHT | DASHBOARD
========================================================= */

(() => {

    "use strict";


    /* CONFIGURAÇÕES */

    const API_URL = window.TripAuth.API_URL;

    const CHAVE_USUARIO = "usuario";
    const CHAVE_PLANO = "planoViagem";

    const $ = (id) => document.getElementById(id);


    /* DESTINOS E IMAGENS */

    const DESTINOS = {
        "gramado": "Gramado",
        "porto-de-galinhas": "Porto de Galinhas",
        "salvador": "Salvador",
        "rio-de-janeiro": "Rio de Janeiro",
        "foz-do-iguacu": "Foz do Iguaçu",
        "maragogi": "Maragogi",
        "lencois-maranhenses": "Lençóis Maranhenses",
        "bonito": "Bonito",
        "campos-do-jordao": "Campos do Jordão",
        "sao-paulo": "São Paulo",
        "florianopolis": "Florianópolis",
        "fortaleza": "Fortaleza",
        "natal": "Natal",
        "recife-e-olinda": "Recife e Olinda",
        "brasilia": "Brasília",
        "buzios": "Búzios",
        "manaus": "Manaus"
    };


    /* STATUS DAS VIAGENS */

    const STATUS = {
        planejada: {
            nome: "Planejada",
            icone: "fa-calendar-check"
        },
        em_andamento: {
            nome: "Em andamento",
            icone: "fa-plane"
        },
        concluida: {
            nome: "Concluída",
            icone: "fa-circle-check"
        },
        cancelada: {
            nome: "Cancelada",
            icone: "fa-circle-xmark"
        }
    };


    /* CATEGORIAS FINANCEIRAS */

    const CATEGORIAS = {
        hospedagem: {
            nome: "Hospedagem",
            cor: "#2563eb",
            icone: "fa-bed"
        },
        alimentacao: {
            nome: "Alimentação",
            cor: "#f59e0b",
            icone: "fa-utensils"
        },
        transporte: {
            nome: "Transporte",
            cor: "#8b5cf6",
            icone: "fa-car"
        },
        passeios: {
            nome: "Passeios",
            cor: "#14b8a6",
            icone: "fa-map-location-dot"
        },
        compras: {
            nome: "Compras",
            cor: "#ec4899",
            icone: "fa-bag-shopping"
        },
        documentacao: {
            nome: "Documentação",
            cor: "#64748b",
            icone: "fa-passport"
        },
        saude: {
            nome: "Saúde",
            cor: "#ef4444",
            icone: "fa-kit-medical"
        },
        outros: {
            nome: "Outros",
            cor: "#06b6d4",
            icone: "fa-wallet"
        }
    };


    /* ESTADO DA APLICAÇÃO */

    let usuario = recuperarUsuario();

    let viagens = [];
    let viagemSelecionada = null;

    let filtroAtual = "todos";
    let pesquisaAtual = "";
    let ordenacaoAtual = "recentes";

    let despesaEditando = null;

    let carregandoDashboard = false;
    let processandoDespesa = false;
    let processandoExclusao = false;

    let modalGerenciamento = null;

    let numeroRequisicaoGerenciamento = 0;


    /* =====================================================
       FUNÇÕES AUXILIARES
    ===================================================== */

    function recuperarUsuario() {

        try {
            return JSON.parse(
                localStorage.getItem(CHAVE_USUARIO)
            );
        } catch {
            return null;
        }

    }


    function verificarSessao() {

        const atual = recuperarUsuario();

        if (
            !atual ||
            !atual.id ||
            !usuario ||
            String(atual.id) !== String(usuario.id)
        ) {
            window.location.replace("login.html");
            return false;
        }

        usuario = atual;

        return true;

    }


    function normalizarTexto(valor) {

        return String(valor ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }


    function obterSlug(valor) {

        const slug = normalizarTexto(valor)
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

        return Object.hasOwn(DESTINOS, slug)
            ? slug
            : null;

    }


    function numero(valor) {

        const convertido = Number(valor);

        return Number.isFinite(convertido)
            ? convertido
            : 0;

    }


    function formatarMoeda(valor) {

        if (
            valor === null ||
            valor === undefined ||
            valor === ""
        ) {
            return "Não definido";
        }

        return numero(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    }


    function formatarPercentual(valor) {

        if (valor === null || valor === undefined) {
            return "—";
        }

        return `${numero(valor).toLocaleString("pt-BR", {
            maximumFractionDigits: 1
        })}%`;

    }


    function formatarData(data) {

        if (!data) return "Não informada";

        const resultado = String(data).match(
            /^(\d{4})-(\d{2})-(\d{2})/
        );

        if (!resultado) return String(data);

        return `${resultado[3]}/${resultado[2]}/${resultado[1]}`;

    }


    function dataLocalAtual() {

        const hoje = new Date();

        const ano = hoje.getFullYear();

        const mes = String(
            hoje.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            hoje.getDate()
        ).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;

    }


    function diferencaDias(inicio, fim) {

        if (!inicio || !fim) return null;

        const primeiro = Date.parse(`${inicio}T00:00:00Z`);
        const segundo = Date.parse(`${fim}T00:00:00Z`);

        if (
            !Number.isFinite(primeiro) ||
            !Number.isFinite(segundo)
        ) {
            return null;
        }

        return Math.round(
            (segundo - primeiro) / 86400000
        );

    }


    function formatarPeriodo(viagem) {

        if (!viagem.data_ida && !viagem.data_volta) {
            return "Datas não informadas";
        }

        if (!viagem.data_volta) {
            return `Ida: ${formatarData(viagem.data_ida)}`;
        }

        if (!viagem.data_ida) {
            return `Volta: ${formatarData(viagem.data_volta)}`;
        }

        return `${formatarData(viagem.data_ida)} até ${formatarData(viagem.data_volta)}`;

    }


    function formatarDuracao(viagem) {

        const dias = viagem.duracao_dias;
        const noites = viagem.duracao_noites;

        if (dias === null || dias === undefined) {
            return "Duração não definida";
        }

        return `${dias} ${dias === 1 ? "dia" : "dias"} e ${noites ?? 0} ${noites === 1 ? "noite" : "noites"}`;

    }


    function formatarPerfil(valor) {

        const perfis = {
            sozinho: "Sozinho",
            casal: "Casal",
            familia: "Família",
            amigos: "Amigos",
            grupo: "Grupo"
        };

        return perfis[normalizarTexto(valor)]
            || valor
            || "Não informado";

    }


    function formatarEstilo(valor) {

        const estilos = {
            economico: "Econômico",
            intermediario: "Intermediário",
            confortavel: "Confortável"
        };

        return estilos[normalizarTexto(valor)]
            || valor
            || "Não informado";

    }


    function definirTexto(id, valor) {

        const elemento = $(id);

        if (elemento) {
            elemento.textContent = valor ?? "—";
        }

    }


    function definirTextos(ids, valor) {

        ids.forEach((id) => {
            definirTexto(id, valor);
        });

    }


    function definirOculto(elemento, oculto) {

        if (!elemento) return;

        elemento.hidden = oculto;

        if (!oculto) {
            elemento.style.removeProperty("display");
        }

    }


    function criarElemento(tag, classe, texto) {

        const elemento = document.createElement(tag);

        if (classe) {
            elemento.className = classe;
        }

        if (texto !== undefined && texto !== null) {
            elemento.textContent = texto;
        }

        return elemento;

    }


    function criarIcone(classe) {

        const icone = criarElemento(
            "i",
            `fa-solid ${classe}`
        );

        icone.setAttribute("aria-hidden", "true");

        return icone;

    }


    function criarBotao(classe, texto, icone, acao) {

        const botao = criarElemento("button", classe);

        botao.type = "button";

        if (icone) {
            botao.appendChild(criarIcone(icone));
        }

        if (texto) {
            botao.appendChild(
                criarElemento("span", "", texto)
            );
        }

        if (acao) {
            botao.addEventListener("click", acao);
        }

        return botao;

    }


    function mensagemErro(erro) {

        return erro instanceof Error
            ? erro.message
            : "Ocorreu um erro inesperado.";

    }


    /* =====================================================
       COMUNICAÇÃO COM A API
    ===================================================== */

    function rotaUsuario() {

        return `/usuarios/${encodeURIComponent(usuario.id)}`;

    }


    function rotaPlanejamentos() {

        return `${rotaUsuario()}/planejamentos`;

    }


    function rotaViagem(id) {

        return `${rotaPlanejamentos()}/${encodeURIComponent(id)}`;

    }


    async function requisitar(rota, opcoes = {}) {

        if (!verificarSessao()) {
            throw new Error("Sua sessão foi encerrada.");
        }

        const contaRequisicao = String(usuario.id);

        const controlador = new AbortController();

        const limite = setTimeout(() => {
            controlador.abort();
        }, 20000);

        try {

            const resposta = await window.TripAuth.apiFetch(
                `${API_URL}${rota}`,
                {
                    ...opcoes,
                    signal: controlador.signal,
                    headers: {
                        "Accept": "application/json",
                        ...(opcoes.body
                            ? {
                                "Content-Type": "application/json"
                            }
                            : {}),
                        ...opcoes.headers
                    }
                }
            );

            const dados = await resposta.json()
                .catch(() => null);

            const atual = recuperarUsuario();

            if (
                !atual ||
                String(atual.id) !== contaRequisicao
            ) {
                throw new Error("A conta ativa foi alterada.");
            }

            if (!resposta.ok) {

                let mensagem = dados?.detail
                    || dados?.mensagem
                    || "Não foi possível concluir a operação.";

                if (Array.isArray(mensagem)) {

                    mensagem = mensagem.map((item) => {

                        const campo = item.loc
                            ?.filter((parte) => parte !== "body")
                            .join(".");

                        return `${campo || "Campo"}: ${item.msg}`;

                    }).join(" | ");

                }

                if (typeof mensagem !== "string") {
                    mensagem = "Dados inválidos ou operação não permitida.";
                }

                throw new Error(mensagem);

            }

            return dados;

        } catch (erro) {

            if (erro.name === "AbortError") {
                throw new Error(
                    "O servidor demorou para responder. Atualize os dados antes de tentar novamente."
                );
            }

            if (erro instanceof TypeError) {
                throw new Error(
                    "Não foi possível conectar ao servidor. Verifique se o FastAPI está funcionando."
                );
            }

            throw erro;

        } finally {

            clearTimeout(limite);

        }

    }


    /* =====================================================
       NOTIFICAÇÕES
    ===================================================== */

    function mostrarMensagem(elemento, texto, tipo = "info") {

        if (!elemento) return;

        elemento.textContent = texto || "";

        elemento.classList.remove(
            "sucesso",
            "erro",
            "alerta",
            "info"
        );

        elemento.classList.add(tipo);

        definirOculto(elemento, !texto);

    }

    function validarFormulario(formulario, mensagem) {

        if (!formulario) return false;

        if (formulario.checkValidity()) return true;

        const campo = Array.from(formulario.elements).find(
            item => item.willValidate && !item.validity.valid
        );

        const texto = campo?.validationMessage
            || "Confira os campos do formulário.";

        mostrarMensagem(mensagem, texto, "erro");

        if (window.TripAvisos) {
            window.TripAvisos.erro(texto);
        }

        campo?.focus();

        return false;

    }

    function notificar(texto, tipo = "sucesso") {

        const tipos = {
            sucesso: "sucesso",
            erro: "erro",
            alerta: "atencao",
            atencao: "atencao",
            info: "info"
        };

        if (window.TripAvisos) {

            window.TripAvisos.mostrar(texto, {
                tipo: tipos[tipo] || "info"
            });

        } else {

            const destino = modalGerenciamento?.open
                ? $("mensagemGerenciamento")
                : $("mensagemDashboard");

            mostrarMensagem(
                destino,
                texto,
                tipo === "atencao" ? "alerta" : tipo
            );

        }

    }


    /* =====================================================
       IMPORTAR PLANEJAMENTOS ANTIGOS
    ===================================================== */

    function recuperarPlanoLegado() {

        try {

            const dados = JSON.parse(
                localStorage.getItem(CHAVE_PLANO)
            );

            return Array.isArray(dados) ? dados : [];

        } catch {

            return [];

        }

    }


    function obterOrcamentoLegado(viagem) {

        const valores = [
            viagem.orcamentoMaximo,
            viagem.orcamento,
            viagem.orcamentoTotal,
            viagem.valor,
            viagem.valor_estimado
        ];

        for (const valor of valores) {

            if (
                valor === null ||
                valor === undefined ||
                String(valor).trim() === ""
            ) {
                continue;
            }

            let texto = String(valor)
                .replace(/[R$\s]/g, "");

            if (texto.includes(",")) {

                texto = texto
                    .replace(/\./g, "")
                    .replace(",", ".");

            }

            const convertido = Number(texto);

            if (
                Number.isFinite(convertido) &&
                convertido >= 0 &&
                convertido <= 9999999999.99
            ) {
                return convertido.toFixed(2);
            }

        }

        return null;

    }


    function gerarIdentificadorLegado() {

        return window.crypto?.randomUUID?.()
            || `legado-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    }


    function validarDataLegada(valor) {

        if (
            typeof valor !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(valor)
        ) {
            return null;
        }

        const data = new Date(`${valor}T00:00:00Z`);

        if (!Number.isFinite(data.getTime())) {
            return null;
        }

        return data.toISOString().slice(0, 10) === valor
            ? valor
            : null;

    }


    function prepararViagemLegada(viagem) {

        const slug = obterSlug(
            viagem.slug || viagem.destino || viagem.nome
        );

        const destino = slug
            ? DESTINOS[slug]
            : String(
                viagem.outroDestino ||
                viagem.destino ||
                viagem.nome ||
                "Destino personalizado"
            ).trim().slice(0, 100);

        const ida = validarDataLegada(viagem.dataIda);
        const volta = validarDataLegada(viagem.dataVolta);

        const quantidade = Number(
            viagem.quantidadeViajantes || 1
        );

        return {
            identificador_legado: String(viagem.id).slice(0, 150),

            nome_viagem: String(
                viagem.nome || destino
            ).trim().slice(0, 150) || destino,

            destino: destino || "Destino personalizado",

            destino_slug: slug,

            cidade_origem: String(
                viagem.cidadeOrigem || ""
            ).trim().slice(0, 100) || null,

            data_ida: ida,

            data_volta: ida && volta && volta < ida
                ? null
                : volta,

            quantidade_viajantes:
                Number.isInteger(quantidade) &&
                quantidade >= 1 &&
                quantidade <= 100
                    ? quantidade
                    : 1,

            perfil_viagem: String(
                viagem.perfilViagem || ""
            ).slice(0, 50) || null,

            estilo_viagem: String(
                viagem.estiloViagem || ""
            ).slice(0, 50) || null,

            orcamento_planejado: obterOrcamentoLegado(viagem),

            observacoes: String(
                viagem.observacoes || ""
            ).slice(0, 3000) || null,

            status: Object.hasOwn(STATUS, viagem.status)
                ? viagem.status
                : "planejada"
        };

    }


    async function importarPlanejamentosAntigos() {

        const registros = recuperarPlanoLegado();

        let alterado = false;

        const registrosUsuario = registros.filter((viagem) => {

            return viagem &&
                typeof viagem === "object" &&
                viagem.usuarioId !== null &&
                viagem.usuarioId !== undefined &&
                String(viagem.usuarioId) === String(usuario.id);

        });

        if (!registrosUsuario.length) return;

        registrosUsuario.forEach((viagem) => {

            if (!viagem.id) {

                viagem.id = gerarIdentificadorLegado();

                alterado = true;

            }

        });

        if (alterado) {

            try {

                localStorage.setItem(
                    CHAVE_PLANO,
                    JSON.stringify(registros)
                );

            } catch {

                notificar(
                    "Não foi possível preparar os planejamentos antigos para importação.",
                    "alerta"
                );

                return;

            }

        }

        let importados = 0;
        let falhas = 0;

        for (const viagem of registrosUsuario) {

            try {

                const dados = prepararViagemLegada(viagem);

                await requisitar(
                    `${rotaPlanejamentos()}/importar`,
                    {
                        method: "POST",
                        body: JSON.stringify(dados)
                    }
                );

                const atuais = recuperarPlanoLegado();

                const restantes = atuais.filter((item) => {

                    if (!item || typeof item !== "object") {
                        return true;
                    }

                    return !(
                        String(item.id) === String(viagem.id) &&
                        String(item.usuarioId) === String(usuario.id)
                    );

                });

                localStorage.setItem(
                    CHAVE_PLANO,
                    JSON.stringify(restantes)
                );

                importados++;

            } catch (erro) {

                falhas++;

                console.error(
                    "Erro ao importar planejamento:",
                    erro
                );

            }

        }

        if (importados) {

            notificar(
                `${importados} ${importados === 1 ? "planejamento recuperado" : "planejamentos recuperados"} com sucesso.`
            );

        }

        if (falhas) {

            notificar(
                "Alguns planejamentos antigos não foram importados. Eles foram mantidos no navegador.",
                "alerta"
            );

        }

    }


    /* =====================================================
       CARREGAR DASHBOARD
    ===================================================== */

    function mostrarUsuario() {

        definirTexto(
            "nomeUsuario",
            usuario.nome || "Viajante"
        );

    }


    function obterContainerViagens() {

        let container = $("listaViagensDashboard");

        if (!container) {

            container = criarElemento(
                "div",
                "viagens-grid"
            );

            container.id = "listaViagensDashboard";

            $("minhasViagens")?.appendChild(container);

        }

        return container;

    }


    function mostrarEstadoViagens(estado) {

        const secao = $("minhasViagens");

        if (!secao) return;

        const estados = {
            vazio: secao.querySelector(".estado-vazio"),
            carregando: secao.querySelector(".estado-carregando"),
            semResultados: secao.querySelector(".estado-sem-resultados"),
            erro: secao.querySelector(".estado-erro"),
            lista: obterContainerViagens()
        };

        Object.entries(estados).forEach(([nome, elemento]) => {

            definirOculto(elemento, nome !== estado);

        });

        if (
            estado !== "lista" &&
            !estados[estado]
        ) {

            const container = obterContainerViagens();

            container.replaceChildren();

            definirOculto(container, false);

            const bloco = criarElemento(
                "div",
                estado === "erro"
                    ? "estado-erro"
                    : "estado-sem-resultados"
            );

            bloco.style.gridColumn = "1 / -1";

            const mensagens = {
                carregando: "Carregando seus planejamentos...",
                vazio: "Você ainda não possui viagens planejadas.",
                semResultados: "Nenhuma viagem corresponde aos filtros.",
                erro: "Não foi possível carregar suas viagens."
            };

            bloco.appendChild(
                criarIcone(
                    estado === "erro"
                        ? "fa-circle-exclamation"
                        : "fa-suitcase-rolling"
                )
            );

            bloco.appendChild(
                criarElemento("p", "", mensagens[estado])
            );

            if (estado === "erro") {

                bloco.appendChild(
                    criarBotao(
                        "btn-secundario",
                        "Tentar novamente",
                        "fa-rotate-right",
                        carregarDashboard
                    )
                );

            }

            if (estado === "vazio") {

                bloco.appendChild(
                    criarBotao(
                        "btn-principal",
                        "Planejar uma viagem",
                        "fa-plus",
                        abrirPlanejamento
                    )
                );

            }

            container.appendChild(bloco);

        }

    }


    async function carregarDashboard() {

        if (
            carregandoDashboard ||
            !verificarSessao()
        ) {
            return;
        }

        carregandoDashboard = true;

        const atualizar = $("atualizarDashboard")
            || $("btnAtualizarDashboard")
            || document.querySelector(".btn-atualizar");

        if (atualizar) {

            atualizar.disabled = true;

            atualizar.classList.add("carregando");

        }

        mostrarEstadoViagens("carregando");

        mostrarMensagem(
            $("mensagemDashboard"),
            ""
        );

        try {

            await importarPlanejamentosAntigos();

            const resultados = await Promise.allSettled([

                requisitar(
                    `${rotaUsuario()}/dashboard`
                ),

                requisitar(
                    rotaPlanejamentos()
                ),

                requisitar(
                    `${rotaPlanejamentos()}/resumo`
                )

            ]);

            if (resultados[1].status !== "fulfilled") {
                throw resultados[1].reason;
            }

            if (!Array.isArray(resultados[1].value)) {
                throw new Error(
                    "O servidor retornou uma lista de viagens inválida."
                );
            }

            viagens = resultados[1].value;

            const dashboard =
                resultados[0].status === "fulfilled"
                    ? resultados[0].value
                    : null;

            const resumo =
                resultados[2].status === "fulfilled"
                    ? resultados[2].value
                    : dashboard?.resumo_financeiro
                        || calcularResumoLocal();

            atualizarIndicadores(dashboard, resumo);

            atualizarFinanceiro(resumo);

            atualizarContadoresFiltros();

            renderizarViagens();

            if (!dashboard) {

                mostrarMensagem(
                    $("mensagemDashboard"),
                    "As viagens foram carregadas, mas os indicadores de favoritos e experiências estão temporariamente indisponíveis.",
                    "alerta"
                );

            }

        } catch (erro) {

            console.error(
                "Erro ao carregar Dashboard:",
                erro
            );

            mostrarEstadoViagens("erro");

            mostrarMensagem(
                $("mensagemDashboard"),
                mensagemErro(erro),
                "erro"
            );

            notificar(
                mensagemErro(erro),
                "erro"
            );

        } finally {

            carregandoDashboard = false;

            if (atualizar) {

                atualizar.disabled = false;

                atualizar.classList.remove("carregando");

            }

        }

    }


    /* =====================================================
       RESUMO FINANCEIRO ALTERNATIVO
    ===================================================== */

    function calcularResumoLocal() {

        const resumo = {
            total_viagens: viagens.length,
            viagens_planejadas: 0,
            viagens_em_andamento: 0,
            viagens_concluidas: 0,
            viagens_canceladas: 0,
            viagens_sem_orcamento: 0,
            orcamento_total: 0,
            gasto_total: 0,
            gasto_viagens_com_orcamento: 0,
            gasto_viagens_sem_orcamento: 0,
            saldo_total: null,
            percentual_utilizado: null,
            total_despesas: 0,
            despesas_por_categoria: {}
        };

        let viagensComOrcamento = 0;

        Object.keys(CATEGORIAS).forEach((categoria) => {

            resumo.despesas_por_categoria[categoria] = 0;

        });

        viagens.forEach((viagem) => {

            const financeiro = viagem.resumo_financeiro || {};

            const gasto = numero(financeiro.gasto_total);

            resumo.gasto_total += gasto;

            resumo.total_despesas += numero(
                financeiro.total_despesas
            );

            const chavesStatus = {
                planejada: "viagens_planejadas",
                em_andamento: "viagens_em_andamento",
                concluida: "viagens_concluidas",
                cancelada: "viagens_canceladas"
            };

            const chave = chavesStatus[viagem.status];

            if (chave) {
                resumo[chave]++;
            }

            if (viagem.orcamento_planejado == null) {

                resumo.viagens_sem_orcamento++;

                resumo.gasto_viagens_sem_orcamento += gasto;

            } else {

                viagensComOrcamento++;

                resumo.orcamento_total += numero(
                    viagem.orcamento_planejado
                );

                resumo.gasto_viagens_com_orcamento += gasto;

            }

            Object.keys(CATEGORIAS).forEach((categoria) => {

                resumo.despesas_por_categoria[categoria] += numero(
                    financeiro.despesas_por_categoria?.[categoria]
                );

            });

        });

        if (viagensComOrcamento > 0) {

            resumo.saldo_total =
                resumo.orcamento_total -
                resumo.gasto_viagens_com_orcamento;

        }

        if (resumo.orcamento_total > 0) {

            resumo.percentual_utilizado =
                resumo.gasto_viagens_com_orcamento /
                resumo.orcamento_total * 100;

        }

        return resumo;

    }


    /* =====================================================
       INDICADORES
    ===================================================== */

    function atualizarIndicadores(dashboard, resumo) {

        definirTexto(
            "totalViagens",
            viagens.length
        );

        definirTexto(
            "orcamentoTotal",
            formatarMoeda(resumo.orcamento_total)
        );

        definirTexto(
            "totalFavoritos",
            dashboard?.favoritos ?? "—"
        );

        definirTexto(
            "totalExperiencias",
            dashboard?.experiencias ?? "—"
        );

        definirTextos(
            ["totalPlanejadas", "viagensPlanejadas"],
            resumo.viagens_planejadas ?? 0
        );

        definirTextos(
            ["totalEmAndamento", "viagensEmAndamento"],
            resumo.viagens_em_andamento ?? 0
        );

        definirTextos(
            ["totalConcluidas", "viagensConcluidas"],
            resumo.viagens_concluidas ?? 0
        );

        definirTextos(
            ["totalCanceladas", "viagensCanceladas"],
            resumo.viagens_canceladas ?? 0
        );

    }


    /* =====================================================
       PROGRESSO FINANCEIRO
    ===================================================== */

    function atualizarBarra(elemento, percentual, situacao) {

        if (!elemento) return;

        const valor = Math.max(
            0,
            Math.min(100, numero(percentual))
        );

        elemento.style.width = `${valor}%`;

        elemento.classList.remove(
            "alerta",
            "perigo",
            "proximo_do_limite",
            "limite_atingido",
            "orcamento_ultrapassado"
        );

        if (
            situacao === "orcamento_ultrapassado" ||
            situacao === "limite_atingido" ||
            numero(percentual) >= 100
        ) {

            elemento.classList.add("perigo");

        } else if (
            situacao === "proximo_do_limite" ||
            numero(percentual) >= 80
        ) {

            elemento.classList.add("alerta");

        }

        const barra = elemento.parentElement;

        if (barra?.getAttribute("role") === "progressbar") {

            barra.setAttribute(
                "aria-valuenow",
                String(valor)
            );

            barra.setAttribute(
                "aria-valuetext",
                percentual == null
                    ? "Orçamento não definido"
                    : `${formatarPercentual(percentual)} utilizado`
            );

        }

    }


    function atualizarSaldo(elemento, valor) {

        if (!elemento) return;

        elemento.textContent = formatarMoeda(valor);

        elemento.classList.remove(
            "valor-negativo",
            "valor-positivo"
        );

        if (valor == null) return;

        elemento.classList.add(
            numero(valor) < 0
                ? "valor-negativo"
                : "valor-positivo"
        );

    }


    function obterMensagemOrcamento(financeiro) {

        switch (financeiro.situacao_orcamento) {

            case "sem_orcamento":
                return "Defina um orçamento para acompanhar seu limite de gastos.";

            case "proximo_do_limite":
                return "Atenção! Você está se aproximando do limite planejado.";

            case "limite_atingido":
                return "Você atingiu o orçamento planejado.";

            case "orcamento_ultrapassado":
                return "Seus gastos ultrapassaram o orçamento planejado.";

            default:
                return "Seus gastos estão dentro do orçamento.";

        }

    }


    function atualizarFinanceiro(resumo) {

    if (
        resumo.viagens_com_estimativa !== undefined
    ) {

        atualizarComparacaoFinanceira(resumo);

    }

    definirTextos(
            [
                "financeiroGasto",
                "financeiroGastos",
                "gastoTotal",
                "gastosTotais"
            ],
            formatarMoeda(resumo.gasto_total)
        );

        [
            "financeiroSaldo",
            "saldoTotal",
            "saldoDisponivel"
        ].forEach((id) => {

            atualizarSaldo($(id), resumo.saldo_total);

        });

        definirTextos(
            [
                "percentualFinanceiro",
                "financeiroPercentual",
                "percentualUtilizado"
            ],
            formatarPercentual(resumo.percentual_utilizado)
        );

        definirTextos(
            ["totalDespesas", "financeiroTotalDespesas"],
            resumo.total_despesas ?? 0
        );

        definirTextos(
            ["totalSemOrcamento", "viagensSemOrcamento"],
            resumo.viagens_sem_orcamento ?? 0
        );

        const barra = $("barraFinanceiraPreenchimento")
            || $("preenchimentoFinanceiro")
            || document.querySelector(
                ".card-financeiro .barra-financeira-preenchimento"
            );

        atualizarBarra(
            barra,
            resumo.percentual_utilizado,
            numero(resumo.saldo_total) < 0
                ? "orcamento_ultrapassado"
                : null
        );

        const aviso = $("avisoSemOrcamento")
            || document.querySelector(".aviso-sem-orcamento");

        definirOculto(
            aviso,
            !numero(resumo.viagens_sem_orcamento)
        );

        if (
            aviso &&
            numero(resumo.viagens_sem_orcamento) > 0
        ) {

            aviso.replaceChildren(
                criarIcone("fa-circle-info"),
                criarElemento(
                    "span",
                    "",
                    `${resumo.viagens_sem_orcamento} viagem(ns) sem orçamento definido. Os gastos dessas viagens não são descontados do saldo dos planejamentos com orçamento.`
                )
            );

        }

        const mensagemProgresso =
            $("mensagemFinanceira")
            || document.querySelector(".financeiro-progresso > p");

        if (mensagemProgresso) {

            if (resumo.saldo_total == null) {

                mensagemProgresso.textContent =
                    "Defina um orçamento em suas viagens para acompanhar o progresso financeiro.";

            } else if (numero(resumo.saldo_total) < 0) {

                mensagemProgresso.textContent =
                    "Atenção! Os gastos ultrapassaram o orçamento total das viagens com limite definido.";

            } else if (
                numero(resumo.percentual_utilizado) >= 80
            ) {

                mensagemProgresso.textContent =
                    "Você está se aproximando do orçamento planejado.";

            } else {

                mensagemProgresso.textContent =
                    "Acompanhe seus gastos e mantenha o planejamento financeiro atualizado.";

            }

        }

        atualizarGraficoCategorias(
            resumo.despesas_por_categoria || {}
        );

    }

    /* =====================================================
   COMPARAÇÃO ENTRE ESTIMATIVAS E GASTOS REAIS
===================================================== */

function valorComparacao(valor) {

    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {
        return null;
    }

    const convertido = Number(valor);

    return Number.isFinite(convertido)
        ? convertido
        : null;

}


function moedaComparacao(valor) {

    const convertido = valorComparacao(valor);

    return convertido === null
        ? "Indisponível"
        : formatarMoeda(convertido);

}


function formatarDiferencaComparacao(valor) {

    const convertido = valorComparacao(valor);

    if (convertido === null) {
        return "Indisponível";
    }

    return convertido > 0
        ? `+${formatarMoeda(convertido)}`
        : formatarMoeda(convertido);

}


function aplicarEstadoComparacao(elemento, estado) {

    if (!elemento) return;

    elemento.classList.remove(
        "comparacao-positiva",
        "comparacao-negativa",
        "comparacao-neutra",
        "comparacao-alerta"
    );

    elemento.classList.add(
        `comparacao-${estado}`
    );

}


function atualizarGraficoComparacao(itens) {

    const maiorValor = Math.max(
        0,
        ...itens.map(
            item => valorComparacao(item.valor) ?? 0
        )
    );

    itens.forEach(item => {

        const valor = valorComparacao(item.valor);

        definirTexto(
            item.texto,
            moedaComparacao(valor)
        );

        const barra = $(item.barra);

        if (!barra) return;

        const percentual =
            maiorValor > 0 && valor !== null
                ? Math.max(
                    0,
                    Math.min(100, valor / maiorValor * 100)
                )
                : 0;

        barra.style.width = `${percentual}%`;

    });

}


/* COMPARAÇÃO FINANCEIRA GERAL */

function atualizarComparacaoFinanceira(resumo) {

    const comEstimativa = numero(
        resumo.viagens_com_estimativa
    );

    const comparaveis = numero(
        resumo.viagens_com_estimativa_comparavel
    );

    const parciais = numero(
        resumo.viagens_com_estimativa_parcial
    );

    const semEstimativa = numero(
        resumo.viagens_sem_estimativa
    );

    definirTexto(
        "totalViagensComEstimativa",
        comEstimativa
    );

    definirTexto(
        "totalViagensComparaveis",
        comparaveis
    );

    definirTexto(
        "totalEstimativasParciais",
        parciais
    );

    definirTexto(
        "totalViagensSemEstimativa",
        semEstimativa
    );

    const original = valorComparacao(
        resumo.estimativa_original_total
    );

    const atual = valorComparacao(
        resumo.estimativa_atual_total
    );

    const real = valorComparacao(
        resumo.gasto_viagens_com_estimativa_comparavel
    );

    const possuiComparacao =
        comparaveis > 0 &&
        original !== null &&
        atual !== null &&
        real !== null;

    definirOculto(
        $("comparacaoFinanceiraVazia"),
        possuiComparacao
    );

    definirOculto(
        $("conteudoComparacaoFinanceira"),
        !possuiComparacao
    );

    if (!possuiComparacao) {

        definirTexto(
            "textoComparacaoVazia",
            comEstimativa > 0
                ? "Suas viagens possuem estimativas, mas ainda não existem estimativas completas e compatíveis para esta comparação."
                : "Simule os gastos de um destino e adicione a estimativa ao seu planejamento para acompanhar seus gastos reais."
        );

        return;

    }

    const diferenca = real - atual;

    const percentual = atual > 0
        ? diferenca / atual * 100
        : null;

    definirTexto(
        "comparacaoEstimativaOriginal",
        moedaComparacao(original)
    );

    definirTexto(
        "comparacaoEstimativaAtual",
        moedaComparacao(atual)
    );

    definirTexto(
        "comparacaoGastoReal",
        moedaComparacao(real)
    );

    definirTexto(
        "comparacaoDiferenca",
        formatarDiferencaComparacao(diferenca)
    );

    definirTexto(
        "comparacaoPercentual",
        percentual === null
            ? "Percentual indisponível"
            : diferenca > 0
                ? `${formatarPercentual(Math.abs(percentual))} acima da estimativa`
                : diferenca < 0
                    ? `${formatarPercentual(Math.abs(percentual))} abaixo da estimativa`
                    : "Igual à estimativa"
    );

    const estado = diferenca > 0
        ? "negativa"
        : "neutra";

    aplicarEstadoComparacao(
        $("cardDiferencaEstimativa"),
        estado
    );

    aplicarEstadoComparacao(
        $("avisoComparacaoFinanceira"),
        estado
    );

    definirTexto(
        "mensagemComparacaoFinanceira",
        diferenca > 0
            ? `Atenção! Seus gastos registrados estão ${formatarMoeda(diferenca)} acima das estimativas atuais.`
            : diferenca < 0
                ? `Seus gastos registrados estão ${formatarMoeda(Math.abs(diferenca))} abaixo das estimativas atuais. Viagens em andamento ainda podem apresentar novas despesas.`
                : "Seus gastos registrados correspondem às estimativas atuais."
    );

    atualizarGraficoComparacao([

        {
            texto: "graficoEstimativaOriginal",
            barra: "barraEstimativaOriginal",
            valor: original
        },

        {
            texto: "graficoEstimativaAtual",
            barra: "barraEstimativaAtual",
            valor: atual
        },

        {
            texto: "graficoGastoReal",
            barra: "barraGastoReal",
            valor: real
        }

    ]);

}


/* FAIXA DE PREÇOS */

function formatarFaixaComparacao(
    minimo,
    maximo,
    parcial
) {

    const menor = valorComparacao(minimo);
    const maior = valorComparacao(maximo);

    if (parcial) {

        return menor === null
            ? "Estimativa parcial"
            : `Subtotal conhecido: ${formatarMoeda(menor)}`;

    }

    if (menor === null || maior === null) {
        return "Faixa indisponível";
    }

    return `${formatarMoeda(menor)} a ${formatarMoeda(maior)}`;

}



    /* ATUALIZAÇÃO DA PREVISÃO */
    const categoriasPrevisao = ["hospedagem", "alimentacao", "transporte", "passeios", "passagens", "taxas", "outros"];
    let processandoPrevisao = false;
    let basePrevisao = null;

    function fecharPrevisao() {
        definirOculto($("areaFormularioPrevisao"), true);
        $("abrirFormularioPrevisao")?.setAttribute("aria-expanded", "false");
        basePrevisao = null;
        mostrarMensagem($("mensagemPrevisao"), "");
    }

    function atualizarInterfacePrevisao(viagem, comparacao, url) {
        const historico = Array.isArray(viagem.estimativas) ? [...viagem.estimativas].sort((a,b) => Number(a.versao)-Number(b.versao)) : [];
        const atual = historico.at(-1) || viagem.estimativa_atual;
        const pode = Boolean(url && atual?.custos_categorias && comparacao.estimativa_atual_compativel !== false && String(viagem.status).toLowerCase() !== "concluida");
        definirOculto($("previsaoAcoes"), !pode);
        if ($("abrirFormularioPrevisao")) $("abrirFormularioPrevisao").disabled = !pode || processandoPrevisao;
        if (!pode) fecharPrevisao();
        const lista = $("listaHistoricoPrevisoes");
        if (lista) {
            lista.replaceChildren();
            for (const item of historico) {
                const valor = item.estimativa_parcial ? `Subtotal conhecido: ${moedaComparacao(valorComparacao(item.total_minimo))}` : moedaComparacao(valorComparacao(item.total_referencia));
                lista.appendChild(criarElemento("li", "", `${Number(item.versao) === 1 ? "Original" : "Versão " + item.versao} — ${valor} — ${formatarData(item.data_criacao)}`));
            }
        }
        definirOculto($("historicoPrevisoes"), !historico.length);
        $("linkRecalcularPrevisao")?.remove();
    }

    function abrirPrevisao() {
        if (processandoPrevisao || !viagemSelecionada) return;
        const historico = [...(viagemSelecionada.estimativas || [])].sort((a,b) => Number(a.versao)-Number(b.versao));
        basePrevisao = historico.at(-1) || viagemSelecionada.estimativa_atual;
        if (!basePrevisao?.custos_categorias) return;
        for (const cat of categoriasPrevisao) {
            const custo = basePrevisao.custos_categorias[cat];
            const valor = valorComparacao(custo?.referencia);
            $("previsao-"+cat).value = valor === null ? "" : valor.toFixed(2);
            definirTexto("previsao-info-"+cat, valor === null ? "Sem valor de referência; em branco mantém o cálculo anterior." : "Referência anterior: " + formatarMoeda(valor));
        }
        $("instrucaoFormularioPrevisao").textContent = "Informe os totais para toda a viagem. Campos em branco mantêm o cálculo anterior da categoria; passagens em branco ficam sem valor informado. Zero indica ausência de custo. O servidor confirma o total ao salvar.";
        $("camposPrevisao").disabled = false;
        definirOculto($("areaFormularioPrevisao"), false);
        $("abrirFormularioPrevisao").setAttribute("aria-expanded", "true");
        atualizarTotalPrevisao();
        $("previsao-hospedagem").focus();
    }

    function atualizarTotalPrevisao() {
        let total = 0, faltam = [];
        for (const cat of categoriasPrevisao) {
            const campo = $("previsao-"+cat);
            const valor = valorComparacao(campo.value);
            if (valor === null || !campo.validity.valid) faltam.push(cat); else total += valor;
        }
        definirTexto("rotuloTotalPrevisao", faltam.length ? "Subtotal dos valores informados" : "Nova previsão de gastos");
        definirTexto("totalNovaPrevisao", formatarMoeda(total));
        definirTexto("pendenciasNovaPrevisao", faltam.length ? "Campos sem valor: " + faltam.join(", ") : "Todas as categorias informadas.");
        const orcamento = valorComparacao(viagemSelecionada?.orcamento_planejado);
        definirTexto("margemNovaPrevisao", !faltam.length && orcamento !== null ? "Orçamento menos previsão: " + formatarMoeda(orcamento-total) : "O total definitivo será calculado pelo servidor.");
    }

    async function salvarPrevisao(evento) {
        evento.preventDefault();
        if (
            processandoPrevisao ||
            !basePrevisao ||
            !viagemSelecionada ||
            !verificarSessao() ||
            !validarFormulario(
                $("formPrevisao"),
                $("mensagemPrevisao")
            ) ||
            processandoExclusao ||
            processandoDespesa
        ) {
            return;
        }
        const id = viagemSelecionada.id;
        const base = basePrevisao;
        const dados = {};
        for (const chave of ["destino_slug","cidade_base","data_ida","data_volta","quantidade_dias","quantidade_noites","quantidade_adultos","quantidade_criancas","idades_criancas","perfil_viagem","estilo_viagem","temporada","quantidade_quartos","hospedagem_gratuita","alimentacao_inclusa","tipo_transporte","dias_passeios","valor_passagens","valor_outros"]) if (base[chave] !== undefined) dados[chave] = base[chave];
        dados.passeios_selecionados = (base.passeios_selecionados || []).map(x => Object.fromEntries(["passeio_id","quantidade_visitas","quantidade_adultos","indices_criancas","quantidade_grupos","valor_personalizado"].filter(k=>x[k]!==undefined).map(k=>[k,x[k]])));
        dados.transfers_selecionados = (base.transfers_selecionados || []).map(x => Object.fromEntries(["transfer_id","quantidade_trechos","quantidade_viajantes","quantidade_veiculos","valor_personalizado"].filter(k=>x[k]!==undefined).map(k=>[k,x[k]])));
        dados.valores_personalizados = {...base.valores_personalizados};
        for (const cat of categoriasPrevisao) {
            const valor = valorComparacao($("previsao-"+cat).value);
            if (cat === "passagens") dados.valor_passagens = valor;
            else if (valor !== null) {
                if (cat === "outros") dados.valor_outros = valor;
                else dados.valores_personalizados[cat] = valor;
                if (cat === "hospedagem" && valor > 0) { dados.hospedagem_gratuita = false; dados.quantidade_quartos = Math.max(1,dados.quantidade_quartos || 0); }
                if (cat === "alimentacao" && valor > 0) dados.alimentacao_inclusa = false;
                if (cat === "transporte" && valor > 0 && dados.tipo_transporte === "sem_custo") dados.tipo_transporte = "personalizado";
            }
        }
        processandoPrevisao = true;
        $("camposPrevisao").disabled = true;
        $("abrirFormularioPrevisao").disabled = true;
        mostrarMensagem($("mensagemPrevisao"), "Salvando previsão...");
        try {
            await requisitar(rotaViagem(id)+"/estimativas", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(dados)});
            fecharPrevisao();
            await sincronizarGerenciamento(id);
            notificar("Nova previsão salva. A estimativa original foi preservada.");
        } catch (erro) { mostrarMensagem($("mensagemPrevisao"), mensagemErro(erro), "erro"); }
        finally { processandoPrevisao = false; $("camposPrevisao").disabled = false; $("abrirFormularioPrevisao").disabled = false; }
    }


/* COMPARAÇÃO INDIVIDUAL */

function atualizarComparacaoIndividual() {

    if (!viagemSelecionada) return;

    const viagem = viagemSelecionada;

    const financeiro =
        viagem.resumo_financeiro || {};

    const comparacao =
        financeiro.comparacao_estimativas || {};

    const possuiEstimativa =
        comparacao.possui_estimativa === true;

    definirOculto(
        $("comparacaoIndividualVazia"),
        possuiEstimativa
    );

    definirOculto(
        $("conteudoComparacaoIndividual"),
        !possuiEstimativa
    );

    const link = $("linkSimularViagemGerenciamento");
    const slug = obterSlug(viagem.destino_slug || viagem.destino);
    const id = Number(viagem.id);
    const podeSimular = Boolean(slug && Number.isSafeInteger(id) && id > 0 && viagem.status !== "cancelada");
    const url = podeSimular
        ? `destino-detalhe.html?destino=${encodeURIComponent(slug)}&planejamento_id=${id}#secaoOrcamento`
        : null;

    if (link) {
        definirOculto(link, !podeSimular);
        if (url) link.href = url;
        else link.removeAttribute("href");
        link.textContent = "Simular gastos desta viagem";
    }

    atualizarInterfacePrevisao(viagem, comparacao, url);

    if (!possuiEstimativa) return;

    const original = valorComparacao(
        comparacao.estimativa_original
    );

    const atual = valorComparacao(
        comparacao.estimativa_atual
    );

    const orcamento = valorComparacao(
        comparacao.orcamento_planejado
        ?? viagem.orcamento_planejado
    );

    const real = valorComparacao(
        comparacao.gasto_real
        ?? financeiro.gasto_total
    );

    definirTexto(
        "individualEstimativaOriginal",
        moedaComparacao(original)
    );

    definirTexto(
        "individualEstimativaAtual",
        moedaComparacao(atual)
    );

    definirTexto(
        "individualOrcamento",
        moedaComparacao(orcamento)
    );

    definirTexto(
        "individualGastoReal",
        moedaComparacao(real)
    );

    definirTexto(
        "individualFaixaOriginal",
        formatarFaixaComparacao(
            comparacao.estimativa_original_minima,
            comparacao.estimativa_original_maxima,
            comparacao.estimativa_original_parcial
        )
    );

    definirTexto(
        "individualFaixaAtual",
        formatarFaixaComparacao(
            comparacao.estimativa_atual_minima,
            comparacao.estimativa_atual_maxima,
            comparacao.estimativa_atual_parcial
        )
    );

    definirTexto(
        "individualDiferencaOriginal",
        formatarDiferencaComparacao(
            comparacao.diferenca_estimativa_original
        )
    );

    definirTexto(
        "individualDiferencaAtual",
        formatarDiferencaComparacao(
            comparacao.diferenca_estimativa_atual
        )
    );

    definirTexto(
        "individualDiferencaOrcamento",
        formatarDiferencaComparacao(
            comparacao.diferenca_orcamento
        )
    );

    const quantidade = numero(
        comparacao.total_estimativas
    );

    definirTexto(
        "quantidadeSimulacoesViagem",
        `${quantidade} ${quantidade === 1
            ? "simulação registrada"
            : "simulações registradas"}`
    );

    let status = "Estimativa disponível";

    let estado = "neutra";

    let mensagem =
        "Acompanhe seus gastos registrados e compare com os valores estimados.";

    if (
        comparacao.estimativa_atual_compativel === false
    ) {

        status = "Estimativa desatualizada";

        estado = "alerta";

        mensagem =
            "As informações da viagem foram alteradas. A estimativa atual pode não corresponder ao planejamento.";

    } else if (
        comparacao.estimativa_atual_parcial
    ) {

        status = "Estimativa parcial";

        estado = "alerta";

        mensagem =
            "Algumas categorias ainda não possuem valores completos. Não é possível determinar o custo total da viagem.";

    } else {

        switch (
            comparacao.situacao_estimativa_atual
        ) {

            case "acima_da_estimativa":

                status = "Acima da faixa estimada";

                estado = "negativa";

                mensagem =
                    "Os gastos registrados ultrapassaram a faixa de preços estimada.";

                break;

            case "abaixo_da_estimativa":

                status = "Abaixo da faixa estimada";

                estado =
                    comparacao.comparacao_finalizada
                        ? "positiva"
                        : "neutra";

                mensagem =
                    comparacao.comparacao_finalizada
                        ? "A viagem foi concluída com gastos abaixo da faixa estimada."
                        : "Os gastos registrados estão abaixo da faixa estimada até o momento.";

                break;

            case "dentro_da_estimativa":

                status = "Dentro da faixa estimada";

                estado = "neutra";

                mensagem =
                    "Os gastos registrados estão dentro da faixa de preços estimada.";

                break;

        }

    }

    if (viagem.status === "cancelada") {

        status = "Viagem cancelada";

        estado = "neutra";

        mensagem =
            "Esta viagem foi cancelada. Os valores são mantidos apenas para consulta.";

    }

    definirTexto(
        "statusComparacaoIndividual",
        status
    );

    definirTexto(
        "mensagemComparacaoIndividual",
        mensagem
    );

    aplicarEstadoComparacao(
        $("statusComparacaoIndividual"),
        estado
    );

    aplicarEstadoComparacao(
        $("avisoComparacaoIndividual"),
        estado
    );

    atualizarGraficoComparacao([

        {
            texto: "graficoIndividualOriginal",
            barra: "barraIndividualOriginal",
            valor: original
        },

        {
            texto: "graficoIndividualAtual",
            barra: "barraIndividualAtual",
            valor: atual
        },

        {
            texto: "graficoIndividualOrcamento",
            barra: "barraIndividualOrcamento",
            valor: orcamento
        },

        {
            texto: "graficoIndividualReal",
            barra: "barraIndividualReal",
            valor: real
        }

    ]);

    const avisos = Array.isArray(comparacao.avisos)
        ? comparacao.avisos
        : [];

    const lista = $(
        "listaAvisosComparacaoIndividual"
    );

    if (lista) {

        lista.replaceChildren();

        avisos.forEach(aviso => {

            lista.appendChild(
                criarElemento("li", "", aviso)
            );

        });

    }

    definirOculto(
        $("avisosAdicionaisComparacao"),
        avisos.length === 0
    );

    definirTexto(
        "notaComparacaoIndividual",
        viagem.status === "cancelada"
            ? "Comparação mantida para consulta histórica."
            : comparacao.comparacao_finalizada
                ? "Comparação referente à viagem concluída, considerando as despesas registradas."
                : "Comparação provisória. Os gastos reais podem aumentar conforme novas despesas forem registradas."
    );

}

    /* =====================================================
       GRÁFICO DE GASTOS POR CATEGORIA
    ===================================================== */

    function atualizarGraficoCategorias(distribuicao) {

        const grafico = $("graficoCategorias")
            || document.querySelector(".grafico-categorias");

        const legenda = $("legendaCategorias")
            || document.querySelector(".legenda-categorias");

        const vazio = $("categoriasVazio")
            || document.querySelector(".categorias-vazio");

        const categorias = Object.entries(CATEGORIAS)
            .map(([chave, categoria]) => ({
                ...categoria,
                valor: numero(distribuicao[chave])
            }))
            .filter((categoria) => categoria.valor > 0)
            .sort((a, b) => b.valor - a.valor);

        const total = categorias.reduce(
            (soma, categoria) => soma + categoria.valor,
            0
        );

        definirTextos(
            ["graficoTotal", "totalGraficoCategorias"],
            formatarMoeda(total)
        );

        if (grafico) {

            let acumulado = 0;

            const segmentos = categorias.map((categoria) => {

                const inicio = acumulado;

                acumulado += categoria.valor / total * 100;

                return `${categoria.cor} ${inicio}% ${acumulado}%`;

            });

            grafico.style.background = total > 0
                ? `conic-gradient(${segmentos.join(", ")})`
                : "var(--borda)";

            grafico.setAttribute("role", "img");

            grafico.setAttribute(
                "aria-label",
                total > 0
                    ? `Distribuição de gastos: ${categorias.map((categoria) => `${categoria.nome}, ${formatarMoeda(categoria.valor)}`).join("; ")}`
                    : "Nenhuma despesa registrada"
            );

            const valorCentral = grafico.querySelector(
                ".grafico-centro strong"
            );

            if (valorCentral) {

                valorCentral.textContent = formatarMoeda(total);

            }

        }

        if (legenda) {

            legenda.replaceChildren();

            categorias.forEach((categoria) => {

                const item = criarElemento(
                    "div",
                    "legenda-item"
                );

                const identificacao = criarElemento("div");

                const cor = criarElemento(
                    "span",
                    "legenda-cor"
                );

                cor.style.background = categoria.cor;

                identificacao.append(
                    cor,
                    criarElemento(
                        "span",
                        "",
                        categoria.nome
                    )
                );

                item.append(
                    identificacao,
                    criarElemento(
                        "strong",
                        "",
                        formatarMoeda(categoria.valor)
                    )
                );

                legenda.appendChild(item);

            });

        }

        definirOculto(vazio, total > 0);

    }


    /* =====================================================
       IMAGENS DOS DESTINOS
    ===================================================== */

    function obterImagemViagem(viagem) {

        const slug = obterSlug(
            viagem.destino_slug || viagem.destino
        );

        if (!slug) return null;

        return `../image/destinos/${slug}.jpg`;

    }


    function configurarImagem(imagem, vazio, viagem) {

        const caminho = obterImagemViagem(viagem);

        imagem.onload = null;
        imagem.onerror = null;

        imagem.alt = `Paisagem de ${viagem.destino}`;

        definirOculto(imagem, true);

        definirOculto(vazio, false);

        if (!caminho) {

            imagem.removeAttribute("src");

            return;

        }

        imagem.onload = () => {

            definirOculto(imagem, false);

            definirOculto(vazio, true);

        };

        imagem.onerror = () => {

            definirOculto(imagem, true);

            definirOculto(vazio, false);

        };

        imagem.src = caminho;

        if (
            imagem.complete &&
            imagem.naturalWidth > 0
        ) {

            definirOculto(imagem, false);

            definirOculto(vazio, true);

        }

    }


    /* =====================================================
       FILTROS E PESQUISA
    ===================================================== */

    function obterFiltroBotao(botao) {

        return botao.dataset.filtro
            || botao.dataset.status
            || botao.dataset.filter
            || "todos";

    }


    function normalizarFiltro(valor) {

        const mapa = {
            todas: "todos",
            todos: "todos",
            planejadas: "planejada",
            andamento: "em_andamento",
            "em-andamento": "em_andamento",
            concluidas: "concluida",
            canceladas: "cancelada"
        };

        return mapa[valor] || valor;

    }


    function atualizarContadoresFiltros() {

        const contadores = {
            todos: viagens.length,
            planejada: 0,
            em_andamento: 0,
            concluida: 0,
            cancelada: 0
        };

        viagens.forEach((viagem) => {

            if (Object.hasOwn(contadores, viagem.status)) {

                contadores[viagem.status]++;

            }

        });

        document.querySelectorAll(".filtro-viagem")
            .forEach((botao) => {

                const filtro = normalizarFiltro(
                    obterFiltroBotao(botao)
                );

                const contador = botao.querySelector(
                    ".contador-filtro, [data-contador], span:not(.ponto-status):last-child"
                );

                if (
                    contador &&
                    /^\d*$/.test(contador.textContent.trim())
                ) {

                    contador.textContent =
                        contadores[filtro] ?? 0;

                }

                const ativo = filtro === filtroAtual;

                botao.classList.toggle("ativo", ativo);

                botao.setAttribute(
                    "aria-pressed",
                    String(ativo)
                );

            });

    }


    function obterPesquisa() {

        return $("pesquisaViagens")
            || $("buscarViagem")
            || document.querySelector(".pesquisa-viagens input");

    }


    function obterOrdenacao() {

        return $("ordenarViagens")
            || $("ordenacaoViagens")
            || document.querySelector(".ordenacao-viagens select");

    }


    function limparFiltros() {

        filtroAtual = "todos";

        pesquisaAtual = "";

        ordenacaoAtual = "recentes";

        const pesquisa = obterPesquisa();
        const ordenacao = obterOrdenacao();

        if (pesquisa) pesquisa.value = "";

        if (ordenacao) {

            ordenacao.selectedIndex = 0;

            ordenacaoAtual = ordenacao.value;

        }

        atualizarContadoresFiltros();

        renderizarViagens();

    }


    function configurarFiltros() {

        document.querySelectorAll(".filtro-viagem")
            .forEach((botao) => {

                botao.addEventListener("click", () => {

                    filtroAtual = normalizarFiltro(
                        obterFiltroBotao(botao)
                    );

                    atualizarContadoresFiltros();

                    renderizarViagens();

                });

            });

        obterPesquisa()?.addEventListener("input", (evento) => {

            pesquisaAtual = evento.target.value;

            renderizarViagens();

        });

        obterOrdenacao()?.addEventListener("change", (evento) => {

            ordenacaoAtual = evento.target.value;

            renderizarViagens();

        });

        document.querySelectorAll(
            ".btn-limpar-filtros, #limparFiltrosViagens"
        ).forEach((botao) => {

            botao.addEventListener(
                "click",
                limparFiltros
            );

        });

    }


    function filtrarViagens() {

        const termos = normalizarTexto(pesquisaAtual)
            .split(/\s+/)
            .filter(Boolean);

        const resultado = viagens.filter((viagem) => {

            if (
                filtroAtual !== "todos" &&
                viagem.status !== filtroAtual
            ) {
                return false;
            }

            const texto = normalizarTexto([
                viagem.nome_viagem,
                viagem.destino,
                viagem.cidade_origem,
                viagem.perfil_viagem,
                viagem.estilo_viagem,
                viagem.observacoes
            ].join(" "));

            return termos.every((termo) => {

                return texto.includes(termo);

            });

        });

        resultado.sort((a, b) => {

            switch (ordenacaoAtual) {

                case "antigas":
                case "mais-antigas":
                    return numero(a.id) - numero(b.id);

                case "destino":
                case "nome":
                case "alfabetica":
                    return String(a.destino).localeCompare(
                        String(b.destino),
                        "pt-BR"
                    );

                case "data":
                case "proximas":
                case "data-ida":
                    return String(
                        a.data_ida || "9999-12-31"
                    ).localeCompare(
                        String(b.data_ida || "9999-12-31")
                    );

                case "maior-orcamento":
                case "orcamento-maior":
                case "maior_orcamento":
                    return numero(b.orcamento_planejado)
                        - numero(a.orcamento_planejado);

                case "menor-orcamento":
                case "orcamento-menor":
                case "menor_orcamento":
                    return (a.orcamento_planejado == null
                        ? Infinity
                        : numero(a.orcamento_planejado))
                        - (b.orcamento_planejado == null
                            ? Infinity
                            : numero(b.orcamento_planejado));

                case "maior-gasto":
                case "maior_gasto":
                    return numero(b.resumo_financeiro?.gasto_total)
                        - numero(a.resumo_financeiro?.gasto_total);

                default:
                    return numero(b.id) - numero(a.id);

            }

        });

        return resultado;

    }


    /* =====================================================
       CONTAGEM REGRESSIVA
    ===================================================== */

    function obterContagemRegressiva(viagem) {

        if (viagem.status !== "planejada") {
            return null;
        }

        const dias = diferencaDias(
            dataLocalAtual(),
            viagem.data_ida
        );

        if (dias === null || dias < 0) {
            return null;
        }

        if (dias === 0) {
            return "A viagem começa hoje!";
        }

        if (dias === 1) {
            return "Falta 1 dia";
        }

        return `Faltam ${dias} dias`;

    }


    /* =====================================================
       CRIAR CARDS DAS VIAGENS
    ===================================================== */

    function criarStatus(viagem) {

        const chave = Object.hasOwn(STATUS, viagem.status)
            ? viagem.status
            : "planejada";

        const status = STATUS[chave];

        const elemento = criarElemento(
            "span",
            `viagem-status ${chave}`
        );

        elemento.dataset.status = chave;

        elemento.append(
            criarIcone(status.icone),
            criarElemento("span", "", status.nome)
        );

        return elemento;

    }


    function criarInformacao(icone, texto) {

        const elemento = criarElemento(
            "div",
            "viagem-informacao"
        );

        elemento.append(
            criarIcone(icone),
            criarElemento("span", "", texto)
        );

        return elemento;

    }


    function criarValorFinanceiro(rotulo, valor) {

        const elemento = criarElemento("div");

        elemento.append(
            criarElemento("span", "", rotulo),
            criarElemento("strong", "", formatarMoeda(valor))
        );

        return elemento;

    }


    function criarCardFinanceiro(viagem) {

        const financeiro = viagem.resumo_financeiro || {};

        const card = criarElemento(
            "div",
            "viagem-financeiro"
        );

        const valores = criarElemento(
            "div",
            "viagem-valores"
        );

        valores.append(

            criarValorFinanceiro(
                "Orçamento planejado",
                viagem.orcamento_planejado
            ),

            criarValorFinanceiro(
                "Gastos registrados",
                financeiro.gasto_total ?? 0
            )

        );

        const barra = criarElemento(
            "div",
            "viagem-barra"
        );

        barra.setAttribute("role", "progressbar");
        barra.setAttribute("aria-label", "Orçamento utilizado");
        barra.setAttribute("aria-valuemin", "0");
        barra.setAttribute("aria-valuemax", "100");

        const preenchimento = criarElemento(
            "div",
            "viagem-barra-preenchimento"
        );

        barra.appendChild(preenchimento);

        atualizarBarra(
            preenchimento,
            financeiro.percentual_utilizado,
            financeiro.situacao_orcamento
        );

        const saldo = criarElemento(
            "div",
            "viagem-saldo-linha"
        );

        const valorSaldo = criarElemento("strong");

        atualizarSaldo(
            valorSaldo,
            financeiro.saldo_disponivel
        );

        saldo.append(
            criarElemento("span", "", "Saldo disponível"),
            valorSaldo
        );

        const aviso = criarElemento(
            "p",
            "viagem-aviso-financeiro",
            obterMensagemOrcamento(financeiro)
        );

        if (
            financeiro.situacao_orcamento ===
            "proximo_do_limite"
        ) {

            aviso.classList.add("alerta");

        }

        if (
            [
                "orcamento_ultrapassado",
                "limite_atingido"
            ].includes(financeiro.situacao_orcamento)
        ) {

            aviso.classList.add("perigo");

        }

        card.append(
            valores,
            barra,
            saldo,
            aviso
        );

        return card;

    }


    function editarViagem(id) {

        window.location.href =
            `planejamento.html?id=${encodeURIComponent(id)}`;

    }


    function criarCardViagem(viagem) {

        const card = criarElemento(
            "article",
            "viagem-card"
        );

        card.dataset.viagemId = viagem.id;


        /* IMAGEM */

        const imagemContainer = criarElemento(
            "div",
            "viagem-imagem-container"
        );

        const imagem = criarElemento(
            "img",
            "viagem-imagem"
        );

        imagem.loading = "lazy";

        const imagemVazia = criarElemento(
            "div",
            "viagem-imagem-vazia"
        );

        imagemVazia.appendChild(
            criarIcone("fa-earth-americas")
        );

        imagemVazia.setAttribute("aria-hidden", "true");

        const overlay = criarElemento(
            "div",
            "viagem-imagem-overlay"
        );

        imagemContainer.append(
            imagemVazia,
            imagem,
            overlay,
            criarStatus(viagem)
        );

        configurarImagem(
            imagem,
            imagemVazia,
            viagem
        );

        const contagem = obterContagemRegressiva(viagem);

        if (contagem) {

            imagemContainer.appendChild(
                criarElemento(
                    "span",
                    "viagem-contagem-regressiva",
                    contagem
                )
            );

        }


        /* INFORMAÇÕES */

        const conteudo = criarElemento(
            "div",
            "viagem-conteudo"
        );

        conteudo.append(

            criarElemento(
                "span",
                "viagem-destino",
                viagem.destino
            ),

            criarElemento(
                "h3",
                "viagem-nome",
                viagem.nome_viagem || viagem.destino
            )

        );

        const informacoes = criarElemento(
            "div",
            "viagem-informacoes"
        );

        const quantidade = viagem.quantidade_viajantes || 1;

        informacoes.append(

            criarInformacao(
                "fa-location-dot",
                viagem.cidade_origem
                    ? `Saindo de ${viagem.cidade_origem}`
                    : "Origem não informada"
            ),

            criarInformacao(
                "fa-calendar-days",
                formatarPeriodo(viagem)
            ),

            criarInformacao(
                "fa-clock",
                formatarDuracao(viagem)
            ),

            criarInformacao(
                "fa-users",
                `${quantidade} ${quantidade === 1 ? "viajante" : "viajantes"}`
            )

        );

        const etiquetas = criarElemento(
            "div",
            "viagem-etiquetas"
        );

        if (viagem.perfil_viagem) {

            etiquetas.appendChild(
                criarElemento(
                    "span",
                    "",
                    formatarPerfil(viagem.perfil_viagem)
                )
            );

        }

        if (viagem.estilo_viagem) {

            etiquetas.appendChild(
                criarElemento(
                    "span",
                    "",
                    formatarEstilo(viagem.estilo_viagem)
                )
            );

        }


        /* AÇÕES */

        const acoes = criarElemento(
            "div",
            "viagem-acoes"
        );

        const gerenciar = criarBotao(
            "btn-gerenciar-viagem",
            "Gerenciar viagem",
            "fa-wallet",
            () => abrirGerenciamento(viagem.id)
        );

        gerenciar.appendChild(
            criarIcone("fa-arrow-right")
        );

        const secundarias = criarElemento(
            "div",
            "viagem-acoes-secundarias"
        );

        const editar = criarBotao(
            "btn-editar-viagem",
            "Editar",
            "fa-pen",
            () => editarViagem(viagem.id)
        );

        const slug = obterSlug(
            viagem.destino_slug || viagem.destino
        );

        const verDestino = criarElemento(
            "a",
            "btn-ver-destino"
        );

        verDestino.href = slug
            ? `destino-detalhe.html?destino=${encodeURIComponent(slug)}`
            : "destinos.html";

        verDestino.append(
            criarIcone("fa-map-location-dot"),
            criarElemento(
                "span",
                "",
                slug ? "Destino" : "Explorar"
            )
        );

        const excluir = criarBotao(
            "btn-excluir-viagem",
            "Excluir",
            "fa-trash",
            () => solicitarExclusaoViagem(viagem)
        );

        secundarias.append(
            editar,
            verDestino,
            excluir
        );

        acoes.append(
            gerenciar,
            secundarias
        );

        conteudo.append(
            informacoes,
            etiquetas,
            criarCardFinanceiro(viagem),
            acoes
        );

        card.append(
            imagemContainer,
            conteudo
        );

        return card;

    }


    /* =====================================================
       RENDERIZAR VIAGENS
    ===================================================== */

    function renderizarViagens() {

        const container = obterContainerViagens();

        const filtradas = filtrarViagens();

        definirTextos(
            ["contadorViagens", "resultadoViagens"],
            `Exibindo ${filtradas.length} de ${viagens.length} viagens`
        );

        const resultadoTexto = document.querySelector(
            ".resultado-viagens p"
        );

        if (resultadoTexto) {

            resultadoTexto.textContent =
                `Exibindo ${filtradas.length} de ${viagens.length} viagens`;

        }

        container.replaceChildren();

        if (!viagens.length) {

            mostrarEstadoViagens("vazio");

            return;

        }

        if (!filtradas.length) {

            mostrarEstadoViagens("semResultados");

            return;

        }

        mostrarEstadoViagens("lista");

        const fragmento = document.createDocumentFragment();

        filtradas.forEach((viagem) => {

            fragmento.appendChild(
                criarCardViagem(viagem)
            );

        });

        container.appendChild(fragmento);

    }


    /* =====================================================
       MODAL DE GERENCIAMENTO
    ===================================================== */

    function prepararModalGerenciamento() {

        const existente = $("modalGerenciamento")
            || $("modalGerenciarViagem")
            || document.querySelector(
                ".modal-dashboard:not(.modal-exclusao)"
            );

        if (
            existente &&
            existente.tagName === "DIALOG"
        ) {

            modalGerenciamento = existente;

        } else {

            modalGerenciamento = criarElemento(
                "dialog",
                "modal-dashboard"
            );

            modalGerenciamento.id = "modalGerenciamento";

            document.body.appendChild(modalGerenciamento);

        }

        modalGerenciamento.classList.add("modal-dashboard");

        modalGerenciamento.setAttribute(
            "aria-labelledby",
            "tituloGerenciamento"
        );
        
        const secaoComparacaoIndividual = $(
            "gerenciamentoComparacao"
        );

        modalGerenciamento.innerHTML = `

            <div class="modal-cabecalho">

                <div>

                    <span class="tag">
                        SEU PLANEJAMENTO
                    </span>

                    <h2 id="tituloGerenciamento">
                        Gerenciar viagem
                    </h2>

                    <p id="subtituloGerenciamento">
                        Acompanhe todos os detalhes da sua viagem.
                    </p>

                </div>

                <button
                    type="button"
                    class="btn-fechar-modal"
                    id="fecharGerenciamento"
                    aria-label="Fechar gerenciamento"
                >
                    <i class="fa-solid fa-xmark"></i>
                </button>

            </div>

            <div class="modal-corpo">

                <div
                    class="modal-carregando"
                    id="carregandoGerenciamento"
                >

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    <p>Carregando sua viagem...</p>

                </div>

                <div
                    id="mensagemGerenciamento"
                    class="mensagem-gerenciamento"
                    role="status"
                    hidden
                ></div>

                <div id="conteudoGerenciamento" hidden>

                    <div class="gerenciamento-resumo">

                        <div class="gerenciamento-imagem-container">

                            <div id="gerenciamentoImagemVazia">
                                <i class="fa-solid fa-earth-americas"></i>
                            </div>

                            <img
                                id="gerenciamentoImagem"
                                alt=""
                                hidden
                            >

                        </div>

                        <div class="gerenciamento-dados">

                            <div id="gerenciamentoStatus"></div>

                            <h3 id="gerenciamentoNome"></h3>

                            <p id="gerenciamentoDestino"></p>

                            <p id="gerenciamentoOrigem"></p>

                            <p id="gerenciamentoDatas"></p>

                            <p id="gerenciamentoDuracao"></p>

                            <p id="gerenciamentoViajantes"></p>

                            <p id="gerenciamentoPerfil"></p>

                            <p id="gerenciamentoEstilo"></p>

                            <button
                                type="button"
                                class="btn-secundario"
                                id="editarPlanejamentoModal"
                            >
                                <i class="fa-solid fa-pen"></i>
                                Editar planejamento
                            </button>

                        </div>

                    </div>

                    <div
                        class="gerenciamento-observacoes"
                        id="areaObservacoesGerenciamento"
                        hidden
                    >

                        <h3>
                            <i class="fa-solid fa-note-sticky"></i>
                            Minhas observações
                        </h3>

                        <p id="gerenciamentoObservacoes"></p>

                    </div>

                    <div class="gerenciamento-financeiro">

                        <div class="gerenciamento-secao-titulo">

                            <span class="tag">
                                CONTROLE FINANCEIRO
                            </span>

                            <h3>Como está seu orçamento?</h3>

                        </div>

                        <div class="gerenciamento-valores">

                            <div class="gerenciamento-valor">

                                <span>Orçamento planejado</span>

                                <strong id="gerenciamentoOrcamento">
                                    —
                                </strong>

                            </div>

                            <div class="gerenciamento-valor">

                                <span>Total gasto</span>

                                <strong id="gerenciamentoGasto">
                                    —
                                </strong>

                            </div>

                            <div class="gerenciamento-valor">

                                <span>Saldo disponível</span>

                                <strong id="gerenciamentoSaldo">
                                    —
                                </strong>

                            </div>

                        </div>

                        <div class="gerenciamento-progresso">

                            <div class="financeiro-progresso-topo">

                                <span>Orçamento utilizado</span>

                                <strong id="gerenciamentoPercentual">
                                    —
                                </strong>

                            </div>

                            <div
                                class="barra-financeira"
                                role="progressbar"
                                aria-label="Orçamento utilizado"
                                aria-valuemin="0"
                                aria-valuemax="100"
                                aria-valuenow="0"
                            >

                                <div
                                    class="barra-financeira-preenchimento"
                                    id="barraGerenciamento"
                                ></div>

                            </div>

                            <p id="gerenciamentoAviso"></p>

                        </div>

                        <div class="gerenciamento-medias">

                            <div>

                                <span>Orçamento por pessoa</span>

                                <strong id="gerenciamentoOrcamentoPessoa">
                                    —
                                </strong>

                            </div>

                            <div>

                                <span>Orçamento por dia</span>

                                <strong id="gerenciamentoOrcamentoDia">
                                    —
                                </strong>

                            </div>

                            <div>

                                <span>Gasto por pessoa</span>

                                <strong id="gerenciamentoGastoPessoa">
                                    —
                                </strong>

                            </div>

                            <div>

                                <span>Gasto por dia</span>

                                <strong id="gerenciamentoGastoDia">
                                    —
                                </strong>

                            </div>

                        </div>

                    </div>

                    <div class="gerenciamento-categorias">

                        <span class="tag">
                            DISTRIBUIÇÃO DOS GASTOS
                        </span>

                        <h3>Para onde foi seu dinheiro?</h3>

                        <div
                            class="categorias-gerenciamento"
                            id="categoriasGerenciamento"
                        ></div>

                    </div>

                    <section class="gerenciamento-despesas">

                        <div class="despesas-cabecalho">

                            <div>

                                <span class="tag">
                                    SEUS GASTOS REAIS
                                </span>

                                <h3>Minhas despesas</h3>

                                <p id="contadorDespesas">
                                    Nenhuma despesa registrada.
                                </p>

                            </div>

                            <button
                                type="button"
                                class="btn-principal"
                                id="adicionarDespesa"
                            >

                                <i class="fa-solid fa-plus"></i>

                                Adicionar despesa

                            </button>

                        </div>

                        <div
                            class="area-formulario-despesa"
                            id="areaFormularioDespesa"
                            hidden
                        >

                            <div class="formulario-despesa-cabecalho">

                                <h3 id="tituloFormularioDespesa">
                                    Nova despesa
                                </h3>

                                <button
                                    type="button"
                                    class="btn-fechar-modal"
                                    id="fecharFormularioDespesa"
                                    aria-label="Fechar formulário de despesa"
                                >

                                    <i class="fa-solid fa-xmark"></i>

                                </button>

                            </div>

                            <form id="formDespesa">

                                <div class="campo">

                                    <label for="descricaoDespesa">
                                        Descrição *
                                    </label>

                                    <input
                                        type="text"
                                        id="descricaoDespesa"
                                        placeholder="Ex.: Diária do hotel"
                                        maxlength="150"
                                        required
                                    >

                                </div>

                                <div class="grade-campos">

                                    <div class="campo">

                                        <label for="categoriaDespesa">
                                            Categoria *
                                        </label>

                                        <select
                                            id="categoriaDespesa"
                                            required
                                        ></select>

                                    </div>

                                    <div class="campo">

                                        <label for="valorDespesa">
                                            Valor *
                                        </label>

                                        <div class="campo-moeda">

                                            <span>R$</span>

                                            <input
                                                type="number"
                                                id="valorDespesa"
                                                min="0.01"
                                                max="9999999999.99"
                                                step="0.01"
                                                placeholder="0,00"
                                                required
                                            >

                                        </div>

                                    </div>

                                </div>

                                <div class="grade-campos">

                                    <div class="campo">

                                        <label for="dataDespesa">
                                            Data do pagamento *
                                        </label>

                                        <input
                                            type="date"
                                            id="dataDespesa"
                                            required
                                        >

                                    </div>

                                    <div class="campo">

                                        <label for="pagamentoDespesa">
                                            Forma de pagamento
                                        </label>

                                        <select id="pagamentoDespesa">

                                            <option value="">
                                                Selecione
                                            </option>

                                            <option value="Pix">
                                                Pix
                                            </option>

                                            <option value="Dinheiro">
                                                Dinheiro
                                            </option>

                                            <option value="Cartão de crédito">
                                                Cartão de crédito
                                            </option>

                                            <option value="Cartão de débito">
                                                Cartão de débito
                                            </option>

                                            <option value="Transferência">
                                                Transferência
                                            </option>

                                            <option value="Outro">
                                                Outro
                                            </option>

                                        </select>

                                    </div>

                                </div>

                                <div class="campo">

                                    <label for="observacoesDespesa">
                                        Observações
                                    </label>

                                    <textarea
                                        id="observacoesDespesa"
                                        maxlength="1000"
                                        rows="3"
                                        placeholder="Algum detalhe importante?"
                                    ></textarea>

                                </div>

                                <div
                                    class="mensagem-despesa"
                                    id="mensagemDespesa"
                                    role="status"
                                    hidden
                                ></div>

                                <div class="acoes-formulario-despesa">

                                    <button
                                        type="button"
                                        class="btn-secundario"
                                        id="cancelarDespesa"
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        class="btn-principal"
                                        id="salvarDespesa"
                                    >

                                        <i class="fa-solid fa-check"></i>

                                        <span id="textoSalvarDespesa">
                                            Salvar despesa
                                        </span>

                                    </button>

                                </div>

                            </form>

                        </div>

                        <div class="filtros-despesas">

                            <div class="pesquisa-despesas">

                                <i class="fa-solid fa-magnifying-glass"></i>

                                <input
                                    type="search"
                                    id="pesquisarDespesa"
                                    aria-label="Pesquisar despesas"
                                    placeholder="Pesquisar despesa..."
                                >

                            </div>

                            <select
                                id="filtrarCategoriaDespesa"
                                aria-label="Filtrar categoria de despesa"
                            ></select>

                        </div>

                        <div
                            class="lista-despesas"
                            id="listaDespesas"
                        ></div>

                    </section>

                </div>

            </div>

            <div class="modal-rodape">

                <button
                    type="button"
                    class="btn-secundario"
                    id="fecharGerenciamentoRodape"
                >
                    Fechar
                </button>

            </div>

        `;

            if (secaoComparacaoIndividual) {

            const categorias = modalGerenciamento.querySelector(
                ".gerenciamento-categorias"
            );

            if (categorias) {

                categorias.before(secaoComparacaoIndividual);

            }

        }

        preencherOpcoesCategorias();

        configurarEventosGerenciamento();

    }


    /* =====================================================
       ABRIR E FECHAR GERENCIAMENTO
    ===================================================== */

    async function abrirGerenciamento(id) {

        if (
            processandoPrevisao ||
            processandoDespesa ||
            processandoExclusao ||
            !verificarSessao()
        ) {
            return;
        }

        fecharPrevisao();
        const requisicaoAtual =
            ++numeroRequisicaoGerenciamento;

        viagemSelecionada = null;

        despesaEditando = null;

        $("formDespesa").reset();

        definirOculto(
            $("areaFormularioDespesa"),
            true
        );

        definirOculto(
            $("conteudoGerenciamento"),
            true
        );

        definirOculto(
            $("carregandoGerenciamento"),
            false
        );

        mostrarMensagem(
            $("mensagemGerenciamento"),
            ""
        );

        definirTexto(
            "tituloGerenciamento",
            "Gerenciar viagem"
        );

        definirTexto(
            "subtituloGerenciamento",
            "Acompanhe todos os detalhes da sua viagem."
        );

        if (!modalGerenciamento.open) {

            modalGerenciamento.showModal();

        }

        try {

            const dados = await requisitar(
                rotaViagem(id)
            );

            if (
                requisicaoAtual !== numeroRequisicaoGerenciamento ||
                !modalGerenciamento.open
            ) {
                return;
            }

            viagemSelecionada = dados;

            $("pesquisarDespesa").value = "";

            $("filtrarCategoriaDespesa").value = "todos";

            preencherGerenciamento();

            definirOculto(
                $("conteudoGerenciamento"),
                false
            );

        } catch (erro) {

            if (
                requisicaoAtual !== numeroRequisicaoGerenciamento
            ) {
                return;
            }

            mostrarMensagem(
                $("mensagemGerenciamento"),
                mensagemErro(erro),
                "erro"
            );

        } finally {

            if (
                requisicaoAtual === numeroRequisicaoGerenciamento
            ) {

                definirOculto(
                    $("carregandoGerenciamento"),
                    true
                );

            }

        }

    }


    function fecharGerenciamento() {

        if (
            processandoPrevisao ||
            processandoDespesa ||
            processandoExclusao
        ) {
            return;
        }

        if (modalGerenciamento?.open) {

            modalGerenciamento.close();

        }

    }


    function configurarEventosGerenciamento() {
        for (const id of ["formPrevisao", "formDespesa"]) {

            const formulario = $(id);

            if (formulario) {
                formulario.noValidate = true;
            }

        }
        $("abrirFormularioPrevisao")?.addEventListener("click", abrirPrevisao);
        $("cancelarPrevisao")?.addEventListener("click", fecharPrevisao);
        $("formPrevisao")?.addEventListener("input", atualizarTotalPrevisao);
        $("formPrevisao")?.addEventListener("submit", salvarPrevisao);


        $("fecharGerenciamento").addEventListener(
            "click",
            fecharGerenciamento
        );

        $("fecharGerenciamentoRodape").addEventListener(
            "click",
            fecharGerenciamento
        );

        modalGerenciamento.addEventListener("cancel", (evento) => {

            if (
                processandoPrevisao ||
            processandoDespesa ||
                processandoExclusao
            ) {

                evento.preventDefault();

            }

        });

        modalGerenciamento.addEventListener("close", () => {

            numeroRequisicaoGerenciamento++;

            viagemSelecionada = null;

            despesaEditando = null;

        });

        modalGerenciamento.addEventListener("click", (evento) => {

            if (evento.target !== modalGerenciamento) {
                return;
            }

            const limites =
                modalGerenciamento.getBoundingClientRect();

            const fora =
                evento.clientX < limites.left ||
                evento.clientX > limites.right ||
                evento.clientY < limites.top ||
                evento.clientY > limites.bottom;

            if (fora) {

                fecharGerenciamento();

            }

        });

        $("editarPlanejamentoModal").addEventListener(
            "click",
            () => {

                if (
                    viagemSelecionada &&
                    !processandoDespesa
                ) {

                    editarViagem(viagemSelecionada.id);

                }

            }
        );

        $("adicionarDespesa").addEventListener(
            "click",
            () => abrirFormularioDespesa()
        );

        $("fecharFormularioDespesa").addEventListener(
            "click",
            fecharFormularioDespesa
        );

        $("cancelarDespesa").addEventListener(
            "click",
            fecharFormularioDespesa
        );

        $("formDespesa").addEventListener(
            "submit",
            salvarDespesa
        );

        $("pesquisarDespesa").addEventListener(
            "input",
            renderizarDespesas
        );

        $("filtrarCategoriaDespesa").addEventListener(
            "change",
            renderizarDespesas
        );

    }


    /* =====================================================
       PREENCHER GERENCIAMENTO
    ===================================================== */

    function preencherGerenciamento() {

        if (!viagemSelecionada) return;

        const viagem = viagemSelecionada;

        definirTexto(
            "tituloGerenciamento",
            viagem.nome_viagem
        );

        definirTexto(
            "subtituloGerenciamento",
            `Seu planejamento para ${viagem.destino}`
        );

        definirTexto(
            "gerenciamentoNome",
            viagem.nome_viagem
        );

        definirTexto(
            "gerenciamentoDestino",
            `Destino: ${viagem.destino}`
        );

        definirTexto(
            "gerenciamentoOrigem",
            `Origem: ${viagem.cidade_origem || "Não informada"}`
        );

        definirTexto(
            "gerenciamentoDatas",
            formatarPeriodo(viagem)
        );

        definirTexto(
            "gerenciamentoDuracao",
            formatarDuracao(viagem)
        );

        definirTexto(
            "gerenciamentoViajantes",
            `${viagem.quantidade_viajantes} viajante(s)`
        );

        definirTexto(
            "gerenciamentoPerfil",
            `Perfil: ${formatarPerfil(viagem.perfil_viagem)}`
        );

        definirTexto(
            "gerenciamentoEstilo",
            `Estilo: ${formatarEstilo(viagem.estilo_viagem)}`
        );

        $("gerenciamentoStatus").replaceChildren(
            criarStatus(viagem)
        );

        configurarImagem(
            $("gerenciamentoImagem"),
            $("gerenciamentoImagemVazia"),
            viagem
        );

        definirTexto(
            "gerenciamentoObservacoes",
            viagem.observacoes || ""
        );

        definirOculto(
            $("areaObservacoesGerenciamento"),
            !viagem.observacoes
        );

        atualizarFinanceiroGerenciamento();

        renderizarDespesas();

    }


    function atualizarFinanceiroGerenciamento() {

        if (!viagemSelecionada) return;

        const financeiro =
            viagemSelecionada.resumo_financeiro || {};

        definirTexto(
            "gerenciamentoOrcamento",
            formatarMoeda(
                viagemSelecionada.orcamento_planejado
            )
        );

        definirTexto(
            "gerenciamentoGasto",
            formatarMoeda(financeiro.gasto_total ?? 0)
        );

        atualizarSaldo(
            $("gerenciamentoSaldo"),
            financeiro.saldo_disponivel
        );

        definirTexto(
            "gerenciamentoPercentual",
            formatarPercentual(
                financeiro.percentual_utilizado
            )
        );

        definirTexto(
            "gerenciamentoOrcamentoPessoa",
            formatarMoeda(
                financeiro.orcamento_por_pessoa
            )
        );

        definirTexto(
            "gerenciamentoOrcamentoDia",
            formatarMoeda(
                financeiro.orcamento_por_dia
            )
        );

        definirTexto(
            "gerenciamentoGastoPessoa",
            formatarMoeda(
                financeiro.gasto_por_pessoa
            )
        );

        definirTexto(
            "gerenciamentoGastoDia",
            formatarMoeda(
                financeiro.gasto_por_dia
            )
        );

        definirTexto(
            "gerenciamentoAviso",
            obterMensagemOrcamento(financeiro)
        );

        atualizarBarra(
            $("barraGerenciamento"),
            financeiro.percentual_utilizado,
            financeiro.situacao_orcamento
        );

       renderizarCategoriasGerenciamento(
            financeiro.despesas_por_categoria || {}
        );

        atualizarComparacaoIndividual();

}


    /* =====================================================
       CATEGORIAS DO PLANEJAMENTO
    ===================================================== */

    function renderizarCategoriasGerenciamento(distribuicao) {

        const container = $("categoriasGerenciamento");

        container.replaceChildren();

        const categorias = Object.entries(CATEGORIAS)
            .map(([chave, categoria]) => ({
                ...categoria,
                valor: numero(distribuicao[chave])
            }))
            .filter((categoria) => categoria.valor > 0)
            .sort((a, b) => b.valor - a.valor);

        const total = categorias.reduce(
            (soma, categoria) => soma + categoria.valor,
            0
        );

        if (!total) {

            container.appendChild(
                criarElemento(
                    "p",
                    "categorias-vazio",
                    "Registre suas despesas para visualizar a distribuição dos gastos."
                )
            );

            return;

        }

        categorias.forEach((categoria) => {

            const item = criarElemento(
                "div",
                "categoria-gerenciamento"
            );

            const topo = criarElemento(
                "div",
                "categoria-gerenciamento-topo"
            );

            const nome = criarElemento(
                "span",
                "",
                categoria.nome
            );

            const percentual = categoria.valor / total * 100;

            const valor = criarElemento(
                "strong",
                "",
                `${formatarMoeda(categoria.valor)} (${formatarPercentual(percentual)})`
            );

            topo.append(nome, valor);

            const barra = criarElemento(
                "div",
                "categoria-barra"
            );

            const preenchimento = criarElemento(
                "div",
                "categoria-barra-preenchimento"
            );

            preenchimento.style.width = `${percentual}%`;

            preenchimento.style.background = categoria.cor;

            barra.appendChild(preenchimento);

            item.append(
                topo,
                barra
            );

            container.appendChild(item);

        });

    }


    /* =====================================================
       FORMULÁRIO DE DESPESAS
    ===================================================== */

    function preencherOpcoesCategorias() {

        const select = $("categoriaDespesa");

        const filtro = $("filtrarCategoriaDespesa");

        select.replaceChildren();

        filtro.replaceChildren();

        const selecionar = criarElemento(
            "option",
            "",
            "Selecione uma categoria"
        );

        selecionar.value = "";

        select.appendChild(selecionar);

        const todas = criarElemento(
            "option",
            "",
            "Todas as categorias"
        );

        todas.value = "todos";

        filtro.appendChild(todas);

        Object.entries(CATEGORIAS)
            .forEach(([chave, categoria]) => {

                const opcao = criarElemento(
                    "option",
                    "",
                    categoria.nome
                );

                opcao.value = chave;

                select.appendChild(opcao);

                filtro.appendChild(
                    opcao.cloneNode(true)
                );

            });

    }


    function abrirFormularioDespesa(despesa = null) {

        if (
            !viagemSelecionada ||
            processandoPrevisao ||
            processandoDespesa ||
            processandoExclusao
        ) {
            return;
        }

        despesaEditando = despesa?.id ?? null;

        $("formDespesa").reset();

        mostrarMensagem(
            $("mensagemDespesa"),
            ""
        );

        $("dataDespesa").max = dataLocalAtual();

        $("dataDespesa").value =
            despesa?.data_despesa || dataLocalAtual();

        $("descricaoDespesa").value =
            despesa?.descricao || "";

        $("categoriaDespesa").value =
            despesa?.categoria || "";

        $("valorDespesa").value =
            despesa?.valor ?? "";

        $("observacoesDespesa").value =
            despesa?.observacoes || "";

        const pagamento = $("pagamentoDespesa");

        if (
            despesa?.forma_pagamento &&
            !Array.from(pagamento.options).some(
                (opcao) => opcao.value === despesa.forma_pagamento
            )
        ) {

            const opcao = criarElemento(
                "option",
                "",
                despesa.forma_pagamento
            );

            opcao.value = despesa.forma_pagamento;

            pagamento.appendChild(opcao);

        }

        pagamento.value =
            despesa?.forma_pagamento || "";

        definirTexto(
            "tituloFormularioDespesa",
            despesa ? "Editar despesa" : "Nova despesa"
        );

        definirTexto(
            "textoSalvarDespesa",
            despesa ? "Salvar alterações" : "Salvar despesa"
        );

        definirOculto(
            $("areaFormularioDespesa"),
            false
        );

        $("descricaoDespesa").focus({
            preventScroll: true
        });

        $("areaFormularioDespesa").scrollIntoView({
            behavior: movimentoReduzido() ? "auto" : "smooth",
            block: "nearest"
        });

    }


    function movimentoReduzido() {

        return document.documentElement.dataset.reduzirAnimacoes
            === "true"
            || window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

    }


    function fecharFormularioDespesa() {

        if (processandoDespesa) return;

        despesaEditando = null;

        $("formDespesa").reset();

        definirOculto(
            $("areaFormularioDespesa"),
            true
        );

        mostrarMensagem(
            $("mensagemDespesa"),
            ""
        );

        $("adicionarDespesa").focus({
            preventScroll: true
        });

    }


    function obterDadosDespesa() {

        const descricao = $("descricaoDespesa").value.trim();

        const categoria = $("categoriaDespesa").value;

        const valor = Number($("valorDespesa").value);

        const data = $("dataDespesa").value;

        if (!descricao || descricao.length > 150) {

            throw new Error(
                "Informe uma descrição válida para a despesa."
            );

        }

        if (!Object.hasOwn(CATEGORIAS, categoria)) {

            throw new Error(
                "Selecione uma categoria válida."
            );

        }

        if (
            !Number.isFinite(valor) ||
            valor <= 0 ||
            valor > 9999999999.99
        ) {

            throw new Error(
                "Informe um valor maior que zero."
            );

        }

        if (!data || data > dataLocalAtual()) {

            throw new Error(
                "A data da despesa não pode estar no futuro."
            );

        }

        return {
            descricao: descricao,
            categoria: categoria,
            valor: valor.toFixed(2),
            data_despesa: data,
            forma_pagamento:
                $("pagamentoDespesa").value || null,
            observacoes:
                $("observacoesDespesa").value.trim() || null
        };

    }


    function bloquearFormularioDespesa(bloquear) {

        $("formDespesa").querySelectorAll(
            "input, select, textarea, button"
        ).forEach((elemento) => {

            elemento.disabled = bloquear;

        });

        $("fecharFormularioDespesa").disabled = bloquear;

        $("adicionarDespesa").disabled = bloquear;

        $("editarPlanejamentoModal").disabled = bloquear;

    }


    async function salvarDespesa(evento) {

        evento.preventDefault();

        if (
            !viagemSelecionada ||
            processandoPrevisao ||
            processandoDespesa ||
            processandoExclusao
        ) {
            return;
        }

        if (
            !verificarSessao() ||
            !validarFormulario(
                $("formDespesa"),
                $("mensagemDespesa")
            )
        ) {
            return;
        }

        let dados;

        try {

            dados = obterDadosDespesa();

        } catch (erro) {

            mostrarMensagem(
                $("mensagemDespesa"),
                mensagemErro(erro),
                "erro"
            );

            return;

        }

        const viagemId = viagemSelecionada.id;

        const despesaId = despesaEditando;

        const editando = despesaId !== null;

        const rota = editando
            ? `${rotaViagem(viagemId)}/despesas/${encodeURIComponent(despesaId)}`
            : `${rotaViagem(viagemId)}/despesas`;

        processandoDespesa = true;

        bloquearFormularioDespesa(true);

        definirTexto(
            "textoSalvarDespesa",
            "Salvando..."
        );

        mostrarMensagem(
            $("mensagemDespesa"),
            ""
        );

        let sucesso = false;

        try {

            const resposta = await requisitar(
                rota,
                {
                    method: editando ? "PUT" : "POST",
                    body: JSON.stringify(dados)
                }
            );

            sucesso = true;

            aplicarRespostaDespesa(
                resposta,
                editando
            );

            notificar(
                editando
                    ? "Despesa atualizada com sucesso!"
                    : "Despesa registrada com sucesso!"
            );

        } catch (erro) {

            mostrarMensagem(
                $("mensagemDespesa"),
                mensagemErro(erro),
                "erro"
            );

        } finally {

            processandoDespesa = false;

            bloquearFormularioDespesa(false);

            definirTexto(
                "textoSalvarDespesa",
                editando
                    ? "Salvar alterações"
                    : "Salvar despesa"
            );

        }

        if (sucesso) {

            fecharFormularioDespesa();

            await sincronizarGerenciamento(viagemId);

        }

    }


    /* =====================================================
       ATUALIZAR DESPESAS APÓS ALTERAÇÕES
    ===================================================== */

    function aplicarRespostaDespesa(resposta, editando) {

        if (
            !viagemSelecionada ||
            !resposta
        ) {
            return;
        }

        const despesas = Array.isArray(
            viagemSelecionada.despesas
        )
            ? [...viagemSelecionada.despesas]
            : [];

        if (resposta.despesa) {

            if (editando) {

                const indice = despesas.findIndex(
                    (item) => String(item.id) === String(
                        resposta.despesa.id
                    )
                );

                if (indice >= 0) {

                    despesas[indice] = resposta.despesa;

                } else {

                    despesas.unshift(resposta.despesa);

                }

            } else {

                despesas.unshift(resposta.despesa);

            }

        }

        viagemSelecionada.despesas = despesas;

        if (resposta.resumo_financeiro) {

            viagemSelecionada.resumo_financeiro =
                resposta.resumo_financeiro;

        }

        atualizarFinanceiroGerenciamento();

        renderizarDespesas();

        atualizarViagemNaLista();

    }


    function atualizarViagemNaLista() {

        if (!viagemSelecionada) return;

        const indice = viagens.findIndex(
            (viagem) => String(viagem.id) === String(
                viagemSelecionada.id
            )
        );

        if (indice >= 0) {

            viagens[indice] = {
                ...viagens[indice],
                ...viagemSelecionada
            };

        }

        const resumo = calcularResumoLocal();

        atualizarFinanceiro(resumo);

        atualizarContadoresFiltros();

        renderizarViagens();

    }


    async function sincronizarGerenciamento(id) {

        try {

            const dados = await requisitar(
                rotaViagem(id)
            );

            if (
                modalGerenciamento.open &&
                viagemSelecionada &&
                String(viagemSelecionada.id) === String(id)
            ) {

                viagemSelecionada = dados;

                atualizarFinanceiroGerenciamento();

                renderizarDespesas();

                atualizarViagemNaLista();

            }

        } catch (erro) {

            notificar(
                "A alteração foi salva, mas não foi possível atualizar todos os dados do gerenciamento.",
                "alerta"
            );

        }

        await carregarDashboard();

    }


    /* =====================================================
       LISTA DE DESPESAS
    ===================================================== */

    function criarCardDespesa(despesa) {

        const categoria = CATEGORIAS[despesa.categoria]
            || CATEGORIAS.outros;

        const card = criarElemento(
            "article",
            "despesa-card"
        );

        const icone = criarElemento(
            "div",
            "despesa-icone"
        );

        icone.appendChild(
            criarIcone(categoria.icone)
        );

        icone.style.color = categoria.cor;

        const informacoes = criarElemento(
            "div",
            "despesa-informacoes"
        );

        informacoes.appendChild(
            criarElemento(
                "h4",
                "despesa-descricao",
                despesa.descricao
            )
        );

        const metadados = criarElemento(
            "div",
            "despesa-metadados"
        );

        metadados.append(

            criarElemento(
                "span",
                "despesa-categoria",
                categoria.nome
            ),

            criarElemento(
                "span",
                "",
                formatarData(despesa.data_despesa)
            )

        );

        if (despesa.forma_pagamento) {

            metadados.appendChild(
                criarElemento(
                    "span",
                    "",
                    despesa.forma_pagamento
                )
            );

        }

        informacoes.appendChild(metadados);

        if (despesa.observacoes) {

            informacoes.appendChild(
                criarElemento(
                    "p",
                    "despesa-observacoes",
                    despesa.observacoes
                )
            );

        }

        const valorAcoes = criarElemento(
            "div",
            "despesa-valor-acoes"
        );

        const valor = criarElemento(
            "strong",
            "despesa-valor",
            formatarMoeda(despesa.valor)
        );

        const acoes = criarElemento(
            "div",
            "despesa-acoes"
        );

        const editar = criarBotao(
            "btn-editar-despesa",
            "",
            "fa-pen",
            () => abrirFormularioDespesa(despesa)
        );

        editar.setAttribute(
            "aria-label",
            `Editar despesa: ${despesa.descricao}`
        );

        editar.title = "Editar despesa";

        const excluir = criarBotao(
            "btn-excluir-despesa",
            "",
            "fa-trash",
            () => solicitarExclusaoDespesa(despesa)
        );

        excluir.setAttribute(
            "aria-label",
            `Excluir despesa: ${despesa.descricao}`
        );

        excluir.title = "Excluir despesa";

        acoes.append(
            editar,
            excluir
        );

        valorAcoes.append(
            valor,
            acoes
        );

        card.append(
            icone,
            informacoes,
            valorAcoes
        );

        return card;

    }


    function renderizarDespesas() {

        if (!viagemSelecionada) return;

        const container = $("listaDespesas");

        const despesas = Array.isArray(
            viagemSelecionada.despesas
        )
            ? viagemSelecionada.despesas
            : [];

        const pesquisa = normalizarTexto(
            $("pesquisarDespesa").value
        );

        const filtro = $("filtrarCategoriaDespesa").value;

        const filtradas = despesas.filter((despesa) => {

            if (
                filtro !== "todos" &&
                despesa.categoria !== filtro
            ) {
                return false;
            }

            const texto = normalizarTexto([
                despesa.descricao,
                despesa.forma_pagamento,
                despesa.observacoes,
                CATEGORIAS[despesa.categoria]?.nome
            ].join(" "));

            return texto.includes(pesquisa);

        });

        filtradas.sort((a, b) => {

            return String(b.data_despesa).localeCompare(
                String(a.data_despesa)
            ) || numero(b.id) - numero(a.id);

        });

        definirTexto(
            "contadorDespesas",
            `${filtradas.length} de ${despesas.length} despesas registradas`
        );

        container.replaceChildren();

        if (!despesas.length) {

            const vazio = criarElemento(
                "div",
                "despesas-vazio"
            );

            vazio.append(

                criarIcone("fa-receipt"),

                criarElemento(
                    "h3",
                    "",
                    "Nenhuma despesa registrada"
                ),

                criarElemento(
                    "p",
                    "",
                    "Adicione seus gastos com hospedagem, alimentação, transporte e muito mais."
                )

            );

            container.appendChild(vazio);

            return;

        }

        if (!filtradas.length) {

            const vazio = criarElemento(
                "div",
                "despesas-sem-resultados"
            );

            vazio.appendChild(
                criarElemento(
                    "p",
                    "",
                    "Nenhuma despesa corresponde à sua pesquisa."
                )
            );

            container.appendChild(vazio);

            return;

        }

        filtradas.forEach((despesa) => {

            container.appendChild(
                criarCardDespesa(despesa)
            );

        });

    }



    async function abrirConfirmacaoExclusao(titulo, descricao, acao) {

        if (
            processandoExclusao ||
            processandoDespesa ||
            processandoPrevisao
        ) {
            return;
        }

        processandoExclusao = true;

        try {
            if (!verificarSessao()) return;

        if (!window.TripAvisos) {

            notificar(
                "Não foi possível abrir a confirmação. Atualize a página.",
                "erro"
            );

            return;

        }

        const confirmado = await window.TripAvisos.confirmar({
                titulo: titulo,
                mensagem: descricao,
                textoCancelar: "Cancelar",
                textoConfirmar: "Excluir",
                perigoso: true
            });

            if (!confirmado || !verificarSessao()) return;

            const resultado = await acao();

            if (resultado) {

                if (resultado.tipo === "despesa") {

                    if (despesaEditando !== null) {
                        fecharFormularioDespesa();
                    }

                    await sincronizarGerenciamento(
                        resultado.viagemId
                    );

                } else {

                    await carregarDashboard();

                }

            }

        } catch (erro) {

            notificar(
                mensagemErro(erro),
                "erro"
            );

        } finally {

            processandoExclusao = false;

        }

    }

    function solicitarExclusaoViagem(viagem) {

        abrirConfirmacaoExclusao(

            "Excluir planejamento?",

            `Tem certeza de que deseja excluir "${viagem.nome_viagem}"? Todas as despesas vinculadas a essa viagem também serão excluídas. Essa ação não pode ser desfeita.`,

            async () => {

                await requisitar(
                    rotaViagem(viagem.id),
                    {
                        method: "DELETE"
                    }
                );

                viagens = viagens.filter(
                    (item) => String(item.id) !== String(viagem.id)
                );

                notificar(
                    "Planejamento excluído com sucesso!"
                );

                atualizarContadoresFiltros();

                renderizarViagens();

                return {
                    tipo: "viagem"
                };

            }

        );

    }


    function solicitarExclusaoDespesa(despesa) {

        if (!viagemSelecionada) return;

        const viagemId = viagemSelecionada.id;

        abrirConfirmacaoExclusao(

            "Excluir despesa?",

            `Deseja excluir a despesa "${despesa.descricao}", no valor de ${formatarMoeda(despesa.valor)}? O saldo da viagem será recalculado.`,

            async () => {

                const resposta = await requisitar(
                    `${rotaViagem(viagemId)}/despesas/${encodeURIComponent(despesa.id)}`,
                    {
                        method: "DELETE"
                    }
                );

                if (
                    viagemSelecionada &&
                    String(viagemSelecionada.id) === String(viagemId)
                ) {

                    viagemSelecionada.despesas =
                        (viagemSelecionada.despesas || [])
                            .filter((item) => {

                                return String(item.id) !==
                                    String(despesa.id);

                            });

                    if (resposta?.resumo_financeiro) {

                        viagemSelecionada.resumo_financeiro =
                            resposta.resumo_financeiro;

                    }

                    atualizarFinanceiroGerenciamento();

                    renderizarDespesas();

                    atualizarViagemNaLista();

                }

                notificar(
                    "Despesa excluída com sucesso!"
                );

                return {
                    tipo: "despesa",
                    viagemId: viagemId
                };

            }

        );

    }


    /* =====================================================
       NAVEGAÇÃO
    ===================================================== */

    function abrirPlanejamento(evento) {

        evento?.preventDefault();

        window.location.href = "planejamento.html";

    }


    function configurarNavegacao() {

        [
            $("planejarViagem"),
            $("planejarViagemVazio"),
            $("novaViagem"),
            $("btnNovaViagem")
        ].filter(Boolean).forEach((botao) => {

            botao.addEventListener(
                "click",
                abrirPlanejamento
            );

        });

        const atualizar = $("atualizarDashboard")
            || $("btnAtualizarDashboard")
            || document.querySelector(".btn-atualizar");

        atualizar?.addEventListener(
            "click",
            carregarDashboard
        );

        const tentarNovamente = $("tentarNovamenteViagens")
            || document.querySelector(".estado-erro button");

        tentarNovamente?.addEventListener(
            "click",
            carregarDashboard
        );

        document.querySelectorAll(".destino-card")
            .forEach((card) => {

                const titulo = card.querySelector("h3");

                const link = card.querySelector(".destino-link");

                const slug = obterSlug(
                    card.dataset.destino ||
                    titulo?.textContent
                );

                if (slug && link) {

                    link.href =
                        `destino-detalhe.html?destino=${encodeURIComponent(slug)}`;

                }

            });

    }


    /* =====================================================
       ATUALIZAR AO RETORNAR À PÁGINA
    ===================================================== */

    window.addEventListener("pageshow", (evento) => {

        if (!verificarSessao()) return;

        mostrarUsuario();

        if (
            evento.persisted &&
            !processandoDespesa &&
            !processandoExclusao
        ) {

            carregarDashboard();

        }

    });


    window.addEventListener("storage", (evento) => {

        if (
            evento.key === CHAVE_USUARIO ||
            evento.key === null
        ) {

            if (!verificarSessao()) return;

            mostrarUsuario();

            if (
                typeof window.atualizarHeaderTripInsight
                === "function"
            ) {

                window.atualizarHeaderTripInsight();

            }

        }

    });


    /* =====================================================
       SAIR DA CONTA
    ===================================================== */

    window.sair = function () {

        return window.TripAuth.logout({ destino: "login.html" });

    };


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    function inicializarDashboard() {

        if (!usuario || !usuario.id) {

            window.location.replace("login.html");

            return;

        }

        mostrarUsuario();

        prepararModalGerenciamento();

        configurarFiltros();

        configurarNavegacao();

        carregarDashboard();

    }


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            inicializarDashboard,
            { once: true }
        );

    } else {

        inicializarDashboard();

    }

})();


/* =========================================================
   FIM DO DASHBOARD | TRIPINSIGHT
========================================================= */



