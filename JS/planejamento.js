
/* ========================================
   TRIPINSIGHT | PLANEJAMENTO DE VIAGEM
======================================== */


/* USUÁRIO LOGADO */

const usuario = JSON.parse(
    localStorage.getItem("usuario")
);

if (!usuario) {
    window.location.href = "login.html";
}


/* ELEMENTOS DA PÁGINA */

const formulario = document.getElementById("formPlanejamento");

const destino = document.getElementById("destino");
const campoOutroDestino = document.getElementById("campoOutroDestino");
const outroDestino = document.getElementById("outroDestino");

const cidadeOrigem = document.getElementById("cidadeOrigem");
const dataIda = document.getElementById("dataIda");
const dataVolta = document.getElementById("dataVolta");

const quantidadeViajantes = document.getElementById("quantidadeViajantes");
const perfilViagem = document.getElementById("perfilViagem");
const estiloViagem = document.getElementById("estiloViagem");

const orcamentoMaximo = document.getElementById("orcamentoMaximo");
const observacoes = document.getElementById("observacoes");


/* DESTINOS E IMAGENS */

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


/* ========================================
   INFORMAÇÕES DO USUÁRIO
======================================== */

function mostrarUsuario() {
    const fotoUsuario = document.getElementById("fotoUsuario");
    const inicialUsuario = document.getElementById("inicialUsuario");

    if (!usuario) return;

    if (inicialUsuario) {
        inicialUsuario.textContent =
            usuario.nome ? usuario.nome.charAt(0).toUpperCase() : "U";
    }

    if (fotoUsuario) {
        if (usuario.foto_perfil) {
            fotoUsuario.src =
                `http://127.0.0.1:8000/${usuario.foto_perfil}`;

            fotoUsuario.style.display = "block";

            fotoUsuario.onerror = function () {
                fotoUsuario.style.display = "none";
            };
        } else {
            fotoUsuario.style.display = "none";
        }
    }
}


/* ========================================
   DATAS
======================================== */

function obterDataAtual() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function atualizarDataMinima() {
    const hoje = obterDataAtual();

    dataIda.min = hoje;

    if (!dataIda.value || dataIda.value < hoje) {
        dataIda.value = "";
    }

    dataVolta.min = dataIda.value || hoje;

    if (dataVolta.value && dataIda.value && dataVolta.value < dataIda.value) {
        dataVolta.value = "";
    }
}

dataIda.addEventListener("change", function () {
    dataVolta.min = dataIda.value;

    if (dataVolta.value && dataVolta.value < dataIda.value) {
        dataVolta.value = "";
    }
});

atualizarDataMinima();


/* ========================================
   DESTINO PERSONALIZADO
======================================== */

function atualizarCampoOutroDestino() {
    const selecionouOutro = destino.value === "Outro";

    if (campoOutroDestino) {
        campoOutroDestino.style.display =
            selecionouOutro ? "block" : "none";
    }

    if (outroDestino) {
        outroDestino.required = selecionouOutro;

        if (!selecionouOutro) {
            outroDestino.value = "";
        }
    }
}

destino.addEventListener("change", atualizarCampoOutroDestino);

atualizarCampoOutroDestino();


/* ========================================
   IDENTIFICADOR ÚNICO
======================================== */

function gerarId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return `viagem-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}


/* ========================================
   SALVAR PLANEJAMENTOS
======================================== */

function obterPlanejamentos() {
    try {
        const dados = JSON.parse(
            localStorage.getItem("planoViagem")
        );

        return Array.isArray(dados) ? dados : [];

    } catch (erro) {
        console.error("Erro ao carregar planejamentos:", erro);
        return [];
    }
}

function salvarPlanejamento(novoPlanejamento) {
    const planejamentos = obterPlanejamentos();

    // Cada planejamento recebe um identificador próprio.
    // Não há limite de viagens por usuário.

    planejamentos.push(novoPlanejamento);

    localStorage.setItem(
        "planoViagem",
        JSON.stringify(planejamentos)
    );
}


/* ========================================
   VALIDAÇÃO DO FORMULÁRIO
======================================== */

function validarFormulario() {
    if (!formulario.checkValidity()) {
        formulario.reportValidity();
        return false;
    }

    const hoje = obterDataAtual();

    if (dataIda.value < hoje) {
        alert("A data de ida não pode ser anterior a hoje.");
        dataIda.focus();
        return false;
    }

    if (dataVolta.value < dataIda.value) {
        alert("A data de volta precisa ser igual ou posterior à data de ida.");
        dataVolta.focus();
        return false;
    }

    const quantidade = Number(quantidadeViajantes.value);

    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 100) {
        alert("Informe uma quantidade válida de viajantes.");
        quantidadeViajantes.focus();
        return false;
    }

    if (orcamentoMaximo.value && Number(orcamentoMaximo.value) < 0) {
        alert("O orçamento não pode ser negativo.");
        orcamentoMaximo.focus();
        return false;
    }

    return true;
}


/* ========================================
   CRIAR PLANEJAMENTO
======================================== */

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (!validarFormulario()) {
        return;
    }

    const nomeDestino = destino.value === "Outro"
        ? outroDestino.value.trim()
        : destino.options[destino.selectedIndex].text.trim();

    const informacoesDestino = destinos[nomeDestino] || null;

    const novoPlanejamento = {
        id: gerarId(),

        usuarioId: usuario.id,

        destino: nomeDestino,
        nome: nomeDestino,

        slug: informacoesDestino
            ? informacoesDestino.slug
            : null,

        imagem: informacoesDestino
            ? informacoesDestino.imagem
            : null,

        cidadeOrigem: cidadeOrigem.value.trim(),

        dataIda: dataIda.value,
        dataVolta: dataVolta.value,

        quantidadeViajantes: Number(quantidadeViajantes.value),

        perfilViagem: perfilViagem.value,
        estiloViagem: estiloViagem.value,

        orcamentoMaximo: orcamentoMaximo.value
            ? Number(orcamentoMaximo.value)
            : null,

        observacoes: observacoes.value.trim(),

        adicionadoEm: new Date().toISOString()
    };

    try {
        salvarPlanejamento(novoPlanejamento);

        alert("Seu planejamento foi criado com sucesso!");

        window.location.href = "dashboard.html";

    } catch (erro) {
        console.error("Erro ao salvar planejamento:", erro);

        alert(
            "Não foi possível salvar seu planejamento. Tente novamente."
        );
    }
});


/* ========================================
   INICIALIZAÇÃO
======================================== */

mostrarUsuario();
