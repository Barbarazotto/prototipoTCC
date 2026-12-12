/* =====================================================
   CONFIGURAÇÕES GERAIS
===================================================== */

const API_URL = window.TripAuth.API_URL;

const form = document.getElementById("loginForm");

const email = document.getElementById("email");

const senha = document.getElementById("senha");

const mostrarSenha = document.getElementById("mostrarSenha");

const mensagem = document.getElementById("mensagem");

const botaoLogin = form.querySelector(".botao-login");

const textoOriginalBotao = botaoLogin.textContent.trim();

let realizandoLogin = false;


/* =====================================================
   AVISOS PERSONALIZADOS
===================================================== */

function mostrarMensagem(texto, tipo = "info") {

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

        window.TripAvisos.mostrar(texto, {
            tipo: tipo
        });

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

mostrarSenha.setAttribute("aria-pressed", "false");

mostrarSenha.addEventListener("click", () => {

    const senhaOculta = senha.type === "password";

    senha.type = senhaOculta
        ? "text"
        : "password";

    mostrarSenha.setAttribute(

        "aria-label",

        senhaOculta
            ? "Ocultar senha"
            : "Mostrar senha"

    );

    mostrarSenha.setAttribute(
        "aria-pressed",
        String(senhaOculta)
    );

});


/* =====================================================
   ESTADO DE CARREGAMENTO
===================================================== */

function atualizarCarregamento(carregando) {

    realizandoLogin = carregando;

    botaoLogin.disabled = carregando;

    email.disabled = carregando;

    senha.disabled = carregando;

    mostrarSenha.disabled = carregando;

    form.setAttribute(
        "aria-busy",
        String(carregando)
    );

    botaoLogin.textContent = carregando
        ? "Entrando..."
        : textoOriginalBotao;

}


/* =====================================================
   VALIDAÇÃO DOS CAMPOS
===================================================== */

function validarCampos() {

    email.removeAttribute("aria-invalid");

    senha.removeAttribute("aria-invalid");

    const emailValor = email.value.trim();

    const senhaValor = senha.value;

    if (!emailValor) {

        email.setAttribute("aria-invalid", "true");

        mostrarMensagem(
            "Informe seu e-mail para continuar.",
            "atencao"
        );

        email.focus();

        return false;

    }

    if (!email.validity.valid) {

        email.setAttribute("aria-invalid", "true");

        mostrarMensagem(
            "Informe um endereço de e-mail válido.",
            "erro"
        );

        email.focus();

        return false;

    }

    if (!senhaValor) {

        senha.setAttribute("aria-invalid", "true");

        mostrarMensagem(
            "Informe sua senha para continuar.",
            "atencao"
        );

        senha.focus();

        return false;

    }

    return true;

}


/* =====================================================
   LIMPAR ESTADO DE VALIDAÇÃO
===================================================== */

email.addEventListener("input", () => {

    email.removeAttribute("aria-invalid");

});

senha.addEventListener("input", () => {

    senha.removeAttribute("aria-invalid");

});


/* =====================================================
   TRATAMENTO DE ERROS DA API
===================================================== */

function obterMensagemErro(resposta, dados) {

    if (
        resposta.status === 401 ||
        resposta.status === 403 ||
        resposta.status === 404
    ) {

        return "E-mail ou senha incorretos. Confira suas informações e tente novamente.";

    }

    if (resposta.status === 422) {

        return "Confira os dados informados e tente novamente.";

    }

    if (resposta.status === 429) {

        return "Muitas tentativas de acesso. Aguarde alguns instantes e tente novamente.";

    }

    if (resposta.status >= 500) {

        return "O servidor está temporariamente indisponível. Tente novamente mais tarde.";

    }

    if (
        typeof dados?.detail === "string" &&
        dados.detail.trim()
    ) {

        return dados.detail;

    }

    return "Não foi possível realizar o login. Tente novamente.";

}


/* =====================================================
   REALIZAR LOGIN
===================================================== */

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    /* IMPEDIR ENVIOS SIMULTÂNEOS */

    if (realizandoLogin) {
        return;
    }


    /* LIMPAR MENSAGENS ANTERIORES */

    mostrarMensagem("");


    /* VALIDAR FORMULÁRIO */

    if (!validarCampos()) {
        return;
    }


    /* OBTER DADOS */

    const emailValor = email.value.trim();

    const senhaValor = senha.value;


    /* INICIAR CARREGAMENTO */

    atualizarCarregamento(true);

    mostrarMensagem(
        "Verificando suas informações...",
        "carregando"
    );


    /* CONTROLE DE TEMPO DA REQUISIÇÃO */

    const controlador = new AbortController();

    const tempoLimite = setTimeout(() => {

        controlador.abort();

    }, 15000);

    let loginConcluido = false;


    try {

        /* REQUISIÇÃO AO BACKEND */

        const resposta = await window.TripAuth.apiFetch(

            `${API_URL}/login`,

            {

                method: "POST",
                ignorar401: true,

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    email: emailValor,

                    senha: senhaValor

                }),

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


        /* VALIDAR DADOS DO USUÁRIO */

        const usuario = dados?.usuario;

        if (

            !usuario ||

            !Number.isSafeInteger(Number(usuario.id)) ||

            Number(usuario.id) <= 0

        ) {

            mostrarMensagem(

                "Não foi possível identificar sua conta. Tente novamente.",

                "erro"

            );

            return;

        }


        /* SALVAR SESSÃO */

        try {

            window.TripAuth.salvarSessaoLocal(usuario, dados.csrf_token);

        } catch (erro) {

            console.error(
                "Erro ao armazenar sessão:",
                erro
            );

            mostrarMensagem(

                "Não foi possível salvar sua sessão neste navegador. Verifique as permissões de armazenamento.",

                "erro"

            );

            return;

        }


        /* LIMPAR SENHA */

        senha.value = "";

        senha.type = "password";

        mostrarSenha.setAttribute(
            "aria-label",
            "Mostrar senha"
        );

        mostrarSenha.setAttribute(
            "aria-pressed",
            "false"
        );


        /* LOGIN REALIZADO COM SUCESSO */

        mostrarMensagem("");

        botaoLogin.textContent = "Login realizado!";

        const nomeCompleto = String(
            usuario.nome || ""
        ).trim();

        const primeiroNome =
            nomeCompleto.split(/\s+/)[0];

        const mensagemSucesso = primeiroNome

            ? `Bem-vindo(a), ${primeiroNome}! Login realizado com sucesso.`

            : "Login realizado com sucesso!";


        /* REDIRECIONAR PARA O DASHBOARD */

        if (window.TripAvisos) {

            window.TripAvisos.redirecionar(

                "dashboard.html",

                mensagemSucesso,

                {

                    tipo: "sucesso",

                    titulo: "Bem-vindo ao TripInsight!",

                    substituirHistorico: true

                }

            );

        } else {

            window.location.replace("dashboard.html");

        }

        loginConcluido = true;


    } catch (erro) {

        console.error("Erro durante o login:", erro);

        if (erro.name === "AbortError") {

            mostrarMensagem(

                "O servidor demorou muito para responder. Tente novamente.",

                "erro"

            );

        } else {

            mostrarMensagem(

                "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",

                "erro"

            );

        }


    } finally {

        clearTimeout(tempoLimite);

        if (!loginConcluido) {

            atualizarCarregamento(false);

        }

    }

});


/* =====================================================
   FIM - TRIPINSIGHT
===================================================== */