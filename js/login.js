(function () {
  const cliente = window.supabaseClient;
  const formulario = document.getElementById("loginForm");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const ver = document.getElementById("ver-password");
  const estado = document.getElementById("estado-acceso");
  const reenviar = document.getElementById("reenviar-confirmacion");
  const entrar = formulario.querySelector('[type="submit"]');
  function mensaje(texto) {
    estado.textContent = texto;
    estado.hidden = false;
  }
  ver.addEventListener("click", () => {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    ver.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
    ver.setAttribute("aria-pressed", String(visible));
    ver.querySelector(".ojo-abierto").toggleAttribute("hidden", !visible);
    ver.querySelector(".ojo-cerrado").toggleAttribute("hidden", visible);
  });
  formulario.addEventListener("submit", async evento => {
    evento.preventDefault();
    estado.hidden = true;
    reenviar.hidden = true;
    window.configurarPersistenciaLogin(document.getElementById("recordar").checked);
    entrar.disabled = true;
    try {
      const { error } = await cliente.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
      if (error) {
        const pendiente = error.code === "email_not_confirmed" || /email not confirmed/i.test(error.message);
        mensaje(pendiente ? "Tu correo aún no está confirmado. Abre el enlace que recibiste por email." :
          (error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message)
            ? "Correo o contraseña incorrectos." : "No se pudo iniciar sesión. Inténtalo de nuevo."));
        reenviar.hidden = !pendiente;
        return;
      }
      const next = new URLSearchParams(location.search).get("next");
      location.href = next === "entrenamiento-hipertrofia" ? "entrenamiento.html?rutina=hipertrofia" : "index.html";
    } catch (_) { mensaje("No se pudo conectar. Inténtalo de nuevo."); }
    finally { entrar.disabled = false; }
  });
  document.querySelector(".recuperar").addEventListener("click", async () => {
    if (!email.value.trim() || !email.reportValidity()) { email.focus(); mensaje("Escribe tu correo para recuperar la contraseña."); return; }
    mensaje("Solicitando enlace de recuperación…");
    const { error } = await cliente.auth.resetPasswordForEmail(email.value.trim(), {
      redirectTo: "https://rasalguul.github.io/mi-web-entrenador/restablecer-contrasena.html"
    });
    mensaje(error ? "No se pudo enviar el enlace. Inténtalo más tarde." : "Se ha solicitado el enlace de recuperación. Revisa tu correo y la carpeta de spam.");
  });
  reenviar.addEventListener("click", async () => {
    if (!email.value.trim() || !email.reportValidity()) return;
    reenviar.disabled = true;
    const { error } = await cliente.auth.resend({ type: "signup", email: email.value.trim(), options: {
      emailRedirectTo: "https://rasalguul.github.io/mi-web-entrenador/login.html"
    } });
    mensaje(error ? "No se pudo reenviar la confirmación. Inténtalo más tarde." : "Se ha solicitado otro correo de confirmación. Revisa también Spam.");
    reenviar.disabled = false;
  });
})();