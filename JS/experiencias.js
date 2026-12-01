
const API_URL = "http://127.0.0.1:8000";

const usuario = JSON.parse(localStorage.getItem("usuario"));

const formExperiencia = document.getElementById("formExperiencia");
const areaFormulario = document.getElementById("areaFormulario");

const abrirFormulario = document.getElementById("abrirFormulario");
const fecharFormulario = document.getElementById("fecharFormulario");
const cancelarFormulario = document.getElementById("cancelarFormulario");

const listaExperiencias = document.getElementById("listaExperiencias");
const contadorExperiencias = document.getElementById("contadorExperiencias");

const mensagemFormulario = document.getElementById("mensagemFormulario");
const botaoEnviar = document.getElementById("botaoEnviar");

const campoDestino = document.getElementById("destino");
const campoTitulo = document.getElementById("titulo");
const campoRelato = document.getElementById("relato");
const campoGastoTotal = document.getElementById("gastoTotal");
const campoAvaliacao = document.getElementById("avaliacao");

const tituloFormulario = areaFormulario.querySelector(".formulario-topo h2");
const descricaoFormulario = areaFormulario.querySelector(".formulario-topo p");

const tituloOriginalFormulario = tituloFormulario?.innerText || "";
const descricaoOriginalFormulario = descricaoFormulario?.innerText || "";
const textoOriginalBotao = botaoEnviar.innerText;

let experienciaEditandoId = null;


/* VERIFICAR USUÁRIO */

if (!usuario || !usuario.id) {
    window.location.href = "login.html";
}


/* ABRIR FORMULÁRIO */

