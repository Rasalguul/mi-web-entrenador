(function () {
  const cliente = window.supabaseClient;
  if (!cliente) return;

  const enlaces = document.querySelectorAll("[data-session-action]");
  if (!enlaces.length) return;

  function mostrarCerrarSesion() {
    enlaces.forEach(enlace => {
      enlace.textContent = "Cerrar sesión";
      enlace.href = "#cerrar-sesion";
      enlace.setAttribute("aria-label", "Cerrar sesión");
    });
  }

  function mostrarAcceso() {
    enlaces.forEach(enlace => {
      enlace.textContent = "🔐 Zona usuarios";
      enlace.href = "login.html";
      enlace.setAttribute("aria-label", "Zona de usuarios");
    });
  }

  cliente.auth.getUser().then(({ data, error }) => {
    if (!error && data.user) mostrarCerrarSesion();
  });

  cliente.auth.onAuthStateChange((evento, sesion) => {
    if (evento === "SIGNED_OUT" || !sesion) mostrarAcceso();
    else mostrarCerrarSesion();
  });

  enlaces.forEach(enlace => enlace.addEventListener("click", async evento => {
    if (enlace.getAttribute("href") !== "#cerrar-sesion") return;
    evento.preventDefault();
    enlace.textContent = "Cerrando sesión…";
    enlace.setAttribute("aria-disabled", "true");
    const { error } = await cliente.auth.signOut({ scope: "local" });
    if (error) {
      enlace.textContent = "Cerrar sesión";
      enlace.removeAttribute("aria-disabled");
      alert("No se pudo cerrar la sesión: " + error.message);
      return;
    }
    window.location.href = "login.html?cerrada=1";
  }));
})();