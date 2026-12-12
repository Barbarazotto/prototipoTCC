







const API_URL = window.TripAuth.API_URL;


/* =====================================================
   USUÁRIO LOGADO
===================================================== */

function obterUsuarioLogado() {
    try {
        const dados = JSON.parse(
            localStorage.getItem("usuario")
        );

        return dados && dados.id ? dados : null;

    } catch (erro) {
        return null;
    }
}

const usuario = obterUsuarioLogado();


/* =====================================================
   ELEMENTOS DA PÁGINA
===================================================== */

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

const templateComentarios = document.getElementById(
    "templateComentarios"
);

const templateComentarioIndividual = document.getElementById(
    "templateComentarioIndividual"
);

const tituloFormulario = areaFormulario.querySelector(
    ".formulario-topo h2"
);

const descricaoFormulario = areaFormulario.querySelector(
    ".formulario-topo p"
);

const tituloOriginalFormulario =
    tituloFormulario?.innerText || "";

const descricaoOriginalFormulario =
    descricaoFormulario?.innerText || "";

const textoOriginalBotao = botaoEnviar.innerText;


/* =====================================================
   CONTROLE DA PÁGINA
===================================================== */

let experienciaEditandoId = null;
let salvandoExperiencia = false;
let carregandoExperiencias = false;

let favoritosExperiencias = new Set();
let favoritosCarregados = false;
let consultaFavoritos = null;

const favoritosEmProcessamento = new Set();
const experienciasEmExclusao = new Set();

const comentariosEmProcessamento = new Set();
let confirmacaoExperienciasAberta = false;

function avisoExperiencia(texto, tipo = "info", elemento = mensagemFormulario, classe = "mensagem") {
    if (elemento) {
        elemento.textContent = "";
        elemento.className = classe;
    }
    if (!texto) return;
    if (window.TripAvisos) {
        window.TripAvisos.mostrar(texto, { tipo });
    } else if (elemento && (elemento !== mensagemFormulario || areaFormulario.classList.contains("aberto"))) {
        elemento.textContent = texto;
        elemento.className = `${classe} ${tipo}`;
    } else {
        let aviso = document.getElementById("avisoExperienciasAlternativo");
        if (!aviso) {
            aviso = document.createElement("p");
            aviso.id = "avisoExperienciasAlternativo";
            listaExperiencias.before(aviso);
        }
        aviso.className = `mensagem ${tipo}`;
        aviso.setAttribute("role", tipo === "erro" ? "alert" : "status");
        aviso.textContent = texto;
    }
}

async function confirmarExperiencias(titulo, mensagem, textoConfirmar) {
    if (confirmacaoExperienciasAberta || !verificarSessao()) return false;
    if (!window.TripAvisos) {
        avisoExperiencia("Não foi possível abrir a confirmação. Atualize a página.", "erro");
        return false;
    }
    confirmacaoExperienciasAberta = true;
    try {
        return await window.TripAvisos.confirmar({
            titulo, mensagem, textoConfirmar, textoCancelar: "Cancelar", perigoso: true
        }) && verificarSessao();
    } catch (erro) {
        avisoExperiencia("Não foi possível abrir a confirmação.", "erro");
        return false;
    } finally {
        confirmacaoExperienciasAberta = false;
    }
}

let estadoInicialFormulario = "";
function estadoFormulario() {
    return JSON.stringify([campoDestino.value, campoTitulo.value, campoRelato.value, campoGastoTotal.value, campoAvaliacao.value]);
}
async function confirmarDescarte() {
    if (confirmacaoExperienciasAberta || salvandoExperiencia) return false;
    if (!areaFormulario.classList.contains("aberto") || estadoFormulario() === estadoInicialFormulario) return true;
    return confirmarExperiencias("Descartar alterações?", "As informações não salvas serão perdidas.", "Descartar alterações");
}


/* =====================================================
   VERIFICAR USUÁRIO
===================================================== */

function verificarSessao() {

    const usuarioAtual = obterUsuarioLogado();

    if (
        !usuario ||
        !usuarioAtual ||
        String(usuarioAtual.id) !== String(usuario.id)
    ) {
        window.location.replace("login.html");

        return false;
    }

    return true;
}


/* =====================================================
   ACESSIBILIDADE - MOVIMENTO
===================================================== */

function obterComportamentoRolagem() {

    const reduzirAnimacoes =
        document.documentElement.dataset.reduzirAnimacoes === "true";

    const preferenciaSistema = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    return reduzirAnimacoes || preferenciaSistema
        ? "auto"
        : "smooth";
}


/* =====================================================
   REQUISIÇÕES PARA A API
===================================================== */

async function requisitarAPI(url, opcoes = {}) {

    const resposta = await window.TripAuth.apiFetch(url, {
        cache: "no-store",
        ...opcoes
    });

    let resultado = null;

    try {
        resultado = await resposta.json();

    } catch (erro) {
        // Algumas respostas podem não conter JSON.
    }

    if (!resposta.ok) {

        const detalhe = resultado?.detail;

        let mensagem =
            "Não foi possível concluir a solicitação.";

        if (typeof detalhe === "string") {

            mensagem = detalhe;

        } else if (Array.isArray(detalhe)) {

            mensagem = detalhe
                .map(item =>
                    item.msg || "Dados inválidos."
                )
                .join(" ");
        }

        throw new Error(mensagem);
    }

    return resultado;
}


/* =====================================================
   ABRIR FORMULÁRIO
===================================================== */

function abrirAreaFormulario() {

    if (!verificarSessao()) {
        return;
    }

    areaFormulario.classList.add("aberto");

    abrirFormulario.setAttribute(
        "aria-expanded",
        "true"
    );

    areaFormulario.scrollIntoView({
        behavior: obterComportamentoRolagem(),
        block: "start"
    });
}

abrirFormulario.addEventListener("click", async () => {
    if (!await confirmarDescarte() || !verificarSessao()) return;

    if (salvandoExperiencia) {
        return;
    }

    limparModoEdicao();

    formExperiencia.reset();
    estadoInicialFormulario = estadoFormulario();

    mostrarMensagem("", "");

    abrirAreaFormulario();
});


/* =====================================================
   LIMPAR MODO DE EDIÇÃO
===================================================== */

function limparModoEdicao() {

    experienciaEditandoId = null;

    if (tituloFormulario) {

        tituloFormulario.innerText =
            tituloOriginalFormulario;
    }

    if (descricaoFormulario) {

        descricaoFormulario.innerText =
            descricaoOriginalFormulario;
    }

    botaoEnviar.innerText = textoOriginalBotao;
}


/* =====================================================
   FECHAR FORMULÁRIO
===================================================== */

