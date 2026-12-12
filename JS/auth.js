/* =========================================================
   TRIPINSIGHT | CLIENTE DE AUTENTICAÇÃO, SESSÃO E CSRF
========================================================= */

(function () {

    "use strict";

    if (window.TripAuth) {
        return;
    }

    const CHAVE_USUARIO = "usuario";
    const CHAVE_CSRF_SESSAO = "tripinsight_csrf_token";
    const COOKIE_CSRF = "tripinsight_csrf";

    let csrfMemoria = "";
    let promessaSincronizacao = null;

    function resolverApiUrl() {
        try {
            const loc = window.location;
            if (loc && loc.origin && loc.origin !== "null") {
                const host = loc.hostname || "127.0.0.1";
                const porta = loc.port || "";
                if (porta === "8000") {
                    return loc.origin;
                }
                if (host === "localhost" || host === "127.0.0.1") {
                    return `${loc.protocol}//${host}:8000`;
                }
                return loc.origin;
            }
        } catch {
            /* fallback abaixo */
        }
        return "http://127.0.0.1:8000";
    }

    const API_URL = resolverApiUrl();

    function lerCookie(nome) {
        try {
            const partes = document.cookie ? document.cookie.split("; ") : [];
            const prefixo = `${encodeURIComponent(nome)}=`;
            for (const parte of partes) {
                if (parte.startsWith(prefixo)) {
                    return decodeURIComponent(parte.slice(prefixo.length));
                }
            }
        } catch {
            /* ignora */
        }
        return "";
    }

    function obterCsrfToken() {
        const doCookie = lerCookie(COOKIE_CSRF);
        if (doCookie) {
            csrfMemoria = doCookie;
            return doCookie;
        }
        if (csrfMemoria) {
            return csrfMemoria;
        }
        try {
            return sessionStorage.getItem(CHAVE_CSRF_SESSAO) || "";
        } catch {
            return "";
        }
    }

    function definirCsrfToken(token) {
        if (typeof token !== "string" || !token.trim()) {
            return;
        }
        csrfMemoria = token.trim();
        try {
            sessionStorage.setItem(CHAVE_CSRF_SESSAO, csrfMemoria);
        } catch {
            /* ignora */
        }
    }

    function sanitizarUsuario(usuario) {
        if (!usuario || typeof usuario !== "object") {
            return null;
        }
        const id = Number(usuario.id);
        if (!Number.isSafeInteger(id) || id <= 0) {
            return null;
        }
        return {
            id,
            nome: String(usuario.nome || "Viajante"),
            email: usuario.email ? String(usuario.email) : null,
            foto_perfil: usuario.foto_perfil ? String(usuario.foto_perfil) : null,
            tem_senha_local: usuario.tem_senha_local !== false,
            provedores_vinculados: Array.isArray(usuario.provedores_vinculados)
                ? usuario.provedores_vinculados
                : [],
        };
    }

    function obterUsuarioLocal() {
        try {
            const bruto = localStorage.getItem(CHAVE_USUARIO);
            if (!bruto) return null;
            return sanitizarUsuario(JSON.parse(bruto));
        } catch {
            return null;
        }
    }

    function salvarSessaoLocal(usuario, csrfToken) {
        const limpo = sanitizarUsuario(usuario);
        if (!limpo) {
            limparSessaoLocal();
            return null;
        }
        try {
            localStorage.setItem(CHAVE_USUARIO, JSON.stringify(limpo));
        } catch {
            /* ignora */
        }
        if (csrfToken) {
            definirCsrfToken(csrfToken);
        }
        window.dispatchEvent(
            new CustomEvent("tripinsight:sessaoAtualizada", { detail: { usuario: limpo } })
        );
        return limpo;
    }

    function limparSessaoLocal() {
        csrfMemoria = "";
        try {
            localStorage.removeItem(CHAVE_USUARIO);
            sessionStorage.removeItem(CHAVE_CSRF_SESSAO);
        } catch {
            /* ignora */
        }
        window.dispatchEvent(
            new CustomEvent("tripinsight:sessaoAtualizada", { detail: { usuario: null } })
        );
    }

    function resolverUrlImagem(caminho) {
        if (!caminho) return null;
        const limpo = String(caminho).trim();
        if (!limpo) return null;
        if (/^https?:\/\//i.test(limpo) || limpo.startsWith("data:")) {
            return limpo;
        }
        const normalizado = limpo.replace(/\\/g, "/").replace(/^\/+/, "");
        if (normalizado.startsWith("uploads/")) {
            return `${API_URL}/${normalizado}`;
        }
        return limpo;
    }

    async function apiFetch(urlOuRota, opcoes = {}) {
        const url = /^https?:\/\//i.test(urlOuRota)
            ? urlOuRota
            : `${API_URL}${urlOuRota.startsWith("/") ? "" : "/"}${urlOuRota}`;

        const alvo = new URL(url, API_URL);
        if (alvo.origin !== new URL(API_URL).origin) {
            throw new Error("Origem da API não autorizada.");
        }
        const metodo = String(opcoes.method || "GET").toUpperCase();
        const headers = new Headers(opcoes.headers || {});

        if (!["GET", "HEAD", "OPTIONS"].includes(metodo)) {
            let csrf = obterCsrfToken();
            if (!csrf && !["/login", "/usuarios", "/contato", "/recuperar-senha", "/redefinir-senha"].includes(alvo.pathname)) {
                await sincronizarSessao({ forcar: true }).catch(() => null);
                csrf = obterCsrfToken();
            }
            if (csrf && !headers.has("X-CSRF-Token")) {
                headers.set("X-CSRF-Token", csrf);
            }
        }

        const config = {
            ...opcoes,
            method: metodo,
            headers,
            credentials: "include",
        };

        const resposta = await fetch(url, config);

        if (resposta.status === 401 && !opcoes.ignorar401) {
            limparSessaoLocal();
            if (/\/(dashboard|perfil|planejamento|experiencias|destino-detalhe)\.html$/.test(location.pathname)) {
                location.replace("login.html");
            }
        }

        return resposta;
    }

    async function sincronizarSessao(opcoes = {}) {
        if (promessaSincronizacao && !opcoes.forcar) {
            return promessaSincronizacao;
        }

        promessaSincronizacao = (async () => {
            try {
                const resposta = await fetch(`${API_URL}/auth/me`, {
                    method: "GET",
                    credentials: "include",
                });

                if (resposta.status === 401 || resposta.status === 403) {
                    limparSessaoLocal();
                    return null;
                }

                if (!resposta.ok) {
                    return opcoes.exigirServidor ? null : obterUsuarioLocal();
                }

                const dados = await resposta.json().catch(() => null);
                if (!dados?.autenticado || !dados?.usuario) {
                    limparSessaoLocal();
                    return null;
                }

                return salvarSessaoLocal(dados.usuario, dados.csrf_token);
            } catch {
                return opcoes.exigirServidor ? null : obterUsuarioLocal();
            } finally {
                promessaSincronizacao = null;
            }
        })();

        return promessaSincronizacao;
    }

    async function exigirAutenticacao(opcoes = {}) {
        const usuario = await sincronizarSessao({ forcar: true, exigirServidor: true });
        if (usuario) {
            return usuario;
        }

        const destino = opcoes.destino || "login.html";
        const mensagem =
            opcoes.mensagem ||
            "Faça login para acessar sua conta no TripInsight.";

        if (window.TripAvisos && typeof window.TripAvisos.redirecionar === "function") {
            window.TripAvisos.redirecionar(destino, mensagem, {
                tipo: "atencao",
                substituirHistorico: true,
            });
        } else {
            window.location.replace(destino);
        }

        return null;
    }

    async function logout(opcoes = {}) {
        try {
            const resposta = await apiFetch("/logout", {
                method: "POST",
                ignorar401: true,
            });
            if (!resposta.ok && resposta.status !== 401) throw new Error("Logout recusado");
        } catch {
            if (window.TripAvisos) window.TripAvisos.erro("Não foi possível encerrar a sessão no servidor. Tente novamente.");
            return false;
        }

        limparSessaoLocal();

        const destino = opcoes.destino || "index.html";
        const mensagem = opcoes.mensagem || "Você saiu da sua conta.";

        if (opcoes.redirecionar !== false) {
            if (window.TripAvisos && typeof window.TripAvisos.redirecionar === "function") {
                window.TripAvisos.redirecionar(destino, mensagem, {
                    tipo: "info",
                    substituirHistorico: true,
                });
            } else {
                window.location.replace(destino);
            }
        }
    }

    window.TripAuth = {
        API_URL,
        apiFetch,
        obterCsrfToken,
        definirCsrfToken,
        obterUsuarioLocal,
        salvarSessaoLocal,
        limparSessaoLocal,
        resolverUrlImagem,
        sincronizarSessao,
        exigirAutenticacao,
        logout,
    };

})();
