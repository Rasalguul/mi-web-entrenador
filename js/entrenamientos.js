const rutinas = {
  hipertrofia: {
    nombre: "Hipertrofia",
    descansoPorDefecto: null,
    bloques: []
  },
  fuerza: {
    nombre: "Fuerza",
    descansoPorDefecto: 180,
    bloques: []
  },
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

const calendarioHipertrofia = [
  {
    "fecha": "2027-01-01",
    "dia": "Viernes",
    "sesion": "Femoral",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-02",
    "dia": "Sábado",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-03",
    "dia": "Domingo",
    "sesion": "ABS",
    "rutina": "A",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-04",
    "dia": "Lunes",
    "sesion": "Cuádriceps",
    "rutina": "A",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-05",
    "dia": "Martes",
    "sesion": "Pecho",
    "rutina": "A",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-06",
    "dia": "Miércoles",
    "sesion": "Espalda",
    "rutina": "A",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-07",
    "dia": "Jueves",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-08",
    "dia": "Viernes",
    "sesion": "Femoral",
    "rutina": "A",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-09",
    "dia": "Sábado",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-10",
    "dia": "Domingo",
    "sesion": "ABS",
    "rutina": "A",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-11",
    "dia": "Lunes",
    "sesion": "Cuádriceps",
    "rutina": "A",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-12",
    "dia": "Martes",
    "sesion": "Pecho",
    "rutina": "A",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-13",
    "dia": "Miércoles",
    "sesion": "Espalda",
    "rutina": "A",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-14",
    "dia": "Jueves",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-15",
    "dia": "Viernes",
    "sesion": "Femoral",
    "rutina": "A",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-16",
    "dia": "Sábado",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-17",
    "dia": "Domingo",
    "sesion": "ABS",
    "rutina": "B",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-18",
    "dia": "Lunes",
    "sesion": "Cuádriceps",
    "rutina": "B",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-19",
    "dia": "Martes",
    "sesion": "Pecho",
    "rutina": "B",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-20",
    "dia": "Miércoles",
    "sesion": "Espalda",
    "rutina": "B",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-21",
    "dia": "Jueves",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-22",
    "dia": "Viernes",
    "sesion": "Femoral",
    "rutina": "B",
    "tipo": "C",
    "reps": 15
  },
  {
    "fecha": "2027-01-23",
    "dia": "Sábado",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-24",
    "dia": "Domingo",
    "sesion": "ABS",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-25",
    "dia": "Lunes",
    "sesion": "Cuádriceps",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-26",
    "dia": "Martes",
    "sesion": "Pecho",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-27",
    "dia": "Miércoles",
    "sesion": "Espalda",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-28",
    "dia": "Jueves",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-29",
    "dia": "Viernes",
    "sesion": "Femoral",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  },
  {
    "fecha": "2027-01-30",
    "dia": "Sábado",
    "sesion": "Descanso",
    "rutina": null,
    "tipo": null,
    "reps": null
  },
  {
    "fecha": "2027-01-31",
    "dia": "Domingo",
    "sesion": "ABS",
    "rutina": "B",
    "tipo": "D",
    "reps": 8
  }
];
const ejerciciosHipertrofia = [
  {
    "grupo": "Espalda",
    "rutina": "A",
    "nombre": "Rack pull",
    "kgC": 130,
    "kgD": 230,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "A",
    "nombre": "Remo con barra",
    "kgC": 60,
    "kgD": 120,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "A",
    "nombre": "Remo gironda",
    "kgC": 40,
    "kgD": 60,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "A",
    "nombre": "Hiperextensiones con remo",
    "kgC": null,
    "kgD": null,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "A",
    "nombre": "Curl bíceps",
    "kgC": 15,
    "kgD": 25,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "A",
    "nombre": "Martillo",
    "kgC": 20,
    "kgD": 30,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "B",
    "nombre": "Jalón al pecho",
    "kgC": 50,
    "kgD": 100,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "B",
    "nombre": "Jalón unilateral",
    "kgC": 30,
    "kgD": 60,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "B",
    "nombre": "Remo T",
    "kgC": 25,
    "kgD": 50,
    "nota": null
  },
  {
    "grupo": "Espalda",
    "rutina": "B",
    "nombre": "Ballesian",
    "kgC": 15,
    "kgD": 30,
    "nota": "Leído como 'Ballesian'/'Bayesian'"
  },
  {
    "grupo": "Espalda",
    "rutina": "B",
    "nombre": "Martillo",
    "kgC": 20,
    "kgD": 30,
    "nota": null
  },
  {
    "grupo": "Pecho",
    "rutina": "A",
    "nombre": "Press inclinado",
    "kgC": 50,
    "kgD": 90,
    "nota": "Valores tachados/corregidos en la libreta: verificar"
  },
  {
    "grupo": "Pecho",
    "rutina": "A",
    "nombre": "Press convencional",
    "kgC": 80,
    "kgD": 180,
    "nota": "Verificar lectura (80/180)"
  },
  {
    "grupo": "Pecho",
    "rutina": "A",
    "nombre": "Press militar",
    "kgC": 30,
    "kgD": 50,
    "nota": null
  },
  {
    "grupo": "Pecho",
    "rutina": "A",
    "nombre": "Extensión con tríceps",
    "kgC": 15,
    "kgD": 30,
    "nota": null
  },
  {
    "grupo": "Pecho",
    "rutina": "A",
    "nombre": "Press francés",
    "kgC": 15,
    "kgD": 30,
    "nota": null
  },
  {
    "grupo": "Pecho",
    "rutina": "B",
    "nombre": "Press inclinado",
    "kgC": null,
    "kgD": null,
    "nota": "Sin kg en la libreta"
  },
  {
    "grupo": "Pecho",
    "rutina": "B",
    "nombre": "Press militar",
    "kgC": null,
    "kgD": null,
    "nota": "Sin kg en la libreta"
  },
  {
    "grupo": "Pecho",
    "rutina": "B",
    "nombre": "Elevación lateral",
    "kgC": 7.5,
    "kgD": 15,
    "nota": null
  },
  {
    "grupo": "Pecho",
    "rutina": "B",
    "nombre": "Fondos",
    "kgC": null,
    "kgD": null,
    "nota": "Sin kg en la libreta"
  },
  {
    "grupo": "Pecho",
    "rutina": "B",
    "nombre": "Extensión (tríceps)",
    "kgC": null,
    "kgD": null,
    "nota": "Sin kg en la libreta"
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "A",
    "nombre": "Prensa",
    "kgC": 110,
    "kgD": 200,
    "nota": null
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "A",
    "nombre": "Búlgara",
    "kgC": 20,
    "kgD": 35,
    "nota": null
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "A",
    "nombre": "Extensión",
    "kgC": 50,
    "kgD": 100,
    "nota": null
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "B",
    "nombre": "Jaka (hack)",
    "kgC": 60,
    "kgD": 160,
    "nota": null
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "B",
    "nombre": "Búlgara ski",
    "kgC": 20,
    "kgD": 35,
    "nota": "Leído como 'Bulgara ski'"
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "B",
    "nombre": "Extensión",
    "kgC": 50,
    "kgD": 100,
    "nota": null
  },
  {
    "grupo": "Cuádriceps",
    "rutina": "A y B",
    "nombre": "Abductor / Aductor",
    "kgC": 30,
    "kgD": 60,
    "nota": "Común a A y B"
  },
  {
    "grupo": "Femoral",
    "rutina": "A y B",
    "nombre": "Hip thrust",
    "kgC": 25,
    "kgD": 60,
    "nota": "Página única en libreta: asumido común a A y B"
  },
  {
    "grupo": "Femoral",
    "rutina": "A y B",
    "nombre": "Peso muerto rumano",
    "kgC": 40,
    "kgD": 80,
    "nota": null
  },
  {
    "grupo": "Femoral",
    "rutina": "A y B",
    "nombre": "Curl femoral",
    "kgC": 35,
    "kgD": 60,
    "nota": null
  },
  {
    "grupo": "Femoral",
    "rutina": "A y B",
    "nombre": "Curl tumbado femoral",
    "kgC": 15,
    "kgD": 30,
    "nota": null
  },
  {
    "grupo": "Femoral",
    "rutina": "A y B",
    "nombre": "Gemelos",
    "kgC": 5,
    "kgD": 15,
    "nota": "Verificar kg"
  }
];

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[caracter]);
}