function abrirAreaFormulario() {
    areaFormulario.classList.add("aberto");

    areaFormulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

abrirFormulario.addEventListener("click", () => {
    limparModoEdicao();
    formExperiencia.reset();
    mensagemFormulario.innerText = "";
    mensagemFormulario.className = "mensagem";

    abrirAreaFormulario();
});


/* LIMPAR MODO DE EDIÇÃO */

function limparModoEdicao() {
    experienciaEditandoId = null;

    if (tituloFormulario) {
        tituloFormulario.innerText = tituloOriginalFormulario;
    }

    if (descricaoFormulario) {
        descricaoFormulario.innerText = descricaoOriginalFormulario;
    }

    botaoEnviar.innerText = textoOriginalBotao;
}


/* FECHAR FORMULÁRIO */

function fecharAreaFormulario() {
    areaFormulario.classList.remove("aberto");
    formExperiencia.reset();

    limparModoEdicao();

    mensagemFormulario.innerText = "";
    mensagemFormulario.className = "mensagem";
}

fecharFormulario.addEventListener("click", fecharAreaFormulario);
cancelarFormulario.addEventListener("click", fecharAreaFormulario);


/* ABRIR FORMULÁRIO PELO LINK */

if (window.location.hash === "#publicar") {
    abrirAreaFormulario();
}


/* CARREGAR EXPERIÊNCIAS */

async function carregarExperiencias() {
    try {
        listaExperiencias.innerHTML = `
            <div class="carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Carregando experiências...
            </div>
        `;

        const resposta = await fetch(`${API_URL}/experiencias`);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as experiências.");
        }

        const experiencias = await resposta.json();

        listaExperiencias.innerHTML = "";

        atualizarContador(experiencias.length);

        if (experiencias.length === 0) {
            listaExperiencias.innerHTML = `
                <div class="vazio">
                    <i class="fa-solid fa-plane"></i>

                    <h3>Nenhuma experiência publicada</h3>

                    <p>
                        Seja a primeira pessoa a compartilhar
                        uma história com a comunidade!
                    </p>
                </div>
            `;

            return;
        }

        experiencias.forEach((experiencia) => {
            const card = criarCardExperiencia(experiencia);
            listaExperiencias.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao carregar experiências:", erro);

        listaExperiencias.innerHTML = `
            <div class="erro-listagem">
                Não foi possível carregar as experiências.
                Verifique se o servidor está funcionando.
            </div>
        `;
    }
}


/* ATUALIZAR CONTADOR */

function atualizarContador(total) {
    contadorExperiencias.innerText =
        total === 1
            ? "1 experiência"
            : `${total} experiências`;
}


/* CRIAR CARD */

function criarCardExperiencia(experiencia) {
    const card = document.createElement("article");

    card.className = "card-experiencia";

    const nomeUsuario = escaparHTML(
        experiencia.nome_usuario || "Viajante"
    );

    const destino = escaparHTML(
        experiencia.destino || "Destino não informado"
    );

    const titulo = escaparHTML(
        experiencia.titulo || "Sem título"
    );

    const relato = escaparHTML(
        experiencia.relato || ""
    );

    const inicial = nomeUsuario.charAt(0).toUpperCase();

    const data = experiencia.data_publicacao
        ? new Date(experiencia.data_publicacao).toLocaleDateString("pt-BR")
        : "";

    const foto = experiencia.foto_perfil_usuario
        ? `${API_URL}/${String(experiencia.foto_perfil_usuario).replace(/^\/+/, "")}`
        : null;

    const gasto = experiencia.gasto_total !== null &&
                  experiencia.gasto_total !== undefined
        ? Number(experiencia.gasto_total).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })
        : null;

    const avaliacao = Number(experiencia.avaliacao) || 0;

    const estrelas = "★".repeat(avaliacao) +
                     "☆".repeat(5 - avaliacao);

    /* VERIFICAR SE A EXPERIÊNCIA PERTENCE AO USUÁRIO */

    const experienciaDoUsuario =
        Number(experiencia.usuario_id) === Number(usuario.id);

    card.innerHTML = `
        <div class="card-topo">

            <div class="avatar-usuario">
                ${
                    foto
                        ? `<img src="${escaparHTML(foto)}" alt="Foto de ${nomeUsuario}">`
                        : inicial
                }
            </div>

            <div class="informacoes-usuario">
                <h3>${nomeUsuario}</h3>
                <span>${data}</span>
            </div>

            ${
                experienciaDoUsuario
                    ? `
                        <div class="acoes-experiencia">

                            <button
                                type="button"
                                class="botao-editar-experiencia"
                                title="Editar experiência"
                                aria-label="Editar experiência"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>

                            <button
                                type="button"
                                class="botao-excluir-experiencia"
                                title="Excluir experiência"
                                aria-label="Excluir experiência"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>
                    `
                    : ""
            }

        </div>

        <p class="destino-card">
            <i class="fa-solid fa-location-dot"></i>
            ${destino}
        </p>

        <h2 class="titulo-card">
            ${titulo}
        </h2>

        <p class="relato-card">
            ${relato}
        </p>

        <div class="informacoes-card">

            ${
                gasto
                    ? `
                        <span>
                            <i class="fa-solid fa-wallet"></i>
                            ${gasto}
                        </span>
                    `
                    : ""
            }

            ${
                avaliacao
                    ? `
                        <span class="estrelas">
                            ${estrelas}
                        </span>
                    `
                    : ""
            }

        </div>
    `;

    /* EVENTOS DOS BOTÕES */

    if (experienciaDoUsuario) {
        const botaoEditar = card.querySelector(
            ".botao-editar-experiencia"
        );

        const botaoExcluir = card.querySelector(
            ".botao-excluir-experiencia"
        );

        botaoEditar.addEventListener("click", () => {
            editarExperiencia(experiencia);
        });

        botaoExcluir.addEventListener("click", () => {
            excluirExperiencia(experiencia.id);
        });
    }

    return card;
}


/* EDITAR EXPERIÊNCIA */

function editarExperiencia(experiencia) {
    experienciaEditandoId = experiencia.id;

    campoDestino.value = experiencia.destino || "";
    campoTitulo.value = experiencia.titulo || "";
    campoRelato.value = experiencia.relato || "";

    campoGastoTotal.value =
        experiencia.gasto_total !== null &&
        experiencia.gasto_total !== undefined
            ? experiencia.gasto_total
            : "";

    campoAvaliacao.value =
        experiencia.avaliacao !== null &&
        experiencia.avaliacao !== undefined
            ? experiencia.avaliacao
            : "";

    if (tituloFormulario) {
        tituloFormulario.innerText = "Editar experiência";
    }

    if (descricaoFormulario) {
        descricaoFormulario.innerText =
            "Atualize as informações da sua publicação.";
    }

    botaoEnviar.innerText = "Salvar alterações";

    mensagemFormulario.innerText = "";
    mensagemFormulario.className = "mensagem";

    abrirAreaFormulario();
}


