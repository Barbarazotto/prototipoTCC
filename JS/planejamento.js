
/* =========================================================
   TRIPINSIGHT | PLANEJAMENTO DE VIAGEM
   ========================================================= */

(function () {

    "use strict";

    const API_URL = "http://127.0.0.1:8000";


    /* =====================================================
       SESSÃO DO USUÁRIO
       ===================================================== */

    function obterUsuario() {

        try {

            return JSON.parse(
                localStorage.getItem("usuario")
            );

        } catch {

            return null;

        }

    }

    const usuario = obterUsuario();

    if (!usuario || !usuario.id) {

        window.location.replace("login.html");

        return;

    }


    function verificarSessao() {

        const usuarioAtual = obterUsuario();

        if (
            !usuarioAtual ||
            String(usuarioAtual.id) !== String(usuario.id)
        ) {

            window.location.replace("login.html");

            return false;

        }

        return true;

    }


    /* =====================================================
       ELEMENTOS DA PÁGINA
       ===================================================== */

    const elemento = (id) => document.getElementById(id);

    const pagina = document.querySelector(".pagina-planejamento");

    const formulario = elemento("formPlanejamento");

    const nomeViagem = elemento("nomeViagem");

    const destino = elemento("destino");

    const campoOutroDestino = elemento("campoOutroDestino");

    const outroDestino = elemento("outroDestino");

    const cidadeOrigem = elemento("cidadeOrigem");

    const dataIda = elemento("dataIda");

    const dataVolta = elemento("dataVolta");

    const quantidadeViajantes = elemento("quantidadeViajantes");

    const perfilViagem = elemento("perfilViagem");

    const estiloViagem = elemento("estiloViagem");

    const orcamentoMaximo = elemento("orcamentoMaximo");

    const observacoes = elemento("observacoes");

    const campoStatus = elemento("campoStatus");

    const statusViagem = elemento("statusViagem");

    const botaoCriar = elemento("btnCriarPlanejamento");

    const mensagemPlanejamento = elemento("mensagemPlanejamento");

    const diminuirViajantes = elemento("diminuirViajantes");

    const aumentarViajantes = elemento("aumentarViajantes");

    const resumoImagem = elemento("resumoImagem");

    const resumoImagemVazia = elemento("resumoImagemVazia");

    const opcoesPerfil = document.querySelectorAll(".opcao-perfil");

    const opcoesEstilo = document.querySelectorAll(".opcao-estilo");

    const etapas = document.querySelectorAll(".etapa[data-etapa]");

    const itensChecklist = document.querySelectorAll(
        "#checklistPlanejamento [data-checklist]"
    );


    /* =====================================================
       ESTADO DA PÁGINA
       ===================================================== */

    const parametros = new URLSearchParams(
        window.location.search
    );

    const idEdicao = parametros.get("editar")
        || parametros.get("id")
        || parametros.get("planejamento_id");

    const modoEdicao = Boolean(idEdicao);

    let carregando = false;

    let salvando = false;

    let erroCarregamento = false;

    let imagemAtual = null;

    let detalhesRevisados = false;


    /* =====================================================
       DESTINOS E IMAGENS
       ===================================================== */

    const destinos = {

        "Gramado": {

            slug: "gramado",

            imagem: "../image/destinos/gramado.jpg"

        },

        "Porto de Galinhas": {

            slug: "porto-de-galinhas",

            imagem: "../image/destinos/porto-de-galinhas.jpg"

        },

        "Salvador": {

            slug: "salvador",

            imagem: "../image/destinos/salvador.jpg"

        },

        "Rio de Janeiro": {

            slug: "rio-de-janeiro",

            imagem: "../image/destinos/rio-de-janeiro.jpg"

        },

        "Foz do Iguaçu": {

            slug: "foz-do-iguacu",

            imagem: "../image/destinos/foz-do-iguacu.jpg"

        },

        "Maragogi": {

            slug: "maragogi",

            imagem: "../image/destinos/maragogi.jpg"

        },

        "Lençóis Maranhenses": {

            slug: "lencois-maranhenses",

            imagem: "../image/destinos/lencois-maranhenses.jpg"

        },

        "Bonito": {

            slug: "bonito",

            imagem: "../image/destinos/bonito.jpg"

        },

        "Campos do Jordão": {

            slug: "campos-do-jordao",

            imagem: "../image/destinos/campos-do-jordao.jpg"

        }

    };


    /* =====================================================
       TEXTOS DOS PERFIS
       ===================================================== */

    const nomesPerfis = {

        Sozinho: "Sozinho(a)",

        Casal: "Casal",

        Familia: "Família",

        Amigos: "Amigos",

        Grupo: "Grupo"

    };


    const nomesEstilos = {

        Economico: "Econômico",

        Intermediario: "Intermediário",

        Confortavel: "Confortável"

    };


    const nomesStatus = {

        planejada: "Planejada",

        em_andamento: "Em andamento",

        concluida: "Concluída",

        cancelada: "Cancelada"

    };


    /* =====================================================
       FUNÇÕES AUXILIARES
       ===================================================== */

    function definirTexto(id, texto) {

        const item = elemento(id);

        if (item) {

            item.textContent = texto;

        }

    }


    function normalizarTexto(texto) {

        return String(texto || "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

    }


    function formatarMoeda(valor) {

        if (
            valor === null ||
            valor === undefined ||
            valor === ""
        ) {

            return "Não definido";

        }

        const numero = Number(valor);

        if (!Number.isFinite(numero)) {

            return "Não definido";

        }

        return numero.toLocaleString("pt-BR", {

            style: "currency",

            currency: "BRL"

        });

    }


    function formatarData(data) {

        if (!data) {

            return "";

        }

        const partes = data.split("-");

        if (partes.length !== 3) {

            return data;

        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;

    }


    function obterDataAtual() {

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


    function obterDestinoSelecionado() {

        if (destino.value === "Outro") {

            return outroDestino.value.trim();

        }

        return destino.value;

    }


    function obterInformacoesDestino() {

        if (
            Object.prototype.hasOwnProperty.call(
                destinos,
                destino.value
            )
        ) {

            return destinos[destino.value];

        }

        return null;

    }


    function obterNomeViagem() {

        return nomeViagem.value.trim()
            || obterDestinoSelecionado()
            || "Minha próxima viagem";

    }


    function obterQuantidade() {

        const quantidade = Number(
            quantidadeViajantes.value
        );

        if (
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            quantidade > 100
        ) {

            return null;

        }

        return quantidade;

    }


    function obterOrcamento() {

        if (orcamentoMaximo.value === "") {

            return null;

        }

        const valor = Number(
            orcamentoMaximo.value
        );

        if (
            !Number.isFinite(valor) ||
            valor < 0 ||
            valor > 99999999.99 ||
            !orcamentoMaximo.validity.valid
        ) {

            return null;

        }

        return valor;

    }


    /* =====================================================
       COMUNICAÇÃO COM O BACK-END
       ===================================================== */

    function obterUrlPlanejamentos() {

        return `${API_URL}/usuarios/${usuario.id}/planejamentos`;

    }


    function obterUrlPlanejamento(id) {

        return `${obterUrlPlanejamentos()}/${encodeURIComponent(id)}`;

    }


    async function requisitar(url, opcoes = {}) {

        if (!verificarSessao()) {

            throw new Error("Sessão encerrada.");

        }

        let resposta;

        try {

            resposta = await fetch(url, {

                cache: "no-store",

                ...opcoes

            });

        } catch {

            throw new Error(

                "Não foi possível conectar ao servidor. " +

                "Verifique se o back-end está funcionando."

            );

        }

        let dados = null;

        try {

            dados = await resposta.json();

        } catch {

            dados = null;

        }

        if (!resposta.ok) {

            let mensagem = "Não foi possível concluir a operação.";

            if (typeof dados?.detail === "string") {

                mensagem = dados.detail;

            } else if (Array.isArray(dados?.detail)) {

                mensagem = dados.detail

                    .map(item => item.msg)

                    .filter(Boolean)

                    .join(" ");

            }

            if (resposta.status === 404 && !dados?.detail) {

                mensagem = "Planejamento ou rota não encontrada.";

            }

            const erro = new Error(mensagem);

            erro.status = resposta.status;

            throw erro;

        }

        if (!verificarSessao()) {

            throw new Error("A conta do usuário foi alterada.");

        }

        return dados;

    }


    /* =====================================================
       MENSAGENS
       ===================================================== */

    function mostrarMensagem(texto, tipo = "info") {

        mensagemPlanejamento.hidden = false;

        mensagemPlanejamento.className =
            `mensagem-planejamento ${tipo}`;

        mensagemPlanejamento.textContent = texto;

        mensagemPlanejamento.setAttribute(

            "role",

            tipo === "erro" ? "alert" : "status"

        );

    }


    function limparMensagem() {

        mensagemPlanejamento.hidden = true;

        mensagemPlanejamento.textContent = "";

        mensagemPlanejamento.className =
            "mensagem-planejamento";

    }


    function mostrarErroCampo(campo, mensagem) {

        mostrarMensagem(mensagem, "erro");

        if (campo) {

            campo.focus();

        }

        return false;

    }


    /* =====================================================
       DESTINO PERSONALIZADO
       ===================================================== */

    function atualizarCampoOutroDestino() {

        const selecionouOutro = destino.value === "Outro";

        campoOutroDestino.hidden = !selecionouOutro;

        outroDestino.required = selecionouOutro;

        outroDestino.disabled = !selecionouOutro;

    }


    /* =====================================================
       PREENCHIMENTO AUTOMÁTICO DO DESTINO
       ===================================================== */

    function selecionarDestino(valor, slug = null) {

        const valorNormalizado = normalizarTexto(valor);

        const slugNormalizado = normalizarTexto(slug);

        const encontrado = Object.entries(destinos)

            .find(([nome, informacoes]) => {

                const nomeNormalizado = normalizarTexto(nome);

                return (

                    nomeNormalizado === valorNormalizado ||

                    valorNormalizado.startsWith(
                        `${nomeNormalizado},`
                    ) ||

                    informacoes.slug === valorNormalizado ||

                    informacoes.slug === slugNormalizado

                );

            });

        if (encontrado) {

            destino.value = encontrado[0];

            outroDestino.value = "";

        } else if (valor) {

            destino.value = "Outro";

            outroDestino.value = String(valor).slice(0, 100);

        } else {

            destino.value = "";

            outroDestino.value = "";

        }

        atualizarCampoOutroDestino();

    }


    function preencherDestinoPelaURL() {

        const destinoRecebido = parametros.get("destino");

        const slugRecebido = parametros.get("slug");

        if (!destinoRecebido && !slugRecebido) {

            return;

        }

        selecionarDestino(

            destinoRecebido || slugRecebido,

            slugRecebido

        );

    }


    /* =====================================================
       IMAGEM DO DESTINO
       ===================================================== */

    function atualizarImagemDestino() {

        const informacoes = obterInformacoesDestino();

        const novaImagem = informacoes?.imagem || null;

        if (!novaImagem) {

            imagemAtual = null;

            resumoImagem.hidden = true;

            resumoImagem.removeAttribute("src");

            resumoImagem.alt = "";

            resumoImagemVazia.hidden = false;

            return;

        }

        if (imagemAtual === novaImagem) {

            return;

        }

        imagemAtual = novaImagem;

        resumoImagem.hidden = true;

        resumoImagemVazia.hidden = false;

        resumoImagem.alt =
            `Paisagem de ${obterDestinoSelecionado()}`;

        resumoImagem.onload = function () {

            resumoImagem.hidden = false;

            resumoImagemVazia.hidden = true;

        };

        resumoImagem.onerror = function () {

            resumoImagem.hidden = true;

            resumoImagemVazia.hidden = false;

        };

        resumoImagem.src = novaImagem;

        if (
            resumoImagem.complete &&
            resumoImagem.naturalWidth > 0
        ) {

            resumoImagem.hidden = false;

            resumoImagemVazia.hidden = true;

        }

    }


    /* =====================================================
       DATAS E DURAÇÃO
       ===================================================== */

    function atualizarLimitesDatas() {

        const hoje = obterDataAtual();

        if (modoEdicao) {

            dataIda.removeAttribute("min");

        } else {

            dataIda.min = hoje;

        }

        if (dataIda.value) {

            dataVolta.min = dataIda.value;

        } else if (!modoEdicao) {

            dataVolta.min = hoje;

        } else {

            dataVolta.removeAttribute("min");

        }

    }


    function calcularDuracao() {

        if (!dataIda.value || !dataVolta.value) {

            return null;

        }

        const ida = Date.parse(
            `${dataIda.value}T00:00:00Z`
        );

        const volta = Date.parse(
            `${dataVolta.value}T00:00:00Z`
        );

        if (
            !Number.isFinite(ida) ||
            !Number.isFinite(volta) ||
            volta < ida
        ) {

            return null;

        }

        const noites = Math.round(

            (volta - ida) / 86400000

        );

        return {

            dias: noites + 1,

            noites: noites

        };

    }


    function atualizarDuracao() {

        const duracao = calcularDuracao();

        definirTexto(

            "totalDias",

            duracao ? duracao.dias : "--"

        );

        definirTexto(

            "totalNoites",

            duracao ? duracao.noites : "--"

        );

        if (!duracao) {

            definirTexto("resumoDuracao", "A definir");

            return;

        }

        const textoDias = duracao.dias === 1

            ? "1 dia"

            : `${duracao.dias} dias`;

        const textoNoites = duracao.noites === 1

            ? "1 noite"

            : `${duracao.noites} noites`;

        definirTexto(

            "resumoDuracao",

            `${textoDias} e ${textoNoites}`

        );

    }


    /* =====================================================
       PERFIL DA VIAGEM
       ===================================================== */

    function atualizarOpcoesPerfil() {

        opcoesPerfil.forEach(botao => {

            const selecionado =

                botao.dataset.perfil === perfilViagem.value;

            botao.classList.toggle(

                "selecionada",

                selecionado

            );

            botao.setAttribute(

                "aria-pressed",

                String(selecionado)

            );

        });

    }


    function selecionarPerfil(perfil) {

        perfilViagem.value = perfil;

        const quantidade = obterQuantidade() || 1;

        if (perfil === "Sozinho") {

            quantidadeViajantes.value = 1;

        } else if (perfil === "Casal") {

            quantidadeViajantes.value = 2;

        } else if (quantidade < 2) {

            quantidadeViajantes.value = 2;

        }

        atualizarOpcoesPerfil();

        atualizarTudo();

    }


    /* =====================================================
       QUANTIDADE DE VIAJANTES
       ===================================================== */

    function atualizarBotoesQuantidade() {

        const quantidade = obterQuantidade() || 1;

        diminuirViajantes.disabled =

            carregando ||

            salvando ||

            erroCarregamento ||

            quantidade <= 1;

        aumentarViajantes.disabled =

            carregando ||

            salvando ||

            erroCarregamento ||

            quantidade >= 100;

    }


    function sincronizarPerfilComQuantidade() {

        const quantidade = obterQuantidade();

        if (!quantidade) {

            return;

        }

        if (quantidade === 1) {

            perfilViagem.value = "Sozinho";

        } else if (

            perfilViagem.value === "Sozinho" ||

            (
                perfilViagem.value === "Casal" &&
                quantidade !== 2
            )

        ) {

            perfilViagem.value = "Grupo";

        }

        atualizarOpcoesPerfil();

    }


    function alterarQuantidade(alteracao) {

        const atual = obterQuantidade() || 1;

        quantidadeViajantes.value = Math.max(

            1,

            Math.min(100, atual + alteracao)

        );

        sincronizarPerfilComQuantidade();

        atualizarTudo();

    }


    /* =====================================================
       ESTILO DE VIAGEM
       ===================================================== */

    function atualizarOpcoesEstilo() {

        opcoesEstilo.forEach(botao => {

            const selecionado =

                botao.dataset.estilo === estiloViagem.value;

            botao.classList.toggle(

                "selecionada",

                selecionado

            );

            botao.setAttribute(

                "aria-pressed",

                String(selecionado)

            );

        });

    }


    function selecionarEstilo(estilo) {

        estiloViagem.value = estilo;

        atualizarOpcoesEstilo();

        atualizarTudo();

    }


    /* =====================================================
       CÁLCULOS FINANCEIROS
       ===================================================== */

    function atualizarOrcamento() {

        const orcamento = obterOrcamento();

        const quantidade = obterQuantidade();

        const duracao = calcularDuracao();

        const porPessoa =

            orcamento !== null && quantidade

                ? orcamento / quantidade

                : null;

        const porDia =

            orcamento !== null && duracao

                ? orcamento / duracao.dias

                : null;

        definirTexto(

            "orcamentoPorPessoa",

            formatarMoeda(porPessoa)

        );

        definirTexto(

            "orcamentoPorDia",

            formatarMoeda(porDia)

        );

        definirTexto(

            "resumoOrcamento",

            formatarMoeda(orcamento)

        );

        definirTexto(

            "resumoPorPessoa",

            porPessoa === null

                ? "--"

                : formatarMoeda(porPessoa)

        );

        definirTexto(

            "resumoPorDia",

            porDia === null

                ? "--"

                : formatarMoeda(porDia)

        );

    }


    /* =====================================================
       CONTADOR DE OBSERVAÇÕES
       ===================================================== */

    function atualizarContadorObservacoes() {

        const contador = elemento("contadorObservacoes");

        const quantidade = observacoes.value.length;

        const limite = observacoes.maxLength;

        contador.textContent = `${quantidade}/${limite}`;

        contador.classList.toggle(

            "limite",

            quantidade >= limite

        );

    }


    /* =====================================================
       RESUMO INTERATIVO
       ===================================================== */

    function atualizarResumo() {

        const nomeDestino = obterDestinoSelecionado();

        const quantidade = obterQuantidade();

        definirTexto(

            "resumoNomeViagem",

            obterNomeViagem()

        );

        definirTexto(

            "resumoDestino",

            nomeDestino || "Destino ainda não escolhido"

        );

        definirTexto(

            "resumoOrigem",

            cidadeOrigem.value.trim() || "Não informado"

        );

        let textoDatas = "Datas não definidas";

        if (dataIda.value && dataVolta.value) {

            textoDatas =

                `${formatarData(dataIda.value)} a ` +

                `${formatarData(dataVolta.value)}`;

        } else if (dataIda.value) {

            textoDatas =

                `Ida: ${formatarData(dataIda.value)}`;

        } else if (dataVolta.value) {

            textoDatas =

                `Volta: ${formatarData(dataVolta.value)}`;

        }

        definirTexto("resumoDatas", textoDatas);

        definirTexto(

            "resumoViajantes",

            quantidade === null

                ? "A definir"

                : quantidade === 1

                    ? "1 viajante"

                    : `${quantidade} viajantes`

        );

        definirTexto(

            "resumoPerfil",

            nomesPerfis[perfilViagem.value] || "A definir"

        );

        definirTexto(

            "resumoEstilo",

            nomesEstilos[estiloViagem.value] || "A definir"

        );

        const resumoStatus = elemento("resumoStatus");

        const icone = document.createElement("i");

        icone.className = "fa-solid fa-suitcase";

        icone.setAttribute("aria-hidden", "true");

        resumoStatus.replaceChildren(

            icone,

            document.createTextNode(

                modoEdicao

                    ? ` ${nomesStatus[statusViagem.value] || "Planejada"}`

                    : " Em planejamento"

            )

        );

        atualizarImagemDestino();

        atualizarDuracao();

        atualizarOrcamento();

    }


    /* =====================================================
       PROGRESSO DO PLANEJAMENTO
       ===================================================== */

    function obterEtapasConcluidas() {

        const destinoValido = Boolean(

            obterDestinoSelecionado() &&

            cidadeOrigem.value.trim() &&

            cidadeOrigem.value.trim().length <= 100

        );

        const datasValidas = Boolean(

            calcularDuracao() &&

            (
                modoEdicao ||

                dataIda.value >= obterDataAtual()
            )

        );

        const viajantesValidos = Boolean(

            obterQuantidade() &&

            perfilViagem.value

        );

        const orcamentoValido = Boolean(

            estiloViagem.value &&

            (
                orcamentoMaximo.value === "" ||

                obterOrcamento() !== null
            )

        );

        return [

            destinoValido,

            datasValidas,

            viajantesValidos,

            orcamentoValido,

            detalhesRevisados

        ];

    }


    function atualizarProgresso() {

        const concluidas = obterEtapasConcluidas();

        const total = concluidas.filter(Boolean).length;

        const percentual = Math.round(

            total / concluidas.length * 100

        );

        definirTexto(

            "percentualProgresso",

            `${percentual}%`

        );

        elemento("preenchimentoProgresso").style.width =

            `${percentual}%`;

        elemento("barraProgresso").setAttribute(

            "aria-valuenow",

            String(percentual)

        );

        const primeiraPendente = concluidas.indexOf(false);

        etapas.forEach(etapa => {

            const indice = Number(etapa.dataset.etapa) - 1;

            etapa.classList.toggle(

                "concluida",

                concluidas[indice]

            );

            etapa.classList.toggle(

                "ativa",

                indice === primeiraPendente

            );

            if (indice === primeiraPendente) {

                etapa.setAttribute("aria-current", "step");

            } else {

                etapa.removeAttribute("aria-current");

            }

        });

        atualizarChecklist(concluidas);

    }


    /* =====================================================
       CHECKLIST AUTOMÁTICO
       ===================================================== */

    function atualizarChecklist(concluidas) {

        const chaves = [

            "destino",

            "datas",

            "viajantes",

            "orcamento",

            "detalhes"

        ];

        itensChecklist.forEach(item => {

            const indice = chaves.indexOf(

                item.dataset.checklist

            );

            const concluido = Boolean(concluidas[indice]);

            item.classList.toggle(

                "concluido",

                concluido

            );

            item.setAttribute(

                "aria-label",

                `${item.textContent.trim()}: ` +

                (concluido ? "Concluído" : "Pendente")

            );

        });

        const total = concluidas.filter(Boolean).length;

        definirTexto(

            "contadorChecklist",

            `${total} de 5 etapas`

        );

    }


    /* =====================================================
       REVISÃO DOS DETALHES OPCIONAIS
       ===================================================== */

    function configurarRevisaoDetalhes() {

        const botao = document.createElement("button");

        botao.type = "button";

        botao.className = "btn-secundario";

        botao.id = "revisarDetalhes";

        botao.textContent = "Marcar detalhes como revisados";

        botao.setAttribute("aria-pressed", "false");

        botao.style.marginTop = "16px";

        elemento("etapaDetalhes").appendChild(botao);

        botao.addEventListener("click", function () {

            detalhesRevisados = !detalhesRevisados;

            botao.setAttribute(

                "aria-pressed",

                String(detalhesRevisados)

            );

            botao.textContent = detalhesRevisados

                ? "Detalhes revisados"

                : "Marcar detalhes como revisados";

            atualizarProgresso();

        });

    }


    /* =====================================================
       ATUALIZAÇÃO GERAL
       ===================================================== */

    function atualizarTudo() {

        atualizarCampoOutroDestino();

        atualizarLimitesDatas();

        atualizarBotoesQuantidade();

        atualizarOpcoesPerfil();

        atualizarOpcoesEstilo();

        atualizarContadorObservacoes();

        atualizarResumo();

        atualizarProgresso();

    }


    /* =====================================================
       ESTADO DO FORMULÁRIO
       ===================================================== */

    function atualizarEstadoFormulario() {

        const bloqueado =

            carregando ||

            salvando ||

            erroCarregamento;

        formulario.querySelectorAll(

            "input, select, textarea, button"

        ).forEach(campo => {

            campo.disabled = bloqueado;

        });

        formulario.setAttribute(

            "aria-busy",

            String(carregando || salvando)

        );

        botaoCriar.classList.toggle(

            "carregando",

            carregando || salvando

        );

        const icone = botaoCriar.querySelector("i");

        if (icone) {

            icone.className = carregando || salvando

                ? "fa-solid fa-spinner"

                : "fa-solid fa-check";

        }

        if (carregando) {

            definirTexto(

                "textoBotaoPlanejamento",

                "Carregando planejamento..."

            );

        } else if (salvando) {

            definirTexto(

                "textoBotaoPlanejamento",

                "Salvando planejamento..."

            );

        } else {

            definirTexto(

                "textoBotaoPlanejamento",

                modoEdicao

                    ? "Salvar alterações"

                    : "Criar meu planejamento"

            );

        }

        if (!bloqueado) {

            atualizarCampoOutroDestino();

            atualizarBotoesQuantidade();

        }

    }


    /* =====================================================
       VALIDAÇÃO DO FORMULÁRIO
       ===================================================== */

    function validarFormulario() {

        if (!verificarSessao()) {

            return false;

        }

        if (!obterDestinoSelecionado()) {

            return mostrarErroCampo(

                destino.value === "Outro"

                    ? outroDestino

                    : destino,

                "Informe o destino da sua viagem."

            );

        }

        if (

            !modoEdicao &&

            !cidadeOrigem.value.trim()

        ) {

            return mostrarErroCampo(

                cidadeOrigem,

                "Informe sua cidade de origem."

            );

        }

        if (cidadeOrigem.value.trim().length > 100) {

            return mostrarErroCampo(

                cidadeOrigem,

                "A cidade de origem deve ter até 100 caracteres."

            );

        }

        if (

            !modoEdicao &&

            (!dataIda.value || !dataVolta.value)

        ) {

            return mostrarErroCampo(

                !dataIda.value ? dataIda : dataVolta,

                "Informe as datas de ida e volta."

            );

        }

        if (

            !modoEdicao &&

            dataIda.value < obterDataAtual()

        ) {

            return mostrarErroCampo(

                dataIda,

                "A data de ida não pode ser anterior a hoje."

            );

        }

        if (

            dataIda.value &&

            dataVolta.value &&

            dataVolta.value < dataIda.value

        ) {

            return mostrarErroCampo(

                dataVolta,

                "A data de volta não pode ser anterior à data de ida."

            );

        }

        if (!obterQuantidade()) {

            return mostrarErroCampo(

                quantidadeViajantes,

                "Informe uma quantidade entre 1 e 100 viajantes."

            );

        }

        if (!perfilViagem.value || !estiloViagem.value) {

            return mostrarErroCampo(

                null,

                "Selecione o perfil e o estilo da viagem."

            );

        }

        if (

            orcamentoMaximo.value !== "" &&

            obterOrcamento() === null

        ) {

            return mostrarErroCampo(

                orcamentoMaximo,

                "Informe um orçamento válido, com até duas casas decimais."

            );

        }

        if (!formulario.checkValidity()) {

            formulario.reportValidity();

            return false;

        }

        return true;

    }


    /* =====================================================
       PREPARAR DADOS PARA O BACK-END
       ===================================================== */

    function montarDadosPlanejamento() {

        const informacoes = obterInformacoesDestino();

        return {

            nome_viagem: obterNomeViagem(),

            destino: obterDestinoSelecionado(),

            destino_slug: informacoes?.slug || null,

            cidade_origem: cidadeOrigem.value.trim() || null,

            data_ida: dataIda.value || null,

            data_volta: dataVolta.value || null,

            quantidade_viajantes: obterQuantidade(),

            perfil_viagem: perfilViagem.value || null,

            estilo_viagem: estiloViagem.value || null,

            orcamento_planejado:

                orcamentoMaximo.value === ""

                    ? null

                    : Number(orcamentoMaximo.value).toFixed(2),

            observacoes: observacoes.value.trim() || null,

            status: modoEdicao

                ? statusViagem.value

                : "planejada"

        };

    }


    /* =====================================================
       PREENCHER PLANEJAMENTO EXISTENTE
       ===================================================== */

    function preencherPlanejamento(viagem) {

        nomeViagem.value = viagem.nome_viagem || "";

        selecionarDestino(

            viagem.destino,

            viagem.destino_slug

        );

        cidadeOrigem.value = viagem.cidade_origem || "";

        dataIda.value = viagem.data_ida || "";

        dataVolta.value = viagem.data_volta || "";

        quantidadeViajantes.value =

            viagem.quantidade_viajantes ?? 1;

        perfilViagem.value =

            viagem.perfil_viagem || "Sozinho";

        if (!perfilViagem.value) {

            perfilViagem.value = "Grupo";

        }

        estiloViagem.value =

            viagem.estilo_viagem || "Economico";

        if (!estiloViagem.value) {

            estiloViagem.value = "Economico";

        }

        orcamentoMaximo.value =

            viagem.orcamento_planejado === null ||

            viagem.orcamento_planejado === undefined

                ? ""

                : viagem.orcamento_planejado;

        observacoes.value = viagem.observacoes || "";

        statusViagem.value = viagem.status || "planejada";

        if (!statusViagem.value) {

            statusViagem.value = "planejada";

        }

        campoStatus.hidden = false;

        atualizarTudo();

    }


    /* =====================================================
       MODO DE EDIÇÃO
       ===================================================== */

    async function carregarPlanejamentoExistente() {

        if (!/^[1-9]\d*$/.test(idEdicao)) {

            erroCarregamento = true;

            mostrarMensagem(

                "O identificador do planejamento é inválido.",

                "erro"

            );

            atualizarEstadoFormulario();

            return;

        }

        carregando = true;

        atualizarEstadoFormulario();

        definirTexto(

            "tagFormulario",

            "EDITAR PLANEJAMENTO"

        );

        definirTexto(

            "tituloFormulario",

            "Edite sua viagem"

        );

        document.title = "Editar viagem | TripInsight";

        mostrarMensagem(

            "Carregando as informações da sua viagem...",

            "carregando"

        );

        try {

            const resposta = await requisitar(

                obterUrlPlanejamento(idEdicao)

            );

            const viagem = resposta?.planejamento || resposta;

            if (

                !viagem ||

                !viagem.id ||

                String(viagem.usuario_id) !== String(usuario.id)

            ) {

                throw new Error(

                    "Este planejamento não está disponível para sua conta."

                );

            }

            preencherPlanejamento(viagem);

            limparMensagem();

        } catch (erro) {

            erroCarregamento = true;

            mostrarMensagem(

                erro.message,

                "erro"

            );

        } finally {

            carregando = false;

            atualizarEstadoFormulario();

            atualizarTudo();

        }

    }


    /* =====================================================
       CRIAR OU ATUALIZAR PLANEJAMENTO
       ===================================================== */

    async function salvarPlanejamento(evento) {

        evento.preventDefault();

        if (

            salvando ||

            carregando ||

            erroCarregamento

        ) {

            return;

        }

        limparMensagem();

        if (!validarFormulario()) {

            return;

        }

        detalhesRevisados = true;

        const botaoRevisao = elemento("revisarDetalhes");

        if (botaoRevisao) {

            botaoRevisao.textContent = "Detalhes revisados";

            botaoRevisao.setAttribute("aria-pressed", "true");

        }

        atualizarProgresso();

        const dados = montarDadosPlanejamento();

        salvando = true;

        atualizarEstadoFormulario();

        mostrarMensagem(

            modoEdicao

                ? "Salvando as alterações da sua viagem..."

                : "Criando seu planejamento...",

            "carregando"

        );

        let sucesso = false;

        try {

            const url = modoEdicao

                ? obterUrlPlanejamento(idEdicao)

                : obterUrlPlanejamentos();

            await requisitar(url, {

                method: modoEdicao ? "PUT" : "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(dados)

            });

            sucesso = true;

            mostrarMensagem(

                modoEdicao

                    ? "Seu planejamento foi atualizado com sucesso!"

                    : "Seu planejamento foi criado com sucesso!",

                "sucesso"

            );

            definirTexto(

                "textoBotaoPlanejamento",

                "Planejamento salvo!"

            );

            window.location.replace("dashboard.html");

        } catch (erro) {

            console.error(

                "Erro ao salvar planejamento:",

                erro

            );

            mostrarMensagem(

                erro.message ||

                "Não foi possível salvar seu planejamento.",

                "erro"

            );

        } finally {

            if (!sucesso) {

                salvando = false;

                atualizarEstadoFormulario();

            }

        }

    }


    /* =====================================================
       EVENTOS DO FORMULÁRIO
       ===================================================== */

    function configurarEventos() {

        formulario.addEventListener(

            "input",

            atualizarTudo

        );

        formulario.addEventListener(

            "change",

            atualizarTudo

        );

        destino.addEventListener("change", function () {

            atualizarCampoOutroDestino();

            atualizarTudo();

        });

        dataIda.addEventListener("change", function () {

            atualizarLimitesDatas();

            if (

                dataVolta.value &&

                dataIda.value &&

                dataVolta.value < dataIda.value

            ) {

                dataVolta.value = "";

            }

            atualizarTudo();

        });

        diminuirViajantes.addEventListener(

            "click",

            () => alterarQuantidade(-1)

        );

        aumentarViajantes.addEventListener(

            "click",

            () => alterarQuantidade(1)

        );

        quantidadeViajantes.addEventListener(

            "change",

            function () {

                sincronizarPerfilComQuantidade();

                atualizarTudo();

            }

        );

        opcoesPerfil.forEach(botao => {

            botao.addEventListener("click", function () {

                selecionarPerfil(botao.dataset.perfil);

            });

        });

        opcoesEstilo.forEach(botao => {

            botao.addEventListener("click", function () {

                selecionarEstilo(botao.dataset.estilo);

            });

        });

        perfilViagem.addEventListener(

            "change",

            () => selecionarPerfil(perfilViagem.value)

        );

        estiloViagem.addEventListener(

            "change",

            () => selecionarEstilo(estiloViagem.value)

        );

        observacoes.addEventListener("input", function () {

            detalhesRevisados = false;

            const botao = elemento("revisarDetalhes");

            if (botao) {

                botao.textContent = "Marcar detalhes como revisados";

                botao.setAttribute("aria-pressed", "false");

            }

            atualizarTudo();

        });

        formulario.addEventListener(

            "submit",

            salvarPlanejamento

        );

        window.addEventListener("storage", function (evento) {

            if (

                evento.key === "usuario" ||

                evento.key === null

            ) {

                verificarSessao();

            }

        });

        window.addEventListener(

            "pageshow",

            verificarSessao

        );

    }


    /* =====================================================
       INICIALIZAÇÃO DA PÁGINA
       ===================================================== */

    async function iniciarPlanejamento() {

        if (!verificarSessao()) {

            return;

        }

        cidadeOrigem.maxLength = 100;

        nomeViagem.maxLength = 150;

        observacoes.maxLength = 3000;

        formulario.noValidate = true;

        configurarRevisaoDetalhes();

        configurarEventos();

        pagina.classList.add("controles-interativos");

        if (modoEdicao) {

            cidadeOrigem.required = false;

            dataIda.required = false;

            dataVolta.required = false;

            await carregarPlanejamentoExistente();

        } else {

            preencherDestinoPelaURL();

            campoStatus.hidden = true;

            atualizarTudo();

        }

        atualizarEstadoFormulario();

    }


    iniciarPlanejamento();


})();


/* =========================================================
   FIM DO JAVASCRIPT | TRIPINSIGHT
   ========================================================= */
