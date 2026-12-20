(function () {
  const URL = "https://ojvgnwntoypxurkptubv.supabase.co";
  const KEY = "sb_publishable_LIJzOkLtmoztuWbRQ2l7LA_lOPw8byp";
  const preferencia = "web-login-recordar";
  const memoria = new Map();
  function leerPreferencia() {
    try { return sessionStorage.getItem(preferencia) === "0" ? "session" : "local"; }
    catch (_) { return "local"; }
  }
  let modo = leerPreferencia();
  window.configurarPersistenciaLogin = recordar => {
    modo = recordar ? "local" : "session";
    try { sessionStorage.setItem(preferencia, recordar ? "1" : "0"); } catch (_) {}
  };
  const almacenamiento = {
    getItem(clave) {
      try {
        const temporal = sessionStorage.getItem(clave);
        if (temporal !== null) { modo = "session"; return temporal; }
        const permanente = localStorage.getItem(clave);
        if (permanente !== null) { modo = "local"; return permanente; }
      } catch (_) {}
      return memoria.get(clave) ?? null;
    },
    setItem(clave, valor) {
      memoria.set(clave, valor);
      try {
        const destino = modo === "session" ? sessionStorage : localStorage;
        const otro = modo === "session" ? localStorage : sessionStorage;
        destino.setItem(clave, valor);
        otro.removeItem(clave);
      } catch (_) {}
    },
    removeItem(clave) {
      memoria.delete(clave);
      try { sessionStorage.removeItem(clave); localStorage.removeItem(clave); } catch (_) {}
    }
  };
  window.supabaseClient = window.supabase.createClient(URL, KEY, { auth: { storage: almacenamiento } });
})();