function fecharAreaFormulario() {

    if (salvandoExperiencia) {
        return;
    }

    areaFormulario.classList.remove("aberto");

    abrirFormulario.setAttribute(
        "aria-expanded",
        "false"
    );

    formExperiencia.reset();

    limparModoEdicao();

    mostrarMensagem("", "");
}

fecharFormulario.addEventListener(
    "click",
    async () => { if (await confirmarDescarte()) fecharAreaFormulario(); }
);

cancelarFormulario.addEventListener(
    "click",
    async () => { if (await confirmarDescarte()) fecharAreaFormulario(); }
);


/* =====================================================
   CONTROLE DO FORMULÁRIO
===================================================== */

function bloquearFormulario(bloquear) {

    salvandoExperiencia = bloquear;

    abrirFormulario.disabled = bloquear;
    fecharFormulario.disabled = bloquear;
    cancelarFormulario.disabled = bloquear;
    botaoEnviar.disabled = bloquear;

    campoDestino.disabled = bloquear;
    campoTitulo.disabled = bloquear;
    campoRelato.disabled = bloquear;
    campoGastoTotal.disabled = bloquear;
    campoAvaliacao.disabled = bloquear;

    formExperiencia.setAttribute(
        "aria-busy",
        String(bloquear)
    );
}


/* =====================================================
   ABRIR FORMULÁRIO PELO LINK
===================================================== */

function verificarLinkPublicacao() {

    const hash = window.location.hash;

    if (
        hash === "#publicar" ||
        hash === "#areaFormulario"
    ) {
        abrirAreaFormulario();
    }
}


/* =====================================================
   URL DOS FAVORITOS
===================================================== */

function obterUrlFavoritos() {

    return `${API_URL}/usuarios/${encodeURIComponent(usuario.id)}/favoritos`;
}


/* =====================================================
   CARREGAR FAVORITOS
===================================================== */

async function carregarFavoritosExperiencias() {

    if (!verificarSessao()) {
        return false;
    }

    if (consultaFavoritos) {
        return consultaFavoritos;
    }

    consultaFavoritos = (async () => {

        try {

            const favoritos = await requisitarAPI(
                obterUrlFavoritos()
            );

            if (!Array.isArray(favoritos)) {

                throw new Error(
                    "Resposta inválida ao consultar favoritos."
                );
            }

            if (!verificarSessao()) {
                return false;
            }

            favoritosExperiencias = new Set(
                favoritos
                    .filter(item =>
                        item.experiencia_id !== null &&
                        item.experiencia_id !== undefined
                    )
                    .map(item =>
                        String(item.experiencia_id)
                    )
            );

            favoritosCarregados = true;

            atualizarBotoesFavoritos();

            return true;

        } catch (erro) {

            console.error(
                "Erro ao carregar favoritos:",
                erro
            );

            favoritosCarregados = false;

            return false;

        } finally {

            consultaFavoritos = null;
        }

    })();

    return consultaFavoritos;
}


/* =====================================================
   VERIFICAR FAVORITO
===================================================== */

function experienciaEstaFavoritada(experienciaId) {

    return favoritosExperiencias.has(
        String(experienciaId)
    );
}


/* =====================================================
   ATUALIZAR BOTÃO DE FAVORITO
===================================================== */

function atualizarBotaoFavorito(
    botao,
    experienciaId
) {

    const favoritado =
        experienciaEstaFavoritada(experienciaId);

    const icone = botao.querySelector(
        ".icone-favorito-experiencia"
    );

    const texto = botao.querySelector(
        ".texto-favorito-experiencia"
    );

    botao.classList.toggle(
        "favoritado",
        favoritado
    );

    botao.setAttribute(
        "aria-pressed",
        String(favoritado)
    );

    botao.title = favoritado
        ? "Remover dos favoritos"
        : "Adicionar aos favoritos";

    if (icone) {

        icone.classList.toggle(
            "fa-solid",
            favoritado
        );

        icone.classList.toggle(
            "fa-regular",
            !favoritado
        );
    }

    if (texto) {

        texto.textContent = favoritado
            ? "Favoritado"
            : "Favoritar";
    }
}


/* =====================================================
   ATUALIZAR TODOS OS CORAÇÕES
===================================================== */

function atualizarBotoesFavoritos() {

    const botoes = listaExperiencias.querySelectorAll(
        ".botao-favoritar-experiencia"
    );

    botoes.forEach(botao => {

        atualizarBotaoFavorito(
            botao,
            botao.dataset.experienciaId
        );
    });
}


/* =====================================================
   MENSAGEM DOS FAVORITOS
===================================================== */

function mostrarMensagemFavorito(elemento, texto, tipo = "") {
    avisoExperiencia(texto, tipo || "info", elemento, "mensagem-favorito-experiencia");
}


/* =====================================================
   BLOQUEAR BOTÃO DE FAVORITO
===================================================== */

function bloquearBotaoFavorito(
    botao,
    bloquear
) {

    botao.disabled = bloquear;

    botao.classList.toggle(
        "carregando",
        bloquear
    );

    botao.setAttribute(
        "aria-busy",
        String(bloquear)
    );

    const texto = botao.querySelector(
        ".texto-favorito-experiencia"
    );

    if (bloquear && texto) {

        texto.textContent = "Aguarde...";
    }

    if (!bloquear) {

        atualizarBotaoFavorito(
            botao,
            botao.dataset.experienciaId
        );
    }
}


/* =====================================================
   ANIMAÇÃO DO CORAÇÃO
===================================================== */

function animarCoracao(botao) {

    if (obterComportamentoRolagem() === "auto") {
        return;
    }

    botao.classList.remove("animando");

    void botao.offsetWidth;

    botao.classList.add("animando");

    setTimeout(() => {

        botao.classList.remove("animando");

    }, 400);
}


/* =====================================================
   FAVORITAR OU DESFAVORITAR EXPERIÊNCIA
===================================================== */

