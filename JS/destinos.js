/* =====================================================
   ELEMENTOS DA PÁGINA
===================================================== */

const pesquisa = document.getElementById("pesquisaDestino");
const buscar = document.getElementById("buscarDestino");

const cards = document.querySelectorAll(".card-destino");
const nenhumDestino = document.getElementById("nenhumDestino");
const mensagemResultados = document.getElementById("mensagemResultados");

const botoesExplorar = document.querySelectorAll(".botao-explorar");


/* =====================================================
   VERIFICAR LOGIN
===================================================== */

function usuarioEstaLogado() {

    try {

        const usuario = JSON.parse(
            localStorage.getItem("usuario")
        );

        return Boolean(
            usuario &&
            Number.isSafeInteger(Number(usuario.id)) &&
            Number(usuario.id) > 0
        );

    } catch (erro) {

        return false;

    }

}


/* =====================================================
   NORMALIZAR TEXTO PARA PESQUISA
===================================================== */

function normalizarTexto(texto) {

    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();

}


/* =====================================================
   PESQUISAR DESTINOS
===================================================== */

function filtrarDestinos() {

    const texto = normalizarTexto(pesquisa.value);

    let encontrados = 0;

    cards.forEach(card => {

        const destino = normalizarTexto(
            card.dataset.destino
        );

        const corresponde = destino.includes(texto);

        card.style.display = corresponde ? "" : "none";

        if (corresponde) {

            encontrados++;

        }

    });

    nenhumDestino.style.display =
        encontrados === 0 ? "block" : "none";

    if (encontrados === 0 || texto === "") {

        mensagemResultados.textContent = "";

        return;

    }

    mensagemResultados.textContent =
        encontrados === 1
            ? "1 destino encontrado."
            : `${encontrados} destinos encontrados.`;

}


/* =====================================================
   BOTÃO DE PESQUISA
===================================================== */

buscar.addEventListener("click", () => {

    filtrarDestinos();

});


/* =====================================================
   PESQUISA AO PRESSIONAR ENTER
===================================================== */

pesquisa.addEventListener("keydown", evento => {

    if (evento.key === "Enter") {

        evento.preventDefault();

        filtrarDestinos();

    }

});


/* =====================================================
   ATUALIZAR PESQUISA AO DIGITAR
===================================================== */

pesquisa.addEventListener("input", () => {

    filtrarDestinos();

});


/* =====================================================
   REDIRECIONAR VISITANTE PARA LOGIN
===================================================== */

function direcionarParaLogin() {

    if (window.TripAvisos) {

        window.TripAvisos.redirecionar(

            "login.html",

            "Entre na sua conta para explorar os detalhes dos destinos e planejar sua próxima viagem.",

            {
                tipo: "info",
                titulo: "Acesse sua conta"
            }

        );

    } else {

        window.location.href = "login.html";

    }

}


/* =====================================================
   OBTER LINK DO DESTINO
===================================================== */

function obterLinkDestino(botao) {

    const card = botao.closest(".card-destino");

    const nomeDestino = card
        ?.querySelector("h3")
        ?.textContent
        ?.trim();

    if (!nomeDestino) {

        return null;

    }

    return (
        "destino-detalhe.html?destino=" +
        encodeURIComponent(nomeDestino)
    );

}


/* =====================================================
   ATUALIZAR LINKS DOS DESTINOS
===================================================== */

function atualizarLinksDestinos() {

    const logado = usuarioEstaLogado();

    botoesExplorar.forEach(botao => {

        const linkDestino = obterLinkDestino(botao);

        botao.href =
            logado && linkDestino
                ? linkDestino
                : "login.html";

    });

}


/* =====================================================
   ABRIR DETALHES DO DESTINO
===================================================== */

botoesExplorar.forEach(botao => {

    botao.addEventListener("click", evento => {

        if (!usuarioEstaLogado()) {

            evento.preventDefault();

            direcionarParaLogin();

            return;

        }

        const linkDestino = obterLinkDestino(botao);

        if (!linkDestino) {

            evento.preventDefault();

            const mensagem =
                "Não foi possível identificar o destino selecionado. Atualize a página e tente novamente.";

            if (window.TripAvisos) {

                window.TripAvisos.erro(mensagem);

            } else {

                mensagemResultados.textContent = mensagem;

            }

            return;

        }

        botao.href = linkDestino;

    });

});


/* =====================================================
   SINCRONIZAR SESSÃO ENTRE ABAS
===================================================== */

window.addEventListener("storage", evento => {

    if (
        evento.key === "usuario" ||
        evento.key === null
    ) {

        atualizarLinksDestinos();

    }

});


/* =====================================================
   ATUALIZAR AO RETORNAR À PÁGINA
===================================================== */

window.addEventListener("pageshow", () => {

    atualizarLinksDestinos();

    filtrarDestinos();

});


/* =====================================================
   INICIALIZAR PÁGINA
===================================================== */

atualizarLinksDestinos();

filtrarDestinos();


/* =====================================================
   FIM - DESTINOS TRIPINSIGHT
===================================================== */