function cargarCalendarioHipertrofia() {
  const opciones = calendarioHipertrofia.map((dia, indice) => {
    const numero = Number(dia.fecha.slice(-2));
    const detalle = dia.sesion === "Descanso"
      ? "Descanso"
      : dia.sesion + " · Rutina " + dia.rutina + " · Tipo " + dia.tipo + " (" + dia.reps + " reps)";
    return '<option value="' + indice + '">' + escaparHTML(dia.dia + " " + numero + " de enero · " + detalle) + "</option>";
  }).join("");

  contenidoRutina.innerHTML =
    '<label class="selector-dia">Sesión de enero de 2027' +
    '<select id="fecha-hipertrofia">' + opciones + "</select></label>" +
    '<div id="detalle-hipertrofia"></div>';

  const selectorFecha = document.getElementById("fecha-hipertrofia");
  selectorFecha.addEventListener("change", () => mostrarSesionHipertrofia(Number(selectorFecha.value)));
  mostrarSesionHipertrofia(0);
}

function mostrarSesionHipertrofia(indice) {
  const dia = calendarioHipertrofia[indice];
  const detalle = document.getElementById("detalle-hipertrofia");
  if (!dia || !detalle) return;

  if (dia.sesion === "Descanso") {
    rutinaActual.bloques = [];
    detalle.innerHTML = '<div class="estado-vacio"><div class="estado-icono">😌</div><h3>Descanso</h3><p>Hoy toca descansar.</p></div>';
    return;
  }

  if (dia.sesion === "ABS") {
    rutinaActual.bloques = [];
    detalle.innerHTML =
      '<div class="rutina-cabecera"><span class="etiqueta">SESIÓN DEL DÍA</span>' +
      '<h3>' + escaparHTML(dia.dia + " · ABS") + '</h3>' +
      '<p class="objetivo">Rutina ' + escaparHTML(dia.rutina) + ' · Tipo ' +
      escaparHTML(dia.tipo) + ' · ' + escaparHTML(dia.reps) + ' reps</p></div>' +
      '<div class="estado-vacio"><div class="estado-icono">🏋️</div><h3>Faltan ejercicios</h3>' +
      '<p>El Excel marca ABS, pero no incluye ejercicios abdominales.</p></div>';
    return;
  }

  const clavePeso = dia.tipo === "C" ? "kgC" : "kgD";
  const ejercicios = ejerciciosHipertrofia
    .filter((ejercicio) => ejercicio.grupo === dia.sesion && (ejercicio.rutina === dia.rutina || ejercicio.rutina === "A y B"))
    .map((ejercicio, indiceEjercicio) => ({
      id: "hipertrofia-" + indice + "-" + indiceEjercicio,
      nombre: ejercicio.nombre,
      series: 3,
      repeticiones: { min: dia.reps, max: dia.reps },
      pesoObjetivo: ejercicio[clavePeso],
      nota: ejercicio.nota
    }));

  rutinaActual.bloques = [{ nombre: dia.sesion, ejercicios }];
  detalle.innerHTML =
    '<div class="rutina-cabecera"><span class="etiqueta">SESIÓN DEL DÍA · ' +
    escaparHTML(dia.fecha) + '</span><h3>' + escaparHTML(dia.dia + " · " + dia.sesion) +
    '</h3><p class="objetivo">Rutina ' + escaparHTML(dia.rutina) + ' · Tipo ' +
    escaparHTML(dia.tipo) + ' · ' + escaparHTML(dia.reps) + ' reps</p></div>' +
    ejercicios.map(crearEjercicio).join("");
}

