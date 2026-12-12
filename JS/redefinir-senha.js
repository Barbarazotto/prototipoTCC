/* =========================================================
   TRIPINSIGHT | REDEFINIR SENHA
========================================================= */


/* =========================================================
   CONFIGURAÇÕES
========================================================= */

const API_URL = window.TripAuth.API_URL;

const TEMPO_LIMITE = 15000;

const TAMANHO_MINIMO_SENHA = 8;


/* =========================================================
   ELEMENTOS
========================================================= */

const form = document.getElementById("redefinirForm");

const novaSenha = document.getElementById("novaSenha");

const confirmarSenha = document.getElementById("confirmarSenha");

const mensagem = document.getElementById("mensagem");

const botao = document.getElementById("botaoRedefinir");

const textoOriginalBotao = botao.textContent.trim();

const token = new URLSearchParams(
    window.location.search
).get("token");

let redefinindoSenha = false;

let senhaRedefinida = false;

let linkInvalido = false;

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

    mensagem.style.color = "";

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

    const cores = {

        sucesso: "#16a34a",

        erro: "#dc2626",

        atencao: "#b45309",

        info: "#2563eb",

        carregando: "#2563eb"

    };

    mensagem.textContent = texto;

    mensagem.className = tipo;

    mensagem.style.color =
        cores[tipo] || cores.info;

}


/* =========================================================
   MOSTRAR / OCULTAR SENHA
========================================================= */

function configurarOlho(campo, botaoOlho) {

    if (!campo || !botaoOlho) {

        return;

    }

    if (botaoOlho.dataset.configurado === "true") {

        return;

    }

    botaoOlho.dataset.configurado = "true";

    const imagem = botaoOlho.querySelector("img");

    const iconeOlhoFechado =
        "https://img.icons8.com/?size=100&id=987&format=png&color=000000";

    const iconeOlhoAberto =
        "https://img.icons8.com/?size=100&id=986&format=png&color=000000";


    function atualizarVisibilidade(visivel) {

        campo.type = visivel
            ? "text"
            : "password";

        if (imagem) {

            imagem.src = visivel

                ? iconeOlhoAberto

                : iconeOlhoFechado;

            imagem.alt = "";

            imagem.setAttribute(
                "aria-hidden",
                "true"
            );

        }

        botaoOlho.setAttribute(

            "aria-label",

            visivel
                ? "Ocultar senha"
                : "Mostrar senha"

        );

        botaoOlho.setAttribute(

            "aria-pressed",

            String(visivel)

        );

    }


    atualizarVisibilidade(
        campo.type === "text"
    );


    botaoOlho.addEventListener("click", () => {

        if (
            redefinindoSenha ||
            senhaRedefinida ||
            linkInvalido
        ) {

            return;

        }

        atualizarVisibilidade(
            campo.type === "password"
        );

    });

}


/* =========================================================
   CONFIGURAR BOTÕES DE SENHA
========================================================= */

const botoesOlho = Array.from(

    form.querySelectorAll('button[type="button"]')

).filter((elemento) => {

    const campoControlado =
        elemento.getAttribute("aria-controls");

    return (

        campoControlado === "novaSenha" ||

        campoControlado === "confirmarSenha"

    );

});


botoesOlho.forEach((botaoOlho) => {

    const campo = document.getElementById(

        botaoOlho.getAttribute("aria-controls")

    );

    configurarOlho(campo, botaoOlho);

});


/* =========================================================
   CONTROLAR CARREGAMENTO
========================================================= */

function definirCarregamento(carregando) {

    redefinindoSenha = carregando;

    const bloquearCampos =

        carregando ||

        senhaRedefinida ||

        linkInvalido;

    novaSenha.disabled = bloquearCampos;

    confirmarSenha.disabled = bloquearCampos;

    botao.disabled = bloquearCampos;

    botoesOlho.forEach((botaoOlho) => {

        botaoOlho.disabled = bloquearCampos;

    });

    form.setAttribute(

        "aria-busy",

        String(carregando)

    );


    if (senhaRedefinida) {

        botao.textContent = "Senha alterada!";

    } else if (linkInvalido) {

        botao.textContent = "Link inválido ou expirado";

    } else {

        botao.textContent = carregando

            ? "Salvando nova senha..."

            : textoOriginalBotao;

    }

}


/* =========================================================
   INVALIDAR LINK DE RECUPERAÇÃO
========================================================= */

