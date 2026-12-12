/* =====================================================
   CONFIGURAÇÕES GERAIS
===================================================== */

const API_URL = window.TripAuth.API_URL;

const form = document.getElementById("cadastroForm");

const nome = document.getElementById("nome");

const email = document.getElementById("email");

const senha = document.getElementById("senha");

const confirmarSenha = document.getElementById("confirmarSenha");

const toggleSenha = document.getElementById("toggleSenha");

const botaoToggleSenha = document.querySelector(
    ".botao-toggle-senha"
);

const mensagem = document.getElementById("mensagem");

const botaoCadastro = form.querySelector(".botao-cadastro");

const textoOriginalBotao = botaoCadastro.textContent.trim();

let realizandoCadastro = false;


/* =====================================================
   AVISOS PERSONALIZADOS
===================================================== */

let removerAvisoAtual = null;

function mostrarMensagem(texto, tipo = "info") {

    if (removerAvisoAtual) {

        removerAvisoAtual();

        removerAvisoAtual = null;

    }

    mensagem.textContent = "";

    mensagem.style.color = "";

    mensagem.setAttribute(
        "role",
        tipo === "erro" ? "alert" : "status"
    );

    if (!texto) {
        return;
    }

    if (window.TripAvisos && tipo !== "carregando") {

        removerAvisoAtual = window.TripAvisos.mostrar(
            texto,
            {
                tipo: tipo
            }
        );

        return;

    }

    const cores = {

        sucesso: "#16a34a",

        erro: "#dc2626",

        atencao: "#b45309",

        info: "#2563eb",

        carregando: "#2563eb"

    };

    mensagem.textContent = texto;

    mensagem.style.color =
        cores[tipo] || cores.info;

}


/* =====================================================
   MOSTRAR / OCULTAR SENHA
===================================================== */

function atualizarVisibilidadeSenha(visivel) {

    senha.type = visivel
        ? "text"
        : "password";

    toggleSenha.src = visivel

        ? "https://img.icons8.com/ios-glyphs/30/000000/invisible.png"

        : "https://img.icons8.com/ios-glyphs/30/000000/visible.png";

    botaoToggleSenha.setAttribute(

        "aria-label",

        visivel
            ? "Ocultar senha"
            : "Mostrar senha"

    );

    botaoToggleSenha.setAttribute(
        "aria-pressed",
        String(visivel)
    );

}

botaoToggleSenha.addEventListener("click", () => {

    atualizarVisibilidadeSenha(
        senha.type === "password"
    );

});


/* =====================================================
   ESTADO DE CARREGAMENTO
===================================================== */

function atualizarCarregamento(carregando) {

    realizandoCadastro = carregando;

    nome.disabled = carregando;

    email.disabled = carregando;

    senha.disabled = carregando;

    confirmarSenha.disabled = carregando;

    botaoToggleSenha.disabled = carregando;

    botaoCadastro.disabled = carregando;

    form.setAttribute(
        "aria-busy",
        String(carregando)
    );

    botaoCadastro.textContent = carregando

        ? "Criando sua conta..."

        : textoOriginalBotao;

}


/* =====================================================
   EXIBIR ERRO DE VALIDAÇÃO
===================================================== */

function mostrarErroCampo(campo, texto, tipo = "erro") {

    campo.setAttribute(
        "aria-invalid",
        "true"
    );

    mostrarMensagem(texto, tipo);

    campo.focus();

    return false;

}


/* =====================================================
   VALIDAR FORMULÁRIO
===================================================== */

function validarCampos() {

    const campos = [

        nome,

        email,

        senha,

        confirmarSenha

    ];

    campos.forEach((campo) => {

        campo.removeAttribute("aria-invalid");

    });


    /* VALIDAR NOME */

    const nomeValor = nome.value.trim();

    if (!nomeValor) {

        return mostrarErroCampo(

            nome,

            "Informe seu nome completo.",

            "atencao"

        );

    }


    /* VALIDAR E-MAIL */

    const emailValor = email.value.trim();

    if (!emailValor) {

        return mostrarErroCampo(

            email,

            "Informe seu endereço de e-mail.",

            "atencao"

        );

    }

    if (!email.validity.valid) {

        return mostrarErroCampo(

            email,

            "Informe um endereço de e-mail válido."

        );

    }


    /* VALIDAR SENHA */

    if (!senha.value) {

        return mostrarErroCampo(

            senha,

            "Crie uma senha para sua conta.",

            "atencao"

        );

    }

    if (!senha.validity.valid) {

        return mostrarErroCampo(

            senha,

            senha.validationMessage ||
            "Confira os requisitos da senha.",

            "atencao"

        );

    }


    /* CONFIRMAR SENHA */

    if (!confirmarSenha.value) {

        return mostrarErroCampo(

            confirmarSenha,

            "Confirme sua senha para continuar.",

            "atencao"

        );

    }


    /* VERIFICAR SE AS SENHAS COINCIDEM */

    if (senha.value !== confirmarSenha.value) {

        return mostrarErroCampo(

            confirmarSenha,

            "As senhas não coincidem. Confira e tente novamente."

        );

    }

    return true;

}


/* =====================================================
   LIMPAR ESTADO DE VALIDAÇÃO
===================================================== */

