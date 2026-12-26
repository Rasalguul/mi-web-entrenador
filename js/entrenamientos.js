const rutinas = {
  hipertrofia: { nombre: "Hipertrofia", descansoPorDefecto: 90, bloques: [] },
  fuerza: { nombre: "Fuerza", descansoPorDefecto: 180, bloques: [] },
  recomposicion: {
    nombre: "Recomposición Corporal",
    descansoPorDefecto: 90,
    bloques: [{
      nombre: "Rutina",
      ejercicios: [
        { id: "dominadas", nombre: "Dominadas", series: 5, repeticiones: { min: 10, max: 10 } },
        { id: "flexiones", nombre: "Flexiones", series: 5, repeticiones: { min: 10, max: 10 } },
        { id: "giros-rusos", nombre: "Giros rusos con mancuerna", series: 4, repeticiones: { min: 15, max: 15 }, porLado: true },
        { id: "plancha", nombre: "Planks (plancha)", series: 4, duracionSegundos: 30 }
      ]
    }]
  }
};

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[caracter]);
}

let rutinaActual = null;
let temporizador = null;
let segundosRestantes = 0;
let sesionHipertrofia = null;
let contextoAudio = null;
let relojSesionActivo = null;
let actualizarAvisoSiguiente = null;
function cerrarVistaReloj() {
  if (relojSesionActivo) relojSesionActivo.limpiar();
  relojSesionActivo = null;
}
function formatearTiempoSesion(segundos) {
  const total = Math.max(0, Math.floor(segundos || 0));
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
}
const selector = document.querySelectorAll("[data-rutina]");
const nombreRutina = document.getElementById("nombre-rutina");
const contenidoRutina = document.getElementById("contenido-rutina");
const timer = document.getElementById("timer");
const timerPanel = document.getElementById("timer-panel");
const cliente = window.supabaseClient;
const fechaLocal = () => {
  const ahora = new Date();
  return new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

let interaccionInicial = false;
["pointerdown", "keydown", "wheel", "touchstart"].forEach(evento => {
  window.addEventListener(evento, () => { interaccionInicial = true; }, { once: true, passive: true });
});

let posicionReanudada = null;
let revisionPosicion = 0;
async function guardarPosicion(tarjeta) {
  if (!tarjeta) return;
  const revision = ++revisionPosicion;
  const contexto = contextoRegistro(tarjeta);
  try {
    const { data } = await cliente.auth.getSession();
    if (revision !== revisionPosicion || !data?.session?.user) return;
    localStorage.setItem("libro_posicion_v1:" + data.session.user.id, JSON.stringify({
      rutina: contexto.routine_id, fecha: contexto.workout_date, ejercicio: tarjeta.dataset.ejercicio
    }));
  } catch (_) {}
}
async function borrarPosicion() {
  ++revisionPosicion;
  try {
    const { data } = await cliente.auth.getSession();
    if (data?.session?.user) localStorage.removeItem("libro_posicion_v1:" + data.session.user.id);
  } catch (_) {}
}

async function restaurarSerieActual(navegacion, fecha, rutina, restaurar) {
  try {
    await cargarRegistros(fecha, rutina);
  } catch (_) {
    // Si no se puede consultar el historial, se conserva la vista inicial.
    return;
  }
  if (restaurar && parametros.get("reiniciar") === "1" && contenidoRutina.querySelector(".serie.completada")) {
    const aviso = document.createElement("p");
    aviso.className = "estado-reanudacion";
    aviso.setAttribute("role", "status");
    aviso.textContent = "Hoy ya tienes series guardadas. Se conservan para evitar duplicados. Puedes eliminarlas desde Libros si quieres empezar de cero.";
    contenidoRutina.before(aviso);
  }
  if (restaurar && !interaccionInicial) navegacion?.irASerieActual(posicionReanudada?.ejercicio);
  posicionReanudada = null;
}

function centrarEnMovil(elemento) {
  if (!elemento || !window.matchMedia("(max-width: 700px)").matches) return;
  requestAnimationFrame(() => {
    if (!elemento.isConnected) return;
    const rect = elemento.getBoundingClientRect();
    const menu = document.querySelector(".menu");
    const margen = Math.max(12, (menu?.getBoundingClientRect().height || 0) + 10);
    const alto = Math.max(0, window.innerHeight - margen - 12);
    const desplazamiento = rect.top + window.scrollY - margen - Math.max(0, (alto - rect.height) / 2);
    window.scrollTo({ top: Math.max(0, desplazamiento), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
}

function fechaSolicitada() {
  return parametros.get("reiniciar") === "1" ? fechaLocal() : null;
}
function fechaParaRutina(id) {
  if (posicionReanudada?.rutina === id) return posicionReanudada.fecha;
  return (rutinaSolicitada === id ? fechaSolicitada() : null) || fechaLocal();
}

function mostrarAccesoHipertrofia() {
  contenidoRutina.innerHTML = '<div class="estado-vacio"><div class="estado-icono">🔒</div><h3>Rutina privada</h3><p>Inicia sesión con tu cuenta autorizada para consultar Hipertrofia.</p><a class="boton-sustituir" href="login.html?next=entrenamiento-hipertrofia">Iniciar sesión</a></div>';
}

async function cargarCalendarioHipertrofia(enfocar = false, restaurar = false) {
  const { data: userData } = await cliente.auth.getUser();
  if (rutinaActual !== rutinas.hipertrofia) return;
  if (!userData?.user) { mostrarAccesoHipertrofia(); if (enfocar) centrarEnMovil(contenidoRutina.firstElementChild); return; }
  const { data, error } = await cliente.from("hipertrofia_programa")
    .select("calendario, ejercicios").eq("owner_id", userData.user.id).maybeSingle();
  if (rutinaActual !== rutinas.hipertrofia) return;
  if (error || !data) {
    contenidoRutina.innerHTML = '<div class="estado-vacio"><h3>Sin acceso</h3><p>Esta rutina está disponible únicamente para la cuenta autorizada.</p></div>';
    if (enfocar) centrarEnMovil(contenidoRutina.firstElementChild);
    return;
  }
  window.planHipertrofia = data;
  const fechaHoy = fechaLocal();
  const indiceHoy = data.calendario.findIndex(dia => dia.fecha === fechaHoy);
  const primerDiaFuturo = data.calendario.findIndex(dia => dia.fecha > fechaHoy);
  const fechaElegida = posicionReanudada?.rutina === "hipertrofia" ? posicionReanudada.fecha :
    (rutinaSolicitada === "hipertrofia" ? fechaSolicitada() : null);
  const indiceGuardado = fechaElegida ? data.calendario.findIndex(d => d.fecha === fechaElegida) : -1;
  const sinSesionHoy = parametros.get("reiniciar") === "1" && indiceHoy < 0 && !posicionReanudada;
  const indiceInicial = sinSesionHoy ? -1 : (indiceGuardado >= 0 ? indiceGuardado : (indiceHoy >= 0 ? indiceHoy : (primerDiaFuturo >= 0 ? primerDiaFuturo : 0)));
  const opciones = data.calendario.map((dia, indice) => {
    const fecha = new Date(dia.fecha + "T12:00:00");
    const detalle = dia.sesion === "Descanso" ? "Descanso" :
      [dia.sesion, dia.rutina, dia.tipo, dia.reps ? dia.reps + " reps" : null].filter(Boolean).join(" · ");
    const seleccionado = indice === indiceInicial ? " selected" : "";
    return '<option value="' + indice + '"' + seleccionado + '>' + escaparHTML(fecha.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }) + " · " + detalle) + "</option>";
  }).join("");
  contenidoRutina.innerHTML = '<label class="selector-dia">Sesiones del calendario<select id="fecha-hipertrofia">' +
    (sinSesionHoy ? '<option value="" selected>Elige una fecha</option>' : '') + opciones + '</select></label><div id="detalle-hipertrofia"></div>';
  const select = document.getElementById("fecha-hipertrofia");
  select.addEventListener("change", () => {
    if (select.value === "") return;
    mostrarSesionHipertrofia(Number(select.value));
    guardarPosicion(document.querySelector("#detalle-hipertrofia .ejercicio:not([hidden])"));
    centrarEnMovil(select.closest(".selector-dia"));
  });
  if (sinSesionHoy) document.getElementById("detalle-hipertrofia").textContent = "No hay una sesión programada para hoy. Puedes elegir otro día en el calendario.";
  else mostrarSesionHipertrofia(indiceInicial, restaurar);
  if (enfocar) {
    centrarEnMovil(select.closest(".selector-dia"));
    guardarPosicion(document.querySelector("#detalle-hipertrofia .ejercicio:not([hidden])"));
  }
}

function mostrarSesionHipertrofia(indice, restaurar = false) {
  cerrarVistaReloj();
  const plan = window.planHipertrofia;
  const dia = plan?.calendario[indice];
  const detalle = document.getElementById("detalle-hipertrofia");
  if (!dia || !detalle) return;
  sesionHipertrofia = dia;
  if (dia.sesion === "Descanso") {
    rutinaActual.bloques = [];
    detalle.innerHTML = '<div class="estado-vacio"><div class="estado-icono">😌</div><h3>Descanso</h3><p>Hoy toca descansar.</p></div>';
    return;
  }
  if (dia.sesion === "ABS") {
    rutinaActual.bloques = [];
    detalle.innerHTML = '<div class="rutina-cabecera"><span class="etiqueta">SESIÓN DEL DÍA</span><h3>' +
      escaparHTML(dia.dia + " · ABS") + '</h3><p class="objetivo">Rutina ' + escaparHTML(dia.rutina) +
      ' · Tipo ' + escaparHTML(dia.tipo) + ' · ' + escaparHTML(dia.reps) +
      ' reps</p></div><div class="estado-vacio"><div class="estado-icono">🏋️</div><h3>Faltan ejercicios</h3><p>El Excel marca ABS, pero no incluye ejercicios abdominales.</p></div>';
    return;
  }
  if (dia.sesion === "Cardio" && Number(dia.minutos) > 0) {
    mostrarCardioMinutos(detalle, dia, indice, restaurar);
    return;
  }
  const ejercicios = plan.ejercicios
    .filter(e => e.grupo === dia.sesion && (!e.rutina || e.rutina === dia.rutina || e.rutina === "A y B"))
    .map(e => {
      const repObjetivo = e.reps ?? dia.reps;
      const rango = typeof repObjetivo === "string" ? repObjetivo.match(/^(\d+)\s*[-–]\s*(\d+)$/) : null;
      const repsMin = rango ? Number(rango[1]) : Number(repObjetivo);
      const repsMax = rango ? Number(rango[2]) : repsMin;
      const clavePeso = dia.tipo === "C" ? "kgC" : "kgD";
      return {
        id: "hipertrofia-" + indice + "-" + slug(e.nombre),
        nombre: e.nombre, series: e.series ?? 3,
        repeticiones: Number.isFinite(repsMin) && repsMin > 0 ? { min: repsMin, max: repsMax } : null,
        ...(Object.prototype.hasOwnProperty.call(e, clavePeso) ? { pesoObjetivo: e[clavePeso] } : {}),
        nota: e.nota
      };
    });
  rutinaActual.bloques = [{ nombre: dia.sesion, ejercicios }];
  const metaSesion = [dia.rutina ? "Rutina " + dia.rutina : null, dia.tipo ? "Tipo " + dia.tipo : null, dia.reps ? dia.reps + " reps" : null].filter(Boolean).join(" · ");
  detalle.innerHTML = '<div class="rutina-cabecera"><span class="etiqueta">SESIÓN DEL DÍA · ' +
    escaparHTML(dia.fecha) + '</span><h3>' + escaparHTML(dia.dia + " · " + dia.sesion) +
    '</h3>' + (metaSesion ? '<p class="objetivo">' + escaparHTML(metaSesion) + '</p>' : '') + '</div>' +
    ejercicios.map(crearEjercicio).join("");
  const navegacion = activarNavegacionEjercicios(detalle);
  restaurarSerieActual(navegacion, dia.fecha, "hipertrofia", restaurar);
}

function slug(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function cargarRutina(id, enfocar = false, restaurar = false) {
  cerrarVistaReloj();
  rutinaActual = rutinas[id];
  selector.forEach(b => b.classList.toggle("activo", b.dataset.rutina === id));
  nombreRutina.textContent = rutinaActual.nombre;
  if (id === "hipertrofia") { cargarCalendarioHipertrofia(enfocar, restaurar); return; }
  sesionHipertrofia = null;
  if (!rutinaActual.bloques.length) {
    contenidoRutina.innerHTML = '<div class="estado-vacio"><div class="estado-icono">🏋️</div><h3>Rutina preparada</h3><p>La estructura está lista. Aquí aparecerán los ejercicios cuando se configure esta rutina.</p></div>';
    if (enfocar) centrarEnMovil(contenidoRutina.firstElementChild);
    return;
  }
  contenidoRutina.innerHTML = rutinaActual.bloques.map(b => '<section class="bloque"><h3>' +
    escaparHTML(b.nombre) + '</h3>' + b.ejercicios.map(crearEjercicio).join("") + '</section>').join("");
  const navegacion = activarNavegacionEjercicios(contenidoRutina);
  restaurarSerieActual(navegacion, fechaParaRutina(id), id, restaurar);
  if (enfocar) {
    centrarEnMovil(contenidoRutina.querySelector(".ejercicio"));
    guardarPosicion(contenidoRutina.querySelector(".ejercicio"));
  }
}

function mostrarCardioMinutos(detalle, dia, indice, restaurar) {
  const minutos = Number(dia.minutos);
  detalle.innerHTML = '<div class="rutina-cabecera"><span class="etiqueta">SESIÓN DEL DÍA · ' +
    escaparHTML(dia.fecha) + '</span><h3>' + escaparHTML(dia.dia + " · Cardio") + '</h3></div>' +
    '<article class="ejercicio" data-ejercicio="hipertrofia-' + indice + '-cardio" data-nombre="Cardio" data-reps="" data-duracion="' + (minutos * 60) + '" data-peso-objetivo="">' +
    '<div class="ejercicio-cabecera"><div><span class="etiqueta">CARDIO</span><h4>CARDIO</h4></div></div>' +
    '<div class="objetivo">' + minutos + ' minutos</div><div class="series">' +
    '<div class="serie" data-serie="1" data-minutos="true"><strong>Duración</strong>' +
    '<input type="hidden" value=""><input type="number" min="1" step="1" value="' + minutos + '" aria-label="Minutos de cardio">' +
    '<button type="button" class="iniciar-cardio" onclick="iniciarCardioMinutos(this)">▶ Iniciar cardio</button></div></div></article>';
  rutinaActual.bloques = [{ nombre: "Cardio", ejercicios: [{ id: "hipertrofia-" + indice + "-cardio", nombre: "Cardio", duracionSegundos: minutos * 60 }] }];
  const navegacion = activarNavegacionEjercicios(detalle);
  const tarjeta = detalle.querySelector(".ejercicio");
  const reloj = relojSesionActivo;
  let guardando = false;
  let avisado = false;
  reloj.elemento.addEventListener("objetivo-cardio", async () => {
    if (guardando || !tarjeta.isConnected || tarjeta.querySelector(".completada")) return;
    if (!avisado) { emitirPitido(); avisado = true; }
    guardando = true;
    try {
      await completarSerie(tarjeta.querySelector("button"), 0);
    } finally { guardando = false; }
  });
  restaurarSerieActual(navegacion, dia.fecha, "hipertrofia", restaurar);
}

async function iniciarCardioMinutos(boton) {
  prepararAudio();
  boton.disabled = true;
  try {
    const iniciado = await relojSesionActivo?.iniciar();
    if (iniciado) boton.textContent = "Cardio en marcha";
    else { boton.disabled = false; boton.textContent = "▶ Iniciar cardio"; }
  } catch (_) {
    boton.disabled = false;
    boton.textContent = "▶ Iniciar cardio";
  }
}

function crearEjercicio(ejercicio) {
  const reps = ejercicio.repeticiones?.min
    ? (ejercicio.repeticiones.min === ejercicio.repeticiones.max ? ejercicio.repeticiones.min : ejercicio.repeticiones.min + "-" + ejercicio.repeticiones.max) : "-";
  const objetivo = ejercicio.duracionSegundos ? ejercicio.duracionSegundos + " segundos por serie" : reps + " reps" + (ejercicio.porLado ? " por lado" : "");
  const unidad = ejercicio.duracionSegundos ? "Segundos" : "Reps";
  const descanso = ejercicio.descanso ?? rutinaActual.descansoPorDefecto;
  const peso = Object.prototype.hasOwnProperty.call(ejercicio, "pesoObjetivo")
    ? (ejercicio.pesoObjetivo == null ? "Peso objetivo no indicado" : "Peso objetivo: " + ejercicio.pesoObjetivo + " kg") : null;
  const detalle = [ejercicio.series + " series", objetivo, peso, descanso ? descanso + "s descanso" : null].filter(Boolean).join(" · ");
  return '<article class="ejercicio" data-ejercicio="' + escaparHTML(ejercicio.id) + '" data-nombre="' + escaparHTML(ejercicio.nombre) + '" data-reps="' + escaparHTML(ejercicio.repeticiones?.min || "") + '" data-duracion="' + (ejercicio.duracionSegundos || "") + '" data-peso-objetivo="' + (ejercicio.pesoObjetivo ?? "") + '">' +
    '<div class="ejercicio-cabecera"><div><span class="etiqueta">EJERCICIO</span><h4>' + escaparHTML(ejercicio.nombre.toLocaleUpperCase('es-ES')) + '</h4></div></div>' +
    '<div class="objetivo">' + escaparHTML(detalle) + '</div>' +
    (ejercicio.nota ? '<p class="nota-ejercicio">' + escaparHTML(ejercicio.nota) + '</p>' : '') +
    '<div class="series">' + Array.from({length: ejercicio.series}, (_, i) =>
      '<div class="serie" data-serie="' + (i + 1) + '"><strong>Serie ' + (i + 1) +
      '</strong><input type="number" min="0" step="any" placeholder="Peso (kg)" aria-label="Peso serie ' + (i + 1) +
      '"><input type="number" min="0" placeholder="' + unidad + '" aria-label="' + unidad + ' de la serie ' + (i + 1) +
      '"><button type="button" onclick="completarSerie(this, ' + (descanso || 0) + ')">✓ Guardar</button></div>').join("") + '</div></article>';
}

function contextoRegistro(card) {
  const dia = sesionHipertrofia;
  const exerciseId = card.dataset.ejercicio;
  return {
    workout_date: dia?.fecha || relojSesionActivo?.fecha || fechaLocal(),
    routine_id: dia ? "hipertrofia" : (rutinaActual === rutinas.recomposicion ? "recomposicion" : "fuerza"),
    session_name: dia?.sesion || rutinaActual.nombre,
    variant: dia?.rutina || null,
    intensity: dia?.tipo || null,
    exercise_id: exerciseId,
    exercise_name: card.dataset.nombre,
    target_reps: Number(card.dataset.reps) || null,
    target_weight_kg: Number(card.dataset.pesoObjetivo) || null,
    duration_seconds: Number(card.dataset.duracion) || null
  };
}

async function cargarRegistros(fecha, rutinaId) {
  const { data: userData } = await cliente.auth.getUser();
  if (!userData?.user) return;
  const { data } = await cliente.from("entrenamiento_registros").select("*")
    .eq("workout_date", fecha).eq("routine_id", rutinaId);
  if (!data) return;
  data.forEach(registro => {
    const card = document.querySelector('[data-ejercicio="' + CSS.escape(registro.exercise_id) + '"]');
    const row = card?.querySelector('[data-serie="' + registro.set_number + '"]');
    if (!row) return;
    row.querySelectorAll("input")[0].value = registro.weight_kg ?? "";
    row.querySelectorAll("input")[1].value = row.dataset.minutos ? (registro.duration_seconds ?? 0) / 60 : (registro.reps ?? registro.duration_seconds ?? "");
    marcarSerieGuardada(row);
  });
}

function actualizarSerieActual(tarjeta, visible = !tarjeta.hidden) {
  const filas = Array.from(tarjeta.querySelectorAll(".serie"));
  const actual = visible ? filas.find(fila => !fila.classList.contains("completada")) : null;
  filas.forEach(fila => {
    const activa = fila === actual;
    fila.classList.toggle("serie-actual", activa);
    if (activa) fila.setAttribute("aria-current", "step");
    else fila.removeAttribute("aria-current");
  });
}

function marcarSerieGuardada(row) {
  row.classList.add("completada");
  actualizarSerieActual(row.closest(".ejercicio"));
  delete row.dataset.editando;
  row.querySelectorAll("input").forEach(input => { input.readOnly = true; });
  row.querySelector("button").textContent = "Editar";
  actualizarAvisoSiguiente?.();
}

async function completarSerie(boton, descanso) {
  const row = boton.closest(".serie");
  const card = boton.closest(".ejercicio");
  const inputs = row.querySelectorAll("input");
  if (row.classList.contains("completada")) {
    row.classList.remove("completada");
    actualizarSerieActual(card);
    row.dataset.editando = "true";
    inputs.forEach(input => { input.readOnly = false; });
    boton.textContent = "Guardar cambios";
    actualizarAvisoSiguiente?.();
    inputs[row.dataset.minutos ? 1 : 0].focus();
    return;
  }
  const esCorreccion = row.dataset.editando === "true";
  if (!Array.from(inputs).every(input => input.reportValidity())) return;
  if (!esCorreccion) prepararAudio();
  const { data: userData } = await cliente.auth.getUser();
  if (!userData?.user) {
    alert("Inicia sesión para guardar tus pesos y repeticiones.");
    return;
  }
  const actual = contextoRegistro(card);
  const duracion = actual.duration_seconds ? (Number(inputs[1].value) * (row.dataset.minutos ? 60 : 1)) || actual.duration_seconds : null;
  const registro = {
    ...actual, user_id: userData.user.id, set_number: Number(row.dataset.serie),
    weight_kg: inputs[0].value === "" ? null : Number(inputs[0].value),
    reps: actual.duration_seconds ? null : (inputs[1].value === "" ? actual.target_reps : Number(inputs[1].value)),
    duration_seconds: duracion
  };
  if (!esCorreccion && registro.weight_kg === null && actual.target_weight_kg !== null) registro.weight_kg = actual.target_weight_kg;
  const { error } = await cliente.from("entrenamiento_registros").upsert(registro, {
    onConflict: "user_id,workout_date,routine_id,exercise_id,set_number"
  });
  if (error) { alert("No se pudo guardar la serie. Inténtalo de nuevo."); return; }
  marcarSerieGuardada(row);
  guardarPosicion(card);
  if (!esCorreccion) {
    await relojSesionActivo?.actualizar();
    const continuar = card.dispatchEvent(new CustomEvent("serie-guardada", {
      cancelable: true, detail: row
    }));
    if (continuar && descanso > 0) iniciarTemporizador(descanso);
  }
}

function iniciarTemporizador(segundos) {
  clearInterval(temporizador);
  const fin = Date.now() + segundos * 1000;
  let ultimoSegundo = segundos;
  segundosRestantes = segundos;
  timerPanel.classList.remove("terminado");
  timerPanel.classList.add("visible");
  actualizarTimer();
  if (segundos <= 5 && segundos > 0) emitirPitido();
  temporizador = setInterval(() => {
    const restante = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
    if (restante === ultimoSegundo) return;
    ultimoSegundo = restante;
    segundosRestantes = restante;
    actualizarTimer();
    if (restante > 0 && restante <= 5) emitirPitido();
    if (restante === 0) {
      clearInterval(temporizador);
      temporizador = null;
      timerPanel.classList.remove("visible", "terminado");
    }
  }, 100);
}
function actualizarTimer() {
  timer.textContent = String(Math.floor(segundosRestantes / 60)).padStart(2, "0") + ":" + String(segundosRestantes % 60).padStart(2, "0");
}
function prepararAudio() {
  if (!(window.AudioContext || window.webkitAudioContext)) return;
  try {
    if (!contextoAudio) contextoAudio = new (window.AudioContext || window.webkitAudioContext)();
    if (contextoAudio.state === "suspended") contextoAudio.resume().catch(() => {});
  } catch (_) { contextoAudio = null; }
}
function emitirPitido() {
  if (!contextoAudio) return;
  try {
    const oscilador = contextoAudio.createOscillator();
    const volumen = contextoAudio.createGain();
    const ahora = contextoAudio.currentTime;
    oscilador.type = "triangle";
    oscilador.frequency.value = 1050;
    volumen.gain.setValueAtTime(0.001, ahora);
    volumen.gain.exponentialRampToValueAtTime(0.95, ahora + 0.015);
    volumen.gain.setValueAtTime(0.95, ahora + 0.16);
    volumen.gain.exponentialRampToValueAtTime(0.001, ahora + 0.23);
    oscilador.connect(volumen);
    volumen.connect(contextoAudio.destination);
    oscilador.onended = () => { oscilador.disconnect(); volumen.disconnect(); };
    oscilador.start(ahora);
    oscilador.stop(ahora + 0.23);
  } catch (_) {}
}
function prepararRelojSesion(contenedor) {
  cerrarVistaReloj();
  const dia = sesionHipertrofia;
  const clave = {
    fecha: dia?.fecha || fechaParaRutina(rutinaActual === rutinas.fuerza ? "fuerza" : "recomposicion"),
    rutina: dia ? "hipertrofia" : (rutinaActual === rutinas.recomposicion ? "recomposicion" : "fuerza"),
    nombre: dia?.sesion || rutinaActual.nombre
  };
  const panel = document.createElement("section");
  panel.className = "reloj-sesion";
  panel.innerHTML = '<div><span class="etiqueta">TIEMPO DE RUTINA</span><div class="tiempo-sesion" aria-live="off">00:00:00</div></div>' +
    '<div class="controles-reloj"><button type="button" class="pausar-reloj" aria-label="Pausar tiempo" title="Pausar" disabled>⏸</button>' +
    '<button type="button" class="reanudar-reloj" aria-label="Reanudar tiempo" title="Reanudar" disabled>▶</button></div>' +
    '<p class="estado-reloj" role="status">Cargando cronómetro…</p>';
  contenedor.insertBefore(panel, contenedor.firstChild);
  const tiempo = panel.querySelector(".tiempo-sesion");
  const estado = panel.querySelector(".estado-reloj");
  const pausar = panel.querySelector(".pausar-reloj");
  const reanudar = panel.querySelector(".reanudar-reloj");
  let ocupado = false;
  let registro = null;
  let intervalo = null;
  let usuarioId = null;
  let peticion = 0;
  let ultimoIntentoCardio = 0;
  function pintarTiempo() {
    const segundos = registro?.finished_at ? registro.duration_seconds :
      (registro ? Math.max(0, Math.floor(((registro.paused_at ? Date.parse(registro.paused_at) : Date.now()) - Date.parse(registro.started_at)) / 1000 - Number(registro.paused_seconds || 0))) : 0);
    tiempo.textContent = formatearTiempoSesion(segundos);
    const objetivoCardio = dia?.sesion === "Cardio" ? Number(dia.minutos) * 60 : 0;
    if (objetivoCardio > 0 && segundos >= objetivoCardio && registro && !registro.finished_at && !registro.paused_at && Date.now() - ultimoIntentoCardio > 10000) {
      ultimoIntentoCardio = Date.now();
      setTimeout(() => { if (relojSesionActivo === control) panel.dispatchEvent(new CustomEvent("objetivo-cardio")); }, 0);
    }
  }
  function pintar() {
    clearInterval(intervalo);
    pintarTiempo();
    pausar.disabled = ocupado || !registro || !!registro.finished_at || !!registro.paused_at;
    reanudar.disabled = ocupado || !registro || !!registro.finished_at || !registro.paused_at;
    estado.textContent = registro?.finished_at ? "Tiempo guardado en Libros." :
      (registro ? (registro.paused_at ? "Cronómetro en pausa." : "Cronómetro en marcha.") : "Se activará al guardar la primera serie.");
    if (registro && !registro.finished_at && !registro.paused_at) intervalo = setInterval(pintarTiempo, 1000);
  }
  async function cambiarPausa(pausarTiempo) {
    if (ocupado || !registro || registro.finished_at) return;
    ocupado = true;
    ++peticion;
    pausar.disabled = reanudar.disabled = true;
    try {
      const { data, error } = await cliente.rpc("controlar_pausa_entrenamiento", {
        p_fecha: clave.fecha, p_rutina: clave.rutina, p_pausar: pausarTiempo
      }).single();
      if (relojSesionActivo !== control) return;
      if (error || !data) throw new Error("No se pudo cambiar el cronómetro");
      registro = data;
      ocupado = false;
      pintar();
    } catch (_) {
      ocupado = false;
      if (relojSesionActivo !== control) return;
      pintar();
      estado.textContent = "No se pudo cambiar el cronómetro. Inténtalo de nuevo.";
    }
  }
  pausar.addEventListener("click", () => cambiarPausa(true));
  reanudar.addEventListener("click", () => cambiarPausa(false));
  const control = {
    elemento: panel,
    fecha: clave.fecha,
    limpiar: () => { ++peticion; clearInterval(intervalo); },
    duracion: () => registro?.duration_seconds || 0,
    iniciar: async () => {
      if (ocupado) return false;
      try {
        const { data, error } = await cliente.rpc("iniciar_sesion_entrenamiento", {
          p_fecha: clave.fecha, p_rutina: clave.rutina, p_nombre: clave.nombre
        }).single();
        if (error || !data || relojSesionActivo !== control) throw new Error("No se pudo iniciar");
        ++peticion;
        registro = data;
        pintar();
        return !data.finished_at;
      } catch (_) { estado.textContent = "No se pudo iniciar el cardio. Inicia sesión e inténtalo de nuevo."; return false; }
    },
    actualizar: async () => {
      if (ocupado) return;
      const numero = ++peticion;
      try {
        if (!usuarioId) {
          const { data: auth } = await cliente.auth.getUser();
          if (numero !== peticion || relojSesionActivo !== control) return;
          if (!auth?.user) {
            estado.textContent = "Inicia sesión para guardar el tiempo de tu rutina.";
            if (!panel.querySelector("a")) {
              const enlace = document.createElement("a");
              enlace.href = clave.rutina === "hipertrofia" ? "login.html?next=entrenamiento-hipertrofia" : "login.html";
              enlace.textContent = "Iniciar sesión";
              panel.append(enlace);
            }
            return;
          }
          usuarioId = auth.user.id;
        }
        const { data, error } = await cliente.from("entrenamiento_sesiones").select("*")
          .eq("user_id", usuarioId).eq("workout_date", clave.fecha).eq("routine_id", clave.rutina).maybeSingle();
        if (numero !== peticion || relojSesionActivo !== control) return;
        if (error) { estado.textContent = "No se pudo consultar el cronómetro."; return; }
        registro = data;
        pintar();
      } catch (_) {
        if (numero === peticion) estado.textContent = "No se pudo consultar el cronómetro.";
      }
    },
    finalizar: async () => {
      if (ocupado) return false;
      if (!registro) await control.actualizar();
      if (!registro) {
        estado.textContent = "Guarda la primera serie antes de finalizar.";
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
        return false;
      }
      if (registro.finished_at) return true;
      const { data, error } = await cliente.rpc("finalizar_sesion_entrenamiento", {
        p_fecha: clave.fecha, p_rutina: clave.rutina
      }).single();
      if (error || !data) { estado.textContent = "No se pudo guardar el tiempo. Inténtalo de nuevo."; return false; }
      registro = data;
      pintar();
      return true;
    }
  };
  relojSesionActivo = control;
  control.actualizar();
  return control;
}

function activarNavegacionEjercicios(contenedor) {
  const tarjetas = Array.from(contenedor.querySelectorAll(".ejercicio"));
  if (!tarjetas.length) return;
  const relojSesion = prepararRelojSesion(contenedor);
  let actual = 0;
  const controles = document.createElement("nav");
  controles.className = "navegacion-ejercicios";
  controles.setAttribute("aria-label", "Navegación de ejercicios");
  controles.innerHTML = '<div class="controles-principales"><div class="progreso-ejercicios" aria-live="polite"></div>' +
    '<div class="acciones-ejercicios"><button type="button" class="anterior-ejercicio">← Anterior</button>' +
    '<button type="button" class="siguiente-ejercicio">Siguiente ejercicio →</button>' +
    '<button type="button" class="finalizar-rutina">Finalizar rutina</button></div></div>' +
    '<aside class="proximos-ejercicios" aria-label="Próximos ejercicios"><span>PRÓXIMOS EJERCICIOS</span><ol></ol></aside>';
  contenedor.appendChild(controles);
  const progreso = controles.querySelector(".progreso-ejercicios");
  progreso.after(relojSesion.elemento);
  const anterior = controles.querySelector(".anterior-ejercicio");
  const siguiente = controles.querySelector(".siguiente-ejercicio");
  const finalizar = controles.querySelector(".finalizar-rutina");
  const listaProximos = controles.querySelector(".proximos-ejercicios ol");
  const tituloProximos = controles.querySelector(".proximos-ejercicios span");
  function mostrarProximos() {
    listaProximos.replaceChildren();
    tituloProximos.textContent = actual < tarjetas.length - 1 ? "PRÓXIMOS EJERCICIOS" : "ÚLTIMO EJERCICIO";
    tarjetas.slice(actual + 1).forEach((tarjeta, posicion) => {
      const item = document.createElement("li");
      const numero = String(actual + posicion + 2).padStart(2, "0");
      item.textContent = numero + " · " + (tarjeta.dataset.nombre || "Ejercicio").toLocaleUpperCase("es-ES");
      listaProximos.appendChild(item);
    });
  }
  function actualizarAviso() {
    const ultimaSerie = tarjetas[actual]?.querySelector(".serie:last-child");
    const listo = !siguiente.disabled && !!ultimaSerie?.classList.contains("completada");
    siguiente.classList.toggle("siguiente-listo", listo);
    siguiente.setAttribute("aria-label", listo ? "Siguiente ejercicio. Última serie completada" : "Siguiente ejercicio");
  }
  actualizarAvisoSiguiente = actualizarAviso;
  function mostrar(indice, desplazar = false) {
    actual = Math.max(0, Math.min(indice, tarjetas.length - 1));
    tarjetas.forEach((tarjeta, i) => {
      tarjeta.hidden = i !== actual;
      actualizarSerieActual(tarjeta, i === actual);
    });
    progreso.textContent = "Ejercicio " + (actual + 1) + " de " + tarjetas.length;
    mostrarProximos();
    anterior.disabled = actual === 0;
    siguiente.disabled = actual === tarjetas.length - 1;
    actualizarAviso();
    if (desplazar) {
      guardarPosicion(tarjetas[actual]);
      if (window.matchMedia("(max-width: 700px)").matches) centrarEnMovil(tarjetas[actual]);
      else tarjetas[actual].scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  anterior.addEventListener("click", () => mostrar(actual - 1, true));
  siguiente.addEventListener("click", () => mostrar(actual + 1, true));
  let finalizando = false;
  async function finalizarSesion(automatico = false) {
    if (finalizando) return;
    const total = tarjetas.reduce((n, t) => n + t.querySelectorAll(".serie").length, 0);
    const guardadas = tarjetas.reduce((n, t) => n + t.querySelectorAll(".serie.completada").length, 0);
    if (!automatico && guardadas < total && !confirm("Quedan series sin guardar. ¿Quieres finalizar igualmente?")) return;
    finalizando = true;
    finalizar.disabled = true;
    let finalizada = false;
    try {
      finalizada = await relojSesion.finalizar();
    } catch (_) {
      alert("No se pudo finalizar la rutina. Inténtalo de nuevo.");
    } finally {
      finalizar.disabled = false;
      finalizando = false;
    }
    if (!finalizada || !controles.isConnected) return;
    await borrarPosicion();
    clearInterval(temporizador);
    timerPanel.classList.remove("visible", "terminado");
    tarjetas.forEach(t => { t.hidden = true; });
    controles.hidden = true;
    const resumen = document.createElement("section");
    resumen.className = "resumen-rutina";
    resumen.innerHTML = '<span class="etiqueta">SESIÓN FINALIZADA</span><h3>Rutina finalizada</h3>' +
      '<p>Series guardadas: ' + guardadas + ' de ' + total + '.</p>' +
      '<p>Tiempo de rutina: ' + formatearTiempoSesion(relojSesion.duracion()) + '</p>' +
      '<p>Si necesitas corregir un registro, hazlo en <a href="libros.html">Libros</a>.</p>' +
      '<div class="acciones-resumen"><button type="button" class="finalizar-dia">Finalizar día</button></div><p class="estado-finalizar-dia" role="status"></p>';
    contenedor.appendChild(resumen);
    const dia = resumen.querySelector(".finalizar-dia");
    const estadoDia = resumen.querySelector(".estado-finalizar-dia");
    dia.addEventListener("click", async () => {
      dia.disabled = true;
      estadoDia.textContent = "Guardando rutina y cerrando sesión…";
      try {
        const guardada = await relojSesion.finalizar();
        if (!guardada) {
          estadoDia.textContent = "No se pudo guardar la rutina. Inténtalo de nuevo.";
          return;
        }
        try { await cliente.rpc("registrar_presencia", { p_activo: false }); } catch (_) {}
        const { error } = await cliente.auth.signOut({ scope: "local" });
        if (error) throw error;
        window.location.href = "login.html?cerrada=1";
      } catch (_) {
        estadoDia.textContent = "No se pudo cerrar la sesión. Inténtalo de nuevo.";
      } finally {
        dia.disabled = false;
      }
    });
    if (window.matchMedia("(max-width: 700px)").matches) centrarEnMovil(resumen);
    else resumen.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  finalizar.addEventListener("click", () => finalizarSesion(false));
  const ultimaTarjeta = tarjetas[tarjetas.length - 1];
  ultimaTarjeta.addEventListener("serie-guardada", evento => {
    const ultimaFila = ultimaTarjeta.querySelector(".serie:last-child");
    if (evento.detail !== ultimaFila || !controles.isConnected) return;
    evento.preventDefault();
    finalizarSesion(true);
  });
  mostrar(0);
  return {
    irASerieActual(ejercicioPreferido) {
      if (!controles.isConnected) return;
      const preferido = ejercicioPreferido ? tarjetas.findIndex(t => t.dataset.ejercicio === ejercicioPreferido) : -1;
      const indice = tarjetas.findIndex(tarjeta => tarjeta.querySelector(".serie:not(.completada)"));
      mostrar(preferido >= 0 ? preferido : (indice >= 0 ? indice : tarjetas.length - 1));
      guardarPosicion(tarjetas[actual]);
      const destino = tarjetas[actual].querySelector(".serie-actual") || controles;
      requestAnimationFrame(() => {
        if (destino.isConnected && !interaccionInicial) destino.scrollIntoView({ block: "center", behavior: "auto" });
      });
    }
  };
}
contenidoRutina.addEventListener("focusin", evento => {
  if (evento.target.matches(".serie input")) centrarEnMovil(evento.target.closest(".serie"));
});
contenidoRutina.addEventListener("click", evento => {
  const boton = evento.target.closest(".serie button, .controles-reloj button");
  if (boton) centrarEnMovil(boton.closest(".serie, .reloj-sesion"));
});
selector.forEach(b => b.addEventListener("click", () => cargarRutina(b.dataset.rutina, true)));
const parametros = new URLSearchParams(location.search);
const rutinaSolicitada = parametros.get("rutina");
async function iniciarPaginaEntrenamiento() {
  if (parametros.get("reanudar") === "1") {
    try {
      const { data } = await cliente.auth.getSession();
      if (data?.session?.user) {
        const guardada = JSON.parse(localStorage.getItem("libro_posicion_v1:" + data.session.user.id) || "null");
        if (guardada && Object.prototype.hasOwnProperty.call(rutinas, guardada.rutina)) posicionReanudada = guardada;
      }
    } catch (_) {}
    if (!posicionReanudada) {
      const aviso = document.createElement("p");
      aviso.className = "estado-reanudacion";
      aviso.setAttribute("role", "status");
      aviso.textContent = "No hay una rutina pendiente guardada en este dispositivo para esta cuenta.";
      contenidoRutina.before(aviso);
    }
  }
  const id = posicionReanudada?.rutina || (Object.prototype.hasOwnProperty.call(rutinas, rutinaSolicitada) ? rutinaSolicitada : "hipertrofia");
  cargarRutina(id, false, true);
}
iniciarPaginaEntrenamiento();