async function alternarFavoritoExperiencia(
    experienciaId,
    botao,
    mensagem
) {

    if (!verificarSessao()) {
        return;
    }

    const id = String(experienciaId);

    if (
        favoritosEmProcessamento.has(id) ||
        experienciasEmExclusao.has(id) ||
        carregandoExperiencias ||
        salvandoExperiencia
    ) {
        return;
    }

    favoritosEmProcessamento.add(id);

    bloquearBotaoFavorito(botao, true);

    mostrarMensagemFavorito(mensagem, "", "");

    try {

        if (!favoritosCarregados) {

            const carregou =
                await carregarFavoritosExperiencias();

            if (!carregou) {

                throw new Error(
                    "Não foi possível consultar seus favoritos. Verifique a conexão."
                );
            }
        }

        if (!verificarSessao()) {
            return;
        }

        const estavaFavoritado =
            experienciaEstaFavoritada(id);

        if (estavaFavoritado) {

            await requisitarAPI(
                `${obterUrlFavoritos()}/${encodeURIComponent(id)}`,
                {
                    method: "DELETE"
                }
            );

            if (!verificarSessao()) {
                return;
            }

            favoritosExperiencias.delete(id);

            mostrarMensagemFavorito(
                mensagem,
                "Experiência removida dos favoritos!",
                "sucesso"
            );

        } else {

            await requisitarAPI(
                obterUrlFavoritos(),
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        experiencia_id: Number(id)
                    })
                }
            );

            if (!verificarSessao()) {
                return;
            }

            favoritosExperiencias.add(id);

            mostrarMensagemFavorito(
                mensagem,
                "Experiência adicionada aos favoritos!",
                "sucesso"
            );

            animarCoracao(botao);
        }

        atualizarBotaoFavorito(botao, id);

    } catch (erro) {

        console.error(
            "Erro ao atualizar favorito:",
            erro
        );

        favoritosCarregados = false;

        const sincronizado =
            await carregarFavoritosExperiencias();

        if (verificarSessao()) {

            mostrarMensagemFavorito(
                mensagem,

                sincronizado
                    ? "Não foi possível confirmar a alteração. Confira o coração e tente novamente."
                    : "Não foi possível atualizar os favoritos. Verifique a conexão e tente novamente.",

                "erro"
            );
        }

    } finally {

        favoritosEmProcessamento.delete(id);

        bloquearBotaoFavorito(
            botao,
            false
        );
    }
}


/* =====================================================
   COMENTÁRIOS - URL DA API
===================================================== */

function obterUrlComentarios(experienciaId) {

    return `${API_URL}/experiencias/${encodeURIComponent(experienciaId)}/comentarios`;
}


/* =====================================================
   COMENTÁRIOS - ATUALIZAR CONTADOR
===================================================== */

function atualizarContadorComentarios(
    botao,
    total
) {

    if (!botao) {
        return;
    }

    const contador = botao.querySelector(
        ".contador-comentarios"
    );

    const numero = Number(total);

    const totalValido =
        Number.isInteger(numero) && numero >= 0
            ? numero
            : 0;

    const texto = totalValido === 1
        ? "1 comentário"
        : `${totalValido} comentários`;

    if (contador) {

        contador.textContent = texto;
    }

    botao.dataset.totalComentarios =
        String(totalValido);

    botao.setAttribute(
        "aria-label",
        `Ver comentários: ${texto}`
    );
}


/* =====================================================
   COMENTÁRIOS - MENSAGENS
===================================================== */

function mostrarMensagemComentario(elemento, texto, tipo = "") {
    avisoExperiencia(texto, tipo || "info", elemento, "mensagem-comentario");
}


/* =====================================================
   COMENTÁRIOS - FORMATAR DATA
===================================================== */

