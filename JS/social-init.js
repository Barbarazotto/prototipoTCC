(async function () {
    const params = new URLSearchParams(location.search);
    if (params.get("social") === "ok") {
        const usuario = await TripAuth.sincronizarSessao({ exigirServidor: true });
        if (usuario) { location.replace("dashboard.html"); return; }
    }
    TripSocialAuth.verificarRetornoSocial();
    await TripSocialAuth.inicializarBotoesSociais({ redirectTo: "login.html" });
})();