[
    nome,
    email,
    senha,
    confirmarSenha
].forEach((campo) => {

    campo.addEventListener("input", () => {

        campo.removeAttribute("aria-invalid");

        if (
            campo === senha ||
            campo === confirmarSenha
        ) {

            confirmarSenha.removeAttribute(
                "aria-invalid"
            );

        }

        mostrarMensagem("");

    });

});


/* =====================================================
   TRATAMENTO DE ERROS DA API
===================================================== */

function obterMensagemErro(resposta, dados) {

    const detalhe =

        typeof dados?.detail === "string"

            ? dados.detail.trim()

            : "";

    const mensagemAPI =

        typeof dados?.mensagem === "string"

            ? dados.mensagem.trim()

            : "";


    /* E-MAIL JÁ CADASTRADO */

    const textoErro = `${detalhe} ${mensagemAPI}`

        .toLowerCase()

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "");

    if (

        resposta.status === 409 ||

        (

            textoErro.includes("mail") &&

            (

                textoErro.includes("cadastrad") ||

                textoErro.includes("exist") ||

                textoErro.includes("utilizad")

            )

        )

    ) {

        return "Este e-mail já está cadastrado. Utilize outro endereço ou acesse sua conta.";

    }


    /* LIMITE DE TENTATIVAS */

    if (resposta.status === 429) {

        return "Muitas tentativas de cadastro. Aguarde alguns instantes e tente novamente.";

    }


    /* ERRO INTERNO DO SERVIDOR */

    if (resposta.status >= 500) {

        return "O servidor está temporariamente indisponível. Tente novamente mais tarde.";

    }


    /* VALIDAÇÃO DO BACKEND */

    if (resposta.status === 422) {

        return detalhe ||

            mensagemAPI ||

            "Confira os dados informados e os requisitos do cadastro.";

    }


    /* OUTROS ERROS */

    return detalhe ||

        mensagemAPI ||

        "Não foi possível realizar o cadastro. Tente novamente.";

}


/* =====================================================
   REALIZAR CADASTRO
===================================================== */

form.addEventListener("submit", async (event) => {

    event.preventDefault();


    /* IMPEDIR ENVIOS SIMULTÂNEOS */

    if (realizandoCadastro) {

        return;

    }


    /* LIMPAR MENSAGENS ANTERIORES */

    mostrarMensagem("");


    /* VALIDAR FORMULÁRIO */

    if (!validarCampos()) {

        return;

    }


    /* OBTER DADOS */

    const dadosCadastro = {

        nome: nome.value.trim(),

        email: email.value.trim(),

        senha: senha.value

    };


    /* INICIAR CARREGAMENTO */

    atualizarCarregamento(true);

    mostrarMensagem(

        "Estamos criando sua conta. Aguarde...",

        "carregando"

    );


    /* CONTROLE DE TEMPO DA REQUISIÇÃO */

    const controlador = new AbortController();

    const tempoLimite = setTimeout(() => {

        controlador.abort();

    }, 15000);

    let cadastroConcluido = false;


    try {

        /* ENVIAR CADASTRO AO BACKEND */

        const resposta = await window.TripAuth.apiFetch(

            `${API_URL}/usuarios`,

            {

                method: "POST",
                ignorar401: true,

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(dadosCadastro),

                signal: controlador.signal

            }

        );


        /* CONVERTER RESPOSTA */

        const dados = await resposta.json().catch(() => {

            return null;

        });


        /* VERIFICAR ERROS */

        if (!resposta.ok) {

            mostrarMensagem(

                obterMensagemErro(resposta, dados),

                "erro"

            );

            return;

        }


        /* CADASTRO CONCLUÍDO */

        cadastroConcluido = true;

        form.reset();

        atualizarVisibilidadeSenha(false);

        mostrarMensagem("");

        botaoCadastro.textContent = "Conta criada!";


        /* REDIRECIONAR PARA O LOGIN */

        if (window.TripAvisos) {

            window.TripAvisos.redirecionar(

                "login.html",

                "Sua conta foi criada com sucesso! Entre com seu e-mail e senha para começar a planejar suas viagens.",

                {

                    tipo: "sucesso",

                    titulo: "Bem-vindo ao TripInsight!",

                    substituirHistorico: true

                }

            );

        } else {

            window.location.replace("login.html");

        }


    } catch (erro) {

        console.error(

            "Erro durante o cadastro:",

            erro

        );


        /* ERRO APÓS CADASTRO CONCLUÍDO */

        if (cadastroConcluido) {

            mostrarMensagem(

                "Sua conta foi criada, mas não foi possível abrir a página de login. Utilize o link Entre para acessar sua conta.",

                "atencao"

            );

            return;

        }


        /* TEMPO LIMITE EXCEDIDO */

        if (erro.name === "AbortError") {

            mostrarMensagem(

                "O servidor demorou muito para responder. Antes de tentar novamente, verifique se sua conta já foi criada tentando fazer login.",

                "atencao"

            );

        } else {

            mostrarMensagem(

                "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",

                "erro"

            );

        }


    } finally {

        clearTimeout(tempoLimite);

        dadosCadastro.senha = "";

        if (!cadastroConcluido) {

            atualizarCarregamento(false);

        }

    }

});


/* =====================================================
   FIM - TRIPINSIGHT
===================================================== */