function formatarDataComentario(data) {

    if (!data) {
        return "";
    }

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
        return "";
    }

    return dataConvertida.toLocaleString(
        "pt-BR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}


/* =====================================================
   COMENTÁRIOS - CRIAR CARD INDIVIDUAL
===================================================== */

function criarCardComentario(
    comentario,
    aoExcluir
) {

    let card;

    if (templateComentarioIndividual) {

        const fragmento =
            templateComentarioIndividual.content.cloneNode(true);

        card = fragmento.querySelector(
            ".card-comentario"
        );
    }

    /*
     * Estrutura alternativa caso o template
     * não esteja disponível.
     */

    if (!card) {

        card = document.createElement("article");

        card.className = "card-comentario";

        card.innerHTML = `
            <div class="avatar-comentario"></div>

            <div class="conteudo-comentario">

                <div class="topo-comentario">

                    <div class="informacoes-comentario">

                        <strong class="nome-autor-comentario"></strong>

                        <span class="data-comentario"></span>

                    </div>

                    <div class="acoes-comentario">

                        <button
                            type="button"
                            class="botao-excluir-comentario"
                            title="Excluir comentário"
                            aria-label="Excluir comentário"
                            hidden
                        >
                            <i
                                class="fa-solid fa-trash"
                                aria-hidden="true"
                            ></i>
                        </button>

                    </div>

                </div>

                <p class="texto-comentario"></p>

            </div>
        `;
    }

    card.dataset.comentarioId =
        String(comentario.id);

    const nome =
        comentario.nome_usuario || "Viajante";

    const avatar = card.querySelector(
        ".avatar-comentario"
    );

    const nomeAutor = card.querySelector(
        ".nome-autor-comentario"
    );

    const dataComentario = card.querySelector(
        ".data-comentario"
    );

    const textoComentario = card.querySelector(
        ".texto-comentario"
    );

    const botaoExcluir = card.querySelector(
        ".botao-excluir-comentario"
    );


    /* FOTO DO AUTOR */

    if (avatar) {

        configurarAvatar(
            avatar,
            nome,
            comentario.foto_perfil_usuario
        );
    }


    /* NOME DO AUTOR */

    if (nomeAutor) {

        nomeAutor.textContent = nome;
    }


    /* DATA DA PUBLICAÇÃO */

    if (dataComentario) {

        dataComentario.textContent =
            formatarDataComentario(
                comentario.data_comentario
            );
    }


    /* TEXTO DO COMENTÁRIO */

    if (textoComentario) {

        textoComentario.textContent =
            comentario.comentario || "";
    }


    /* VERIFICAR PROPRIETÁRIO */

    const comentarioDoUsuario =
        String(comentario.usuario_id) ===
        String(usuario.id);


    /* BOTÃO DE EXCLUSÃO */

    if (botaoExcluir) {

        botaoExcluir.hidden = !comentarioDoUsuario;

        if (comentarioDoUsuario) {

            botaoExcluir.addEventListener(
                "click",
                () => {

                    aoExcluir(
                        comentario,
                        botaoExcluir
                    );
                }
            );
        }
    }

    return card;
}


/* =====================================================
   COMENTÁRIOS - RENDERIZAR LISTA
===================================================== */

function renderizarComentarios(
    lista,
    comentarios,
    aoExcluir
) {

    lista.replaceChildren();

    if (comentarios.length === 0) {

        const estadoVazio =
            document.createElement("div");

        estadoVazio.className =
            "sem-comentarios vazio-comentarios";

        estadoVazio.innerHTML = `
            <i
                class="fa-regular fa-comments"
                aria-hidden="true"
            ></i>

            <p>Nenhum comentário ainda.</p>

            <small>
                Seja a primeira pessoa a comentar
                nesta experiência!
            </small>
        `;

        lista.appendChild(estadoVazio);

        return;
    }

    const fragmento =
        document.createDocumentFragment();

    comentarios.forEach(comentario => {

        const card = criarCardComentario(
            comentario,
            aoExcluir
        );

        fragmento.appendChild(card);
    });

    lista.appendChild(fragmento);
}


/* =====================================================
   COMENTÁRIOS - CONFIGURAR INTERAÇÕES
===================================================== */

function configurarComentarios(
    interacoes,
    experiencia
) {

    const experienciaId = String(experiencia.id);

    const botaoComentarios = interacoes.querySelector(
        ".botao-comentarios"
    );

    const areaComentarios = interacoes.querySelector(
        ".area-comentarios"
    );

    const botaoFechar = interacoes.querySelector(
        ".botao-fechar-comentarios"
    );

    const formComentario = interacoes.querySelector(
        ".form-comentario"
    );

    const campoComentario = interacoes.querySelector(
        ".campo-comentario"
    );

    const botaoEnviarComentario = interacoes.querySelector(
        ".botao-enviar-comentario"
    );

    const limiteComentario = interacoes.querySelector(
        ".limite-comentario"
    );

    const mensagemComentario = interacoes.querySelector(
        ".mensagem-comentario"
    );

    const listaComentarios = interacoes.querySelector(
        ".lista-comentarios"
    );

    const avatarAtual = interacoes.querySelector(
        ".avatar-comentario-atual"
    );

    if (
        !botaoComentarios ||
        !areaComentarios ||
        !formComentario ||
        !campoComentario ||
        !botaoEnviarComentario ||
        !listaComentarios
    ) {

        console.error(
            "A estrutura de comentários está incompleta."
        );

        if (botaoComentarios) {
            botaoComentarios.disabled = true;
        }

        return;
    }


    /* ESTADO DOS COMENTÁRIOS */

    let carregandoComentarios = false;
    let salvandoComentario = false;
    let comentariosAtuais = [];

    const comentariosEmExclusao = new Set();

    const textoOriginalEnviar =
        botaoEnviarComentario.innerHTML;


    /* IDENTIFICAÇÃO E ACESSIBILIDADE */

    areaComentarios.id =
        `comentarios-experiencia-${experienciaId}`;

    campoComentario.id =
        `campo-comentario-${experienciaId}`;

    campoComentario.maxLength = 1000;

    campoComentario.required = true;

    campoComentario.setAttribute(
        "aria-label",
        "Escreva seu comentário"
    );

    botaoComentarios.setAttribute(
        "aria-controls",
        areaComentarios.id
    );

    botaoComentarios.setAttribute(
        "aria-expanded",
        "false"
    );

    botaoComentarios.disabled = false;

    botaoComentarios.title =
        "Ver comentários da experiência";

    areaComentarios.hidden = true;

    listaComentarios.setAttribute(
        "aria-live",
        "polite"
    );

    if (mensagemComentario) {

        mensagemComentario.setAttribute(
            "aria-live",
            "polite"
        );
    }


    /* CONTADOR INICIAL */

    atualizarContadorComentarios(
        botaoComentarios,
        experiencia.total_comentarios ?? 0
    );


    /* AVATAR DO USUÁRIO LOGADO */

    if (avatarAtual) {

        const usuarioAtual =
            obterUsuarioLogado() || usuario;

        configurarAvatar(
            avatarAtual,
            usuarioAtual.nome,
            usuarioAtual.foto_perfil
        );
    }


    /* CONTADOR DE CARACTERES */

    function atualizarLimiteComentario() {

        if (!limiteComentario) {
            return;
        }

        const quantidade =
            campoComentario.value.length;

        limiteComentario.textContent =
            `${quantidade}/1000`;

        limiteComentario.classList.toggle(
            "limite-atingido",
            quantidade >= 1000
        );
    }

    campoComentario.addEventListener(
        "input",
        () => {
            campoComentario.removeAttribute("aria-invalid");
            atualizarLimiteComentario();
        }
    );

    atualizarLimiteComentario();


    /* BLOQUEAR FORMULÁRIO DE COMENTÁRIO */

    function bloquearComentario(bloquear) {

        salvandoComentario = bloquear;

        campoComentario.disabled = bloquear;

        botaoEnviarComentario.disabled = bloquear;

        formComentario.setAttribute(
            "aria-busy",
            String(bloquear)
        );

        if (bloquear) {

            botaoEnviarComentario.textContent =
                "Publicando...";

        } else {

            botaoEnviarComentario.innerHTML =
                textoOriginalEnviar;
        }
    }


    /* =================================================
       CARREGAR COMENTÁRIOS
    ================================================= */

    async function carregarComentarios() {

        if (
            !verificarSessao() ||
            carregandoComentarios
        ) {
            return false;
        }

        carregandoComentarios = true;

        listaComentarios.setAttribute(
            "aria-busy",
            "true"
        );

        listaComentarios.innerHTML = `
            <div class="carregando-comentarios">

                <i
                    class="fa-solid fa-spinner fa-spin"
                    aria-hidden="true"
                ></i>

                Carregando comentários...

            </div>
        `;

        try {

            const comentarios = await requisitarAPI(
                obterUrlComentarios(experienciaId)
            );

            if (!verificarSessao()) {
                return false;
            }

            if (!Array.isArray(comentarios)) {

                throw new Error(
                    "Resposta inválida ao carregar comentários."
                );
            }

            comentariosAtuais = comentarios;

            renderizarComentarios(
                listaComentarios,
                comentariosAtuais,
                excluirComentario
            );

            atualizarContadorComentarios(
                botaoComentarios,
                comentariosAtuais.length
            );

            return true;

        } catch (erro) {

            console.error(
                "Erro ao carregar comentários:",
                erro
            );

            listaComentarios.replaceChildren();

            const aviso =
                document.createElement("div");

            aviso.className =
                "erro-comentarios";

            const texto =
                document.createElement("p");

            texto.textContent =
                "Não foi possível carregar os comentários.";

            const tentarNovamente =
                document.createElement("button");

            tentarNovamente.type = "button";

            tentarNovamente.className =
                "botao-tentar-novamente";

            tentarNovamente.textContent =
                "Tentar novamente";

            tentarNovamente.addEventListener(
                "click",
                carregarComentarios
            );

            aviso.append(
                texto,
                tentarNovamente
            );

            listaComentarios.appendChild(aviso);

            return false;

        } finally {

            carregandoComentarios = false;

            listaComentarios.setAttribute(
                "aria-busy",
                "false"
            );
        }
    }


    /* =================================================
       ABRIR ÁREA DE COMENTÁRIOS
    ================================================= */

    async function abrirComentarios() {

        if (!verificarSessao()) {
            return;
        }

        areaComentarios.hidden = false;

        areaComentarios.classList.add("aberto");

        botaoComentarios.classList.add("ativo");

        botaoComentarios.setAttribute(
            "aria-expanded",
            "true"
        );

        mostrarMensagemComentario(
            mensagemComentario,
            "",
            ""
        );

        await carregarComentarios();
    }


    /* =================================================
       FECHAR ÁREA DE COMENTÁRIOS
    ================================================= */

    function fecharComentarios() {

        if (
            salvandoComentario ||
            comentariosEmExclusao.size > 0
        ) {
            return;
        }

        areaComentarios.hidden = true;

        areaComentarios.classList.remove("aberto");

        botaoComentarios.classList.remove("ativo");

        botaoComentarios.setAttribute(
            "aria-expanded",
            "false"
        );

        botaoComentarios.focus();
    }


    /* ALTERNAR ÁREA DE COMENTÁRIOS */

    botaoComentarios.addEventListener(
        "click",
        () => {

            if (areaComentarios.hidden) {

                abrirComentarios();

            } else {

                fecharComentarios();
            }
        }
    );

    if (botaoFechar) {

        botaoFechar.addEventListener(
            "click",
            fecharComentarios
        );
    }


    /* =================================================
       PUBLICAR COMENTÁRIO
    ================================================= */

    formComentario.noValidate = true;
    formComentario.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            if (
                !verificarSessao() ||
                salvandoComentario ||
                carregandoComentarios ||
                carregandoExperiencias ||
                salvandoExperiencia ||
                experienciasEmExclusao.size > 0 ||
                comentariosEmExclusao.size > 0
            ) {
                return;
            }

            const texto =
                campoComentario.value.trim();


            /* VALIDAR COMENTÁRIO */

            if (!texto) {
                campoComentario.setAttribute("aria-invalid", "true");

                mostrarMensagemComentario(
                    mensagemComentario,
                    "Escreva um comentário antes de publicar.",
                    "erro"
                );

                campoComentario.focus();

                return;
            }

            if (texto.length > 1000) {
                campoComentario.setAttribute("aria-invalid", "true");
                campoComentario.focus();

                mostrarMensagemComentario(
                    mensagemComentario,
                    "O comentário deve ter no máximo 1000 caracteres.",
                    "erro"
                );

                return;
            }

            comentariosEmProcessamento.add(
                experienciaId
            );

            bloquearComentario(true);

            mostrarMensagemComentario(
                mensagemComentario,
                "",
                ""
            );

            try {

                const resultado = await requisitarAPI(
                    `${obterUrlComentarios(experienciaId)}/${encodeURIComponent(usuario.id)}`,

                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            comentario: texto
                        })
                    }
                );

                if (!verificarSessao()) {
                    return;
                }


                /* LIMPAR CAMPO */

                campoComentario.value = "";

                atualizarLimiteComentario();


                /* ATUALIZAR CONTADOR */

                if (
                    resultado?.total_comentarios !== undefined
                ) {

                    atualizarContadorComentarios(
                        botaoComentarios,
                        resultado.total_comentarios
                    );
                }


                /* ATUALIZIZAR LISTAGEM */

                const carregou =
                    await carregarComentarios();

                mostrarMensagemComentario(
                    mensagemComentario,

                    carregou
                        ? "Comentário publicado com sucesso!"
                        : "Comentário publicado. Atualize a lista para visualizá-lo.",

                    carregou ? "sucesso" : "info"
                );

            } catch (erro) {

                console.error(
                    "Erro ao publicar comentário:",
                    erro
                );

                mostrarMensagemComentario(
                    mensagemComentario,

                    erro.message ||
                    "Não foi possível publicar o comentário.",

                    "erro"
                );

            } finally {

                comentariosEmProcessamento.delete(
                    experienciaId
                );

                bloquearComentario(false);
            }
        }
    );


    /* =================================================
       EXCLUIR COMENTÁRIO
    ================================================= */

    async function excluirComentario(
        comentario,
        botao
    ) {

        if (
            !verificarSessao() ||
            salvandoComentario ||
            carregandoComentarios ||
            carregandoExperiencias ||
            salvandoExperiencia ||
            experienciasEmExclusao.size > 0 ||
            comentariosEmExclusao.size > 0
        ) {
            return;
        }

        if (
            String(comentario.usuario_id) !==
            String(usuario.id)
        ) {
            return;
        }

        const comentarioId =
            String(comentario.id);

        const confirmar = await confirmarExperiencias("Excluir comentário?", "Este comentário será removido permanentemente.", "Excluir comentário");

        if (!confirmar || salvandoComentario || carregandoComentarios || carregandoExperiencias || salvandoExperiencia || experienciasEmExclusao.size || comentariosEmExclusao.size || !botao.isConnected) {
            return;
        }

        comentariosEmExclusao.add(
            comentarioId
        );

        comentariosEmProcessamento.add(
            experienciaId
        );

        botao.disabled = true;

        mostrarMensagemComentario(
            mensagemComentario,
            "",
            ""
        );

        try {

            const resultado = await requisitarAPI(
                `${API_URL}/comentarios/${encodeURIComponent(comentarioId)}?usuario_id=${encodeURIComponent(usuario.id)}`,

                {
                    method: "DELETE"
                }
            );

            if (!verificarSessao()) {
                return;
            }


            /* REMOVER COMENTÁRIO DA LISTA */

            comentariosAtuais =
                comentariosAtuais.filter(
                    item =>
                        String(item.id) !== comentarioId
                );

            renderizarComentarios(
                listaComentarios,
                comentariosAtuais,
                excluirComentario
            );


            /* ATUALIZAR CONTADOR */

            atualizarContadorComentarios(
                botaoComentarios,

                resultado?.total_comentarios ??
                comentariosAtuais.length
            );


            /* SINCRONIZAR COM O BANCO */

            const carregou =
                await carregarComentarios();

            mostrarMensagemComentario(
                mensagemComentario,

                carregou
                    ? "Comentário excluído com sucesso!"
                    : "Comentário excluído. Atualize a lista para conferir.",

                carregou ? "sucesso" : "info"
            );

        } catch (erro) {

            console.error(
                "Erro ao excluir comentário:",
                erro
            );

            mostrarMensagemComentario(
                mensagemComentario,

                erro.message ||
                "Não foi possível excluir o comentário.",

                "erro"
            );

        } finally {

            comentariosEmExclusao.delete(
                comentarioId
            );

            comentariosEmProcessamento.delete(
                experienciaId
            );

            botao.disabled = false;
        }
    }
}