let rutinaActual = null;
let temporizador = null;
let segundosRestantes = 0;

const selector = document.querySelectorAll("[data-rutina]");
const nombreRutina = document.getElementById("nombre-rutina");
const contenidoRutina = document.getElementById("contenido-rutina");
const timer = document.getElementById("timer");
const timerPanel = document.getElementById("timer-panel");

function cargarRutina(id) {
  rutinaActual = rutinas[id];
  selector.forEach((boton) => boton.classList.toggle("activo", boton.dataset.rutina === id));
  nombreRutina.textContent = rutinaActual.nombre;
  if (id === "hipertrofia") {
    cargarCalendarioHipertrofia();
    return;
  }

  if (!rutinaActual.bloques.length) {
    contenidoRutina.innerHTML = `
      <div class="estado-vacio">
        <div class="estado-icono">🏋️</div>
        <h3>Rutina preparada</h3>
        <p>La estructura está lista. Aquí aparecerán los ejercicios cuando se configure esta rutina.</p>
      </div>`;
    return;
  }

  contenidoRutina.innerHTML = rutinaActual.bloques.map((bloque) => `
    <section class="bloque">
      <h3>${bloque.nombre}</h3>
      ${bloque.ejercicios.map(crearEjercicio).join("")}
    </section>`).join("");
}

