(function () {
  const cliente = window.supabaseClient;
  const panel = document.getElementById("notas-entrenador");
  if (!cliente || !panel) return;
  let firma = null;
  let cargando = false;
  async function cargarNotas() {
    if (cargando) return;
    cargando = true;
    try {
      const { data: auth } = await cliente.auth.getUser();
      if (!auth?.user) { panel.hidden = true; return; }
      const { data, error } = await cliente.from("entrenamiento_notas")
        .select("id,mensaje,created_at").eq("user_id", auth.user.id)
        .order("created_at", { ascending: false }).limit(100);
      if (error) return;
      const nuevaFirma = JSON.stringify(data || []);
      if (nuevaFirma === firma) return;
      firma = nuevaFirma;
      panel.replaceChildren();
      panel.hidden = !data?.length;
      if (!data?.length) return;
      const titulo = document.createElement("h2");
      titulo.textContent = "Notas de tu entrenador";
      panel.append(titulo);
      data.forEach(nota => {
        const articulo = document.createElement("article");
        articulo.className = "nota-entrenador";
        const fecha = document.createElement("small");
        fecha.textContent = new Date(nota.created_at).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" });
        const mensaje = document.createElement("p");
        mensaje.textContent = nota.mensaje;
        articulo.append(fecha, mensaje);
        panel.append(articulo);
      });
    } catch (_) {} finally { cargando = false; }
  }
  cargarNotas();
  setInterval(() => { if (!document.hidden) cargarNotas(); }, 45000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) cargarNotas(); });
})();