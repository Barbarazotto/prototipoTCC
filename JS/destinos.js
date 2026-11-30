
const pesquisa = document.getElementById("pesquisaDestino");
const buscar = document.getElementById("buscarDestino");

const cards = document.querySelectorAll(".card-destino");
const nenhumDestino = document.getElementById("nenhumDestino");
const mensagemResultados = document.getElementById("mensagemResultados");


/* VERIFICAR LOGIN */

function usuarioEstaLogado() {

    try {
        const usuario = JSON.parse(localStorage.getItem("usuario"));

        return usuario !== null && usuario.id !== undefined;

    } catch (erro) {
        return false;
    }

}


/* NORMALIZAR TEXTO PARA PESQUISA */

function normalizarTexto(texto) {

    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}


/* PESQUISAR DESTINOS */

function filtrarDestinos() {

    const texto = normalizarTexto(pesquisa.value);

    let encontrados = 0;

    cards.forEach((card) => {

        const destino = normalizarTexto(card.dataset.destino);

        if (destino.includes(texto)) {

            card.style.display = "block";
            encontrados++;

        } else {

            card.style.display = "none";

        }

    });


    if (encontrados === 0) {

        nenhumDestino.style.display = "block";
        mensagemResultados.textContent = "";

    } else {

        nenhumDestino.style.display = "none";

        if (texto !== "") {

            mensagemResultados.textContent =
                encontrados === 1
                    ? "1 destino encontrado."
                    : encontrados + " destinos encontrados.";

        } else {

            mensagemResultados.textContent = "";

        }

    }

}


/* BOTÃO DE PESQUISA */

buscar.addEventListener("click", () => {

    filtrarDestinos();

});


/* PESQUISA AO PRESSIONAR ENTER */

pesquisa.addEventListener("keyup", (event) => {

    if (event.key === "Enter") {
        filtrarDestinos();
    }

});


/* ATUALIZAR PESQUISA AO APAGAR O TEXTO */

pesquisa.addEventListener("input", () => {

    if (pesquisa.value.trim() === "") {
        filtrarDestinos();
    }

});


/* ABRIR DETALHES DO DESTINO */

const botoesExplorar = document.querySelectorAll(".botao-explorar");

botoesExplorar.forEach((botao) => {

    botao.addEventListener("click", (event) => {

        event.preventDefault();

        // Verifica se existe um usuário logado.
        if (!usuarioEstaLogado()) {

            window.location.href = "login.html";

            return;

        }

        // Identifica o card selecionado.
        const card = botao.closest(".card-destino");

        if (!card) {
            return;
        }

        const nomeDestino = card.querySelector("h3").textContent.trim();

        // Envia o nome do destino para a página de detalhes.
        window.location.href =
            "destino-detalhe.html?destino=" +
            encodeURIComponent(nomeDestino);

    });

});

