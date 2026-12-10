/* =========================================================
   TRIPINSIGHT | AVISOS COMPARTILHADOS
========================================================= */

(function () {

    "use strict";

    if (window.TripAvisos) return;


    /* CONFIGURAÇÕES */

    const CHAVE_AVISO_PENDENTE =
        "tripinsight_aviso_pendente";

    const TEMPO_AVISO_PENDENTE =
        2 * 60 * 1000;

    const tipos = {
        sucesso: ["Sucesso", "✓"],
        erro: ["Erro", "!"],
        atencao: ["Atenção", "!"],
        info: ["Informação", "i"]
    };

    let areaAvisos = null;

    let fila = Promise.resolve();


    /* =====================================================
       CRIAR ELEMENTOS
    ===================================================== */

    function criar(tag, classe, texto) {

        const el = document.createElement(tag);

        if (classe) {

            el.className = classe;

        }

        if (texto !== undefined) {

            el.textContent = String(texto);

        }

        return el;

    }


    /* =====================================================
       IDENTIFICAR USUÁRIO
    ===================================================== */

    function obterUsuarioId() {

        try {

            const usuario = JSON.parse(
                localStorage.getItem("usuario")
            );

            return usuario?.id != null
                ? String(usuario.id)
                : null;

        } catch {

            return null;

        }

    }


    /* =====================================================
       IDENTIFICAR MODAL ABERTO
    ===================================================== */

    function obterModalAtivo() {

        const modais = Array.from(
            document.querySelectorAll("dialog[open]")
        );

        const modaisAtivos = modais.filter(modal => {

            try {

                return modal.matches(":modal");

            } catch {

                return true;

            }

        });

        const elementoAtivo = document.activeElement;

        const modalComFoco = modaisAtivos
            .slice()
            .reverse()
            .find(modal =>
                modal.contains(elementoAtivo)
            );

        return modalComFoco ||
            modaisAtivos.at(-1) ||
            null;

    }


    /* =====================================================
       POSICIONAR ÁREA DE NOTIFICAÇÕES
    ===================================================== */

    function atualizarPosicaoAvisos() {

        if (!areaAvisos) return;

        const modal = obterModalAtivo();

        const container = modal || document.body;

        if (!container) return;

        if (areaAvisos.parentElement !== container) {

            container.append(areaAvisos);

        }

    }


    /* =====================================================
       CRIAR ÁREA DE NOTIFICAÇÕES
    ===================================================== */

    function obterAreaAvisos() {

        if (!areaAvisos) {

            areaAvisos = criar(
                "div",
                "trip-avisos-area"
            );

            areaAvisos.id = "tripAvisosArea";

            areaAvisos.setAttribute(
                "aria-label",
                "Notificações"
            );

        }

        atualizarPosicaoAvisos();

        return areaAvisos;

    }


    /* =====================================================
       MOSTRAR NOTIFICAÇÃO
    ===================================================== */

    function mostrar(mensagem, opcoes = {}) {

        const tipo = Object.hasOwn(
            tipos,
            opcoes.tipo
        )

            ? opcoes.tipo
            : "info";

        const area = obterAreaAvisos();


        /* CRIAR AVISO */

        const aviso = criar(
            "div",
            `trip-aviso trip-aviso--${tipo}`
        );

        const simbolo = criar(
            "span",
            "trip-aviso-icone",
            tipos[tipo][1]
        );

        simbolo.setAttribute(
            "aria-hidden",
            "true"
        );


        /* CONTEÚDO */

        const texto = criar(
            "div",
            "trip-aviso-texto"
        );

        texto.setAttribute(
            "role",
            tipo === "erro"
                ? "alert"
                : "status"
        );

        texto.append(

            criar(
                "strong",
                "",
                opcoes.titulo || tipos[tipo][0]
            ),

            criar(
                "p",
                "",
                mensagem
            )

        );


        /* BOTÃO FECHAR */

        const fechar = criar(
            "button",
            "trip-aviso-fechar",
            "×"
        );

        fechar.type = "button";

        fechar.setAttribute(
            "aria-label",
            "Fechar aviso"
        );

        aviso.append(
            simbolo,
            texto,
            fechar
        );

        area.append(aviso);


        /* CONTROLE DE EXIBIÇÃO */

        let timer = null;

        let removido = false;

        let mouseSobreAviso = false;

        let focoNoAviso = false;

        const duracaoPadrao =

            tipo === "erro" ||
            tipo === "atencao"

                ? 0
                : 6000;

        const duracaoInformada = Number(
            opcoes.duracao ?? duracaoPadrao
        );

        const duracao =

            Number.isFinite(duracaoInformada) &&
            duracaoInformada >= 0

                ? duracaoInformada
                : duracaoPadrao;


        /* REMOVER AVISO */

        function remover() {

            if (removido) return;

            removido = true;

            clearTimeout(timer);

            aviso.remove();

        }


        /* INICIAR TEMPORIZADOR */

        function iniciar() {

            clearTimeout(timer);

            if (
                removido ||
                mouseSobreAviso ||
                focoNoAviso ||
                duracao <= 0
            ) {

                return;

            }

            timer = setTimeout(
                remover,
                duracao
            );

        }


        /* FECHAR MANUALMENTE */

        fechar.addEventListener(
            "click",
            remover
        );


        /* PAUSAR COM MOUSE */

        aviso.addEventListener(
            "mouseenter",
            () => {

                mouseSobreAviso = true;

                clearTimeout(timer);

            }
        );

        aviso.addEventListener(
            "mouseleave",
            () => {

                mouseSobreAviso = false;

                iniciar();

            }
        );


        /* PAUSAR COM TECLADO */

        aviso.addEventListener(
            "focusin",
            () => {

                focoNoAviso = true;

                clearTimeout(timer);

            }
        );

        aviso.addEventListener(
            "focusout",
            evento => {

                if (
                    !aviso.contains(
                        evento.relatedTarget
                    )
                ) {

                    focoNoAviso = false;

                    iniciar();

                }

            }
        );

        iniciar();

        return remover;

    }


    /* =====================================================
       SALVAR AVISO PARA OUTRA PÁGINA
    ===================================================== */

    function salvarParaProximaPagina(
        mensagem,
        opcoes = {}
    ) {

        try {

            const dados = {

                mensagem: String(mensagem),

                tipo: Object.hasOwn(
                    tipos,
                    opcoes.tipo
                )

                    ? opcoes.tipo
                    : "info",

                titulo: opcoes.titulo
                    ? String(opcoes.titulo)
                    : null,

                duracao: opcoes.duracao ?? null,

                usuario_id: obterUsuarioId(),

                criado_em: Date.now()

            };

            sessionStorage.setItem(

                CHAVE_AVISO_PENDENTE,

                JSON.stringify(dados)

            );

            return true;

        } catch (erro) {

            console.error(
                "Erro ao salvar aviso pendente:",
                erro
            );

            return false;

        }

    }


    /* =====================================================
       RECUPERAR AVISO APÓS REDIRECIONAMENTO
    ===================================================== */

    function recuperarAvisoPendente() {

        try {

            const registro = sessionStorage.getItem(
                CHAVE_AVISO_PENDENTE
            );

            if (!registro) return;

            sessionStorage.removeItem(
                CHAVE_AVISO_PENDENTE
            );

            const dados = JSON.parse(registro);

            if (
                !dados ||
                typeof dados.mensagem !== "string" ||
                !Number.isFinite(dados.criado_em)
            ) {

                return;

            }


            /* VERIFICAR EXPIRAÇÃO */

            const idadeAviso =
                Date.now() - dados.criado_em;

            if (
                idadeAviso < 0 ||
                idadeAviso > TEMPO_AVISO_PENDENTE
            ) {

                return;

            }


            /* VERIFICAR USUÁRIO */

            if (
                dados.usuario_id !== obterUsuarioId()
            ) {

                return;

            }


            /* EXIBIR NOTIFICAÇÃO */

            mostrar(

                dados.mensagem,

                {

                    tipo: dados.tipo,

                    titulo: dados.titulo,

                    duracao: dados.duracao

                }

            );

        } catch (erro) {

            console.error(
                "Erro ao recuperar aviso pendente:",
                erro
            );

        }

    }


    /* =====================================================
       REDIRECIONAR COM NOTIFICAÇÃO
    ===================================================== */

    function redirecionar(
        destino,
        mensagem,
        opcoes = {}
    ) {

        const url = new URL(
            destino,
            window.location.href
        );


        /* PERMITIR SOMENTE PÁGINAS DO PRÓPRIO SITE */

        if (
            url.origin !== window.location.origin ||
            !["http:", "https:"].includes(url.protocol)
        ) {

            mostrar(
                "Não foi possível acessar essa página.",
                { tipo: "erro" }
            );

            return false;

        }


        /* SALVAR NOTIFICAÇÃO */

        salvarParaProximaPagina(
            mensagem,
            opcoes
        );


        /* REDIRECIONAR */

        if (opcoes.substituirHistorico) {

            window.location.replace(url.href);

        } else {

            window.location.assign(url.href);

        }

        return true;

    }


    /* =====================================================
       CONFIRMAÇÕES PERSONALIZADAS
    ===================================================== */

    function confirmar(opcoes = {}) {

        const executar = () => new Promise(resolve => {

            const anterior = document.activeElement;


            /* CRIAR JANELA */

            const dialogo = criar(
                "dialog",
                "trip-confirmacao"
            );


            /* TÍTULO */

            const titulo = criar(
                "h2",
                "",
                opcoes.titulo ||
                "Confirmar alteração"
            );

            titulo.id = "tripConfirmacaoTitulo";


            /* DESCRIÇÃO */

            const descricao = criar(
                "p",
                "",
                opcoes.mensagem ||
                "Deseja continuar?"
            );

            descricao.id =
                "tripConfirmacaoDescricao";

            dialogo.setAttribute(
                "aria-labelledby",
                titulo.id
            );

            dialogo.setAttribute(
                "aria-describedby",
                descricao.id
            );

            dialogo.append(
                titulo,
                descricao
            );


            /* INFORMAÇÕES COMPLEMENTARES */

            if (
                Array.isArray(opcoes.detalhes) &&
                opcoes.detalhes.length
            ) {

                const lista = criar(
                    "ul",
                    "trip-confirmacao-detalhes"
                );

                opcoes.detalhes.forEach(item => {

                    lista.append(
                        criar("li", "", item)
                    );

                });

                dialogo.append(lista);

            }


            /* ÁREA DOS BOTÕES */

            const acoes = criar(
                "div",
                "trip-confirmacao-acoes"
            );


            /* BOTÃO CANCELAR */

            const cancelar = criar(

                "button",

                "trip-confirmacao-cancelar",

                opcoes.textoCancelar ||
                "Cancelar"

            );


            /* BOTÃO CONFIRMAR */

            const aceitar = criar(

                "button",

                `trip-confirmacao-aceitar${
                    opcoes.perigoso
                        ? " trip-confirmacao-perigo"
                        : ""
                }`,

                opcoes.textoConfirmar ||
                "Confirmar"

            );

            cancelar.type = "button";

            aceitar.type = "button";

            cancelar.autofocus = true;

            acoes.append(
                cancelar,
                aceitar
            );

            dialogo.append(acoes);


            /* CONTROLAR CONFIRMAÇÃO */

            let aceito = false;


            /* CANCELAR */

            cancelar.addEventListener(
                "click",
                () => dialogo.close()
            );


            /* CONFIRMAR */

            aceitar.addEventListener(
                "click",
                () => {

                    aceito = true;

                    dialogo.close();

                }
            );


            /* FECHAR COM ESC */

            dialogo.addEventListener(
                "cancel",
                () => {

                    aceito = false;

                }
            );


            /* FINALIZAR CONFIRMAÇÃO */

            dialogo.addEventListener(

                "close",

                () => {

                    dialogo.remove();

                    if (anterior?.isConnected) {

                        anterior.focus();

                    }

                    atualizarPosicaoAvisos();

                    resolve(aceito);

                },

                { once: true }

            );


            /* EXIBIR JANELA */

            document.body.append(dialogo);

            try {

                dialogo.showModal();

                cancelar.focus();

                atualizarPosicaoAvisos();

            } catch (erro) {

                dialogo.remove();

                atualizarPosicaoAvisos();

                console.error(
                    "Erro ao abrir confirmação:",
                    erro
                );

                resolve(false);

            }

        });


        /* EVITAR CONFIRMAÇÕES SIMULTÂNEAS */

        const resultado = fila.then(executar);

        fila = resultado.catch(() => false);

        return resultado;

    }


    /* =====================================================
       MONITORAR ABERTURA E FECHAMENTO DE MODAIS
    ===================================================== */

    function monitorarModais() {

        const observador = new MutationObserver(
            registros => {

                const houveAlteracao = registros.some(
                    registro =>

                        registro.type === "childList" ||

                        registro.target.tagName ===
                            "DIALOG"

                );

                if (houveAlteracao) {

                    atualizarPosicaoAvisos();

                }

            }
        );

        observador.observe(document.body, {

            subtree: true,

            childList: true,

            attributes: true,

            attributeFilter: ["open"]

        });

        document.addEventListener(

            "close",

            atualizarPosicaoAvisos,

            true

        );

    }


    /* =====================================================
       DISPONIBILIZAR FUNÇÕES GLOBALMENTE
    ===================================================== */

    window.TripAvisos = Object.freeze({

        mostrar,

        confirmar,

        salvarParaProximaPagina,

        recuperarAvisoPendente,

        redirecionar,


        /* SUCESSO */

        sucesso: (mensagem, opcoes) => mostrar(

            mensagem,

            {
                ...opcoes,
                tipo: "sucesso"
            }

        ),


        /* ERRO */

        erro: (mensagem, opcoes) => mostrar(

            mensagem,

            {
                ...opcoes,
                tipo: "erro"
            }

        ),


        /* ATENÇÃO */

        atencao: (mensagem, opcoes) => mostrar(

            mensagem,

            {
                ...opcoes,
                tipo: "atencao"
            }

        ),


        /* INFORMAÇÃO */

        info: (mensagem, opcoes) => mostrar(

            mensagem,

            {
                ...opcoes,
                tipo: "info"
            }

        )

    });


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    function iniciarAvisos() {

        monitorarModais();

        recuperarAvisoPendente();

    }

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            iniciarAvisos,

            { once: true }

        );

    } else {

        iniciarAvisos();

    }

})();


/* =========================================================
   FIM | AVISOS COMPARTILHADOS
========================================================= */