function crearEjercicio(ejercicio) {
  const repeticiones = ejercicio.repeticiones?.min && ejercicio.repeticiones?.max
    ? (ejercicio.repeticiones.min === ejercicio.repeticiones.max
      ? `${ejercicio.repeticiones.min}`
      : `${ejercicio.repeticiones.min}-${ejercicio.repeticiones.max}`)
    : "-";
  const objetivo = ejercicio.duracionSegundos
    ? `${ejercicio.duracionSegundos} segundos por serie`
    : `${repeticiones} reps${ejercicio.porLado ? " por lado" : ""}`;
  const unidadEntrada = ejercicio.duracionSegundos ? "Segundos" : "Reps";
  const descanso = ejercicio.descanso ?? rutinaActual.descansoPorDefecto;
  const pesoObjetivo = Object.prototype.hasOwnProperty.call(ejercicio, "pesoObjetivo")
    ? (ejercicio.pesoObjetivo == null ? "Peso objetivo no indicado" : "Peso objetivo: " + ejercicio.pesoObjetivo + " kg")
    : null;
  const detalleObjetivo = [ejercicio.series + " series", objetivo, pesoObjetivo, descanso ? descanso + "s descanso" : null]
    .filter(Boolean)
    .join(" · ");

  return `
    <article class="ejercicio" data-ejercicio="${ejercicio.id}">
      <div class="ejercicio-cabecera">
        <div>
          <span class="etiqueta">EJERCICIO</span>
          <h4>${ejercicio.nombre}</h4>
        </div>
        <button class="boton-sustituir" type="button" onclick="sustituirEjercicio('${ejercicio.id}')">↔ Sustituir</button>
      </div>
      <div class="objetivo">${detalleObjetivo}</div>
      ${ejercicio.nota ? `<p class="nota-ejercicio">${escaparHTML(ejercicio.nota)}</p>` : ""}
      <div class="series">
        ${Array.from({length: ejercicio.series}, (_, indice) => `
          <div class="serie" data-serie="${indice + 1}">
            <strong>Serie ${indice + 1}</strong>
            <input type="number" min="0" placeholder="Peso (kg)" aria-label="Peso serie ${indice + 1}">
            <input type="number" min="0" placeholder="${unidadEntrada}" aria-label="${unidadEntrada} de la serie ${indice + 1}">
            <button type="button" onclick="completarSerie(this, ${descanso || 0})">✓ Completar</button>
          </div>`).join("")}
      </div>
    </article>`;
}

function completarSerie(boton, descanso) {
  const serie = boton.closest(".serie");
  serie.classList.add("completada");
  boton.disabled = true;
  if (descanso > 0) iniciarTemporizador(descanso);
}

function iniciarTemporizador(segundos) {
  clearInterval(temporizador);
  segundosRestantes = segundos;
  timerPanel.classList.add("visible");
  actualizarTimer();
  temporizador = setInterval(() => {
    segundosRestantes -= 1;
    actualizarTimer();
    if (segundosRestantes <= 0) {
      clearInterval(temporizador);
      timerPanel.classList.add("terminado");
    }
  }, 1000);
}

function actualizarTimer() {
  const minutos = Math.floor(segundosRestantes / 60).toString().padStart(2, "0");
  const segundos = (segundosRestantes % 60).toString().padStart(2, "0");
  timer.textContent = `${minutos}:${segundos}`;
}

function sustituirEjercicio(id) {
  const ejercicio = rutinaActual.bloques.flatMap((b) => b.ejercicios).find((e) => e.id === id);
  if (!ejercicio?.alternativas?.length) {
    alert("Este ejercicio todavía no tiene alternativas configuradas.");
    return;
  }
  alert(`Alternativas disponibles: ${ejercicio.alternativas.join(", ")}`);
}

selector.forEach((boton) => boton.addEventListener("click", () => cargarRutina(boton.dataset.rutina)));
cargarRutina("hipertrofia");
