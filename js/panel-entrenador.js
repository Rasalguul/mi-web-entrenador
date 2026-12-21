(async function () {
  const cliente = window.supabaseClient;
  if (!cliente) return;
  const { data: auth } = await cliente.auth.getUser();
  if (auth?.user?.email?.toLowerCase() !== "categoryindustries@gmail.com") return;

  const panel = document.createElement("section");
  panel.className = "panel-entrenador";
  panel.innerHTML = '<div class="panel-titulo"><div><span class="panel-etiqueta">ÁREA PRIVADA</span><h2>Panel de entrenador</h2></div><button type="button" class="panel-actualizar">Actualizar</button></div>' +
    '<p class="panel-ayuda">Consulta las series guardadas y envía notas a cada usuario.</p>' +
    '<p class="panel-estado" role="status">Cargando usuarios…</p><div class="panel-usuarios"></div>' +
    '<div class="panel-detalle" hidden><h3 class="panel-nombre"></h3>' +
    '<form class="panel-formulario"><label>Nota para entrenamiento<textarea required maxlength="2000" rows="4" placeholder="Escribe una nota para este usuario"></textarea></label>' +
    '<button type="submit">Enviar nota</button><p class="panel-resultado" role="status"></p></form>' +
    '<h4>Libro por día</h4><div class="panel-libro"></div></div>';
  document.querySelector("main .historial").insertAdjacentElement("afterend", panel);
  const lista = panel.querySelector(".panel-usuarios");
  const detalle = panel.querySelector(".panel-detalle");
  const libro = panel.querySelector(".panel-libro");
  const estado = panel.querySelector(".panel-estado");
  const form = panel.querySelector("form");
  const resultado = panel.querySelector(".panel-resultado");
  const texto = form.querySelector("textarea");
  let usuarios = [];
  let seleccionado = null;
  let peticionLibro = 0;
  let cargandoLista = false;
  const borradores = new Map();
  texto.addEventListener("input", () => { if (seleccionado) borradores.set(seleccionado, texto.value); });

  function elemento(tipo, texto, clase) {
    const nodo = document.createElement(tipo);
    if (texto != null) nodo.textContent = texto;
    if (clase) nodo.className = clase;
    return nodo;
  }
  async function paginas(nombre, parametros, ordenar) {
    const filas = [];
    for (let inicio = 0; ; inicio += 500) {
      let consulta = cliente.rpc(nombre, parametros);
      ordenar.forEach(([columna, asc]) => { consulta = consulta.order(columna, { ascending: asc }); });
      const { data, error } = await consulta.range(inicio, inicio + 499);
      if (error) throw error;
      filas.push(...(data || []));
      if (!data || data.length < 500) return filas;
    }
  }
  function pintarUsuarios() {
    lista.replaceChildren();
    usuarios.forEach(usuario => {
      const boton = elemento("button", null, "panel-usuario");
      boton.type = "button";
      boton.setAttribute("aria-pressed", String(seleccionado === usuario.id));
      boton.append(elemento("strong", usuario.email || usuario.id));
      const estadoUsuario = elemento("span", usuario.conectado ? "En línea" : "Fuera de línea", usuario.conectado ? "presencia-activa" : "presencia-inactiva");
      boton.append(estadoUsuario, elemento("small", usuario.total_registros + " series guardadas"));
      boton.addEventListener("click", () => abrirUsuario(usuario));
      lista.append(boton);
    });
  }
  async function actualizarUsuarios() {
    if (cargandoLista) return;
    cargandoLista = true;
    try {
      usuarios = await paginas("admin_listar_usuarios", {}, [["email", true], ["id", true]]);
      estado.textContent = usuarios.length ? usuarios.length + " usuarios. Selecciona uno para abrir su libro." : "No hay usuarios.";
      pintarUsuarios();
    } catch (_) {
      estado.textContent = "No se pudieron cargar los usuarios.";
    } finally { cargandoLista = false; }
  }
  async function abrirUsuario(usuario, conservar = false) {
    const mismoUsuario = seleccionado === usuario.id;
    seleccionado = usuario.id;
    const numero = ++peticionLibro;
    pintarUsuarios();
    detalle.hidden = false;
    panel.querySelector(".panel-nombre").textContent = usuario.email || usuario.id;
    if (!conservar || !mismoUsuario) {
      texto.value = borradores.get(usuario.id) || "";
      resultado.textContent = "";
    }
    libro.replaceChildren(elemento("p", "Cargando libro…"));
    try {
      const [registros, sesiones] = await Promise.all([
        paginas("admin_libro_usuario", { p_usuario: usuario.id }, [["workout_date", false], ["id", true]]),
        paginas("admin_sesiones_usuario", { p_usuario: usuario.id }, [["workout_date", false], ["id", true]])
      ]);
      if (numero !== peticionLibro) return;
      libro.replaceChildren();
      if (!registros.length && !sesiones.length) { libro.append(elemento("p", "Todavía no hay series guardadas.")); return; }
      const claveSesion = r => [r.workout_date, r.routine_id, r.session_name].join("|");
      const tiempos = new Map(sesiones.map(s => [claveSesion(s), s]));
      const mostradas = new Set();
      function tiempoLegible(segundos) {
        const n = Math.max(0, Math.floor(segundos || 0));
        return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(v => String(v).padStart(2, "0")).join(":");
      }
      const dias = new Map();
      registros.forEach(r => {
        const clave = [r.workout_date, r.session_name, r.routine_id, r.variant, r.intensity].join("|");
        if (!dias.has(clave)) dias.set(clave, []);
        dias.get(clave).push(r);
      });
      dias.forEach(series => {
        const primero = series[0];
        const articulo = elemento("article", null, "panel-dia");
        articulo.append(elemento("h4", [primero.workout_date, primero.session_name, primero.variant, primero.intensity].filter(Boolean).join(" · ")));
        const clave = claveSesion(primero);
        if (tiempos.has(clave)) {
          articulo.append(elemento("p", "Tiempo de rutina · " + tiempoLegible(tiempos.get(clave).duration_seconds)));
          mostradas.add(clave);
        }
        const ejercicios = new Map();
        series.forEach(r => {
          if (!ejercicios.has(r.exercise_name)) ejercicios.set(r.exercise_name, []);
          ejercicios.get(r.exercise_name).push(r);
        });
        ejercicios.forEach((filas, nombre) => {
          articulo.append(elemento("strong", nombre.toLocaleUpperCase("es-ES")));
          const ul = elemento("ul");
          filas.sort((a,b) => a.set_number - b.set_number).forEach(r => {
            const valores = ["Serie " + r.set_number, r.weight_kg != null ? r.weight_kg + " kg" : null,
              r.reps != null ? r.reps + " reps" : null, r.duration_seconds != null ? r.duration_seconds + " s" : null].filter(Boolean);
            ul.append(elemento("li", valores.join(" · ")));
          });
          articulo.append(ul);
        });
        libro.append(articulo);
      });
      sesiones.filter(s => !mostradas.has(claveSesion(s))).forEach(s => {
        const articulo = elemento("article", null, "panel-dia");
        articulo.append(elemento("h4", s.workout_date + " · " + s.session_name),
          elemento("p", "Tiempo de rutina · " + tiempoLegible(s.duration_seconds)));
        libro.append(articulo);
      });
    } catch (_) {
      if (numero === peticionLibro) libro.replaceChildren(elemento("p", "No se pudo cargar el libro."));
    }
  }
  form.addEventListener("submit", async evento => {
    evento.preventDefault();
    const mensaje = texto.value.trim();
    if (!seleccionado || !mensaje) return;
    const destinatario = seleccionado;
    const boton = form.querySelector("button");
    boton.disabled = true;
    resultado.textContent = "Enviando…";
    const { error } = await cliente.rpc("admin_enviar_nota", { p_destinatario: destinatario, p_mensaje: mensaje });
    if (seleccionado === destinatario) {
      resultado.textContent = error ? "No se pudo enviar la nota." : "Nota enviada a Entrenamiento.";
      if (!error && texto.value.trim() === mensaje) {
        texto.value = "";
        borradores.delete(destinatario);
      }
    }
    boton.disabled = false;
  });
  async function refrescarPanel() {
    await actualizarUsuarios();
    const usuario = usuarios.find(u => u.id === seleccionado);
    if (usuario) abrirUsuario(usuario, true);
  }
  panel.querySelector(".panel-actualizar").addEventListener("click", refrescarPanel);
  await actualizarUsuarios();
  setInterval(() => { if (!document.hidden) refrescarPanel(); }, 45000);
})();
