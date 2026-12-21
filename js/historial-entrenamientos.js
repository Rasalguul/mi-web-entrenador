(async function () {
  const panel = document.getElementById("historial-entrenamientos");
  const cliente = window.supabaseClient;
  const { data: auth } = await cliente.auth.getUser();
  if (!auth?.user) {
    panel.innerHTML = '<div class="historial-aviso"><p>Inicia sesión para consultar y guardar tu historial de pesos, repeticiones y sesiones.</p><a href="login.html">Iniciar sesión</a></div>';
    return;
  }
  const usuarioId = auth.user.id;
  const registros = [];
  for (let inicio = 0; ; inicio += 500) {
    const { data, error } = await cliente.from("entrenamiento_registros")
      .select("id,workout_date,session_name,routine_id,variant,intensity,exercise_name,set_number,weight_kg,reps,duration_seconds")
      .eq("user_id", usuarioId).order("workout_date", { ascending: false })
      .order("set_number", { ascending: true }).order("id").range(inicio, inicio + 499);
    if (error) {
      panel.innerHTML = '<p class="historial-aviso">No se pudo cargar el historial. Prueba de nuevo más tarde.</p>';
      return;
    }
    registros.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  const sesiones = [];
  let errorTiempos = false;
  for (let inicio = 0; ; inicio += 500) {
    const { data, error } = await cliente.from("entrenamiento_sesiones")
      .select("workout_date,routine_id,session_name,duration_seconds")
      .eq("user_id", usuarioId).not("finished_at", "is", null)
      .order("workout_date", { ascending: false }).order("id").range(inicio, inicio + 499);
    if (error) { errorTiempos = true; break; }
    sesiones.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  if (!registros.length && !sesiones.length) {
    panel.innerHTML = '<p class="historial-aviso">Todavía no hay sesiones guardadas. Completa una serie en Entrenamiento y aparecerá aquí.</p>';
    return;
  }
  function nodo(tipo, texto, clase) {
    const el = document.createElement(tipo);
    if (texto != null) el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  }
  function mostrarSerie(li, registro) {
    li.replaceChildren();
    const datos = ["Serie " + registro.set_number,
      registro.weight_kg != null ? registro.weight_kg + " kg" : "Sin peso",
      registro.reps != null ? registro.reps + " reps" : null,
      registro.duration_seconds != null ? registro.duration_seconds + " s" : null].filter(Boolean).join(" · ");
    const editar = nodo("button", "Editar peso", "editar-peso");
    editar.type = "button";
    editar.addEventListener("click", () => editarSerie(li, registro));
    li.append(nodo("span", datos), editar);
  }
  function editarSerie(li, registro) {
    const form = nodo("form", null, "form-editar-peso");
    const etiqueta = nodo("label", "Peso de la serie " + registro.set_number + " (kg)");
    const input = nodo("input");
    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = registro.weight_kg ?? "";
    etiqueta.append(input);
    const guardar = nodo("button", "Guardar cambio");
    guardar.type = "submit";
    const cancelar = nodo("button", "Cancelar", "editar-peso");
    cancelar.type = "button";
    cancelar.addEventListener("click", () => mostrarSerie(li, registro));
    const estado = nodo("span", "", "estado-edicion");
    estado.setAttribute("role", "status");
    form.append(etiqueta, guardar, cancelar, estado);
    form.addEventListener("submit", async evento => {
      evento.preventDefault();
      const peso = input.value === "" ? null : Number(input.value);
      if (peso !== null && (!Number.isFinite(peso) || peso < 0)) return;
      guardar.disabled = true;
      estado.textContent = "Guardando…";
      const { data, error } = await cliente.from("entrenamiento_registros")
        .update({ weight_kg: peso }).eq("id", registro.id).eq("user_id", usuarioId)
        .select("id,weight_kg").single();
      guardar.disabled = false;
      if (error || !data) { estado.textContent = "No se pudo guardar el cambio."; return; }
      registro.weight_kg = data.weight_kg;
      mostrarSerie(li, registro);
    });
    li.replaceChildren(form);
    input.focus();
  }
  function tiempoLegible(segundos) {
    const total = Math.max(0, Math.floor(segundos || 0));
    return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
      .map(n => String(n).padStart(2, "0")).join(":");
  }
  const claveSesion = r => [r.workout_date, r.routine_id, r.session_name].join("|");
  const tiempos = new Map(sesiones.map(s => [claveSesion(s), s]));
  const mostradas = new Set();
  const dias = new Map();
  registros.forEach(r => {
    const clave = [r.workout_date, r.routine_id, r.session_name, r.variant, r.intensity].join("|");
    if (!dias.has(clave)) dias.set(clave, []);
    dias.get(clave).push(r);
  });
  panel.replaceChildren();
  dias.forEach(items => {
    const primero = items[0];
    const articulo = nodo("article", null, "historial-dia");
    const titulo = [primero.workout_date, primero.session_name, primero.variant ? "Rutina " + primero.variant : null,
      primero.intensity ? "Tipo " + primero.intensity : null].filter(Boolean).join(" · ");
    articulo.append(nodo("h3", titulo));
    const clave = claveSesion(primero);
    const sesion = tiempos.get(clave);
    if (sesion) {
      articulo.append(nodo("p", "Tiempo de rutina · " + tiempoLegible(sesion.duration_seconds), "tiempo-guardado"));
      mostradas.add(clave);
    }
    const ejercicios = new Map();
    items.forEach(r => {
      if (!ejercicios.has(r.exercise_name)) ejercicios.set(r.exercise_name, []);
      ejercicios.get(r.exercise_name).push(r);
    });
    ejercicios.forEach((series, nombre) => {
      const bloque = nodo("div", null, "historial-ejercicio");
      const lista = nodo("ul");
      bloque.append(nodo("strong", nombre.toLocaleUpperCase("es-ES")), lista);
      series.forEach(r => {
        const li = nodo("li");
        mostrarSerie(li, r);
        lista.append(li);
      });
      articulo.append(bloque);
    });
    panel.append(articulo);
  });
  sesiones.filter(s => !mostradas.has(claveSesion(s))).forEach(s => {
    const articulo = nodo("article", null, "historial-dia");
    articulo.append(nodo("h3", s.workout_date + " · " + s.session_name),
      nodo("p", "Tiempo de rutina · " + tiempoLegible(s.duration_seconds), "tiempo-guardado"));
    panel.append(articulo);
  });
  if (errorTiempos) panel.append(nodo("p", "No se pudieron cargar los tiempos de sesión.", "historial-aviso"));
})();