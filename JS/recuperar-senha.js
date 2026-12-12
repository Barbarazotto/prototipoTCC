/* =========================================================
   TRIPINSIGHT | RECUPERAR SENHA
========================================================= */


/* =========================================================
   CONFIGURAÇÕES
========================================================= */

const API_URL = window.TripAuth.API_URL;

const TEMPO_LIMITE = 30000;

const MENSAGEM_RECUPERACAO =
    "Se o e-mail informado estiver cadastrado, você receberá um link para redefinir sua senha. Verifique sua caixa de entrada e o spam.";


/* =========================================================
   ELEMENTOS
========================================================= */

const form = document.getElementById("recuperarForm");

const campoEmail = document.getElementById("email");

const mensagem = document.getElementById("mensagem");

const botaoRecuperar = document.getElementById("botaoRecuperar");

const textoOriginalBotao = botaoRecuperar.textContent.trim();

let solicitandoRecuperacao = false;

let removerAvisoAtual = null;


/* =========================================================
   AVISOS PERSONALIZADOS
========================================================= */

function mostrarMensagem(texto, tipo = "info") {

    if (removerAvisoAtual) {

        removerAvisoAtual();

        removerAvisoAtual = null;

    }

    mensagem.textContent = "";

    mensagem.className = "";

    mensagem.setAttribute(
        "role",
        tipo === "erro" ? "alert" : "status"
    );

    if (!texto) {

        return;

    }


    /* AVISOS COMPARTILHADOS */

    if (window.TripAvisos && tipo !== "carregando") {

        removerAvisoAtual = window.TripAvisos.mostrar(

            texto,

            {

                tipo: tipo,

                duracao: 0

            }

        );

        return;

    }


    /* MENSAGEM ALTERNATIVA */

    mensagem.textContent = texto;

    mensagem.className = tipo;

}


/* =========================================================
   LIMPAR MENSAGENS E VALIDAÇÕES
========================================================= */

campoEmail.addEventListener("input", function () {

    campoEmail.removeAttribute("aria-invalid");

    mostrarMensagem("");

});


/* =========================================================
   CONTROLAR CARREGAMENTO
========================================================= */

function definirCarregamento(carregando) {

    solicitandoRecuperacao = carregando;

    botaoRecuperar.disabled = carregando;

    campoEmail.disabled = carregando;

    form.setAttribute(
        "aria-busy",
        String(carregando)
    );

    botaoRecuperar.textContent = carregando

        ? "Enviando link..."

        : textoOriginalBotao;

}


/* =========================================================
   VALIDAR E-MAIL
========================================================= */

function validarEmail() {

    campoEmail.removeAttribute("aria-invalid");

    const email = campoEmail.value.trim();


    /* CAMPO VAZIO */

    if (!email) {

        campoEmail.setAttribute(
            "aria-invalid",
            "true"
        );

        mostrarMensagem(

            "Informe seu e-mail cadastrado.",

            "atencao"

        );

        campoEmail.focus();

        return false;

    }


    /* FORMATO INVÁLIDO */

    if (!campoEmail.validity.valid) {

        campoEmail.setAttribute(
            "aria-invalid",
            "true"
        );

        mostrarMensagem(

            "Informe um endereço de e-mail válido.",

            "erro"

        );

        campoEmail.focus();

        return false;

    }

    return true;

}


/* =========================================================
   SOLICITAÇÃO CONCLUÍDA
========================================================= */

function concluirSolicitacao() {

    form.reset();

    campoEmail.removeAttribute("aria-invalid");

    mostrarMensagem(

        MENSAGEM_RECUPERACAO,

        "sucesso"

    );

}


/* =========================================================
   TRATAMENTO DE ERROS DO BACKEND
========================================================= */

function tratarErroRecuperacao(resposta) {

    console.error(

        "Erro na solicitação de recuperação:",

        resposta.status

    );


    /* ERRO DE VALIDAÇÃO */

    if (resposta.status === 422) {

        mostrarMensagem(

            "Não foi possível validar a solicitação. Confira o e-mail informado e tente novamente.",

            "erro"

        );

        campoEmail.setAttribute(
            "aria-invalid",
            "true"
        );

        return;

    }


    /* LIMITE DE SOLICITAÇÕES */

    if (resposta.status === 429) {

        mostrarMensagem(

            "Muitas solicitações realizadas. Aguarde alguns minutos antes de tentar novamente.",

            "atencao"

        );

        return;

    }


    /* SERVIDOR INDISPONÍVEL */

    if (resposta.status >= 500) {

        mostrarMensagem(

            "O serviço de recuperação de senha está temporariamente indisponível. Tente novamente mais tarde.",

            "erro"

        );

        return;

    }


    /* OUTROS ERROS */

    mostrarMensagem(

        "Não foi possível solicitar a recuperação de senha. Tente novamente.",

        "erro"

    );

}


/* =========================================================
   SOLICITAR RECUPERAÇÃO DE SENHA
========================================================= */

form.addEventListener("submit", async function (event) {

    event.preventDefault();


    /* IMPEDIR SOLICITAÇÕES SIMULTÂNEAS */

    if (solicitandoRecuperacao) {

        return;

    }


    /* LIMPAR MENSAGENS ANTERIORES */

    mostrarMensagem("");


    /* VALIDAR FORMULÁRIO */

    if (!validarEmail()) {

        return;

    }


    /* RECUPERAR E-MAIL */

    const email = campoEmail.value.trim().toLowerCase();


    /* INICIAR CARREGAMENTO */

    definirCarregamento(true);

    mostrarMensagem(

        "Solicitando o link de recuperação. Aguarde...",

        "carregando"

    );


    /* CONTROLE DE TEMPO DA REQUISIÇÃO */

    const controlador = new AbortController();

    const tempoLimite = setTimeout(() => {

        controlador.abort();

    }, TEMPO_LIMITE);


    try {

        /* ENVIAR SOLICITAÇÃO AO BACKEND */

        const resposta = await window.TripAuth.apiFetch(

            `${API_URL}/recuperar-senha`,

            {

                method: "POST",
                ignorar401: true,

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    email: email

                }),

                signal: controlador.signal

            }

        );


        /* SOLICITAÇÃO REALIZADA */

        if (resposta.ok) {

            concluirSolicitacao();

            return;

        }


        /* PRESERVAR PRIVACIDADE DAS CONTAS */

        if (resposta.status === 404) {

            concluirSolicitacao();

            return;

        }


        /* TRATAR DEMAIS ERROS */

        tratarErroRecuperacao(resposta);


    } catch (erro) {

        console.error(

            "Erro durante a recuperação de senha:",

            erro

        );


        /* TEMPO LIMITE EXCEDIDO */

        if (erro.name === "AbortError") {

            mostrarMensagem(

                "O servidor demorou muito para responder. Verifique sua caixa de entrada e o spam antes de solicitar outro link.",

                "atencao"

            );

        } else {

            /* FALHA DE CONEXÃO */

            mostrarMensagem(

                "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",

                "erro"

            );

        }


    } finally {

        clearTimeout(tempoLimite);

        definirCarregamento(false);

        if (campoEmail.getAttribute("aria-invalid") === "true") {

            campoEmail.focus();

        }

    }

});


/* =========================================================
   FIM - TRIPINSIGHT
========================================================= */