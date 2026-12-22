// UI/CV translations. Loaded via its own <script> tag before common.js in
// both editor HTML files. Strings are keyed by their English text (gettext
// style), so English needs no dictionary of its own: t() falls back to the
// key itself for English, for an unknown language, or for a missing entry
// (e.g. CEFR levels like "B2", which read the same in every language).
//
// The general CV's interface and its generated CV (preview / PDF headings)
// follow uiLanguage; the stored data and exported JSON never change.

const I18N = {
    es: {
        // Header / panels
        "Import Json": "Importar JSON",
        "Export Json": "Exportar JSON",
        "Back up with Google": "Copia en Google",
        "Restore from Google": "Restaurar de Google",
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
        "Everything is saved automatically in this browser. Use Export JSON to make a copy or move the CV to another computer.": "Todo se guarda automáticamente en este navegador. Usa Exportar JSON para hacer una copia o llevar el CV a otro ordenador.",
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

        // Messages
        "CV exported successfully": "CV exportado correctamente",
        "CV imported successfully": "CV importado correctamente",
        "Invalid JSON": "JSON no válido",
        "General": "General",
        "Developer": "Desarrollador",
        "This file is a {from} CV, but you're using the {to} CV editor. Import anyway? Fields that don't apply will be dropped.": "Este archivo es un CV {from}, pero estás usando el editor de CV {to}. ¿Importarlo de todos modos? Los campos que no correspondan se descartarán.",
        "This file doesn't specify a CV type, so it might not match the {to} CV editor. Import anyway? Fields that don't apply will be dropped.": "Este archivo no indica un tipo de CV, así que puede no corresponder al editor de CV {to}. ¿Importarlo de todos modos? Los campos que no correspondan se descartarán.",
        "Google hasn't loaded yet, try again in a few seconds": "Google aún no ha cargado, inténtalo de nuevo en unos segundos",
        "Could not connect to Google": "No se pudo conectar con Google",
        "Replace the current CV with the backup saved in Google Drive? Unsaved changes will be lost.": "¿Reemplazar el CV actual por la copia guardada en Google Drive? Se perderán los cambios no guardados.",
        "The Google session expired, try again": "La sesión de Google ha caducado, inténtalo de nuevo",
        "Backup saved to Google Drive": "Copia guardada en Google Drive",
        "Error backing up to Google Drive": "Error al guardar la copia en Google Drive",
        "There is no backup saved in Google Drive": "No hay ninguna copia guardada en Google Drive",
        "The backup no longer exists in Google Drive": "La copia ya no existe en Google Drive",
        "Error restoring from Google Drive": "Error al restaurar desde Google Drive"
    }
};

// Interface language only: it never touches `data`, so the exported JSON,
// the Drive backup and the generated CV stay the same in any language.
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
