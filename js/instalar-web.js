let avisoInstalacion = null;
const instalarWeb = document.getElementById("instalar-web");
const estadoInstalar = document.getElementById("estado-instalar");
window.addEventListener("beforeinstallprompt", evento => { evento.preventDefault(); avisoInstalacion = evento; });
instalarWeb.addEventListener("click", async () => {
  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) {
    estadoInstalar.textContent = "Ya estás usando la web instalada."; return;
  }
  if (avisoInstalacion) {
    const evento = avisoInstalacion; avisoInstalacion = null;
    await evento.prompt(); const opcion = await evento.userChoice;
    estadoInstalar.textContent = opcion.outcome === "accepted" ? "Instalación solicitada." : "Puedes instalarla cuando quieras.";
    return;
  }
  estadoInstalar.textContent = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    ? "Abre esta web en Safari, pulsa Compartir y elige Añadir a pantalla de inicio."
    : "Abre el menú del navegador y elige Instalar aplicación o Añadir a pantalla de inicio. Si estás en Instagram, abre primero la web en Chrome o Safari.";
});
window.addEventListener("appinstalled", () => { estadoInstalar.textContent = "Aplicación instalada."; avisoInstalacion = null; });
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));