const rutinas = {
  hipertrofia: {
    nombre: "Hipertrofia",
    descansoPorDefecto: 90,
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
    bloques: []
  }
};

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
    ? `${ejercicio.repeticiones.min}-${ejercicio.repeticiones.max}`
    : "-";

  return `
    <article class="ejercicio" data-ejercicio="${ejercicio.id}">
      <div class="ejercicio-cabecera">
        <div>
          <span class="etiqueta">EJERCICIO</span>
          <h4>${ejercicio.nombre}</h4>
        </div>
        <button class="boton-sustituir" type="button" onclick="sustituirEjercicio('${ejercicio.id}')">↔ Sustituir</button>
      </div>
      <div class="objetivo">${ejercicio.series} series · ${repeticiones} reps · ${ejercicio.descanso || rutinaActual.descansoPorDefecto}s descanso</div>
      <div class="series">
        ${Array.from({length: ejercicio.series}, (_, indice) => `
          <div class="serie" data-serie="${indice + 1}">
            <strong>Serie ${indice + 1}</strong>
            <input type="number" min="0" placeholder="Peso (kg)" aria-label="Peso serie ${indice + 1}">
            <input type="number" min="0" placeholder="Reps" aria-label="Repeticiones serie ${indice + 1}">
            <button type="button" onclick="completarSerie(this, ${ejercicio.descanso || rutinaActual.descansoPorDefecto})">✓ Completar</button>
          </div>`).join("")}
      </div>
    </article>`;
}

function completarSerie(boton, descanso) {
  const serie = boton.closest(".serie");
  serie.classList.add("completada");
  boton.disabled = true;
  iniciarTemporizador(descanso);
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
