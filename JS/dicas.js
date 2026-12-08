
/* =====================================================
   ELEMENTOS DA PÁGINA
===================================================== */

const categorias = document.querySelectorAll(".categoria");
const cards = document.querySelectorAll(".card-dica");

const pesquisa = document.getElementById("pesquisaDica");
const buscar = document.getElementById("buscarDica");

const nenhumaDica = document.getElementById("nenhumaDica");

const botoesLerDica = document.querySelectorAll(".ler-dica");


/* =====================================================
   VERIFICAR LOGIN
===================================================== */

function usuarioEstaLogado() {

    try {

        const usuario = JSON.parse(
            localStorage.getItem("usuario")
        );

        return Boolean(usuario && usuario.id);

    } catch (erro) {

        return false;

    }

}


/* =====================================================
   NORMALIZAR TEXTO PARA PESQUISA
===================================================== */

function normalizarTexto(texto) {

    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}


/* =====================================================
   ACESSO ÀS DICAS
===================================================== */

botoesLerDica.forEach((botao) => {

    botao.addEventListener("click", (event) => {

        event.preventDefault();


        /* VERIFICAR SE O USUÁRIO ESTÁ LOGADO */

        if (!usuarioEstaLogado()) {

            window.location.href = "login.html";

            return;

        }


        /* CONTEÚDO COMPLETO AINDA EM DESENVOLVIMENTO */

        alert(
            "O conteúdo completo desta dica estará disponível em breve."
        );

    });

});


/* =====================================================
   FILTRAR DICAS
===================================================== */

function filtrarDicas() {

    const texto = normalizarTexto(pesquisa.value);

    const botaoCategoriaAtiva =
        document.querySelector(".categoria.ativo");

    const categoriaAtiva = botaoCategoriaAtiva
        ? botaoCategoriaAtiva.dataset.categoria
        : "todas";

    let encontrou = false;


    cards.forEach((card) => {

        const categoria = card.dataset.categoria;

        const titulo = normalizarTexto(
            card.dataset.titulo
        );

        const conteudo = normalizarTexto(
            card.textContent
        );


        /* VERIFICAR CATEGORIA */

        const correspondeCategoria =
            categoriaAtiva === "todas" ||
            categoria === categoriaAtiva;


        /* VERIFICAR PESQUISA */

        const correspondePesquisa =
            texto === "" ||
            titulo.includes(texto) ||
            conteudo.includes(texto);


        /* EXIBIR OU OCULTAR CARD */

        if (correspondeCategoria && correspondePesquisa) {

            card.style.display = "block";

            encontrou = true;

        } else {

            card.style.display = "none";

        }

    });


    /* MENSAGEM DE NENHUM RESULTADO */

    if (encontrou) {

        nenhumaDica.style.display = "none";

    } else {

        nenhumaDica.style.display = "block";

    }

}


/* =====================================================
   FILTROS POR CATEGORIA
===================================================== */

categorias.forEach((botao) => {


    /* IDENTIFICAR CATEGORIA SELECIONADA */

    botao.setAttribute(
        "aria-pressed",
        String(botao.classList.contains("ativo"))
    );


    botao.addEventListener("click", () => {

        categorias.forEach((item) => {

            item.classList.remove("ativo");

            item.setAttribute(
                "aria-pressed",
                "false"
            );

        });


        botao.classList.add("ativo");

        botao.setAttribute(
            "aria-pressed",
            "true"
        );


        filtrarDicas();

    });

});


/* =====================================================
   BOTÃO DE PESQUISA
===================================================== */

buscar.addEventListener("click", () => {

    filtrarDicas();

});


/* =====================================================
   PESQUISAR AO PRESSIONAR ENTER
===================================================== */

pesquisa.addEventListener("keyup", (event) => {

    if (event.key === "Enter") {

        filtrarDicas();

    }

});


/* =====================================================
   ATUALIZAR AO APAGAR A PESQUISA
===================================================== */

pesquisa.addEventListener("input", () => {

    if (pesquisa.value.trim() === "") {

        filtrarDicas();

    }

});


/* =====================================================
   INICIALIZAR PÁGINA
===================================================== */

filtrarDicas();
