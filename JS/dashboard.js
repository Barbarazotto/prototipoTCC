
/* =========================================================
   TRIPINSIGHT | DASHBOARD
========================================================= */


/* -------------------- CONFIGURAÇÕES -------------------- */

const API_URL = "http://127.0.0.1:8000";

const CHAVE_USUARIO = "usuario";
const CHAVE_PLANO = "planoViagem";


/* -------------------- USUÁRIO LOGADO -------------------- */

let usuario = null;

try {
    usuario = JSON.parse(localStorage.getItem(CHAVE_USUARIO));
} catch (erro) {
    console.error("Erro ao recuperar usuário:", erro);
}


/* -------------------- ELEMENTOS -------------------- */

const elementoNome = document.getElementById("nomeUsuario");
const elementoInicial = document.getElementById("inicialUsuario");
const elementoFoto = document.getElementById("fotoUsuario");

const elementoViagens = document.getElementById("totalViagens");
const elementoOrcamento = document.getElementById("orcamentoTotal");
const elementoFavoritos = document.getElementById("totalFavoritos");
const elementoExperiencias = document.getElementById("totalExperiencias");

const secaoViagens = document.getElementById("minhasViagens");

const planejarViagem = document.getElementById("planejarViagem");
const planejarViagemVazio = document.getElementById("planejarViagemVazio");


/* -------------------- VERIFICAR LOGIN -------------------- */

if (!usuario || !usuario.id) {

    window.location.href = "login.html";

} else {

    inicializarDashboard();

}


/* -------------------- INICIALIZAÇÃO -------------------- */

function inicializarDashboard() {

    mostrarUsuario();
    carregarDashboard();

    if (planejarViagem) {
        planejarViagem.addEventListener("click", abrirPlanejamento);
    }

    if (planejarViagemVazio) {
        planejarViagemVazio.addEventListener("click", abrirPlanejamento);
    }

}


/* -------------------- MOSTRAR USUÁRIO -------------------- */

function mostrarUsuario() {

    if (elementoNome) {
        elementoNome.textContent = usuario.nome || "Viajante";
    }

    if (elementoInicial) {

        elementoInicial.textContent = usuario.nome
            ? usuario.nome.charAt(0).toUpperCase()
            : "U";

        elementoInicial.style.display = "flex";

    }

    if (elementoFoto) {

        if (usuario.foto_perfil) {

            elementoFoto.src = `${API_URL}/${usuario.foto_perfil}`;
            elementoFoto.style.display = "block";

            if (elementoInicial) {
                elementoInicial.style.display = "none";
            }

            elementoFoto.onerror = function () {

                elementoFoto.style.display = "none";

                if (elementoInicial) {
                    elementoInicial.style.display = "flex";
                }

            };

        } else {

            elementoFoto.style.display = "none";

        }

    }

}


/* -------------------- RECUPERAR PLANEJAMENTOS -------------------- */

function obterPlanoViagem() {

    try {

        const dados = JSON.parse(
            localStorage.getItem(CHAVE_PLANO)
        );

        if (!Array.isArray(dados)) {
            return [];
        }

        // Mostra somente as viagens do usuário logado.
        // Registros antigos sem usuarioId são mantidos
        // para compatibilidade com os planejamentos anteriores.

        return dados.filter((viagem) => {

            if (!viagem || typeof viagem !== "object") {
                return false;
            }

            if (viagem.usuarioId === undefined || viagem.usuarioId === null) {
                return true;
            }

            return String(viagem.usuarioId) === String(usuario.id);

        });

    } catch (erro) {

        console.error("Erro ao recuperar planejamentos:", erro);
        return [];

    }

}


/* -------------------- FORMATAR MOEDA -------------------- */

