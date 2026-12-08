
/* =========================================================
   TRIPINSIGHT | RECUPERAR SENHA
========================================================= */


/* CONFIGURAÇÕES */

const API_URL = "http://127.0.0.1:8000";


/* ELEMENTOS */

const form = document.getElementById("recuperarForm");

const campoEmail = document.getElementById("email");

const mensagem = document.getElementById("mensagem");

const botaoRecuperar = document.getElementById("botaoRecuperar");


/* EXIBIR MENSAGEM */

function mostrarMensagem(texto, tipo) {

    mensagem.textContent = texto;

    mensagem.className = tipo;

}


/* LIMPAR MENSAGEM */

campoEmail.addEventListener("input", function () {

    mensagem.textContent = "";

    mensagem.className = "";

});


/* CONTROLAR CARREGAMENTO */

function definirCarregamento(carregando) {

    botaoRecuperar.disabled = carregando;

    campoEmail.disabled = carregando;

    botaoRecuperar.textContent = carregando
        ? "Enviando link..."
        : "Enviar link de recuperação";

}


/* SOLICITAR RECUPERAÇÃO DE SENHA */

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (botaoRecuperar.disabled) {
        return;
    }


    /* RECUPERAR E-MAIL */

    const email = campoEmail.value.trim().toLowerCase();


    /* VALIDAR E-MAIL */

    if (!email) {

        mostrarMensagem(
            "Informe seu e-mail cadastrado.",
            "erro"
        );

        return;

    }

    if (!campoEmail.checkValidity()) {

        mostrarMensagem(
            "Informe um endereço de e-mail válido.",
            "erro"
        );

        return;

    }


    /* INICIAR CARREGAMENTO */

    definirCarregamento(true);

    mostrarMensagem(
        "Solicitando o link de recuperação...",
        "carregando"
    );


    try {

        /* ENVIAR SOLICITAÇÃO AO BACKEND */

        const resposta = await fetch(
            `${API_URL}/recuperar-senha`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email
                })
            }
        );


        /* RECUPERAR RESPOSTA */

        const dados = await resposta.json().catch(() => ({}));


        /* SOLICITAÇÃO REALIZADA */

        if (resposta.ok) {

            mostrarMensagem(
                "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha. Verifique sua caixa de entrada e o spam.",
                "sucesso"
            );

            form.reset();

        } else {

            /* ERROS DO BACKEND */

            console.error(
                "Erro na recuperação:",
                resposta.status,
                dados
            );

            if (resposta.status === 422) {

                mostrarMensagem(
                    "Não foi possível validar a solicitação. Verifique o e-mail informado.",
                    "erro"
                );

            } else if (resposta.status === 404) {

                mostrarMensagem(
                    "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.",
                    "sucesso"
                );

            } else if (resposta.status === 429) {

                mostrarMensagem(
                    "Muitas solicitações realizadas. Aguarde alguns minutos e tente novamente.",
                    "erro"
                );

            } else {

                mostrarMensagem(
                    "Não foi possível solicitar a recuperação de senha. Tente novamente.",
                    "erro"
                );

            }

        }

    } catch (erro) {

        console.error(
            "Erro ao conectar com o servidor:",
            erro
        );

        mostrarMensagem(
            "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",
            "erro"
        );

    } finally {

        definirCarregamento(false);

    }

});