/* =====================================================
   CONFIGURAR INTERAÇÕES DA EXPERIÊNCIA
===================================================== */

function configurarInteracoesExperiencia(
    card,
    experiencia
) {

    if (!templateComentarios) {

        console.error(
            "O template de interações não foi encontrado."
        );

        return;
    }

    const interacoes =
        templateComentarios.content.cloneNode(true);

    const botaoFavorito = interacoes.querySelector(
        ".botao-favoritar-experiencia"
    );

    const mensagemFavorito = interacoes.querySelector(
        ".mensagem-favorito-experiencia"
    );


    /* CONFIGURAR FAVORITOS */

    if (botaoFavorito) {

        botaoFavorito.dataset.experienciaId =
            String(experiencia.id);

        atualizarBotaoFavorito(
            botaoFavorito,
            experiencia.id
        );

        botaoFavorito.disabled = false;

        if (!favoritosCarregados) {

            if (mensagemFavorito) {
                mensagemFavorito.textContent = "Não foi possível consultar os favoritos. Clique no coração para tentar novamente.";
                mensagemFavorito.classList.add("erro");
            }
        }

        botaoFavorito.addEventListener(
            "click",
            () => {

                alternarFavoritoExperiencia(
                    experiencia.id,
                    botaoFavorito,
                    mensagemFavorito
                );
            }
        );
    }


    /* CONFIGURAR COMENTÁRIOS */

    configurarComentarios(
        interacoes,
        experiencia
    );


    /* ADICIONAR INTERAÇÕES AO CARD */

    card.appendChild(interacoes);
}


