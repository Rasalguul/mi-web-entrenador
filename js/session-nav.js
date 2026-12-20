(function () {
  const cliente = window.supabaseClient;
  if (!cliente) return;

  const enlaces = document.querySelectorAll("[data-session-action]");
  const botonLogin = document.querySelector("[data-logout-button]");
  const panelSesion = document.querySelector("[data-session-panel]");
  const formularioLogin = document.getElementById("loginForm");
  const enlaceRecuperacion = document.querySelector(".recuperar");
  const textoLogin = document.querySelector(".login > p");

  function mostrarCerrarSesion() {
    enlaces.forEach(enlace => {
      enlace.innerHTML = '<span class="indicador-sesion" aria-hidden="true"></span><span>Cerrar sesión</span>';
      enlace.href = "#cerrar-sesion";
      enlace.setAttribute("aria-label", "Sesión activa. Cerrar sesión");
    });
    if (botonLogin) botonLogin.hidden = false;
    if (panelSesion) panelSesion.hidden = false;
    if (formularioLogin) formularioLogin.hidden = true;
    if (enlaceRecuperacion) enlaceRecuperacion.hidden = true;
    if (textoLogin) textoLogin.textContent = "Has iniciado sesión en este navegador.";
  }

  function mostrarAcceso() {
    enlaces.forEach(enlace => {
      enlace.textContent = "🔐 Zona usuarios";
      enlace.href = "login.html";
      enlace.setAttribute("aria-label", "Zona de usuarios");
    });
    if (botonLogin) botonLogin.hidden = true;
    if (panelSesion) panelSesion.hidden = true;
    if (formularioLogin) formularioLogin.hidden = false;
    if (enlaceRecuperacion) enlaceRecuperacion.hidden = false;
    if (textoLogin) textoLogin.textContent = "Accede a tu espacio personal para consultar tus rutinas, vídeos y contenido.";
  }

  async function cerrarSesion(control) {
    control.disabled = true;
    try { await cliente.rpc("registrar_presencia", { p_activo: false }); } catch (_) {}
    if (control.matches("[data-session-action]")) control.textContent = "Cerrando sesión…";
    const { error } = await cliente.auth.signOut({ scope: "local" });
    if (error) {
      control.disabled = false;
      if (control.matches("[data-session-action]")) control.innerHTML = '<span class="indicador-sesion" aria-hidden="true"></span><span>Cerrar sesión</span>';
      alert("No se pudo cerrar la sesión: " + error.message);
      return;
    }
    window.location.href = "login.html?cerrada=1";
  }

  cliente.auth.getUser().then(({ data, error }) => {
    if (!error && data.user) mostrarCerrarSesion();
    else mostrarAcceso();
  });

  cliente.auth.onAuthStateChange((evento, sesion) => {
    if (evento === "SIGNED_OUT" || !sesion) mostrarAcceso();
    else mostrarCerrarSesion();
  });

  enlaces.forEach(enlace => enlace.addEventListener("click", evento => {
    if (enlace.getAttribute("href") !== "#cerrar-sesion") return;
    evento.preventDefault();
    cerrarSesion(enlace);
  }));
  if (botonLogin) botonLogin.addEventListener("click", () => cerrarSesion(botonLogin));

  let registrandoActividad = false;
  async function registrarActividad() {
    if (document.hidden || registrandoActividad) return;
    registrandoActividad = true;
    try {
      const { data } = await cliente.auth.getSession();
      if (data?.session) await cliente.rpc("registrar_presencia", { p_activo: true });
    } catch (_) {} finally { registrandoActividad = false; }
  }
  registrarActividad();
  setInterval(registrarActividad, 45000);
  document.addEventListener("visibilitychange", registrarActividad);
  window.addEventListener("focus", registrarActividad);
})();