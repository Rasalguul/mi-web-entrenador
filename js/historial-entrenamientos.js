(async function () {
  const panel = document.getElementById("historial-entrenamientos");
  const cliente = window.supabaseClient;
  const { data: auth } = await cliente.auth.getUser();
  if (!auth?.user) {
    panel.innerHTML = '<div class="historial-aviso"><p>Inicia sesión para consultar y guardar tu historial de pesos, repeticiones y sesiones.</p><a href="login.html">Iniciar sesión</a></div>';
    return;
  }
  const usuarioId = auth.user.id;
  try {
    const clave = "libro_reinicio_v1:" + usuarioId;
    const reinicio = JSON.parse(sessionStorage.getItem(clave) || "null");
    sessionStorage.removeItem(clave);
    if (reinicio && ["hipertrofia","fuerza","recomposicion"].includes(reinicio.rutina) && /^\d{4}-\d{2}-\d{2}$/.test(reinicio.fecha)) {
      const aviso = document.createElement("section");
      aviso.className = "aviso-reinicio";
      const texto = document.createElement("p");
      texto.textContent = "Día eliminado. Puedes empezar la rutina con la fecha de hoy. Para otro día, usa el calendario.";
      const enlace = document.createElement("a");
      const parametros = new URLSearchParams({ rutina: reinicio.rutina, reiniciar: "1" });
      enlace.href = "entrenamiento.html?" + parametros.toString();
      enlace.textContent = "Empezar rutina de hoy";
      aviso.append(texto, enlace);
      panel.before(aviso);
    }
  } catch (_) {}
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
  function botonEliminar(etiqueta, pregunta, accion, reinicio = null) {
    const boton = nodo("button", "×", "eliminar-libro");
    boton.type = "button";
    boton.title = etiqueta;
    boton.setAttribute("aria-label", etiqueta);
    boton.addEventListener("click", async () => {
      if (!confirm(pregunta + " Esta acción no se puede deshacer.")) return;
      boton.disabled = true;
      try {
        const { error } = await accion();
        if (error) throw error;
        if (reinicio) {
          try {
            const clave = "libro_posicion_v1:" + usuarioId;
            const posicion = JSON.parse(localStorage.getItem(clave) || "null");
            if (posicion?.rutina === reinicio.rutina && posicion?.fecha === reinicio.fecha) localStorage.removeItem(clave);
            sessionStorage.setItem("libro_reinicio_v1:" + usuarioId, JSON.stringify(reinicio));
          } catch (_) {}
        }
        location.reload();
      } catch (_) {
        boton.disabled = false;
        alert("No se pudo eliminar. Inténtalo de nuevo.");
      }
    });
    return boton;
  }
  function cabeceraDia(articulo, titulo, fecha, rutina, nombre) {
    const cabecera = nodo("div", null, "cabecera-dia-libro");
    cabecera.append(nodo("h3", titulo), botonEliminar("Eliminar rutina del día",
      "¿Quieres eliminar toda esta rutina del día " + fecha + "?",
      () => cliente.rpc("eliminar_dia_libro", { p_fecha: fecha, p_rutina: rutina, p_nombre: nombre }), { fecha, rutina }));
    articulo.append(cabecera);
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
    const acciones = nodo("div", null, "acciones-serie-libro");
    acciones.append(editar, botonEliminar("Eliminar serie " + registro.set_number,
      "¿Quieres eliminar la serie " + registro.set_number + " de " + registro.exercise_name + "?",
      () => cliente.rpc("eliminar_serie_libro", { p_id: registro.id })));
    li.append(nodo("span", datos), acciones);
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
  const logros = new Map();
  try {
    const { data } = await cliente.rpc("logros_libro_entrenamiento");
    (data || []).forEach(l => logros.set(l.fecha + "|" + l.nombre, l));
  } catch (_) {}
  panel.replaceChildren();
  dias.forEach(items => {
    const primero = items[0];
    const articulo = nodo("article", null, "historial-dia");
    const titulo = [primero.workout_date, primero.session_name, primero.variant ? "Rutina " + primero.variant : null,
      primero.intensity ? "Tipo " + primero.intensity : null].filter(Boolean).join(" · ");
    cabeceraDia(articulo, titulo, primero.workout_date, primero.routine_id, primero.session_name);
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
      const tituloEjercicio = nodo("strong", nombre.toLocaleUpperCase("es-ES"));
      const logro = logros.get(primero.workout_date + "|" + nombre.trim().toLocaleLowerCase("es-ES"));
      if (logro && (logro.es_record || logro.es_igual)) {
        const distintivo = nodo("span", logro.es_record ? "👑" : "=", "distintivo-peso");
        const descripcion = logro.es_record ? "Récord de peso" : "Mismo peso en cuatro días de registro";
        distintivo.title = descripcion;
        distintivo.setAttribute("aria-label", descripcion);
        tituloEjercicio.append(" ", distintivo);
      }
      bloque.append(tituloEjercicio, lista);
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
    cabeceraDia(articulo, s.workout_date + " · " + s.session_name, s.workout_date, s.routine_id, s.session_name);
    articulo.append(nodo("p", "Tiempo de rutina · " + tiempoLegible(s.duration_seconds), "tiempo-guardado"));
    panel.append(articulo);
  });
  if (errorTiempos) panel.append(nodo("p", "No se pudieron cargar los tiempos de sesión.", "historial-aviso"));
})();

(async function () {
  const panel = document.getElementById("pdf-mensuales");
  if (!panel) return;
  const cliente = window.supabaseClient;
  const mensaje = texto => { panel.textContent = texto; };
  const { data: auth } = await cliente.auth.getUser();
  if (!auth?.user) { mensaje("Inicia sesión para descargar tus PDF mensuales."); return; }
  const uid = auth.user.id;
  const meses = new Set();
  try {
    const { data: archivos, error: errorArchivos } = await cliente.from("libros_mensuales_pdf")
      .select("mes").eq("user_id", uid);
    if (errorArchivos) throw errorArchivos;
    (archivos || []).forEach(a => meses.add(a.mes.slice(0, 7)));
    for (const tabla of ["entrenamiento_registros", "entrenamiento_sesiones"]) {
      for (let inicio = 0; ; inicio += 500) {
        let consulta = cliente.from(tabla).select("workout_date,id").eq("user_id", uid)
          .order("workout_date", { ascending: false }).order("id").range(inicio, inicio + 499);
        if (tabla === "entrenamiento_sesiones") consulta = consulta.not("finished_at", "is", null);
        const { data, error } = await consulta;
        if (error) throw error;
        (data || []).forEach(r => meses.add(r.workout_date.slice(0, 7)));
        if (!data || data.length < 500) break;
      }
    }
    const ahora = new Date();
    const actual = ahora.getFullYear() + "-" + String(ahora.getMonth() + 1).padStart(2, "0");
    const disponibles = [...meses].filter(m => m <= actual).sort().reverse();
    if (!disponibles.length) { mensaje("Todavía no hay registros para crear un PDF mensual."); return; }
    panel.replaceChildren();
    for (const mes of disponibles) {
      const fila = document.createElement("div");
      fila.className = "pdf-mes";
      const nombre = document.createElement("span");
      const fecha = new Date(mes + "-01T12:00:00");
      nombre.textContent = fecha.toLocaleDateString("es-ES", { month: "long", year: "numeric" }) +
        (mes === actual ? " · En curso" : "");
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = "Descargar PDF";
      const estado = document.createElement("small");
      estado.setAttribute("role", "status");
      boton.addEventListener("click", async () => {
        boton.disabled = true;
        estado.textContent = "Preparando PDF…";
        try {
          const { data, error } = await cliente.rpc("descargar_libro_mensual", { p_mes: mes + "-01" });
          if (error || !data) throw error || new Error("PDF vacío");
          const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
          const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
          const enlace = document.createElement("a");
          enlace.href = url;
          enlace.download = "libro-entrenamiento-" + mes + ".pdf";
          document.body.append(enlace);
          enlace.click();
          enlace.remove();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
          estado.textContent = "PDF descargado.";
        } catch (_) {
          estado.textContent = "No se pudo descargar el PDF. Inténtalo de nuevo.";
        } finally { boton.disabled = false; }
      });
      fila.append(nombre, boton, estado);
      panel.append(fila);
    }
  } catch (_) { mensaje("No se pudieron cargar los PDF mensuales."); }
})();