/* =====================================================
   CARREGAR EXPERIÊNCIAS
===================================================== */

async function carregarExperiencias() {

    if (
        !verificarSessao() ||
        carregandoExperiencias
    ) {
        return;
    }

    carregandoExperiencias = true;

    listaExperiencias.setAttribute(
        "aria-busy",
        "true"
    );

    try {

        listaExperiencias.innerHTML = `
            <div class="carregando">

                <i
                    class="fa-solid fa-spinner fa-spin"
                    aria-hidden="true"
                ></i>

                Carregando experiências...

            </div>
        `;

        const [experiencias] = await Promise.all([

            requisitarAPI(
                `${API_URL}/experiencias`
            ),

            carregarFavoritosExperiencias()
        ]);

        if (!verificarSessao()) {
            return;
        }

        if (!Array.isArray(experiencias)) {

            throw new Error(
                "Resposta inválida ao carregar experiências."
            );
        }

        listaExperiencias.innerHTML = "";

        atualizarContador(
            experiencias.length
        );

        if (experiencias.length === 0) {

            listaExperiencias.innerHTML = `
                <div class="vazio">

                    <i
                        class="fa-solid fa-plane"
                        aria-hidden="true"
                    ></i>

                    <h3>
                        Nenhuma experiência publicada
                    </h3>

                    <p>
                        Seja a primeira pessoa a compartilhar
                        uma história com a comunidade!
                    </p>

                </div>
            `;

            return;
        }

        const fragmento =
            document.createDocumentFragment();

        experiencias.forEach(experiencia => {

            const card =
                criarCardExperiencia(experiencia);

            fragmento.appendChild(card);
        });

        listaExperiencias.appendChild(fragmento);

        verificarLinkExperiencia();

    } catch (erro) {

        console.error(
            "Erro ao carregar experiências:",
            erro
        );

        contadorExperiencias.textContent =
            "Experiências indisponíveis";

        listaExperiencias.innerHTML = `
            <div class="erro-listagem">

                Não foi possível carregar as experiências.
                Verifique se o servidor está funcionando.

            </div>
        `;

    } finally {

        carregandoExperiencias = false;

        listaExperiencias.setAttribute(
            "aria-busy",
            "false"
        );
    }
}


/* =====================================================
   ABRIR EXPERIÊNCIA PELO LINK DO PERFIL
===================================================== */

let linkExperienciaVerificado = false;

function verificarLinkExperiencia() {

    if (linkExperienciaVerificado) {
        return;
    }

    const parametros = new URLSearchParams(
        window.location.search
    );

    const experienciaId =
        parametros.get("experiencia");

    if (!experienciaId) {
        return;
    }

    linkExperienciaVerificado = true;

    const cards = listaExperiencias.querySelectorAll(
        ".card-experiencia"
    );

    const card = Array.from(cards).find(
        elemento =>
            elemento.dataset.experienciaId ===
            experienciaId
    );

    if (card) {

        card.setAttribute(
            "tabindex",
            "-1"
        );

        card.focus({
            preventScroll: true
        });

        card.scrollIntoView({
            behavior: obterComportamentoRolagem(),
            block: "center"
        });
    }
}


/* =====================================================
   ATUALIZAR CONTADOR DE EXPERIÊNCIAS
===================================================== */

function atualizarContador(total) {

    contadorExperiencias.innerText =
        total === 1
            ? "1 experiência"
            : `${total} experiências`;
}


/* =====================================================
   PROTEGER TEXTOS
===================================================== */

function escaparHTML(texto) {

    return String(texto ?? "").replace(

        /[&<>"']/g,

        caractere => {

            const caracteres = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return caracteres[caractere];
        }
    );
}


/* =====================================================
   FORMATAR DATA
===================================================== */

function formatarData(data) {

    if (!data) {
        return "";
    }

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
        return "";
    }

    return dataConvertida.toLocaleDateString(
        "pt-BR"
    );
}


/* =====================================================
   FORMATAR GASTOS
===================================================== */

function formatarGasto(valor) {

    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {
        return null;
    }

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
        return null;
    }

    return numero.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );
}


/* =====================================================
   OBTER URL DA FOTO
===================================================== */

function obterUrlFoto(caminho) {

    if (!caminho) {
        return null;
    }

    try {

        const url = new URL(
            String(caminho),
            `${API_URL}/`
        );

        if (
            url.origin !== new URL(API_URL).origin ||
            !url.pathname.startsWith("/uploads/")
        ) {
            return null;
        }

        return url.href;

    } catch (erro) {

        return null;
    }
}


/* =====================================================
   CONFIGURAR AVATAR
===================================================== */

function configurarAvatar(
    elemento,
    nome,
    caminhoFoto
) {

    if (!elemento) {
        return;
    }

    const nomeUsuario =
        String(nome || "Viajante").trim() ||
        "Viajante";

    const inicial =
        nomeUsuario.charAt(0).toUpperCase();

    elemento.textContent = inicial;

    const urlFoto = obterUrlFoto(caminhoFoto);

    if (!urlFoto) {
        return;
    }

    const imagem = document.createElement("img");

    imagem.alt = `Foto de ${nomeUsuario}`;

    imagem.loading = "lazy";

    imagem.addEventListener(
        "error",
        () => {

            elemento.textContent = inicial;
        }
    );

    elemento.replaceChildren(imagem);

    imagem.src = urlFoto;
}


/* =====================================================
   CRIAR CARD DA EXPERIÊNCIA
===================================================== */

