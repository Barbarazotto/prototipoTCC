
/* =====================================================
   CONFIGURAÇÕES GERAIS
===================================================== */

(() => {

    "use strict";

    const API_URL = window.TripAuth.API_URL;

    const $ = id => document.getElementById(id);

    function obterUsuarioLogado() {
        try {
            const dados = JSON.parse(
                localStorage.getItem("usuario")
            );

            return dados && dados.id ? dados : null;

        } catch {
            return null;
        }
    }

    const usuario = obterUsuarioLogado();

    if (!usuario) {
        window.location.replace("login.html");
        return;
    }

    const URL_USUARIO =
        `${API_URL}/usuarios/${encodeURIComponent(usuario.id)}`;


    /* =====================================================
       ELEMENTOS DO PERFIL
    ===================================================== */

    const modalEdicao = $("modalEdicao");
    const abrirEdicao = $("abrirEdicao");
    const fecharEdicao = $("fecharEdicao");
    const cancelarEdicao = $("cancelarEdicao");

    const nomeEdicao = $("nomeEdicao");
    const emailEdicao = $("emailEdicao");

    const fotoPerfil = $("fotoPerfil");
    const previewFoto = $("previewFoto");
    const inicialEdicao = $("inicialEdicao");

    const removerFoto = $("removerFoto");
    const salvarEdicao = $("salvarEdicao");

    const mensagemEdicao = $("mensagemEdicao");

    const fotoUsuario = $("fotoUsuario");
    const inicialUsuario = $("inicialUsuario");

    const nomeUsuario = $("nomeUsuario");
    const emailUsuario = $("emailUsuario");

    const nomePerfil = $("nomePerfil");
    const emailPerfil = $("emailPerfil");


    /* =====================================================
       CONTROLE DE ESTADO
    ===================================================== */

    let fotoDeveSerRemovida = false;
    let salvandoPerfil = false;
    let urlPreview = null;

    let abaAtual = "perfil";
    let filtroAtual = "todos";

    let destinosFavoritos = [];
    let experienciasFavoritas = [];
    let minhasExperiencias = [];
    let minhasAvaliacoes = [];

    let destinosCarregados = false;
    let favoritosCarregados = false;
    let experienciasCarregadas = false;
    let avaliacoesCarregadas = false;

    let carregandoFavoritos = false;
    let carregandoExperiencias = false;
    let carregandoAvaliacoes = false;

    let alterandoListas = false;
    let alterandoAvaliacoes = false;

    let avaliacaoEditandoId = null;

    let versaoEstatisticas = 0;


    /* =====================================================
       CATÁLOGO DE DESTINOS
    ===================================================== */

    const destinos = {

        "gramado": {
            nome: "Gramado",
            estado: "Rio Grande do Sul",
            descricao:
                "Conheça o charme da Serra Gaúcha, sua gastronomia e arquitetura."
        },

        "porto-de-galinhas": {
            nome: "Porto de Galinhas",
            estado: "Pernambuco",
            descricao:
                "Descubra praias de águas cristalinas e piscinas naturais."
        },

        "salvador": {
            nome: "Salvador",
            estado: "Bahia",
            descricao:
                "Explore a cultura, a história e as belezas do litoral baiano."
        },

        "rio-de-janeiro": {
            nome: "Rio de Janeiro",
            estado: "Rio de Janeiro",
            descricao:
                "Conheça praias, montanhas e pontos turísticos da Cidade Maravilhosa."
        },

        "foz-do-iguacu": {
            nome: "Foz do Iguaçu",
            estado: "Paraná",
            descricao:
                "Visite as Cataratas do Iguaçu e descubra paisagens incríveis."
        },

        "maragogi": {
            nome: "Maragogi",
            estado: "Alagoas",
            descricao:
                "Aproveite praias paradisíacas e piscinas naturais."
        },

        "lencois-maranhenses": {
            nome: "Lençóis Maranhenses",
            estado: "Maranhão",
            descricao:
                "Explore dunas de areia branca e lagoas naturais."
        },

        "bonito": {
            nome: "Bonito",
            estado: "Mato Grosso do Sul",
            descricao:
                "Conheça rios cristalinos, cachoeiras e atrações de ecoturismo."
        },

        "campos-do-jordao": {
            nome: "Campos do Jordão",
            estado: "São Paulo",
            descricao:
                "Desfrute do clima de montanha, da gastronomia e das paisagens da serra."
        },
        "sao-paulo": {"nome": "São Paulo", "estado": "São Paulo", "descricao": "Museus, gastronomia e vida cultural."},
        "florianopolis": {"nome": "Florianópolis", "estado": "Santa Catarina", "descricao": "Praias, trilhas e lagoas."},
        "fortaleza": {"nome": "Fortaleza", "estado": "Ceará", "descricao": "Orla, cultura e passeios pelo litoral."},
        "natal": {"nome": "Natal", "estado": "Rio Grande do Norte", "descricao": "Dunas, praias e paisagens costeiras."},
        "recife-e-olinda": {"nome": "Recife e Olinda", "estado": "Pernambuco", "descricao": "História, arquitetura e manifestações culturais."},
        "brasilia": {"nome": "Brasília", "estado": "Distrito Federal", "descricao": "Arquitetura modernista e espaços culturais."},
        "buzios": {"nome": "Búzios", "estado": "Rio de Janeiro", "descricao": "Praias e passeios pela península."},
        "manaus": {"nome": "Manaus", "estado": "Amazonas", "descricao": "Cultura amazônica e natureza."}
    };


    /* =====================================================
       VERIFICAR SESSÃO
    ===================================================== */

    function verificarSessao() {

        const atual = obterUsuarioLogado();

        if (
            !atual ||
            String(atual.id) !== String(usuario.id)
        ) {
            window.location.replace("login.html");
            return false;
        }

        return true;

    }


    /* =====================================================
       REQUISIÇÕES PARA O BACKEND
    ===================================================== */

    async function requisitarAPI(url, opcoes = {}) {

        if (!verificarSessao()) {
            throw new Error("Sua sessão foi encerrada.");
        }

        const resposta = await window.TripAuth.apiFetch(url, {
            cache: "no-store",
            ...opcoes
        });

        const resultado = await resposta.json()
            .catch(() => null);

        if (!verificarSessao()) {
            throw new Error("Sua sessão foi encerrada.");
        }

        if (!resposta.ok) {

            let mensagem =
                "Não foi possível concluir a operação.";

            if (typeof resultado?.detail === "string") {

                mensagem = resultado.detail;

            } else if (Array.isArray(resultado?.detail)) {

                mensagem = resultado.detail
                    .map(item => item.msg)
                    .filter(Boolean)
                    .join(" ") || mensagem;

            }

            throw new Error(mensagem);

        }

        return resultado;

    }


    /* =====================================================
       FUNÇÕES AUXILIARES
    ===================================================== */

    function formatarData(data) {

        if (!data) {
            return "Data não informada";
        }

        const dataFormatada = new Date(data);

        if (Number.isNaN(dataFormatada.getTime())) {
            return "Data não informada";
        }

        return dataFormatada.toLocaleDateString("pt-BR");

    }


    function formatarGasto(valor) {

        if (
            valor === null ||
            valor === undefined ||
            valor === ""
        ) {
            return "Gasto não informado";
        }

        const numero = Number(valor);

        if (!Number.isFinite(numero)) {
            return "Gasto não informado";
        }

        return numero.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    }


    function preencherEstrelas(elemento, avaliacao) {

        if (!elemento) return;

        const nota = Number(avaliacao);

        if (
            !Number.isInteger(nota) ||
            nota < 1 ||
            nota > 5
        ) {

            elemento.textContent = "Sem avaliação";

            elemento.setAttribute(
                "aria-label",
                "Sem avaliação"
            );

            return;

        }

        elemento.textContent =
            "★".repeat(nota) +
            "☆".repeat(5 - nota);

        elemento.setAttribute(
            "aria-label",
            `${nota} de 5 estrelas`
        );

    }


    function obterUrlFoto(caminho) {

        if (!caminho) return null;

        try {

            const url = new URL(caminho, `${API_URL}/`);

            if (
                url.origin !== new URL(API_URL).origin ||
                !url.pathname.startsWith("/uploads/")
            ) {
                return null;
            }

            return url.href;

        } catch {

            return null;

        }

    }


    let removerAvisoPerfil = null;

    function mostrarMensagem(elemento, texto, tipo = "info") {

        if (typeof removerAvisoPerfil === "function") {
            removerAvisoPerfil();
            removerAvisoPerfil = null;
        }

        const tipos = {
            sucesso: "sucesso",
            erro: "erro",
            info: "info",
            alerta: "atencao",
            atencao: "atencao"
        };

        const tipoAviso = tipos[tipo] || "info";

        if (elemento) {

            elemento.textContent = "";

            elemento.classList.remove(
                "sucesso",
                "erro",
                "info",
                "alerta",
                "atencao"
            );

        }

        if (!texto) return;

        const dentroModal =
            elemento &&
            modalEdicao.classList.contains("aberto") &&
            modalEdicao.contains(elemento);

        if (
            typeof window.TripAvisos?.mostrar === "function" &&
            tipoAviso !== "info" &&
            !dentroModal
        ) {

            removerAvisoPerfil =
                window.TripAvisos.mostrar(texto, {
                    tipo: tipoAviso
                });

            return;

        }

        if (elemento) {

            elemento.textContent = texto;

            elemento.classList.add(tipoAviso);

        }

    }

    let confirmacaoPerfilAberta = false;

    async function confirmarNoPerfil(
        titulo,
        mensagem,
        textoConfirmar = "Confirmar",
        perigoso = false
    ) {

        if (confirmacaoPerfilAberta) return false;

        if (!verificarSessao()) return false;

        if (!window.TripAvisos) {

            console.error(
                "O arquivo avisos.js não foi carregado."
            );

            return false;

        }

        confirmacaoPerfilAberta = true;

        try {

            const confirmou = await window.TripAvisos.confirmar({

                titulo: titulo,
                mensagem: mensagem,
                textoCancelar: "Cancelar",
                textoConfirmar: textoConfirmar,
                perigoso: perigoso

            });

            return confirmou && verificarSessao();

        } catch (erro) {

            console.error(
                "Erro ao abrir confirmação:",
                erro
            );

            return false;

        } finally {

            confirmacaoPerfilAberta = false;

        }

    }

    function definirContador(id, valor) {

        const elemento = $(id);

        if (elemento) {

            elemento.textContent =
                valor === null || valor === undefined
                    ? "--"
                    : String(valor);

        }

    }


    function obterLinkExperiencia(id) {

        return `experiencias.html?experiencia=${encodeURIComponent(id)}`;

    }


    function obterLinkDestino(slug) {

        return `destino-detalhe.html?destino=${encodeURIComponent(slug)}`;

    }


    function obterDestino(slug) {

        if (
            Object.prototype.hasOwnProperty.call(
                destinos,
                slug
            )
        ) {
            return destinos[slug];
        }

        return {
            nome: slug || "Destino",
            estado: "Brasil",
            descricao: "Conheça este destino."
        };

    }


    function criarElemento(tag, classe, texto) {

        const elemento = document.createElement(tag);

        if (classe) {
            elemento.className = classe;
        }

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;

    }


    function criarBotao(classe, texto) {

        const botao = criarElemento(
            "button",
            classe,
            texto
        );

        botao.type = "button";

        return botao;

    }


    /* =====================================================
       ESTADOS DE CARREGAMENTO
    ===================================================== */

    function mostrarCarregamento(container, texto) {

        if (!container) return;

        const estado = criarElemento(
            "div",
            "estado-perfil"
        );

        const icone = criarElemento(
            "i",
            "fa-solid fa-spinner fa-spin"
        );

        icone.setAttribute("aria-hidden", "true");

        const mensagem = criarElemento(
            "p",
            "",
            texto
        );

        estado.append(icone, mensagem);

        container.replaceChildren(estado);

    }


    function mostrarErroLista(
        container,
        texto,
        tentarNovamente
    ) {

        if (!container) return;

        const estado = criarElemento(
            "div",
            "estado-perfil erro"
        );

        const icone = criarElemento(
            "i",
            "fa-solid fa-triangle-exclamation"
        );

        icone.setAttribute("aria-hidden", "true");

        const mensagem = criarElemento(
            "p",
            "",
            texto
        );

        const botao = criarBotao(
            "botao-secundario-perfil",
            "Tentar novamente"
        );

        botao.addEventListener(
            "click",
            tentarNovamente
        );

        estado.append(icone, mensagem, botao);

        container.replaceChildren(estado);

    }


    function mostrarEstadoVazio(
        container,
        titulo,
        descricao,
        textoLink,
        link,
        icone
    ) {

        if (!container) return;

        const template = $("templateEstadoVazioPerfil");

        const fragmento =
            template.content.cloneNode(true);

        fragmento.querySelector(
            ".titulo-estado-vazio"
        ).textContent = titulo;

        fragmento.querySelector(
            ".descricao-estado-vazio"
        ).textContent = descricao;

        const botao = fragmento.querySelector(
            ".link-estado-vazio"
        );

        botao.textContent = textoLink;
        botao.href = link;

        fragmento.querySelector(
            ".icone-estado-vazio i"
        ).className = icone;

        container.replaceChildren(fragmento);

    }


    /* =====================================================
       MOSTRAR DADOS DO USUÁRIO
    ===================================================== */

    function configurarFoto(img, inicial, caminho, nome) {

        inicial.textContent =
            (nome || "Usuário").charAt(0).toUpperCase();

        img.style.display = "none";
        inicial.style.display = "block";

        img.removeAttribute("src");

        const url = obterUrlFoto(caminho);

        if (!url) return;

        img.onload = () => {

            img.style.display = "block";
            inicial.style.display = "none";

        };

        img.onerror = () => {

            img.style.display = "none";
            inicial.style.display = "block";

        };

        img.src = url;

    }


    function mostrarDadosUsuario() {

        nomeUsuario.textContent =
            usuario.nome || "Usuário";

        emailUsuario.textContent =
            usuario.email || "";

        nomePerfil.textContent =
            usuario.nome || "Usuário";

        emailPerfil.textContent =
            usuario.email || "";

        configurarFoto(
            fotoUsuario,
            inicialUsuario,
            usuario.foto_perfil,
            usuario.nome
        );

    }


    function atualizarUsuarioLocal() {

        if (!verificarSessao()) return;

        localStorage.setItem(
            "usuario",
            JSON.stringify(usuario)
        );

        mostrarDadosUsuario();

        if (
            typeof window.atualizarHeaderTripInsight === "function"
        ) {
            window.atualizarHeaderTripInsight();
        }

    }


    /* =====================================================
       NAVEGAÇÃO ENTRE ABAS
    ===================================================== */

    const abas = {

        perfil: {
            id: "abaPerfil",
            titulo: "Meu perfil"
        },

        experiencias: {
            id: "abaExperiencias",
            titulo: "Minhas experiências"
        },

        favoritos: {
            id: "abaFavoritos",
            titulo: "Meus favoritos"
        },

        avaliacoes: {
            id: "abaAvaliacoes",
            titulo: "Minhas avaliações"
        },

        configuracoes: {
            id: "abaConfiguracoes",
            titulo: "Configurações"
        }

    };


    function abrirAba(nome, atualizarHash = true) {

        if (
            !Object.prototype.hasOwnProperty.call(abas, nome) ||
            !verificarSessao()
        ) {
            return;
        }

        abaAtual = nome;

        Object.entries(abas).forEach(([chave, aba]) => {

            const elemento = $(aba.id);

            if (elemento) {
                elemento.hidden = chave !== nome;
            }

        });

        document.querySelectorAll(
            ".menu-perfil [data-aba]"
        ).forEach(botao => {

            const ativo = botao.dataset.aba === nome;

            botao.classList.toggle("ativo", ativo);

            if (ativo) {
                botao.setAttribute("aria-current", "true");
            } else {
                botao.removeAttribute("aria-current");
            }

        });

        $("tituloPaginaPerfil").textContent =
            abas[nome].titulo;

        $("caminhoPerfil").textContent =
            nome === "perfil"
                ? "Início / Perfil"
                : `Início / Perfil / ${abas[nome].titulo}`;

        document.title =
            `${abas[nome].titulo} | TripInsight`;

        if (atualizarHash) {

            history.replaceState(
                null,
                "",
                `#${nome}`
            );

        }

        if (nome === "favoritos") {
            carregarFavoritos();
        }

        if (nome === "experiencias") {
            carregarMinhasExperiencias();
        }

        if (nome === "avaliacoes") {
            carregarMinhasAvaliacoes();
        }

        if (nome === "perfil") {

            carregarEstatisticas();
            carregarMinhasExperiencias();

        }

    }


    document.querySelectorAll(
        ".menu-perfil [data-aba]"
    ).forEach(botao => {

        botao.addEventListener("click", () => {
            abrirAba(botao.dataset.aba);
        });

    });


    document.querySelectorAll(
        "[data-abrir-aba]"
    ).forEach(botao => {

        botao.addEventListener("click", () => {
            abrirAba(botao.dataset.abrirAba);
        });

    });


    window.addEventListener("hashchange", () => {

        const nome = location.hash.substring(1);

        abrirAba(
            Object.prototype.hasOwnProperty.call(abas, nome)
                ? nome
                : "perfil",
            false
        );

    });


    /* =====================================================
       ESTATÍSTICAS DO PERFIL
    ===================================================== */

    async function carregarEstatisticas() {

        const versao = ++versaoEstatisticas;

        try {

            const dados = await requisitarAPI(
                `${URL_USUARIO}/dashboard`
            );

            if (versao !== versaoEstatisticas) return;

            definirContador(
                "totalExperienciasPerfil",
                dados.experiencias
            );

            definirContador(
                "totalFavoritosPerfil",
                dados.favoritos
            );

            definirContador(
                "totalViagensPerfil",
                dados.viagens
            );

            definirContador(
                "totalAvaliacoesPerfil",
                dados.avaliacoes
            );

        } catch (erro) {

            console.error(
                "Erro ao carregar estatísticas:",
                erro
            );

        }

    }


    function atualizarContadoresFavoritos() {

        definirContador(
            "totalDestinosFavoritos",
            destinosCarregados
                ? destinosFavoritos.length
                : null
        );

        definirContador(
            "totalExperienciasFavoritas",
            favoritosCarregados
                ? experienciasFavoritas.length
                : null
        );

        if (
            destinosCarregados &&
            favoritosCarregados
        ) {

            definirContador(
                "totalFavoritosPerfil",
                destinosFavoritos.length +
                experienciasFavoritas.length
            );

        }

    }


    /* =====================================================
       CARREGAR FAVORITOS
    ===================================================== */

    async function carregarFavoritos() {

        if (
            carregandoFavoritos ||
            alterandoListas ||
            !verificarSessao()
        ) {
            return;
        }

        carregandoFavoritos = true;

        const listaDestinos =
            $("listaDestinosFavoritos");

        const listaExperiencias =
            $("listaExperienciasFavoritas");

        mostrarCarregamento(
            listaDestinos,
            "Carregando seus destinos favoritos..."
        );

        mostrarCarregamento(
            listaExperiencias,
            "Carregando suas experiências favoritas..."
        );

        try {

            const resultados = await Promise.allSettled([

                requisitarAPI(
                    `${URL_USUARIO}/favoritos-destinos`
                ),

                requisitarAPI(
                    `${URL_USUARIO}/favoritos`
                )

            ]);

            const resultadoDestinos = resultados[0];
            const resultadoExperiencias = resultados[1];

            if (
                resultadoDestinos.status === "fulfilled" &&
                Array.isArray(resultadoDestinos.value)
            ) {

                destinosFavoritos = resultadoDestinos.value;
                destinosCarregados = true;

                renderizarDestinosFavoritos();

            } else {

                destinosCarregados = false;

                mostrarErroLista(
                    listaDestinos,
                    "Não foi possível carregar seus destinos favoritos.",
                    carregarFavoritos
                );

            }

            if (
                resultadoExperiencias.status === "fulfilled" &&
                Array.isArray(resultadoExperiencias.value)
            ) {

                experienciasFavoritas =
                    resultadoExperiencias.value;

                favoritosCarregados = true;

                renderizarExperienciasFavoritas();

            } else {

                favoritosCarregados = false;

                mostrarErroLista(
                    listaExperiencias,
                    "Não foi possível carregar suas experiências favoritas.",
                    carregarFavoritos
                );

            }

            atualizarContadoresFavoritos();

        } finally {

            carregandoFavoritos = false;

        }

    }


    /* =====================================================
       DESTINOS FAVORITOS
    ===================================================== */

    function renderizarDestinosFavoritos() {

        const container = $("listaDestinosFavoritos");

        if (!destinosFavoritos.length) {

            mostrarEstadoVazio(
                container,
                "Nenhum destino favorito",
                "Salve os destinos que deseja conhecer e encontre todos eles aqui.",
                "Explorar destinos",
                "destinos.html",
                "fa-regular fa-heart"
            );

            return;

        }

        const fragmento =
            document.createDocumentFragment();

        destinosFavoritos.forEach(favorito => {

            fragmento.append(
                criarCardDestinoFavorito(favorito)
            );

        });

        container.replaceChildren(fragmento);

    }


    function criarCardDestinoFavorito(favorito) {

        const slug = favorito.destino_slug;

        const destinoConhecido =
            Object.prototype.hasOwnProperty.call(
                destinos,
                slug
            );

        const destino = obterDestino(slug);

        const fragmento = $("templateDestinoFavorito")
            .content.cloneNode(true);

        const card = fragmento.querySelector(
            ".card-destino-favorito"
        );

        const imagem = card.querySelector(
            ".foto-destino-favorito"
        );

        if (destinoConhecido) {

            imagem.src =
                `../image/destinos/${slug}.jpg`;

            imagem.alt =
                `Paisagem de ${destino.nome}`;

            imagem.addEventListener("error", () => {
                imagem.hidden = true;
            });

        } else {

            imagem.hidden = true;

        }

        card.querySelector(
            ".estado-destino-favorito"
        ).textContent = destino.estado;

        card.querySelector(
            ".nome-destino-favorito"
        ).textContent = destino.nome;

        card.querySelector(
            ".descricao-destino-favorito"
        ).textContent = destino.descricao;

        card.querySelector(
            ".link-destino-favorito"
        ).href = destinoConhecido
            ? obterLinkDestino(slug)
            : "destinos.html";

        const botao = card.querySelector(
            ".remover-destino-favorito"
        );

        botao.setAttribute(
            "aria-label",
            `Remover ${destino.nome} dos favoritos`
        );

        botao.addEventListener("click", () => {
            removerDestinoFavorito(slug, botao, card);
        });

        return fragmento;

    }


    async function removerDestinoFavorito(slug, botao, card) {

        if (
            alterandoListas ||
            carregandoFavoritos ||
            !verificarSessao()
        ) {
            return;
        }

        alterandoListas = true;

        botao.disabled = true;
        botao.classList.add("carregando");
        card.classList.add("removendo");

        mostrarMensagem(
            $("mensagemFavoritosPerfil"),
            ""
        );

        try {

            await requisitarAPI(
                `${URL_USUARIO}/favoritos-destinos/${encodeURIComponent(slug)}`,
                {
                    method: "DELETE"
                }
            );

            destinosFavoritos = destinosFavoritos.filter(
                favorito => favorito.destino_slug !== slug
            );

            renderizarDestinosFavoritos();
            atualizarContadoresFavoritos();

            mostrarMensagem(
                $("mensagemFavoritosPerfil"),
                "Destino removido dos favoritos!",
                "sucesso"
            );

        } catch (erro) {

            mostrarMensagem(
                $("mensagemFavoritosPerfil"),
                erro.message ||
                "Não foi possível remover o destino.",
                "erro"
            );

        } finally {

            alterandoListas = false;

            botao.disabled = false;
            botao.classList.remove("carregando");
            card.classList.remove("removendo");

            carregarEstatisticas();

        }

    }


    /* =====================================================
       AVATAR DOS AUTORES
    ===================================================== */

    function configurarAvatarAutor(container, nome, foto) {

        const inicial =
            (nome || "Viajante").charAt(0).toUpperCase();

        container.textContent = inicial;

        const url = obterUrlFoto(foto);

        if (!url) return;

        const imagem = document.createElement("img");

        imagem.alt = `Foto de ${nome || "viajante"}`;
        imagem.loading = "lazy";

        imagem.addEventListener("error", () => {
            container.textContent = inicial;
        });

        imagem.src = url;

        container.replaceChildren(imagem);

    }


    /* =====================================================
       EXPERIÊNCIAS FAVORITAS
    ===================================================== */

    function renderizarExperienciasFavoritas() {

        const container =
            $("listaExperienciasFavoritas");

        if (!experienciasFavoritas.length) {

            mostrarEstadoVazio(
                container,
                "Nenhuma experiência favorita",
                "Salve relatos de outros viajantes para consultar quando quiser.",
                "Explorar experiências",
                "experiencias.html",
                "fa-regular fa-bookmark"
            );

            return;

        }

        const fragmento =
            document.createDocumentFragment();

        experienciasFavoritas.forEach(favorito => {

            fragmento.append(
                criarCardExperienciaFavorita(favorito)
            );

        });

        container.replaceChildren(fragmento);

    }


    function criarCardExperienciaFavorita(favorito) {

        const experiencia = favorito.experiencia || {};

        const id =
            favorito.experiencia_id || experiencia.id;

        const fragmento = $("templateExperienciaFavorita")
            .content.cloneNode(true);

        const card = fragmento.querySelector(
            ".card-experiencia-favorita"
        );

        const nomeAutor =
            experiencia.nome_usuario || "Viajante";

        configurarAvatarAutor(
            card.querySelector(
                ".avatar-experiencia-favorita"
            ),
            nomeAutor,
            experiencia.foto_perfil_usuario
        );

        card.querySelector(
            ".nome-autor-favorito"
        ).textContent = nomeAutor;

        card.querySelector(
            ".data-experiencia-favorita"
        ).textContent = formatarData(
            experiencia.data_publicacao
        );

        card.querySelector(
            ".destino-experiencia-favorita"
        ).textContent =
            experiencia.destino || "Destino não informado";

        card.querySelector(
            ".titulo-experiencia-favorita"
        ).textContent =
            experiencia.titulo || "Experiência";

        card.querySelector(
            ".relato-experiencia-favorita"
        ).textContent =
            experiencia.relato || "Relato indisponível.";

        card.querySelector(
            ".gasto-experiencia-favorita"
        ).textContent = formatarGasto(
            experiencia.gasto_total
        );

        preencherEstrelas(
            card.querySelector(
                ".estrelas-experiencia-favorita"
            ),
            experiencia.avaliacao
        );

        card.querySelector(
            ".link-experiencia-favorita"
        ).href = id
            ? obterLinkExperiencia(id)
            : "experiencias.html";

        const botao = card.querySelector(
            ".remover-experiencia-favorita"
        );

        botao.disabled = !id;

        botao.setAttribute(
            "aria-label",
            `Remover ${experiencia.titulo || "experiência"} dos favoritos`
        );

        botao.addEventListener("click", () => {
            removerExperienciaFavorita(id, botao, card);
        });

        return fragmento;

    }


    async function removerExperienciaFavorita(
        id,
        botao,
        card
    ) {

        if (
            !id ||
            alterandoListas ||
            carregandoFavoritos ||
            !verificarSessao()
        ) {
            return;
        }

        alterandoListas = true;

        botao.disabled = true;
        botao.classList.add("carregando");
        card.classList.add("removendo");

        mostrarMensagem(
            $("mensagemFavoritosPerfil"),
            ""
        );

        try {

            await requisitarAPI(
                `${URL_USUARIO}/favoritos/${encodeURIComponent(id)}`,
                {
                    method: "DELETE"
                }
            );

            experienciasFavoritas =
                experienciasFavoritas.filter(favorito => {

                    return String(
                        favorito.experiencia_id ||
                        favorito.experiencia?.id
                    ) !== String(id);

                });

            renderizarExperienciasFavoritas();
            atualizarContadoresFavoritos();

            mostrarMensagem(
                $("mensagemFavoritosPerfil"),
                "Experiência removida dos favoritos!",
                "sucesso"
            );

        } catch (erro) {

            mostrarMensagem(
                $("mensagemFavoritosPerfil"),
                erro.message ||
                "Não foi possível remover a experiência.",
                "erro"
            );

        } finally {

            alterandoListas = false;

            botao.disabled = false;
            botao.classList.remove("carregando");
            card.classList.remove("removendo");

            carregarEstatisticas();

        }

    }


    /* =====================================================
       FILTROS DE FAVORITOS
    ===================================================== */

    function aplicarFiltroFavoritos(filtro) {

        if (
            !["todos", "destinos", "experiencias"]
                .includes(filtro)
        ) {
            return;
        }

        filtroAtual = filtro;

        $("grupoDestinosFavoritos").hidden =
            filtroAtual === "experiencias";

        $("grupoExperienciasFavoritas").hidden =
            filtroAtual === "destinos";

        document.querySelectorAll(
            "[data-filtro-favorito]"
        ).forEach(botao => {

            const ativo =
                botao.dataset.filtroFavorito === filtroAtual;

            botao.classList.toggle("ativo", ativo);

            botao.setAttribute(
                "aria-pressed",
                String(ativo)
            );

        });

    }


    document.querySelectorAll(
        "[data-filtro-favorito]"
    ).forEach(botao => {

        botao.addEventListener("click", () => {

            aplicarFiltroFavoritos(
                botao.dataset.filtroFavorito
            );

        });

    });


    /* =====================================================
       CARREGAR EXPERIÊNCIAS DO USUÁRIO
    ===================================================== */

    async function carregarMinhasExperiencias() {

        if (
            carregandoExperiencias ||
            alterandoListas ||
            !verificarSessao()
        ) {
            return;
        }

        carregandoExperiencias = true;

        mostrarCarregamento(
            $("listaExperienciasPerfil"),
            "Carregando suas experiências..."
        );

        mostrarCarregamento(
            $("experienciasRecentesPerfil"),
            "Carregando suas experiências..."
        );

        try {

            const dados = await requisitarAPI(
                `${URL_USUARIO}/experiencias`
            );

            if (!Array.isArray(dados)) {
                throw new Error("Resposta inválida do servidor.");
            }

            minhasExperiencias = dados;
            experienciasCarregadas = true;

            definirContador(
                "totalExperienciasPerfil",
                minhasExperiencias.length
            );

            renderizarMinhasExperiencias();

        } catch (erro) {

            experienciasCarregadas = false;

            mostrarErroLista(
                $("listaExperienciasPerfil"),
                "Não foi possível carregar suas experiências.",
                carregarMinhasExperiencias
            );

            mostrarErroLista(
                $("experienciasRecentesPerfil"),
                "Não foi possível carregar suas experiências.",
                carregarMinhasExperiencias
            );

            console.error(erro);

        } finally {

            carregandoExperiencias = false;

        }

    }


    /* =====================================================
       RENDERIZAR EXPERIÊNCIAS PESSOAIS
    ===================================================== */

    function renderizarMinhasExperiencias() {

        if (!experienciasCarregadas) return;

        renderizarListaExperiencias(
            $("listaExperienciasPerfil"),
            minhasExperiencias
        );

        renderizarListaExperiencias(
            $("experienciasRecentesPerfil"),
            minhasExperiencias.slice(0, 2)
        );

    }


    function renderizarListaExperiencias(container, lista) {

        if (!lista.length) {

            mostrarEstadoVazio(
                container,
                "Você ainda não compartilhou nenhuma experiência",
                "Compartilhe sua viagem e ajude outros viajantes a planejarem melhor.",
                "Compartilhar experiência",
                "experiencias.html#areaFormulario",
                "fa-solid fa-plane"
            );

            return;

        }

        const fragmento =
            document.createDocumentFragment();

        lista.forEach(experiencia => {

            fragmento.append(
                criarCardExperienciaPerfil(experiencia)
            );

        });

        container.replaceChildren(fragmento);

    }


    function criarCardExperienciaPerfil(experiencia) {

        const fragmento = $("templateExperienciaPerfil")
            .content.cloneNode(true);

        const card = fragmento.querySelector(
            ".card-experiencia-perfil"
        );

        card.querySelector(
            ".experiencia-destino"
        ).textContent =
            experiencia.destino || "Destino";

        card.querySelector(
            ".experiencia-data"
        ).textContent = formatarData(
            experiencia.data_publicacao
        );

        card.querySelector(
            ".experiencia-titulo"
        ).textContent =
            experiencia.titulo || "Experiência";

        card.querySelector(
            ".experiencia-relato"
        ).textContent =
            experiencia.relato || "";

        card.querySelector(
            ".experiencia-gasto"
        ).textContent = formatarGasto(
            experiencia.gasto_total
        );

        preencherEstrelas(
            card.querySelector(
                ".experiencia-estrelas"
            ),
            experiencia.avaliacao
        );

        card.querySelector(
            ".ver-experiencia-perfil"
        ).href = obterLinkExperiencia(
            experiencia.id
        );

        const botaoExcluir = card.querySelector(
            ".excluir-experiencia-perfil"
        );

        botaoExcluir.setAttribute(
            "aria-label",
            `Excluir ${experiencia.titulo || "experiência"}`
        );

        botaoExcluir.addEventListener("click", () => {

            excluirMinhaExperiencia(
                experiencia.id,
                botaoExcluir
            );

        });

        return fragmento;

    }


    /* =====================================================
       EXCLUIR EXPERIÊNCIA PESSOAL
    ===================================================== */

    async function excluirMinhaExperiencia(id, botao) {

        if (
            alterandoListas ||
            carregandoExperiencias ||
            carregandoFavoritos ||
            !verificarSessao()
        ) {
            return;
        }

        const confirmou = await confirmarNoPerfil(
            "Excluir experiência?",
            "Sua experiência será excluída permanentemente. Essa ação não poderá ser desfeita.",
            "Excluir experiência",
            true
        );

        if (
            !confirmou ||
            alterandoListas ||
            carregandoExperiencias ||
            carregandoFavoritos
        ) return;

        alterandoListas = true;

        botao.disabled = true;
        botao.textContent = "Excluindo...";

        try {

            await requisitarAPI(
                `${API_URL}/experiencias/${encodeURIComponent(id)}?usuario_id=${encodeURIComponent(usuario.id)}`,
                {
                    method: "DELETE"
                }
            );

            minhasExperiencias =
                minhasExperiencias.filter(
                    experiencia =>
                        String(experiencia.id) !== String(id)
                );

            experienciasFavoritas =
                experienciasFavoritas.filter(
                    favorito =>
                        String(
                            favorito.experiencia_id ||
                            favorito.experiencia?.id
                        ) !== String(id)
                );

            renderizarMinhasExperiencias();

            if (favoritosCarregados) {
                renderizarExperienciasFavoritas();
            }

            definirContador(
                "totalExperienciasPerfil",
                minhasExperiencias.length
            );

            atualizarContadoresFavoritos();

            mostrarMensagem(
                $("mensagemExperienciasPerfil"),
                "Experiência excluída com sucesso!",
                "sucesso"
            );

        

        } catch (erro) {

            mostrarMensagem(
                $("mensagemExperienciasPerfil"),
                erro.message ||
                "Não foi possível excluir a experiência.",
                "erro"
            );



        } finally {

            alterandoListas = false;

            botao.disabled = false;
            botao.textContent = "Excluir";

            carregarEstatisticas();

        }

    }


    /* =====================================================
       ELEMENTOS DAS AVALIAÇÕES
    ===================================================== */

    function obterListaAvaliacoes() {

        const aba = $("abaAvaliacoes");

        if (!aba) return null;

        let lista =
            $("listaAvaliacoesPerfil") ||
            aba.querySelector(".lista-avaliacoes-perfil");

        if (!lista) {

            lista = criarElemento(
                "div",
                "lista-avaliacoes-perfil"
            );

            lista.id = "listaAvaliacoesPerfil";

            const painel =
                aba.querySelector(".painel-perfil") || aba;

            painel.append(lista);

        }

        lista.setAttribute("aria-live", "polite");

        return lista;

    }


    function obterMensagemAvaliacoes() {

        const aba = $("abaAvaliacoes");

        if (!aba) return null;

        let mensagem = $("mensagemAvaliacoesPerfil");

        if (!mensagem) {

            mensagem = criarElemento(
                "p",
                "mensagem-perfil"
            );

            mensagem.id = "mensagemAvaliacoesPerfil";

            mensagem.setAttribute("role", "status");
            mensagem.setAttribute("aria-live", "polite");

            const lista = obterListaAvaliacoes();

            if (lista) {
                lista.before(mensagem);
            } else {
                aba.append(mensagem);
            }

        }

        return mensagem;

    }


    /* =====================================================
       CONTADORES DE AVALIAÇÕES
    ===================================================== */

    function atualizarContadoresAvaliacoes() {

        const total = avaliacoesCarregadas
            ? minhasAvaliacoes.length
            : null;

        definirContador(
            "totalAvaliacoesPerfil",
            total
        );

        definirContador(
            "totalMinhasAvaliacoes",
            total
        );

        definirContador(
            "contadorAvaliacoesPerfil",
            total
        );

    }


    /* =====================================================
       CARREGAR AVALIAÇÕES DO BANCO DE DADOS
    ===================================================== */

    async function carregarMinhasAvaliacoes() {

        if (
            carregandoAvaliacoes ||
            alterandoAvaliacoes ||
            !verificarSessao()
        ) {
            return;
        }

        const container = obterListaAvaliacoes();

        if (!container) return;

        carregandoAvaliacoes = true;
        avaliacaoEditandoId = null;

        mostrarCarregamento(
            container,
            "Carregando suas avaliações..."
        );

        try {

            const dados = await requisitarAPI(
                `${URL_USUARIO}/avaliacoes-destinos`
            );

            if (!Array.isArray(dados)) {

                throw new Error(
                    "Resposta inválida do servidor."
                );

            }

            minhasAvaliacoes = dados;

            avaliacoesCarregadas = true;

            atualizarContadoresAvaliacoes();

            renderizarMinhasAvaliacoes();

        } catch (erro) {

            avaliacoesCarregadas = false;

            mostrarErroLista(
                container,
                "Não foi possível carregar suas avaliações.",
                carregarMinhasAvaliacoes
            );

            console.error(
                "Erro ao carregar avaliações:",
                erro
            );

        } finally {

            carregandoAvaliacoes = false;

        }

    }


    /* =====================================================
       RENDERIZAR AVALIAÇÕES
    ===================================================== */

    function renderizarMinhasAvaliacoes() {

        const container = obterListaAvaliacoes();

        if (!container || !avaliacoesCarregadas) {
            return;
        }

        if (!minhasAvaliacoes.length) {

            mostrarEstadoVazio(
                container,
                "Você ainda não avaliou nenhum destino",
                "Compartilhe sua opinião sobre os lugares que conheceu e ajude outros viajantes.",
                "Explorar destinos",
                "destinos.html",
                "fa-regular fa-star"
            );

            return;

        }

        const fragmento =
            document.createDocumentFragment();

        minhasAvaliacoes.forEach(avaliacao => {

            fragmento.append(
                criarCardAvaliacao(avaliacao)
            );

        });

        container.replaceChildren(fragmento);

    }


    /* =====================================================
       CRIAR CARD DE AVALIAÇÃO
    ===================================================== */

    function criarCardAvaliacao(avaliacao) {

        const destino = obterDestino(
            avaliacao.destino_slug
        );

        const card = criarElemento(
            "article",
            "card-avaliacao-perfil"
        );

        card.dataset.avaliacaoId = avaliacao.id;

        const topo = criarElemento(
            "div",
            "topo-avaliacao-perfil"
        );

        const informacoes = criarElemento("div");

        const nomeDestino = criarElemento(
            "h3",
            "destino-avaliacao-perfil",
            destino.nome
        );

        const estadoDestino = criarElemento(
            "p",
            "estado-destino-favorito",
            destino.estado
        );

        informacoes.append(
            nomeDestino,
            estadoDestino
        );

        const data = criarElemento(
            "span",
            "data-avaliacao-perfil",
            avaliacao.data_atualizacao
                ? `Editada em ${formatarData(avaliacao.data_atualizacao)}`
                : formatarData(avaliacao.data_avaliacao)
        );

        topo.append(
            informacoes,
            data
        );

        const estrelas = criarElemento(
            "div",
            "estrelas-avaliacao-perfil"
        );

        preencherEstrelas(
            estrelas,
            avaliacao.nota
        );

        const comentario = criarElemento(
            "p",
            "comentario-avaliacao-perfil",
            avaliacao.comentario ||
            "Nenhum comentário adicionado."
        );

        const acoes = criarElemento(
            "div",
            "acoes-avaliacao-perfil"
        );

        const linkDestino = criarElemento(
            "a",
            "botao-secundario-perfil",
            "Ver destino"
        );

        linkDestino.href = obterLinkDestino(
            avaliacao.destino_slug
        );

        const botaoEditar = criarBotao(
            "editar-avaliacao-perfil",
            "Editar"
        );

        botaoEditar.setAttribute(
            "aria-label",
            `Editar avaliação de ${destino.nome}`
        );

        botaoEditar.addEventListener("click", () => {

            abrirEdicaoAvaliacao(
                avaliacao,
                card
            );

        });

        const botaoExcluir = criarBotao(
            "excluir-avaliacao-perfil",
            "Excluir"
        );

        botaoExcluir.setAttribute(
            "aria-label",
            `Excluir avaliação de ${destino.nome}`
        );

        botaoExcluir.addEventListener("click", () => {

            excluirMinhaAvaliacao(
                avaliacao,
                botaoExcluir
            );

        });

        acoes.append(
            linkDestino,
            botaoEditar,
            botaoExcluir
        );

        card.append(
            topo,
            estrelas,
            comentario,
            acoes
        );

        return card;

    }


    /* =====================================================
       ABRIR EDIÇÃO DA AVALIAÇÃO
    ===================================================== */

    async function abrirEdicaoAvaliacao(avaliacao, card) {

        if (
            alterandoAvaliacoes ||
            carregandoAvaliacoes ||
            !verificarSessao()
        ) {
            return;
        }

        if (avaliacaoEditandoId !== null) {

            const confirmou = await confirmarNoPerfil(
                "Descartar alterações?",
                "Você possui uma avaliação em edição. As alterações não salvas serão descartadas.",
                "Descartar alterações",
                true
            );

            if (
                !confirmou ||
                alterandoAvaliacoes ||
                carregandoAvaliacoes ||
                abaAtual !== "avaliacoes"
            ) return;

            avaliacaoEditandoId = null;

            renderizarMinhasAvaliacoes();

            card = Array.from(
                obterListaAvaliacoes().querySelectorAll(
                    ".card-avaliacao-perfil"
                )
            ).find(elemento => {

                return elemento.dataset.avaliacaoId ===
                    String(avaliacao.id);

            });

            if (!card) return;

        }

        avaliacaoEditandoId = avaliacao.id;

        mostrarMensagem(
            obterMensagemAvaliacoes(),
            ""
        );

        const formulario = criarElemento(
            "form",
            "form-edicao-avaliacao-perfil"
        );

        const titulo = criarElemento(
            "h3",
            "",
            "Editar minha avaliação"
        );

        const campoNota = criarElemento(
            "fieldset",
            "campo-avaliacao-perfil"
        );

        const legenda = criarElemento(
            "legend",
            "",
            "Sua avaliação"
        );

        campoNota.append(legenda);

        const grupoEstrelas = criarElemento(
            "div",
            "estrelas-avaliacao-perfil"
        );

        let notaSelecionada = Number(avaliacao.nota);

        const botoesEstrelas = [];

        function atualizarEstrelasEdicao() {

            botoesEstrelas.forEach((botao, indice) => {

                const nota = indice + 1;

                botao.textContent =
                    nota <= notaSelecionada
                        ? "★"
                        : "☆";

                botao.setAttribute(
                    "aria-pressed",
                    String(nota === notaSelecionada)
                );

                botao.classList.toggle(
                    "selecionada",
                    nota <= notaSelecionada
                );

            });

        }

        for (let nota = 1; nota <= 5; nota++) {

            const botao = criarBotao(
                "estrela-edicao-perfil",
                "☆"
            );

            botao.setAttribute(
                "aria-label",
                `${nota} de 5 estrelas`
            );

            botao.style.fontSize = "30px";
            botao.style.color = "inherit";
            botao.style.background = "transparent";
            botao.style.border = "none";
            botao.style.cursor = "pointer";
            botao.style.minWidth = "44px";
            botao.style.minHeight = "44px";

            botao.addEventListener("click", () => {

                notaSelecionada = nota;

                atualizarEstrelasEdicao();

            });

            botoesEstrelas.push(botao);

            grupoEstrelas.append(botao);

        }

        campoNota.append(grupoEstrelas);

        atualizarEstrelasEdicao();

        const labelComentario = criarElemento(
            "label",
            "",
            "Seu comentário (opcional)"
        );

        const campoComentario = criarElemento(
            "textarea",
            "campo-comentario-avaliacao-perfil"
        );

        campoComentario.id =
            `comentarioAvaliacao-${avaliacao.id}`;

        labelComentario.htmlFor =
            campoComentario.id;

        campoComentario.rows = 4;
        campoComentario.maxLength = 1000;

        campoComentario.value =
            avaliacao.comentario || "";

        campoComentario.placeholder =
            "Conte um pouco sobre sua experiência...";

        campoComentario.style.width = "100%";
        campoComentario.style.padding = "12px";
        campoComentario.style.borderRadius = "8px";
        campoComentario.style.border = "1px solid #cbd5e1";
        campoComentario.style.font = "inherit";
        campoComentario.style.resize = "vertical";
        campoComentario.style.marginTop = "8px";

        const contador = criarElemento(
            "p",
            "data-avaliacao-perfil"
        );

        function atualizarContadorComentario() {

            contador.textContent =
                `${campoComentario.value.length}/1000 caracteres`;

        }

        campoComentario.addEventListener(
            "input",
            atualizarContadorComentario
        );

        atualizarContadorComentario();

        const mensagem = criarElemento(
            "p",
            "mensagem-perfil"
        );

        mensagem.setAttribute("role", "status");

        const acoes = criarElemento(
            "div",
            "acoes-avaliacao-perfil"
        );

        const botaoCancelar = criarBotao(
            "botao-secundario-perfil",
            "Cancelar"
        );

        const botaoSalvar = criarElemento(
            "button",
            "botao-primario-perfil",
            "Salvar alterações"
        );

        botaoSalvar.type = "submit";

        botaoCancelar.addEventListener("click", () => {

            if (alterandoAvaliacoes) return;

            avaliacaoEditandoId = null;

            renderizarMinhasAvaliacoes();

        });

        acoes.append(
            botaoCancelar,
            botaoSalvar
        );

        formulario.append(
            titulo,
            campoNota,
            labelComentario,
            campoComentario,
            contador,
            mensagem,
            acoes
        );

        formulario.style.display = "flex";
        formulario.style.flexDirection = "column";
        formulario.style.gap = "12px";

        campoNota.style.border = "none";
        campoNota.style.padding = "0";

        card.replaceChildren(formulario);

        botoesEstrelas[
            notaSelecionada - 1
        ]?.focus();

        formulario.addEventListener("submit", async evento => {

            evento.preventDefault();

            if (
                alterandoAvaliacoes ||
                !verificarSessao()
            ) {
                return;
            }

            const comentario =
                campoComentario.value.trim();

            if (
                !Number.isInteger(notaSelecionada) ||
                notaSelecionada < 1 ||
                notaSelecionada > 5
            ) {

                mostrarMensagem(
                    mensagem,
                    "Selecione uma avaliação de 1 a 5 estrelas.",
                    "erro"
                );

                return;

            }

            if (comentario.length > 1000) {

                mostrarMensagem(
                    mensagem,
                    "O comentário deve ter até 1000 caracteres.",
                    "erro"
                );

                return;

            }

            alterandoAvaliacoes = true;

            formulario.setAttribute(
                "aria-busy",
                "true"
            );

            const controles = Array.from(
                formulario.querySelectorAll(
                    "button, textarea"
                )
            );

            controles.forEach(elemento => {
                elemento.disabled = true;
            });

            botaoSalvar.textContent = "Salvando...";

            mostrarMensagem(mensagem, "");

            try {

                const resultado = await requisitarAPI(
                    `${URL_USUARIO}/avaliacoes-destinos/${encodeURIComponent(avaliacao.id)}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            nota: notaSelecionada,
                            comentario: comentario || null
                        })
                    }
                );

                if (!resultado?.avaliacao) {

                    throw new Error(
                        "Não foi possível confirmar a avaliação atualizada."
                    );

                }

                minhasAvaliacoes =
                    minhasAvaliacoes.map(item => {

                        return String(item.id) ===
                            String(avaliacao.id)
                                ? resultado.avaliacao
                                : item;

                    });

                avaliacaoEditandoId = null;

                renderizarMinhasAvaliacoes();

                atualizarContadoresAvaliacoes();

                mostrarMensagem(
                    obterMensagemAvaliacoes(),
                    "Avaliação atualizada com sucesso!",
                    "sucesso"
                );

            } catch (erro) {

                mostrarMensagem(
                    mensagem,
                    erro.message ||
                    "Não foi possível atualizar a avaliação.",
                    "erro"
                );

            } finally {

                alterandoAvaliacoes = false;

                formulario.setAttribute(
                    "aria-busy",
                    "false"
                );

                controles.forEach(elemento => {
                    elemento.disabled = false;
                });

                botaoSalvar.textContent =
                    "Salvar alterações";

                carregarEstatisticas();

            }

        });

    }


    /* =====================================================
       EXCLUIR AVALIAÇÃO
    ===================================================== */

    async function excluirMinhaAvaliacao(
        avaliacao,
        botao
    ) {

        if (
            alterandoAvaliacoes ||
            carregandoAvaliacoes ||
            !verificarSessao()
        ) {
            return;
        }

        const destino = obterDestino(
            avaliacao.destino_slug
        );

        const confirmou = await confirmarNoPerfil(
        "Excluir avaliação?",
        `Deseja excluir sua avaliação de ${destino.nome}? ` +
        "Essa ação não poderá ser desfeita." +
        (
            avaliacaoEditandoId !== null
                ? " A edição em andamento também será cancelada."
                : ""
        ),
        "Excluir avaliação",
        true
    );

    if (
        !confirmou ||
        alterandoAvaliacoes ||
        carregandoAvaliacoes
    ) return;

        alterandoAvaliacoes = true;

        botao.disabled = true;
        botao.textContent = "Excluindo...";

        mostrarMensagem(
            obterMensagemAvaliacoes(),
            ""
        );

        try {

            await requisitarAPI(
                `${URL_USUARIO}/avaliacoes-destinos/${encodeURIComponent(avaliacao.id)}`,
                {
                    method: "DELETE"
                }
            );

            minhasAvaliacoes =
                minhasAvaliacoes.filter(item => {

                    return String(item.id) !==
                        String(avaliacao.id);

                });

            avaliacaoEditandoId = null;

            renderizarMinhasAvaliacoes();

            atualizarContadoresAvaliacoes();

            mostrarMensagem(
                obterMensagemAvaliacoes(),
                "Avaliação excluída com sucesso!",
                "sucesso"
            );

        } catch (erro) {

            mostrarMensagem(
                obterMensagemAvaliacoes(),
                erro.message ||
                "Não foi possível excluir a avaliação.",
                "erro"
            );

        } finally {

            alterandoAvaliacoes = false;

            botao.disabled = false;
            botao.textContent = "Excluir";

            carregarEstatisticas();

        }

    }


    /* =====================================================
       MODAL DE EDIÇÃO DO PERFIL
    ===================================================== */

    function liberarPreview() {

        if (urlPreview) {

            URL.revokeObjectURL(urlPreview);

            urlPreview = null;

        }

    }


    abrirEdicao.addEventListener("click", () => {

        if (
            salvandoPerfil ||
            !verificarSessao()
        ) {
            return;
        }

        nomeEdicao.value = usuario.nome || "";
        emailEdicao.value = usuario.email || "";
        nomeEdicao.removeAttribute("aria-invalid");
        emailEdicao.removeAttribute("aria-invalid");

        mostrarMensagem(mensagemEdicao, "");

        fotoDeveSerRemovida = false;

        fotoPerfil.value = "";

        liberarPreview();

        configurarFoto(
            previewFoto,
            inicialEdicao,
            usuario.foto_perfil,
            usuario.nome
        );

        modalEdicao.classList.add("aberto");

        document.body.style.overflow = "hidden";

        nomeEdicao.focus();

    });


    function fecharModal() {

        if (
            salvandoPerfil ||
            confirmacaoPerfilAberta
        ) return;

        modalEdicao.classList.remove("aberto");

        document.body.style.overflow = "";

        fotoPerfil.value = "";

        fotoDeveSerRemovida = false;

        liberarPreview();

        abrirEdicao.focus();

    }


    fecharEdicao.addEventListener(
        "click",
        fecharModal
    );

    cancelarEdicao.addEventListener(
        "click",
        fecharModal
    );


    modalEdicao.addEventListener("click", evento => {

        if (evento.target === modalEdicao) {
            fecharModal();
        }

    });


    document.addEventListener("keydown", evento => {

        if (
            confirmacaoPerfilAberta ||
            !modalEdicao.classList.contains("aberto")
        ) {
            return;
        }

        if (evento.key === "Escape") {
            fecharModal();
        }

        if (evento.key === "Tab") {

            const elementos = Array.from(
                modalEdicao.querySelectorAll(
                    "button:not(:disabled), input:not(:disabled), a[href]"
                )
            ).filter(elemento => {

                return elemento.getClientRects().length > 0;

            });

            const primeiro = elementos[0];

            const ultimo =
                elementos[elementos.length - 1];

            if (!primeiro || !ultimo) return;

            if (
                evento.shiftKey &&
                document.activeElement === primeiro
            ) {

                evento.preventDefault();

                ultimo.focus();

            } else if (
                !evento.shiftKey &&
                document.activeElement === ultimo
            ) {

                evento.preventDefault();

                primeiro.focus();

            }

        }

    });


    /* =====================================================
       PREVISUALIZAÇÃO DA FOTO
    ===================================================== */

    fotoPerfil.addEventListener("change", () => {

        const arquivo = fotoPerfil.files[0];

        if (!arquivo) return;

        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (
            !tiposPermitidos.includes(arquivo.type) ||
            arquivo.size > 5 * 1024 * 1024
        ) {

            mostrarMensagem(
                mensagemEdicao,
                "Escolha uma imagem JPG, PNG ou WEBP de até 5 MB.",
                "erro"
            );

            fotoPerfil.value = "";

            liberarPreview();

            if (fotoDeveSerRemovida) {

                previewFoto.removeAttribute("src");

                previewFoto.style.display = "none";

                inicialEdicao.style.display = "block";

            } else {

                configurarFoto(
                    previewFoto,
                    inicialEdicao,
                    usuario.foto_perfil,
                    usuario.nome
                );

            }

            return;

        }

        mostrarMensagem(mensagemEdicao, "");

        fotoDeveSerRemovida = false;

        liberarPreview();

        urlPreview = URL.createObjectURL(arquivo);

        previewFoto.onload = () => {

            previewFoto.style.display = "block";

            inicialEdicao.style.display = "none";

        };

        previewFoto.onerror = () => {

            fotoPerfil.value = "";

            liberarPreview();

            configurarFoto(
                previewFoto,
                inicialEdicao,
                usuario.foto_perfil,
                usuario.nome
            );

            mostrarMensagem(
                mensagemEdicao,
                "Não foi possível abrir essa imagem.",
                "erro"
            );

        };

        previewFoto.src = urlPreview;

    });


    /* =====================================================
   REMOVER FOTO
===================================================== */

    removerFoto.addEventListener("click", async () => {

        if (
            salvandoPerfil ||
            confirmacaoPerfilAberta ||
            !verificarSessao()
        ) return;

        if (
            !usuario.foto_perfil &&
            !fotoPerfil.files.length
        ) return;

        const confirmou = await confirmarNoPerfil(
            "Remover foto de perfil?",
            "Sua foto será substituída pela inicial do seu nome após salvar as alterações.",
            "Remover foto",
            true
        );

        if (
            !confirmou ||
            salvandoPerfil ||
            !modalEdicao.classList.contains("aberto")
        ) return;

        fotoPerfil.value = "";

        fotoDeveSerRemovida = true;

        liberarPreview();

        previewFoto.onload = null;
        previewFoto.onerror = null;

        previewFoto.removeAttribute("src");

        previewFoto.style.display = "none";

        inicialEdicao.textContent =
            nomeEdicao.value.trim()
                .charAt(0)
                .toUpperCase() || "U";

        inicialEdicao.style.display = "block";

        mostrarMensagem(
            mensagemEdicao,
            "Foto marcada para remoção. Salve as alterações para confirmar.",
            "info"
        );

    });


    /* =====================================================
       BLOQUEAR MODAL DURANTE SALVAMENTO
    ===================================================== */

    function bloquearEdicao(bloquear) {

        salvandoPerfil = bloquear;

        const elementos = [
            nomeEdicao,
            emailEdicao,
            fotoPerfil,
            removerFoto,
            salvarEdicao,
            cancelarEdicao,
            fecharEdicao
        ];

        elementos.forEach(elemento => {
            elemento.disabled = bloquear;
        });

        modalEdicao.setAttribute(
            "aria-busy",
            String(bloquear)
        );

        salvarEdicao.textContent =
            bloquear
                ? "Salvando..."
                : "Salvar alterações";

    }


    /* =====================================================
       SALVAR ALTERAÇÕES DO PERFIL
    ===================================================== */

    salvarEdicao.addEventListener("click", async () => {

        if (
            salvandoPerfil ||
            !verificarSessao()
        ) {
            return;
        }

        const novoNome = nomeEdicao.value.trim();

        const novoEmail = emailEdicao.value.trim();

        nomeEdicao.removeAttribute("aria-invalid");
        emailEdicao.removeAttribute("aria-invalid");

    if (!novoNome || novoNome.length > 100) {

        nomeEdicao.setAttribute("aria-invalid", "true");

        mostrarMensagem(
            mensagemEdicao,
            "Informe um nome válido de até 100 caracteres.",
            "erro"
        );

        nomeEdicao.focus();

        return;

    }

    if (
        !novoEmail ||
        novoEmail.length > 150 ||
        !emailEdicao.checkValidity()
    ) {

        emailEdicao.setAttribute("aria-invalid", "true");

        mostrarMensagem(
            mensagemEdicao,
            "Informe um endereço de e-mail válido.",
            "erro"
        );

        emailEdicao.focus();

        return;

    }

        const arquivoFoto =
            fotoPerfil.files[0] || null;

        const deveRemoverFoto =
            fotoDeveSerRemovida;

        let dadosAtualizados = false;
        let sucesso = false;

        bloquearEdicao(true);

        mostrarMensagem(mensagemEdicao, "");

        try {

            /* ATUALIZAR NOME E E-MAIL */

            const dados = new FormData();

            dados.append("nome", novoNome);
            dados.append("email", novoEmail);

            await requisitarAPI(
                URL_USUARIO,
                {
                    method: "PUT",
                    body: dados
                }
            );

            usuario.nome = novoNome;
            usuario.email = novoEmail;

            dadosAtualizados = true;

            atualizarUsuarioLocal();


            /* REMOVER FOTO */

            if (
                deveRemoverFoto &&
                !arquivoFoto &&
                usuario.foto_perfil
            ) {

                await requisitarAPI(
                    `${URL_USUARIO}/foto`,
                    {
                        method: "DELETE"
                    }
                );

                usuario.foto_perfil = null;

                fotoDeveSerRemovida = false;

                atualizarUsuarioLocal();

            }


            /* ATUALIZAR FOTO */

            if (arquivoFoto) {

                const dadosFoto = new FormData();

                dadosFoto.append("foto", arquivoFoto);

                const resultado = await requisitarAPI(
                    `${URL_USUARIO}/foto`,
                    {
                        method: "POST",
                        body: dadosFoto
                    }
                );

                if (!resultado?.foto_perfil) {

                    throw new Error(
                        "O servidor não retornou o caminho da nova foto."
                    );

                }

                usuario.foto_perfil =
                    resultado.foto_perfil;

                atualizarUsuarioLocal();

            }

             sucesso = true;

        } catch (erro) {

            const mensagem = dadosAtualizados
                ? "Nome e e-mail foram atualizados, mas não foi possível concluir a atualização da foto. " +
                  erro.message
                : erro.message ||
                  "Não foi possível atualizar o perfil.";

            mostrarMensagem(
                mensagemEdicao,
                mensagem,
                "erro"
            );

        } finally {

            bloquearEdicao(false);

        if (sucesso) {

            fecharModal();

            mostrarMensagem(
                mensagemEdicao,
                arquivoFoto
                    ? "Perfil e foto atualizados com sucesso!"
                    : deveRemoverFoto
                        ? "Perfil atualizado e foto removida com sucesso!"
                        : "Perfil atualizado com sucesso!",
                "sucesso"
            );

                carregarMinhasExperiencias();

                if (favoritosCarregados) {
                    carregarFavoritos();
                }

                if (
                    abaAtual === "avaliacoes" &&
                    avaliacaoEditandoId === null
                ) {
                    carregarMinhasAvaliacoes();
                }

            }

        }

    });


    /* =====================================================
       CONFIGURAÇÕES DE APARÊNCIA E ACESSIBILIDADE
    ===================================================== */

    function inicializarPreferencias() {

        const preferenciasAPI =
            window.TripInsightPreferencias;

        const seletorTemas = $("seletorTemas");

        const tamanhoFonte = $("tamanhoFonte");

        const altoContraste = $("altoContraste");

        const reduzirAnimacoes = $("reduzirAnimacoes");

        const salvarAcessibilidade =
            $("salvarAcessibilidade");

        const restaurarPreferencias =
            $("restaurarPreferencias");

        const mensagemAparencia =
            $("mensagemAparencia");

        const mensagemAcessibilidade =
            $("mensagemAcessibilidade");


        /* VERIFICAR INTEGRAÇÃO */

        if (!preferenciasAPI) {

            mostrarMensagem(
                mensagemAparencia,
                "Não foi possível carregar as configurações.",
                "erro"
            );

            console.error(
                "O arquivo preferencias.js não foi carregado."
            );

            return;

        }

        const radiosTema = Array.from(
            document.querySelectorAll(
                'input[name="tema"]'
            )
        );


        /* =====================================================
           SINCRONIZAR CONTROLES
        ===================================================== */

        function sincronizarPreferencias() {

            const preferencias =
                preferenciasAPI.obter();

            radiosTema.forEach(radio => {

                radio.checked =
                    radio.value === preferencias.tema;

            });

            if (tamanhoFonte) {

                tamanhoFonte.value =
                    preferencias.tamanhoFonte;

            }

            if (altoContraste) {

                altoContraste.checked =
                    preferencias.altoContraste;

            }

            if (reduzirAnimacoes) {

                reduzirAnimacoes.checked =
                    preferencias.reduzirAnimacoes;

            }

        }


        /* =====================================================
           HABILITAR CONFIGURAÇÕES
        ===================================================== */

        const controles = [

            seletorTemas,

            tamanhoFonte,

            altoContraste,

            reduzirAnimacoes,

            salvarAcessibilidade,

            restaurarPreferencias

        ];

        controles.forEach(elemento => {

            if (elemento) {

                elemento.disabled = false;

            }

        });

        radiosTema.forEach(radio => {

            radio.disabled = false;

        });


        /* =====================================================
           ALTERAR TEMA
        ===================================================== */

        radiosTema.forEach(radio => {

            radio.addEventListener("change", () => {

                if (!radio.checked) return;

                if (!verificarSessao()) return;

                const resultado =
                    preferenciasAPI.alterarTema(
                        radio.value
                    );

                if (!resultado.sucesso) {

                    mostrarMensagem(
                        mensagemAparencia,
                        resultado.mensagem,
                        "erro"
                    );

                    sincronizarPreferencias();

                    return;

                }

                const mensagens = {

                    claro:
                        "Tema claro ativado com sucesso!",

                    escuro:
                        "Tema escuro ativado com sucesso!",

                    sistema:
                        "O tema acompanhará as configurações do seu dispositivo."

                };

                mostrarMensagem(
                    mensagemAparencia,
                    mensagens[radio.value],
                    "sucesso"
                );

            });

        });


        /* =====================================================
           SALVAR ACESSIBILIDADE
        ===================================================== */

        salvarAcessibilidade?.addEventListener(
            "click",
            evento => {

                evento.preventDefault();

                if (!verificarSessao()) return;

                const preferencias =
                    preferenciasAPI.obter();

                const resultado =
                    preferenciasAPI.salvar({

                        tamanhoFonte:
                            tamanhoFonte?.value ??
                            preferencias.tamanhoFonte,

                        altoContraste:
                            altoContraste?.checked ??
                            preferencias.altoContraste,

                        reduzirAnimacoes:
                            reduzirAnimacoes?.checked ??
                            preferencias.reduzirAnimacoes

                    });

                mostrarMensagem(

                    mensagemAcessibilidade,

                    resultado.sucesso
                        ? "Configurações de acessibilidade salvas com sucesso!"
                        : resultado.mensagem,

                    resultado.sucesso
                        ? "sucesso"
                        : "erro"

                );

            }
        );


        /* =====================================================
           INDICAR ALTERAÇÕES NÃO SALVAS
        ===================================================== */

        function indicarAlteracao() {

            mostrarMensagem(

                mensagemAcessibilidade,

                "Você possui alterações não salvas. Clique em Salvar preferências para aplicá-las.",

                "info"

            );

        }

        tamanhoFonte?.addEventListener(
            "change",
            indicarAlteracao
        );

        altoContraste?.addEventListener(
            "change",
            indicarAlteracao
        );

        reduzirAnimacoes?.addEventListener(
            "change",
            indicarAlteracao
        );


        /* =====================================================
           RESTAURAR PREFERÊNCIAS
        ===================================================== */

        restaurarPreferencias?.addEventListener(
            "click",
            async evento => {

                evento.preventDefault();

                const confirmou = await confirmarNoPerfil(
                    "Restaurar preferências?",
                    "As configurações de tema, tamanho da fonte, contraste e animações retornarão aos valores padrão.",
                    "Restaurar preferências"
                );

                if (!confirmou) return;

                const resultado =
                    preferenciasAPI.restaurar();

                if (resultado.sucesso) {

                    sincronizarPreferencias();

                    mostrarMensagem(
                        mensagemAparencia,
                        ""
                    );

                }

                mostrarMensagem(

                    mensagemAcessibilidade,

                    resultado.mensagem,

                    resultado.sucesso
                        ? "sucesso"
                        : "erro"

                );

            }
        );


        /* =====================================================
           SINCRONIZAÇÃO ENTRE ABAS
        ===================================================== */

        window.addEventListener(

            "tripinsight:preferencias-alteradas",

            evento => {

                const preferencias =
                    evento.detail?.preferencias;

                if (!preferencias) return;

                radiosTema.forEach(radio => {

                    radio.checked =
                        radio.value === preferencias.tema;

                });

            }

        );

        window.addEventListener("storage", evento => {

            if (

                evento.key === "tripinsight_preferencias" ||

                evento.key === null

            ) {

                sincronizarPreferencias();

                mostrarMensagem(
                    mensagemAparencia,
                    ""
                );

                mostrarMensagem(
                    mensagemAcessibilidade,
                    ""
                );

            }

        });


        /* =====================================================
           CARREGAR PREFERÊNCIAS SALVAS
        ===================================================== */

        sincronizarPreferencias();

    }


    /* =====================================================
                     SAIR DA CONTA
    ===================================================== */

    $("sair").addEventListener("click", async evento => {

        evento.preventDefault();

        if (
            salvandoPerfil ||
            alterandoAvaliacoes ||
            alterandoListas ||
            confirmacaoPerfilAberta
        ) {
            return;
        }

        if (!verificarSessao()) return;

        const confirmou = await confirmarNoPerfil(
            "Sair da sua conta?",
            "Seus planejamentos, experiências e favoritos salvos continuarão disponíveis quando você entrar novamente.",
            "Sair da conta"
        );

        if (
            !confirmou ||
            salvandoPerfil ||
            alterandoAvaliacoes ||
            alterandoListas
        ) return;

        await window.TripAuth.logout({ destino: "index.html" });

    });

    /* =====================================================
       SINCRONIZAÇÃO ENTRE PÁGINAS
    ===================================================== */

    window.addEventListener("storage", evento => {

        if (
            evento.key === "usuario" ||
            evento.key === null
        ) {

            if (!verificarSessao()) return;

            const atual = obterUsuarioLogado();

            Object.assign(usuario, atual);

            mostrarDadosUsuario();

        }

    });


    window.addEventListener("pageshow", evento => {

        if (!verificarSessao()) return;

        if (evento.persisted) {

            const atual = obterUsuarioLogado();

            Object.assign(usuario, atual);

            mostrarDadosUsuario();

            carregarEstatisticas();

            if (abaAtual === "favoritos") {

                carregarFavoritos();

            } else if (
                abaAtual === "perfil" ||
                abaAtual === "experiencias"
            ) {

                carregarMinhasExperiencias();

            } else if (abaAtual === "avaliacoes") {

                carregarMinhasAvaliacoes();

            }

        }

    });


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    mostrarDadosUsuario();

    inicializarPreferencias();

    aplicarFiltroFavoritos("todos");

    const abaInicial = location.hash.substring(1);

    if (
        Object.prototype.hasOwnProperty.call(
            abas,
            abaInicial
        )
    ) {

        abrirAba(abaInicial, false);

    } else {

        abrirAba("perfil", false);

    }

    if (abaAtual !== "perfil") {

        carregarEstatisticas();

    }

})();