/* EXCLUIR EXPERIÊNCIA */

async function excluirExperiencia(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta experiência? Essa ação não poderá ser desfeita."
    );

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(
            `${API_URL}/experiencias/${id}?usuario_id=${usuario.id}`,
            {
                method: "DELETE"
            }
        );

        if (!resposta.ok) {
            let resultado = {};

            try {
                resultado = await resposta.json();
            } catch (erro) {
                // A resposta pode não conter JSON.
            }

            throw new Error(
                resultado.detail ||
                "Não foi possível excluir a experiência."
            );
        }

        alert("Experiência excluída com sucesso!");

        await carregarExperiencias();

    } catch (erro) {
        console.error("Erro ao excluir experiência:", erro);

        alert(
            erro.message ||
            "Ocorreu um erro ao excluir a experiência."
        );
    }
}


/* PROTEGER TEXTOS */

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, (caractere) => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caractere];
    });
}


/* PUBLICAR OU ATUALIZAR EXPERIÊNCIA */

formExperiencia.addEventListener("submit", async (event) => {
    event.preventDefault();

    const destino = campoDestino.value.trim();
    const titulo = campoTitulo.value.trim();
    const relato = campoRelato.value.trim();

    const gastoTotal = campoGastoTotal.value;
    const avaliacao = campoAvaliacao.value;

    if (!destino || !titulo || !relato) {
        mostrarMensagem(
            "Preencha os campos obrigatórios.",
            "erro"
        );

        return;
    }

    const estaEditando = experienciaEditandoId !== null;

    botaoEnviar.disabled = true;
    botaoEnviar.innerText = estaEditando
        ? "Salvando..."
        : "Publicando...";

    try {
        const dados = {
            destino: destino,
            titulo: titulo,
            relato: relato,
            gasto_total: gastoTotal !== ""
                ? Number(gastoTotal)
                : null,
            avaliacao: avaliacao !== ""
                ? Number(avaliacao)
                : null
        };

        const url = estaEditando
            ? `${API_URL}/experiencias/${experienciaEditandoId}?usuario_id=${usuario.id}`
            : `${API_URL}/usuarios/${usuario.id}/experiencias`;

        const resposta = await fetch(url, {
            method: estaEditando ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                resultado.detail ||
                (estaEditando
                    ? "Não foi possível atualizar sua experiência."
                    : "Não foi possível publicar sua experiência.")
            );
        }

        mostrarMensagem(
            estaEditando
                ? "Experiência atualizada com sucesso!"
                : "Experiência publicada com sucesso!",
            "sucesso"
        );

        formExperiencia.reset();
        limparModoEdicao();

        await carregarExperiencias();

        setTimeout(() => {
            fecharAreaFormulario();

            window.scrollTo({
                top: document.querySelector(".secao-experiencias").offsetTop - 30,
                behavior: "smooth"
            });
        }, 1200);

    } catch (erro) {
        console.error("Erro ao salvar experiência:", erro);

        mostrarMensagem(
            erro.message ||
            "Ocorreu um erro ao salvar sua experiência.",
            "erro"
        );

    } finally {
        botaoEnviar.disabled = false;

        if (experienciaEditandoId !== null) {
            botaoEnviar.innerText = "Salvar alterações";
        } else {
            botaoEnviar.innerText = textoOriginalBotao;
        }
    }
});


/* MENSAGENS DO FORMULÁRIO */

function mostrarMensagem(texto, tipo) {
    mensagemFormulario.innerText = texto;
    mensagemFormulario.className = `mensagem ${tipo}`;
}


/* INICIAR PÁGINA */

carregarExperiencias();