function criarCardExperiencia(experiencia) {

    const card = document.createElement("article");

    card.className = "card-experiencia";

    card.dataset.experienciaId =
        String(experiencia.id);

    const nomeUsuario =
        experiencia.nome_usuario || "Viajante";

    const destino = escaparHTML(
        experiencia.destino ||
        "Destino não informado"
    );

    const titulo = escaparHTML(
        experiencia.titulo || "Sem título"
    );

    const relato = escaparHTML(
        experiencia.relato || ""
    );

    const data = formatarData(
        experiencia.data_publicacao
    );

    const gasto = formatarGasto(
        experiencia.gasto_total
    );

    const nota = Number(
        experiencia.avaliacao
    );

    const avaliacao =
        Number.isInteger(nota) &&
        nota >= 1 &&
        nota <= 5
            ? nota
            : 0;

    const estrelas =
        "★".repeat(avaliacao) +
        "☆".repeat(5 - avaliacao);


    /* VERIFICAR PROPRIETÁRIO */

    const experienciaDoUsuario =
        String(experiencia.usuario_id) ===
        String(usuario.id);


    /* ESTRUTURA DO CARD */

    card.innerHTML = `
        <div class="card-topo">

            <div class="avatar-usuario"></div>

            <div class="informacoes-usuario">

                <h3>
                    ${escaparHTML(nomeUsuario)}
                </h3>

                <span>
                    ${escaparHTML(data)}
                </span>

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

                                <i
                                    class="fa-solid fa-pen"
                                    aria-hidden="true"
                                ></i>

                            </button>

                            <button
                                type="button"
                                class="botao-excluir-experiencia"
                                title="Excluir experiência"
                                aria-label="Excluir experiência"
                            >

                                <i
                                    class="fa-solid fa-trash"
                                    aria-hidden="true"
                                ></i>

                            </button>

                        </div>
                    `
                    : ""
            }

        </div>

        <p class="destino-card">

            <i
                class="fa-solid fa-location-dot"
                aria-hidden="true"
            ></i>

            ${destino}

        </p>

        <h2 class="titulo-card">
            ${titulo}
        </h2>

        <p class="relato-card">${relato}</p>

        ${
            gasto !== null || avaliacao > 0
                ? `
                    <div class="informacoes-card">

                        ${
                            gasto !== null
                                ? `
                                    <span>

                                        <i
                                            class="fa-solid fa-wallet"
                                            aria-hidden="true"
                                        ></i>

                                        ${escaparHTML(gasto)}

                                    </span>
                                `
                                : ""
                        }

                        ${
                            avaliacao > 0
                                ? `
                                    <span
                                        class="estrelas"
                                        role="img"
                                        aria-label="Avaliação de ${avaliacao} de 5 estrelas"
                                    >

                                        ${estrelas}

                                    </span>
                                `
                                : ""
                        }

                    </div>
                `
                : ""
        }
    `;


    /* FOTO DO AUTOR */

    configurarAvatar(
        card.querySelector(".avatar-usuario"),
        nomeUsuario,
        experiencia.foto_perfil_usuario
    );


    /* EVENTOS DE EDIÇÃO E EXCLUSÃO */

    if (experienciaDoUsuario) {

        const botaoEditar = card.querySelector(
            ".botao-editar-experiencia"
        );

        const botaoExcluir = card.querySelector(
            ".botao-excluir-experiencia"
        );

        botaoEditar.addEventListener(
            "click",
            () => {

                editarExperiencia(experiencia);
            }
        );

        botaoExcluir.addEventListener(
            "click",
            () => {

                excluirExperiencia(
                    experiencia.id,
                    botaoExcluir
                );
            }
        );
    }


    /* ADICIONAR FAVORITOS E COMENTÁRIOS */

    configurarInteracoesExperiencia(
        card,
        experiencia
    );

    return card;
}


/* =====================================================
   EDITAR EXPERIÊNCIA
===================================================== */

async function editarExperiencia(experiencia) {

    if (
        !verificarSessao() ||
        salvandoExperiencia ||
        experienciasEmExclusao.has(
            String(experiencia.id)
        )
    ) {
        return;
    }

    if (
        String(experiencia.usuario_id) !==
        String(usuario.id)
    ) {
        return;
    }

    if (!await confirmarDescarte() || !verificarSessao() || salvandoExperiencia || experienciasEmExclusao.has(String(experiencia.id))) return;
    experienciaEditandoId = experiencia.id;

    campoDestino.value =
        experiencia.destino || "";

    campoTitulo.value =
        experiencia.titulo || "";

    campoRelato.value =
        experiencia.relato || "";

    campoGastoTotal.value =
        experiencia.gasto_total ?? "";

    campoAvaliacao.value =
        experiencia.avaliacao ?? "";

    if (tituloFormulario) {

        tituloFormulario.innerText =
            "Editar experiência";
    }

    if (descricaoFormulario) {

        descricaoFormulario.innerText =
            "Atualize as informações da sua publicação.";
    }

    estadoInicialFormulario = estadoFormulario();
    botaoEnviar.innerText =
        "Salvar alterações";

    mostrarMensagem("", "");

    abrirAreaFormulario();
}


/* =====================================================
   EXCLUIR EXPERIÊNCIA
===================================================== */

async function excluirExperiencia(
    id,
    botao
) {

    if (!verificarSessao()) {
        return;
    }

    const experienciaId = String(id);

    if (
        salvandoExperiencia ||
        carregandoExperiencias ||
        experienciasEmExclusao.size > 0 ||
        favoritosEmProcessamento.size > 0 ||
        comentariosEmProcessamento.size > 0
    ) {

        avisoExperiencia("Aguarde a conclusão da operação atual.", "atencao");

        return;
    }

    const confirmar = await confirmarExperiencias("Excluir experiência?", "Esta publicação será excluída permanentemente. Essa ação não poderá ser desfeita.", "Excluir experiência");

    if (!confirmar || salvandoExperiencia || carregandoExperiencias || experienciasEmExclusao.size || favoritosEmProcessamento.size || comentariosEmProcessamento.size || (botao && !botao.isConnected)) {
        return;
    }

    experienciasEmExclusao.add(experienciaId);

    if (botao) {

        botao.disabled = true;
    }

    try {

        await requisitarAPI(
            `${API_URL}/experiencias/${encodeURIComponent(id)}?usuario_id=${encodeURIComponent(usuario.id)}`,

            {
                method: "DELETE"
            }
        );

        if (!verificarSessao()) {
            return;
        }

        favoritosExperiencias.delete(
            experienciaId
        );

        if (
            String(experienciaEditandoId) ===
            experienciaId
        ) {

            fecharAreaFormulario();
        }

        avisoExperiencia("Experiência excluída com sucesso!", "sucesso");

        await carregarExperiencias();

    } catch (erro) {

        console.error(
            "Erro ao excluir experiência:",
            erro
        );

        avisoExperiencia(erro.message || "Ocorreu um erro ao excluir a experiência.", "erro");

    } finally {

        experienciasEmExclusao.delete(
            experienciaId
        );

        if (botao) {

            botao.disabled = false;
        }
    }
}


/* =====================================================
   PUBLICAR OU ATUALIZAR EXPERIÊNCIA
===================================================== */

formExperiencia.noValidate = true;
formExperiencia.addEventListener(
    "submit",

    async event => {

        event.preventDefault();

        if (
            !verificarSessao() ||
            salvandoExperiencia
        ) {
            return;
        }

        if (
            carregandoExperiencias ||
            experienciasEmExclusao.size > 0 ||
            favoritosEmProcessamento.size > 0 ||
            comentariosEmProcessamento.size > 0
        ) {

            mostrarMensagem(
                "Aguarde a conclusão da operação atual.",
                "info"
            );

            return;
        }

        const camposPublicacao = [
            campoDestino,
            campoTitulo,
            campoRelato,
            campoGastoTotal,
            campoAvaliacao
        ];

        camposPublicacao.forEach(campo => {
            campo.removeAttribute("aria-invalid");
        });

        const invalido = camposPublicacao.find(campo =>
            campo.willValidate && !campo.validity.valid
        );

        if (invalido) {

            invalido.setAttribute("aria-invalid", "true");

            mostrarMensagem(
                invalido.validationMessage ||
                "Confira os campos obrigatórios.",
                "erro"
            );

            invalido.focus();

            return;

        }
        const destino =
            campoDestino.value.trim();

        const titulo =
            campoTitulo.value.trim();

        const relato =
            campoRelato.value.trim();

        const gastoTotal =
            campoGastoTotal.value;

        const avaliacao =
            campoAvaliacao.value;


        /* VALIDAR CAMPOS */

        if (!destino || !titulo || !relato) {

            const campoInvalido = !destino
                ? campoDestino
                : !titulo
                    ? campoTitulo
                    : campoRelato;

            campoInvalido.setAttribute("aria-invalid", "true");

            mostrarMensagem(
                "Preencha os campos obrigatórios.",
                "erro"
            );

            campoInvalido.focus();

            return;

        }

        if (
            destino.length > 100 ||
            titulo.length > 150
        ) {

            mostrarMensagem(
                "O destino ou o título ultrapassou o limite de caracteres.",
                "erro"
            );

            return;
        }

        if (
            gastoTotal !== "" &&
            (
                !Number.isFinite(Number(gastoTotal)) ||
                Number(gastoTotal) < 0 ||
                Number(gastoTotal) > 99999999.99
            )
        ) {

            mostrarMensagem(
                "Informe um valor de gasto válido.",
                "erro"
            );

            return;
        }

        if (
            avaliacao !== "" &&
            (
                !Number.isInteger(Number(avaliacao)) ||
                Number(avaliacao) < 1 ||
                Number(avaliacao) > 5
            )
        ) {

            mostrarMensagem(
                "A avaliação deve ser de 1 a 5 estrelas.",
                "erro"
            );

            return;
        }


        /* VERIFICAR MODO DE EDIÇÃO */

        const estaEditando =
            experienciaEditandoId !== null;

        const idEdicao =
            experienciaEditandoId;

        bloquearFormulario(true);

        botaoEnviar.innerText =
            estaEditando
                ? "Salvando..."
                : "Publicando...";

        mostrarMensagem("", "");

        let salvou = false;

        try {

            const dados = {

                destino: destino,

                titulo: titulo,

                relato: relato,

                gasto_total:
                    gastoTotal !== ""
                        ? Number(gastoTotal)
                        : null,

                avaliacao:
                    avaliacao !== ""
                        ? Number(avaliacao)
                        : null
            };

            const url = estaEditando

                ? `${API_URL}/experiencias/${encodeURIComponent(idEdicao)}?usuario_id=${encodeURIComponent(usuario.id)}`

                : `${API_URL}/usuarios/${encodeURIComponent(usuario.id)}/experiencias`;

            await requisitarAPI(
                url,

                {
                    method:
                        estaEditando
                            ? "PUT"
                            : "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(dados)
                }
            );

            if (!verificarSessao()) {
                return;
            }

            salvou = true;

            await carregarExperiencias();



        } catch (erro) {

            console.error(
                "Erro ao salvar experiência:",
                erro
            );

            mostrarMensagem(
                erro.message ||
                "Ocorreu um erro ao salvar sua experiência.",

                "erro"
            );

        } finally {

            bloquearFormulario(false);

            botaoEnviar.innerText =
                experienciaEditandoId !== null

                    ? "Salvar alterações"

                    : textoOriginalBotao;

            if (
                salvou &&
                verificarSessao()
            ) {

                fecharAreaFormulario();

                avisoExperiencia(
                    estaEditando
                        ? "Experiência atualizada com sucesso!"
                        : "Experiência publicada com sucesso!",
                    "sucesso"
                );

                const secao = document.querySelector(
                    ".secao-experiencias"
                );

                if (secao) {

                    secao.scrollIntoView({
                        behavior: obterComportamentoRolagem(),
                        block: "start"
                    });
                }
            }
        }
    }
);

/* LIMPAR VALIDAÇÃO DOS CAMPOS */

[
    campoDestino,
    campoTitulo,
    campoRelato,
    campoGastoTotal,
    campoAvaliacao
].forEach(campo => {

    campo.addEventListener("input", () => {

        campo.removeAttribute("aria-invalid");

    });

});

formExperiencia.addEventListener("reset", () => {

    [
        campoDestino,
        campoTitulo,
        campoRelato,
        campoGastoTotal,
        campoAvaliacao
    ].forEach(campo => {

        campo.removeAttribute("aria-invalid");

    });

});

/* =====================================================
   MENSAGENS DO FORMULÁRIO
===================================================== */

function mostrarMensagem(texto, tipo = "info") {
    avisoExperiencia(texto, tipo || "info");
}


/* =====================================================
   SINCRONIZAR SESSÃO ENTRE ABAS
===================================================== */

window.addEventListener(
    "storage",

    event => {

        if (
            event.key === "usuario" ||
            event.key === null
        ) {

            verificarSessao();
        }
    }
);


/* =====================================================
   ATUALIZAR AO VOLTAR PARA A PÁGINA
===================================================== */

window.addEventListener(
    "pageshow",

    async event => {

        if (!verificarSessao()) {
            return;
        }

        if (
            event.persisted &&
            favoritosEmProcessamento.size === 0 &&
            experienciasEmExclusao.size === 0 &&
            comentariosEmProcessamento.size === 0 &&
            !salvandoExperiencia
        ) {

            await carregarExperiencias();
        }
    }
);


/* =====================================================
   INICIAR PÁGINA
===================================================== */

if (verificarSessao()) {

    abrirFormulario.setAttribute(
        "aria-controls",
        "areaFormulario"
    );

    abrirFormulario.setAttribute(
        "aria-expanded",
        "false"
    );

    estadoInicialFormulario = estadoFormulario();
    verificarLinkPublicacao();

    carregarExperiencias();
}


/* =====================================================
   FIM - EXPERIÊNCIAS TRIPINSIGHT
===================================================== */