function invalidarLink(texto) {

    linkInvalido = true;

    form.reset();

    definirCarregamento(false);

    mostrarMensagem(

        texto,

        "erro"

    );


    /* ORIENTAÇÃO PERMANENTE */

    mensagem.textContent = "";

    mensagem.className = "erro";

    const orientacao = document.createElement("span");

    orientacao.textContent =
        "Para continuar, solicite um novo link de recuperação. ";

    const link = document.createElement("a");

    link.href = "recuperar-senha.html";

    link.textContent = "Solicitar novo link";

    mensagem.appendChild(orientacao);

    mensagem.appendChild(link);

}


/* =========================================================
   VERIFICAR TOKEN
========================================================= */

if (!token || !token.trim()) {

    invalidarLink(

        "O link de recuperação está inválido ou incompleto. Solicite um novo link para redefinir sua senha."

    );

}


/* =========================================================
   EXIBIR ERRO DE VALIDAÇÃO
========================================================= */

function mostrarErroCampo(campo, texto, tipo = "erro") {

    campo.setAttribute(

        "aria-invalid",

        "true"

    );

    mostrarMensagem(texto, tipo);

    campo.focus();

    return false;

}


/* =========================================================
   VALIDAR SENHAS
========================================================= */

function validarSenhas() {

    novaSenha.removeAttribute("aria-invalid");

    confirmarSenha.removeAttribute("aria-invalid");


    /* NOVA SENHA VAZIA */

    if (!novaSenha.value) {

        return mostrarErroCampo(

            novaSenha,

            "Informe sua nova senha.",

            "atencao"

        );

    }


    /* TAMANHO MÍNIMO */

    if (novaSenha.value.length < TAMANHO_MINIMO_SENHA) {

        return mostrarErroCampo(

            novaSenha,

            "A nova senha precisa ter pelo menos 8 caracteres.",

            "atencao"

        );

    }


    /* CONFIRMAÇÃO VAZIA */

    if (!confirmarSenha.value) {

        return mostrarErroCampo(

            confirmarSenha,

            "Confirme sua nova senha.",

            "atencao"

        );

    }


    /* SENHAS DIFERENTES */

    if (novaSenha.value !== confirmarSenha.value) {

        return mostrarErroCampo(

            confirmarSenha,

            "As senhas não coincidem. Confira e tente novamente."

        );

    }


    /* DEMAIS REQUISITOS DO HTML */

    if (!novaSenha.validity.valid) {

        return mostrarErroCampo(

            novaSenha,

            novaSenha.validationMessage ||

            "Confira os requisitos da nova senha."

        );

    }

    if (!confirmarSenha.validity.valid) {

        return mostrarErroCampo(

            confirmarSenha,

            confirmarSenha.validationMessage ||

            "Confira a confirmação da senha."

        );

    }

    return true;

}


/* =========================================================
   LIMPAR ESTADO DE VALIDAÇÃO
========================================================= */

[novaSenha, confirmarSenha].forEach((campo) => {

    campo.addEventListener("input", () => {

        if (linkInvalido || senhaRedefinida) {

            return;

        }

        campo.removeAttribute("aria-invalid");

        confirmarSenha.removeAttribute("aria-invalid");

        mostrarMensagem("");

    });

});


/* =========================================================
   TRATAMENTO DE ERROS DO BACKEND
========================================================= */

