// UI/CV translations. Loaded via its own <script> tag before common.js in
// both editor HTML files. Strings are keyed by their English text (gettext
// style), so English needs no dictionary of its own: t() falls back to the
// key itself for English, for an unknown language, or for a missing entry
// (e.g. CEFR levels like "B2", which read the same in every language).
//
// The general CV's interface and its generated CV (preview / PDF headings)
// follow uiLanguage; the stored data and the Drive backup never change.

const I18N = {
    es: {
        // Header / panels
        "Download CV": "Descargar CV",
        "Edit CV": "Editar CV",
        "Preview": "Vista previa",
        "App language": "Idioma de la app",
        "{theme} Resume · A4": "Currículum {theme} · A4",
        "Switch to {theme}": "Cambiar a {theme}",
        "Classic": "Clásico",
        "Navy": "Marino",

        // Editor sections
        "Personal details": "Datos personales",
        "Photo": "Foto",
        "Optional. Recommendation: square professional image.": "Opcional. Recomendación: imagen profesional cuadrada.",
        "Add photo": "Añadir foto",
        "Remove": "Quitar",
        "First name": "Nombre",
        "Last name": "Apellidos",
        "Desired position": "Puesto deseado",
        "Email": "Correo electrónico",
        "Phone": "Teléfono",
        "Address": "Dirección",
        "City": "Ciudad",
        "Website": "Sitio web",
        "Description": "Descripción",
        "Skills": "Habilidades",
        "＋ Add skill": "＋ Añadir habilidad",
        "Work experience": "Experiencia laboral",
        "＋ Add experience": "＋ Añadir experiencia",
        "Education": "Formación",
        "＋ Add education": "＋ Añadir formación",
        "Languages": "Idiomas",
        "＋ Add language": "＋ Añadir idioma",
        "Hobbies": "Aficiones",
        "＋ Add hobby": "＋ Añadir afición",
        "Everything is saved automatically to your Google account, so you can continue on any device.": "Todo se guarda automáticamente en tu cuenta de Google, así que puedes continuar en cualquier dispositivo.",
        "Experience {n}": "Experiencia {n}",
        "Education {n}": "Formación {n}",
        "Position": "Puesto",
        "Company / client": "Empresa / cliente",
        "Start": "Inicio",
        "End": "Fin",
        "Description / achievements": "Descripción / logros",
        "Degree / program": "Título / programa",
        "Institution": "Institución",
        // Generated CV (preview / PDF)
        "Your name": "Tu nombre",
        "Email · phone · city": "Correo · teléfono · ciudad",
        "Profile": "Perfil",
        "Add a professional description.": "Añade una descripción profesional.",
        "Employment": "Experiencia laboral",

        "Fill in the empty entry before adding another one": "Rellena la entrada vacía antes de añadir otra",
        "Move up": "Subir",
        "Move down": "Bajar",
        "Bold": "Negrita",
        "Italic": "Cursiva",
        "Underline": "Subrayado",
        "Numbered list": "Lista numerada",
        "Bulleted list": "Lista con viñetas",

        // Skill / language levels (stored in English, only displayed translated)
        "Beginner": "Principiante",
        "Moderate": "Intermedio",
        "Good": "Bueno",
        "Very good": "Muy bueno",
        "Excellent": "Excelente",
        "Fluent": "Fluido",

        // Messages: sign-in / Drive sync
        "Sign in to create or restore your CV": "Inicia sesión para crear o recuperar tu CV",
        "Your CV is saved automatically to a private folder in your Google Drive, so you can pick it up on any device.": "Tu CV se guarda automáticamente en una carpeta privada de tu Google Drive, así puedes retomarlo en cualquier dispositivo.",
        "Sign in with Google": "Iniciar sesión con Google",
        "Privacy policy": "Política de privacidad",
        "Sign out": "Cerrar sesión",
        "Saved to Google": "Guardado en Google",
        "Saving…": "Guardando…",
        "Not saved · Retry": "Sin guardar · Reintentar",
        "Session expired · Sign in": "Sesión caducada · Entrar",
        "Could not load your CV from Google Drive": "No se pudo cargar tu CV desde Google Drive",
        "CV restored from your Google account": "CV recuperado de tu cuenta de Google",
        "This browser has changes that never reached Google Drive. Keep them and replace the copy in your Google account?": "Este navegador tiene cambios que no llegaron a Google Drive. ¿Conservarlos y reemplazar la copia de tu cuenta de Google?",
        "There's a CV saved in this browser. Save it to your Google account? Choose Cancel to start a new CV.": "Hay un CV guardado en este navegador. ¿Guardarlo en tu cuenta de Google? Elige Cancelar para empezar un CV nuevo.",
        "Some changes haven't reached Google Drive yet and will be lost. Sign out anyway?": "Algunos cambios aún no han llegado a Google Drive y se perderán. ¿Cerrar sesión de todos modos?",
        "Google hasn't loaded yet, try again in a few seconds": "Google aún no ha cargado, inténtalo de nuevo en unos segundos",
        "Could not connect to Google": "No se pudo conectar con Google",
        "The Google session expired, try again": "La sesión de Google ha caducado, inténtalo de nuevo",
    }
};

// Never touches `data`, so the stored CV and the Drive backup stay the same
// in any language (general.js's preview() headings do follow it).
// general.js sets it from localStorage (UI_LANGUAGE_KEY); the dev CV never
// does, so it always stays in English.
let uiLanguage = "en";

function currentLanguage() {
    return I18N[uiLanguage] ? uiLanguage : "en";
}

function t(text, vars = {}) {
    const translated = I18N[currentLanguage()]?.[text] ?? text;
    return translated.replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
}

// Translates the static parts of the page markup (header buttons, panel
// titles), which live in the HTML file rather than in render()/preview().
function applyStaticI18n() {
    document.documentElement.lang = currentLanguage();
    document.querySelectorAll("[data-i18n]").forEach(e => e.textContent = t(e.dataset.i18n));
}