function formatarMoeda(valor) {

    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


/* -------------------- OBTER ORÇAMENTO -------------------- */

function obterValorOrcamento(viagem) {

    const possiveisValores = [
        viagem.orcamento,
        viagem.orcamentoTotal,
        viagem.valor,
        viagem.valor_estimado,
        viagem.orcamentoMaximo
    ];

    for (const valor of possiveisValores) {

        if (typeof valor === "number" && Number.isFinite(valor)) {
            return valor;
        }

        if (typeof valor === "string" && valor.trim() !== "") {

            const convertido = Number(
                valor
                    .replace(/[R$\s]/g, "")
                    .replace(/\./g, "")
                    .replace(",", ".")
            );

            if (Number.isFinite(convertido)) {
                return convertido;
            }

        }

    }

    return 0;

}


/* -------------------- FORMATAR DATA -------------------- */

function formatarData(data) {

    if (!data) {
        return "";
    }

    const partes = data.split("-");

    if (partes.length !== 3) {
        return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;

}


/* -------------------- CARREGAR DASHBOARD -------------------- */

async function carregarDashboard() {

    const plano = obterPlanoViagem();

    atualizarIndicadoresPlano(plano);
    mostrarViagensPlanejadas(plano);

    await carregarEstatisticasAPI();

}


/* -------------------- INDICADORES -------------------- */

function atualizarIndicadoresPlano(plano) {

    const total = plano.length;

    const orcamentoTotal = plano.reduce(
        (soma, viagem) => soma + obterValorOrcamento(viagem),
        0
    );

    if (elementoViagens) {
        elementoViagens.textContent = total;
    }

    if (elementoOrcamento) {
        elementoOrcamento.textContent = formatarMoeda(orcamentoTotal);
    }

}


/* -------------------- ESTATÍSTICAS DA API -------------------- */

async function carregarEstatisticasAPI() {

    try {

        const resposta = await fetch(
            `${API_URL}/usuarios/${usuario.id}/dashboard`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as estatísticas.");
        }

        const dados = await resposta.json();

        if (elementoFavoritos) {
            elementoFavoritos.textContent = dados.favoritos ?? 0;
        }

        if (elementoExperiencias) {
            elementoExperiencias.textContent = dados.experiencias ?? 0;
        }

    } catch (erro) {

        console.error("Erro ao carregar estatísticas:", erro);

        if (elementoFavoritos) {
            elementoFavoritos.textContent = "0";
        }

        if (elementoExperiencias) {
            elementoExperiencias.textContent = "0";
        }

    }

}


/* -------------------- MOSTRAR ESTADO VAZIO -------------------- */

function mostrarEstadoVazio(container) {

    const estadoVazio = secaoViagens.querySelector(".estado-vazio");

    if (container) {
        container.remove();
    }

    if (estadoVazio) {
        estadoVazio.style.display = "flex";
    }

}


/* -------------------- MOSTRAR VIAGENS -------------------- */

function mostrarViagensPlanejadas(plano) {

    if (!secaoViagens) return;

    let container = document.getElementById("listaViagensDashboard");

    if (plano.length === 0) {

        mostrarEstadoVazio(container);
        return;

    }

    const estadoVazio = secaoViagens.querySelector(".estado-vazio");

    if (estadoVazio) {
        estadoVazio.style.display = "none";
    }

    if (!container) {

        container = document.createElement("div");

        container.id = "listaViagensDashboard";
        container.className = "viagens-grid";

        const cabecalho = secaoViagens.querySelector(".secao-cabecalho");

        if (cabecalho) {
            cabecalho.insertAdjacentElement("afterend", container);
        } else {
            secaoViagens.appendChild(container);
        }

    }

    container.innerHTML = "";

    plano.forEach((viagem) => {

        const card = document.createElement("article");
        card.className = "viagem-card";

        /* IMAGEM */

        const imagem = document.createElement("img");

        imagem.className = "viagem-imagem";
        imagem.alt = viagem.nome || viagem.destino || "Destino planejado";

        imagem.src = viagem.imagem || "../image/destinos/gramado.jpg";

        imagem.onerror = function () {
            imagem.src = "../image/destinos/gramado.jpg";
        };


        /* CONTEÚDO */

        const conteudo = document.createElement("div");
        conteudo.className = "viagem-conteudo";


        /* DESTINO */

        const titulo = document.createElement("h3");

        titulo.textContent =
            viagem.nome || viagem.destino || "Destino sem nome";


        /* ORIGEM */

        const origem = document.createElement("p");

        if (viagem.cidadeOrigem) {
            origem.textContent = `Saindo de ${viagem.cidadeOrigem}`;
        } else {
            origem.textContent = "Viagem planejada";
        }


        /* DATAS */

        const datas = document.createElement("p");

        if (viagem.dataIda && viagem.dataVolta) {

            datas.textContent =
                `${formatarData(viagem.dataIda)} até ${formatarData(viagem.dataVolta)}`;

        } else {

            datas.textContent = "Datas não informadas";

        }


        /* VIAJANTES */

        const viajantes = document.createElement("p");

        if (viagem.quantidadeViajantes) {

            const quantidade = viagem.quantidadeViajantes;

            viajantes.textContent =
                `${quantidade} ${quantidade === 1 ? "viajante" : "viajantes"}`;

        } else {

            viajantes.textContent = "";

        }


        /* ORÇAMENTO */

        const orcamento = document.createElement("span");

        orcamento.className = "viagem-orcamento";

        const valor = obterValorOrcamento(viagem);

        if (valor > 0) {

            orcamento.textContent =
                `Orçamento: ${formatarMoeda(valor)}`;

        } else {

            orcamento.textContent =
                "Orçamento ainda não definido";

        }


        /* ESTILO */

        const estilo = document.createElement("p");

        estilo.textContent = viagem.estiloViagem
            ? `Estilo: ${viagem.estiloViagem}`
            : "";


        /* LINK DO DESTINO */

        const botao = document.createElement("a");

        botao.className = "viagem-link";
        botao.textContent = "Ver destino";

        const identificador =
            viagem.slug || viagem.destino || viagem.nome || "";

        if (identificador && viagem.slug) {

            botao.href =
                `destino-detalhe.html?destino=${encodeURIComponent(identificador)}`;

        } else if (identificador && viagem.destino !== "Outro") {

            botao.href =
                `destino-detalhe.html?destino=${encodeURIComponent(identificador)}`;

        } else {

            botao.href = "destinos.html";
            botao.textContent = "Explorar destinos";

        }


        /* MONTAR CARTÃO */

        conteudo.appendChild(titulo);
        conteudo.appendChild(origem);
        conteudo.appendChild(datas);

        if (viajantes.textContent) {
            conteudo.appendChild(viajantes);
        }

        if (estilo.textContent) {
            conteudo.appendChild(estilo);
        }

        conteudo.appendChild(orcamento);
        conteudo.appendChild(botao);

        card.appendChild(imagem);
        card.appendChild(conteudo);

        container.appendChild(card);

    });

}


/* -------------------- ABRIR PLANEJAMENTO -------------------- */

function abrirPlanejamento() {

    window.location.href = "planejamento.html";

}


/* -------------------- ATUALIZAR AO VOLTAR À PÁGINA -------------------- */

window.addEventListener("pageshow", function () {

    if (!usuario || !usuario.id) return;

    const plano = obterPlanoViagem();

    atualizarIndicadoresPlano(plano);
    mostrarViagensPlanejadas(plano);

});


/* -------------------- SAIR DA CONTA -------------------- */

function sair() {

    localStorage.removeItem(CHAVE_USUARIO);

    window.location.href = "login.html";

}