function tratarErroRedefinicao(resposta, dados) {

    const detalhe =

        typeof dados?.detail === "string"

            ? dados.detail.trim()

            : "";

    const mensagemAPI =

        typeof dados?.mensagem === "string"

            ? dados.mensagem.trim()

            : "";


    const textoErro = `${detalhe} ${mensagemAPI}`

        .toLowerCase()

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "");


    /* IDENTIFICAR TOKEN INVÁLIDO */

    const erroToken =

        (

            textoErro.includes("token") ||

            textoErro.includes("link")

        ) &&

        (

            textoErro.includes("invalid") ||

            textoErro.includes("expirad") ||

            textoErro.includes("utilizad") ||

            textoErro.includes("usado") ||

            textoErro.includes("vencid") ||

            textoErro.includes("encontrado")

        );


    /* TOKEN INVÁLIDO OU EXPIRADO */

    if (

        resposta.status === 410 ||

        (

            resposta.status < 500 &&

            erroToken

        )

    ) {

        invalidarLink(

            "Este link de recuperação está inválido, expirado ou já foi utilizado. Solicite um novo link."

        );

        return;

    }


    /* LIMITE DE TENTATIVAS */

    if (resposta.status === 429) {

        mostrarMensagem(

            "Muitas tentativas realizadas. Aguarde alguns minutos e tente novamente.",

            "atencao"

        );

        return;

    }


    /* SERVIDOR INDISPONÍVEL */

    if (resposta.status >= 500) {

        mostrarMensagem(

            "O serviço de redefinição de senha está temporariamente indisponível. Tente novamente mais tarde.",

            "erro"

        );

        return;

    }


    /* ERRO DE VALIDAÇÃO */

    if (resposta.status === 422) {

        mostrarMensagem(

            detalhe ||

            mensagemAPI ||

            "Confira os requisitos da nova senha e tente novamente.",

            "erro"

        );

        return;

    }


    /* DEMAIS ERROS */

    mostrarMensagem(

        detalhe ||

        mensagemAPI ||

        "Não foi possível redefinir sua senha. Tente novamente.",

        "erro"

    );

}


/* =========================================================
   REDEFINIR SENHA
========================================================= */

form.addEventListener("submit", async (event) => {

    event.preventDefault();


    /* IMPEDIR SOLICITAÇÕES INDEVIDAS */

    if (

        redefinindoSenha ||

        senhaRedefinida ||

        linkInvalido ||

        !token

    ) {

        return;

    }


    /* LIMPAR MENSAGENS ANTERIORES */

    mostrarMensagem("");


    /* VALIDAR SENHAS */

    if (!validarSenhas()) {

        return;

    }


    /* PREPARAR DADOS */

    const dadosRedefinicao = {

        token: token,

        nova_senha: novaSenha.value

    };


    /* INICIAR CARREGAMENTO */

    definirCarregamento(true);

    mostrarMensagem(

        "Estamos salvando sua nova senha. Aguarde...",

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

            `${API_URL}/redefinir-senha`,

            {

                method: "POST",
                ignorar401: true,

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(dadosRedefinicao),

                signal: controlador.signal

            }

        );


        /* CONVERTER RESPOSTA */

        const dados = await resposta.json().catch(() => {

            return null;

        });


        /* VERIFICAR ERROS */

        if (!resposta.ok) {

            tratarErroRedefinicao(resposta, dados);

            return;

        }


        /* SENHA REDEFINIDA COM SUCESSO */

        senhaRedefinida = true;

        form.reset();

        novaSenha.type = "password";

        confirmarSenha.type = "password";

        definirCarregamento(false);

        mostrarMensagem("");


        /* REMOVER TOKEN DA URL */

        const urlAtual = new URL(window.location.href);

        urlAtual.searchParams.delete("token");

        try {

            window.history.replaceState(

                null,

                "",

                urlAtual.href

            );

        } catch (erro) {

            console.warn(

                "Não foi possível limpar a URL de recuperação."

            );

        }


        /* REDIRECIONAR PARA O LOGIN */

        if (window.TripAvisos) {

            const redirecionado = window.TripAvisos.redirecionar(

                "login.html",

                "Sua senha foi redefinida com sucesso! Agora você pode acessar sua conta utilizando a nova senha.",

                {

                    tipo: "sucesso",

                    titulo: "Senha alterada com sucesso!",

                    substituirHistorico: true

                }

            );

            if (!redirecionado) {

                window.location.replace("login.html");

            }

        } else {

            window.location.replace("login.html");

        }


    } catch (erro) {

        console.error(

            "Erro durante a redefinição de senha:",

            erro.name

        );


        /* FALHA APÓS REDEFINIÇÃO */

        if (senhaRedefinida) {

            mostrarMensagem(

                "Sua senha foi alterada, mas não foi possível abrir a página de login. Volte ao login para acessar sua conta.",

                "atencao"

            );

            return;

        }


        /* TEMPO LIMITE EXCEDIDO */

        if (erro.name === "AbortError") {

            mostrarMensagem(

                "O servidor demorou muito para responder. Tente acessar sua conta com a nova senha antes de solicitar outro link.",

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

        dadosRedefinicao.nova_senha = "";

        definirCarregamento(false);

    }

});


/* =========================================================
   FIM - TRIPINSIGHT
========================================================= */