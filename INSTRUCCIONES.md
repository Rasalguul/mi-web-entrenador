Estoy trabajando en mi repositorio de GitHub:

Usuario: Rasalguul
Repositorio: mi-web-entrenador

Mi GitHub Pages es:

https://rasalguul.github.io/mi-web-entrenador/

IMPORTANTE:
- La web principal FUNCIONA correctamente.
- GitHub Pages FUNCIONA.
- La rama que aparece en GitHub como "principal" corresponde a main.
- NO quiero que cambies la configuración de GitHub Pages.
- NO quiero que cambies la estructura de ramas.
- NO quiero que borres archivos ni rehagas la web.
- Haz cambios mínimos y solo relacionados con los problemas descritos abajo.
- Antes de modificar archivos, revisa el código actual y explica qué vas a cambiar.

==================================================
1. SUPABASE
==================================================

Estoy utilizando Supabase Auth.

La URL de Supabase es:

https://ojvgnwntoypxurkptubv.supabase.co

El cliente se crea aproximadamente así:

const SUPABASE_URL = "https://ojvgnwntoypxurkptubv.supabase.co";
const SUPABASE_KEY = "sb_publishable_LIJzOkLtmoztuWbRQ2l7LA_lOPw8byp";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

IMPORTANTE:
Las claves ya están en el código y NO quiero que las sustituyas ni las cambies salvo que sea estrictamente necesario.

==================================================
2. LOGIN
==================================================

Archivo:

login.html

El formulario es:

<form id="loginForm">

El código actual del login es aproximadamente:

document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert("Correo o contraseña incorrectos.");
        return;
    }

    window.location.href = "index.html";
});

PROBLEMA:

Cuando introduzco un correo y contraseña y pulso Enter / envío el formulario:

- No ocurre nada.
- No aparece el alert de usuario o contraseña incorrectos.
- Tampoco entra en index.html.

Necesito investigar por qué el submit/event listener no está funcionando.

IMPORTANTE:
No reemplaces todo el login por otro sistema.
No cambies el diseño.
No cambies HTML innecesariamente.
Primero revisa:
- si Supabase está cargado antes del código,
- si supabaseClient existe,
- si el formulario tiene realmente id="loginForm",
- si el script se ejecuta,
- si hay errores JavaScript anteriores que impiden llegar al addEventListener,
- si signInWithPassword está siendo llamado correctamente.

Quiero una solución mínima.

==================================================
3. RECUPERACIÓN DE CONTRASEÑA
==================================================

Archivo:

restablecer-contrasena.html

La página existe y GitHub Pages puede servirla.

URL correcta:

https://rasalguul.github.io/mi-web-entrenador/restablecer-contrasena.html

IMPORTANTE:
La web principal funciona y esta URL ya no debe tratarse como un problema de GitHub Pages.

==================================================
4. REDIRECT DE SUPABASE
==================================================

En login.html se utiliza:

const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: "https://rasalguul.github.io/mi-web-entrenador/restablecer-contrasena.html"
});

Esta URL debe mantenerse exactamente así.

En Supabase → Authentication → URL Configuration:

Site URL:

https://rasalguul.github.io/mi-web-entrenador/

Y en Redirect URLs está autorizada:

https://rasalguul.github.io/mi-web-entrenador/restablecer-contrasena.html

No cambies estas URLs salvo que encuentres una razón técnica clara.

==================================================
5. PROBLEMA DE RECUPERACIÓN
==================================================

Inicialmente el enlace de recuperación daba 404.

Eso se investigó y se corrigió la dirección para que utilizara:

rasalguul.github.io

con DOS "u":

rasalguul

NO confundir con:

rasalgul

La dirección correcta es:

https://rasalguul.github.io/mi-web-entrenador/

==================================================
6. PANTALLA EN BLANCO EN RESTABLECER CONTRASEÑA
==================================================

Después del 404, al entrar en la página de recuperación llegó a aparecer una página en blanco.

Se probó código para procesar la sesión de recuperación.

Actualmente NO quiero que se sigan añadiendo soluciones improvisadas sin revisar primero el flujo completo de Supabase Auth.

El código de restablecer-contrasena.html debe revisarse cuidadosamente.

El objetivo final es:

1. Usuario pulsa "¿Has olvidado tu contraseña?"
2. Supabase envía correo.
3. Usuario pulsa enlace del correo.
4. Se abre:
   https://rasalguul.github.io/mi-web-entrenador/restablecer-contrasena.html
5. Se mantiene/recupera correctamente la sesión de recuperación de Supabase.
6. Usuario introduce nueva contraseña.
7. Se ejecuta:
   supabaseClient.auth.updateUser({ password: password })
8. Aparece confirmación.
9. Se puede volver al login.

IMPORTANTE:
No elimines el formulario actual.
No cambies el diseño.
No rehagas la página.
Primero analiza cómo está implementado actualmente.

==================================================
7. EMAIL RATE LIMIT
==================================================

Durante las pruebas Supabase mostró:

"email rate limit exceeded"

Esto ocurrió al solicitar varios correos de recuperación.

Se probó incluso con otro usuario y volvió a aparecer el límite.

Por tanto:
- No asumir que es un problema del usuario.
- No modificar código para intentar solucionar un rate limit.
- No hacer pruebas repetidas de envío de correo mientras el límite esté activo.

==================================================
8. OBJETIVO
==================================================

Quiero que Codex revise el repositorio y arregle DOS cosas:

A) LOGIN:
El formulario no responde al enviar correo + contraseña.

B) RECUPERACIÓN:
El flujo de recuperación de contraseña debe funcionar correctamente con Supabase Auth.

IMPORTANTE:
Antes de editar:
1. Revisa login.html.
2. Revisa restablecer-contrasena.html.
3. Revisa cómo se carga @supabase/supabase-js.
4. Revisa el orden de los scripts.
5. Revisa errores JavaScript.
6. Revisa el flujo de autenticación.
7. Revisa que las URLs coincidan exactamente.

Después explica:
- cuál es el problema,
- qué archivos vas a modificar,
- qué cambios vas a hacer.

Haz cambios mínimos.

NO tocar:
- diseño general,
- GitHub Pages,
- rama,
- estructura de la web,
- otras secciones que funcionan.
