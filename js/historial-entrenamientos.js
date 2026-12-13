(async function () {
  const panel = document.getElementById("historial-entrenamientos");
  const { data: auth } = await window.supabaseClient.auth.getUser();
  if (!auth?.user) {
    panel.innerHTML = '<div class="historial-aviso"><p>Inicia sesión para consultar y guardar tu historial de pesos, repeticiones y sesiones.</p><a href="login.html">Iniciar sesión</a></div>';
    return;
  }
  const { data, error } = await window.supabaseClient.from("entrenamiento_registros")
    .select("workout_date,session_name,routine_id,variant,intensity,exercise_name,set_number,weight_kg,reps,duration_seconds")
    .order("workout_date", { ascending: false }).order("set_number", { ascending: true });
  if (error) {
    panel.innerHTML = '<p class="historial-aviso">No se pudo cargar el historial. Prueba de nuevo más tarde.</p>';
    return;
  }
  if (!data?.length) {
    panel.innerHTML = '<p class="historial-aviso">Todavía no hay sesiones guardadas. Completa una serie en Entrenamiento y aparecerá aquí.</p>';
    return;
  }
  const grupos = data.reduce((acc, item) => {
    const key = item.workout_date + "|" + item.routine_id + "|" + item.session_name;
    (acc[key] ||= []).push(item);
    return acc;
  }, {});
  panel.innerHTML = Object.values(grupos).map(items => {
    const first = items[0];
    const titulo = [first.session_name, first.variant ? "Rutina " + first.variant : "", first.intensity ? "Tipo " + first.intensity : ""].filter(Boolean).join(" · ");
    const ejercicios = {};
    items.forEach(item => (ejercicios[item.exercise_name] ||= []).push(item));
    return '<article class="historial-dia"><h3>' + escapar(first.workout_date) + ' · ' + escapar(titulo) + '</h3>' +
      Object.entries(ejercicios).map(([nombre, series]) => '<div class="historial-ejercicio"><strong>' + escapar(nombre) + '</strong><ul>' +
        series.map(s => '<li>Serie ' + s.set_number + ': ' +
          (s.weight_kg != null ? escapar(s.weight_kg) + ' kg · ' : '') +
          (s.reps != null ? escapar(s.reps) + ' reps' : '') +
          (s.duration_seconds != null ? escapar(s.duration_seconds) + ' s' : '') +
          '</li>').join("") + '</ul></div>').join("") + '</article>';
  }).join("");
  function escapar(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
})();