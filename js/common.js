// Shared logic between general.js and script.js.
// Loaded via its own <script> tag before each page's own script (no bundler
// in this project, so a classic script + load order is how sharing works).
// Everything here assumes `empty`, `ARRAY_FIELDS`, `data`, `render()`, and
// `preview()` are declared by the page-specific script that loads after this
// one — they're referenced only inside functions, so they don't need to
// exist yet at the time this file itself runs, only by the time these
// functions are actually called.

const EMAIL_ICON = `<svg class="contact-icon" viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4.5" width="16" height="11" rx="1.5"/><path d="M3 5.5l7 6 7-6"/></svg>`;
const PHONE_ICON = `<svg class="contact-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
const LINKEDIN_ICON = `<svg class="contact-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7.5" y1="10.5" x2="7.5" y2="17"/><circle cx="7.5" cy="6.8" r=".9" fill="currentColor" stroke="none"/><line x1="11.5" y1="10.5" x2="11.5" y2="17"/><path d="M11.5 13.2a2.3 2.3 0 0 1 4.6 0V17"/></svg>`;
const WEBSITE_ICON = `<svg class="contact-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
const HOME_ICON = `<svg class="contact-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;

const skillLevels = ["Beginner", "Moderate", "Good", "Very good", "Excellent"];
const langLevels = ["Beginner", "Moderate", "Good", "Very good", "Fluent", "A1", "A2", "B1", "B2", "C1", "C2"];

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
const save = () => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); preview(); updateAddButtons(); scheduleDriveSync() };
const toast = t => { let e = document.getElementById("toast"); e.textContent = t; e.classList.add("show"); setTimeout(() => e.classList.remove("show"), 1700) };

const RTE_ALLOWED_TAGS = new Set(["B", "I", "U", "STRONG", "EM", "UL", "OL", "LI", "BR", "DIV", "P"]);
function sanitizeHTML(html) {
    const container = document.createElement("div");
    container.innerHTML = html;
    (function clean(parent) {
        [...parent.childNodes].forEach(node => {
            if (node.nodeType === 1) {
                clean(node);
                if (!RTE_ALLOWED_TAGS.has(node.tagName)) {
                    while (node.firstChild) parent.insertBefore(node.firstChild, node);
                    parent.removeChild(node);
                } else {
                    [...node.attributes].forEach(attr => node.removeAttribute(attr.name));
                }
            } else if (node.nodeType !== 3) {
                parent.removeChild(node);
            }
        });
    })(container);
    return container.innerHTML;
}
function toRichHTML(val) {
    if (!val) return "";
    return /<(b|i|u|strong|em|ul|ol|li|br|div|p)[\s>/]/i.test(val) ? sanitizeHTML(val) : esc(val).replace(/\n/g, "<br>");
}
const getVal = e => e.isContentEditable ? sanitizeHTML(e.innerHTML) : e.value;

function field(label, key, val, cls = "", attrs = "") {
    return `<div class="field ${cls}"><label>${label}</label><input ${attrs} value="${esc(val)}"></div>`
}
function richField(label, val, cls = "", attrs = "") {
    return `<div class="field ${cls}"><label>${label}</label><div class="rte-toolbar">
 <button type="button" class="rte-btn" data-cmd="bold" title="${t("Bold")}"><b>B</b></button>
 <button type="button" class="rte-btn" data-cmd="italic" title="${t("Italic")}"><i>I</i></button>
 <button type="button" class="rte-btn" data-cmd="underline" title="${t("Underline")}"><u>U</u></button>
 <button type="button" class="rte-btn" data-cmd="insertOrderedList" title="${t("Numbered list")}">1.</button>
 <button type="button" class="rte-btn" data-cmd="insertUnorderedList" title="${t("Bulleted list")}">•</button>
 </div><div class="rte" contenteditable="true" ${attrs}>${toRichHTML(val)}</div></div>`
}
function itemButtons(type, i) { return `<div class="item-actions"><div class="reorder"><button title="${t("Move up")}" data-up="${type}:${i}">↑</button><button title="${t("Move down")}" data-down="${type}:${i}">↓</button></div><button class="icon danger" data-del="${type}:${i}">×</button></div>` }

function edu(x, i) {
    return `<div class="item"><div class="item-head"><strong>${t("Education {n}", { n: i + 1 })}</strong>${itemButtons("education", i)}</div><div class="grid">
 ${field(t("Degree / program"), "title", x.title, "", `data-edu="${i}" data-key="title"`)}${field(t("Institution"), "organization", x.organization, "", `data-edu="${i}" data-key="organization"`)}
 ${field(t("Start"), "startDate", x.startDate, "", `data-edu="${i}" data-key="startDate"`)}${field(t("End"), "endDate", x.endDate, "", `data-edu="${i}" data-key="endDate"`)}
 ${richField(t("Description"), x.description, "full", `data-edu="${i}" data-key="description"`)}
 </div></div>`
}
function skill(x, i) { return `<div class="skill"><input data-skill="${i}" data-key="skill" value="${esc(x.skill)}"><select data-skill="${i}" data-key="level">${skillLevels.map(v => `<option value="${v}" ${v == x.level ? "selected" : ""}>${t(v)}</option>`).join("")}</select><button class="icon danger" data-del-skill="${i}">×</button></div>` }
function lang(x, i) { return `<div class="lang"><input data-lang="${i}" data-key="language" value="${esc(x.language)}"><select data-lang="${i}" data-key="level">${langLevels.map(v => `<option value="${v}" ${v == x.level ? "selected" : ""}>${t(v)}</option>`).join("")}</select><button class="icon danger" data-del-lang="${i}">×</button></div>` }

function move(spec, dir) { let [t, i] = spec.split(":"); i = +i; let j = i + dir; if (j < 0 || j >= data[t].length) return;[data[t][i], data[t][j]] = [data[t][j], data[t][i]]; render(); save() }

function dotsMarkup(n) {
    return `
        <span class="dots">
            ${"●".repeat(n)}<span style="opacity:.38">${"●".repeat(5 - n)}</span>
        </span>
    `;
}
function dots(level) {
    let n = skillLevels.indexOf(level) + 1;

    if (n < 1) n = 3;

    return dotsMarkup(n);
}
const LANG_DOTS = { "Beginner": 1, "Moderate": 2, "Good": 3, "Very good": 4, "Fluent": 5, "A1": 1, "A2": 1, "B1": 2, "B2": 3, "C1": 4, "C2": 5 };
function langDots(level) {
    return dotsMarkup(LANG_DOTS[level] || 3);
}

// "＋ Add …" buttons stay disabled while their list still holds an empty
// entry, so users fill in the one they have before adding another. A list
// without a button on the page (e.g. hobbies in the dev CV) is skipped.
const ADD_BUTTONS = { employment: "addJob", education: "addEdu", skills: "addSkill", languages: "addLang", hobbies: "addHobby" };
const isBlank = v => !String(v ?? "").replace(/<[^>]*>|&nbsp;/g, "").trim();
// An item is empty when every text field (template default "") is blank;
// fields with a non-empty default, like a skill's level, don't count.
function isEmptyItem(item, field) {
    const template = ITEM_TEMPLATES[field];
    if (!template) return isBlank(item);
    return Object.keys(template).every(k => template[k] !== "" || isBlank(item[k]));
}
function updateAddButtons() {
    for (const [field, id] of Object.entries(ADD_BUTTONS)) {
        const button = document.getElementById(id);
        if (!button || !Array.isArray(data[field])) continue;
        const wasDisabled = button.disabled;
        button.disabled = data[field].some(item => isEmptyItem(item, field));
        button.title = button.disabled ? t("Fill in the empty entry before adding another one") : "";
        // Pulse the button the moment it becomes available, so the user
        // notices their change unlocked it.
        if (wasDisabled && !button.disabled) {
            button.classList.remove("just-enabled");
            void button.offsetWidth;
            button.classList.add("just-enabled");
        }
    }
}

function bindCommon() {
    document.querySelectorAll("[data-p]").forEach(e => e.addEventListener("input", () => { data.personal[e.dataset.p] = e.value; save() }));
    document.getElementById("description").oninput = e => { data.personal.description = sanitizeHTML(e.target.innerHTML); save() };
    document.querySelectorAll("[data-edu]").forEach(e => e.oninput = () => { data.education[+e.dataset.edu][e.dataset.key] = getVal(e); save() });
    document.querySelectorAll("[data-job]").forEach(e => e.oninput = () => { data.employment[+e.dataset.job][e.dataset.key] = getVal(e); save() });
    document.querySelectorAll(".rte-toolbar").forEach(toolbar => {
        const editable = toolbar.nextElementSibling;
        const buttons = [...toolbar.querySelectorAll("[data-cmd]")];
        const updateActive = () => buttons.forEach(b => {
            let isActive = false;
            try { isActive = document.queryCommandState(b.dataset.cmd) } catch { }
            b.classList.toggle("active", isActive);
        });
        buttons.forEach(btn => {
            btn.onmousedown = e => e.preventDefault();
            btn.onclick = () => {
                editable.focus();
                document.execCommand("styleWithCSS", false, false);
                document.execCommand(btn.dataset.cmd, false, null);
                editable.dispatchEvent(new Event("input", { bubbles: true }));
                updateActive();
            };
        });
        editable.addEventListener("keyup", updateActive);
        editable.addEventListener("mouseup", updateActive);
        editable.addEventListener("focus", updateActive);
    });
    document.querySelectorAll("[data-skill]").forEach(e => { e.oninput = () => { data.skills[+e.dataset.skill][e.dataset.key] = e.value; save() }; e.onchange = e.oninput });
    document.querySelectorAll("[data-lang]").forEach(e => { e.oninput = () => { data.languages[+e.dataset.lang][e.dataset.key] = e.value; save() }; e.onchange = e.oninput });
    document.querySelectorAll("[data-collapse]").forEach(b => b.onclick = () => b.closest(".section").classList.toggle("collapsed"));
    document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { let [t, i] = b.dataset.del.split(":"); data[t].splice(+i, 1); render(); save() });
    document.querySelectorAll("[data-del-skill]").forEach(b => b.onclick = () => { data.skills.splice(+b.dataset.delSkill, 1); render(); save() });
    document.querySelectorAll("[data-del-lang]").forEach(b => b.onclick = () => { data.languages.splice(+b.dataset.delLang, 1); render(); save() });
    document.querySelectorAll("[data-up]").forEach(b => b.onclick = () => move(b.dataset.up, -1));
    document.querySelectorAll("[data-down]").forEach(b => b.onclick = () => move(b.dataset.down, 1));
    document.getElementById("addEdu").onclick = () => { data.education.push(structuredClone(ITEM_TEMPLATES.education)); render(); save() };
    document.getElementById("addSkill").onclick = () => { data.skills.push(structuredClone(ITEM_TEMPLATES.skills)); render(); save() };
    document.getElementById("addLang").onclick = () => { data.languages.push(structuredClone(ITEM_TEMPLATES.languages)); render(); save() };
    const pf = document.getElementById("photoFile"), pb = document.getElementById("photoBtn"), rp = document.getElementById("removePhoto");
    if (data.personal.photo) { rp.classList.remove("hidden") }
    pb.onclick = () => pf.click(); rp.onclick = () => { data.personal.photo = ""; render(); save() };
    pf.onchange = e => { let f = e.target.files[0]; if (!f) return; let r = new FileReader(); r.onload = () => { data.personal.photo = r.result; render(); save() }; r.readAsDataURL(f) }
    updateAddButtons();
    setSyncStatus(syncState); // re-translate after a language switch
}

function getResumeFileName(extension) {
    const p = data.personal;

    const name = [p.name, p.lastname]
        .filter(Boolean)
        .join("_");

    const now = new Date();

    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = now.getFullYear();

    return `RESUME_${name || "CV"}-${day}${month}${year}.${extension}`;
}

function pickFields(obj, template) {
    const result = {};
    Object.keys(template).forEach(k => {
        result[k] = (obj && typeof obj === "object" && k in obj) ? obj[k] : template[k];
    });
    return result;
}

// Bridges an older schemaVersion up to SCHEMA_VERSION using this file's own
// MIGRATIONS registry, before sanitizeData's pickFields-based filtering runs
// as the final safety net. No real migrations exist yet (today's shape IS
// version 1) - this only exists so a future schema change has somewhere to
// plug in.
function runMigrations(raw) {
    // No schemaVersion at all is pre-this-feature legacy data, which already
    // matches today's shape - stamp it as SCHEMA_VERSION directly rather
    // than treating it as a special "version 0" needing migration.
    let version = Number.isInteger(raw.schemaVersion) ? raw.schemaVersion : SCHEMA_VERSION;
    while (version < SCHEMA_VERSION) {
        const migrate = MIGRATIONS[version];
        if (typeof migrate !== "function") break; // nothing registered for this gap; pickFields below is still the final safety net
        raw = migrate(raw) || raw;
        version++;
    }
    raw.schemaVersion = SCHEMA_VERSION;
    return raw;
}

// Rebuilds a data object field-by-field against empty/ITEM_TEMPLATES, so
// anything outside the known schema is dropped. Used both when importing a
// JSON file and when loading whatever's already in localStorage, so `data`
// is guaranteed schema-clean no matter how it got there (including old
// localStorage contents saved before this sanitization existed).
function sanitizeData(raw) {
    const migrated = runMigrations((raw && typeof raw === "object") ? raw : {});
    const result = pickFields(migrated, empty);
    result.personal = pickFields(migrated.personal, empty.personal);
    ARRAY_FIELDS.forEach(f => {
        const items = Array.isArray(migrated[f]) ? migrated[f] : [];
        const template = ITEM_TEMPLATES[f];
        result[f] = template
            ? items.map(item => pickFields(item, template))
            : items.map(item => typeof item === "string" ? item : String(item ?? ""));
    });
    // cvType always reflects this editor's own type, never a value carried
    // over from imported/localStorage data - same reasoning already applied
    // to STORAGE_KEY/ARRAY_FIELDS/ITEM_TEMPLATES not trusting the imported
    // shape. The imported file's own cvType is only read, pre-sanitize, for
    // a mismatch check (since removed).
    result.cvType = CV_TYPE;
    return result;
}

document.getElementById("themeToggle").onclick = () => {
    data.theme = data.theme === "navy" ? "classic" : "navy";
    save();
};
document.getElementById("pdf").onclick = () => {
    const originalTitle = document.title;

    document.title = getResumeFileName("pdf").replace(/\.pdf$/i, "");

    setTimeout(() => {
        window.print();

        setTimeout(() => {
            document.title = originalTitle;
        }, 1000);
    }, 250);
};
// --- Google sign-in + Drive sync ---
// Signing in with Google is required to use an editor: the CV lives in a
// hidden file in the user's Drive Application Data folder, loaded on
// sign-in and saved automatically (debounced) after every change.
// localStorage is only a local cache of it.
// OAuth Client ID (public, not a secret), from Google Cloud Console >
// APIs & Services > Credentials.
const GOOGLE_CLIENT_ID = "321086939910-smdq0cs6dhijrdiauq7bmk2fntj8lmip.apps.googleusercontent.com";
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
const DRIVE_TOKEN_KEY = "orange-cv-drive-token";
const DRIVE_SYNC_DELAY = 1500;
// Set while local edits haven't reached Drive yet (cleared after a
// successful upload), so a reload or a later sign-in doesn't overwrite them
// with the older Drive copy. A function because STORAGE_KEY is declared by
// the page script, which loads after this file.
const unsyncedKey = () => `${STORAGE_KEY}-unsynced`;

let driveTokenClient = null;
let signedIn = false;
let syncTimer = null;
let syncing = false;
let syncAgain = false;
let editVersion = 0;
let syncState = "saved";

function getCachedDriveAccessToken() {
    try {
        const cached = JSON.parse(sessionStorage.getItem(DRIVE_TOKEN_KEY) || "null");
        if (!cached || Date.now() >= cached.expiresAt) return null;
        return cached.accessToken;
    } catch {
        return null;
    }
}

function cacheDriveAccessToken(accessToken, expiresInSeconds) {
    sessionStorage.setItem(DRIVE_TOKEN_KEY, JSON.stringify({
        accessToken,
        expiresAt: Date.now() + (expiresInSeconds * 1000) - 60000 // 1 min safety margin
    }));
}

function clearCachedDriveAccessToken() {
    sessionStorage.removeItem(DRIVE_TOKEN_KEY);
}

// Must be called from a click (it may open Google's popup) unless a cached
// token is still valid.
function requestDriveAccessToken(onToken) {
    const cachedToken = getCachedDriveAccessToken();
    if (cachedToken) {
        onToken(cachedToken);
        return;
    }
    if (!window.google?.accounts?.oauth2) {
        toast(t("Google hasn't loaded yet, try again in a few seconds"));
        return;
    }
    if (!driveTokenClient) {
        driveTokenClient = google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: DRIVE_SCOPE,
            callback: () => {}
        });
    }
    driveTokenClient.callback = resp => {
        if (resp.error) {
            console.error(resp);
            toast(t("Could not connect to Google"));
            return;
        }
        cacheDriveAccessToken(resp.access_token, resp.expires_in);
        onToken(resp.access_token);
    };
    driveTokenClient.requestAccessToken();
}

async function findDriveBackupFileId(accessToken) {
    const params = new URLSearchParams({
        spaces: "appDataFolder",
        q: `name='${DRIVE_BACKUP_NAME}' and trashed=false`,
        orderBy: "modifiedTime desc",
        pageSize: "1",
        fields: "files(id)"
    });
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (res.status === 401) return { status: "expired" };
    if (!res.ok) throw new Error(`Drive API error ${res.status}`);
    const result = await res.json();
    return { status: "ok", id: result.files?.[0]?.id || null };
}

// Resolves to "ok" | "expired" | "error".
async function uploadBackupToDrive(accessToken, json) {
    try {
        let fileId = localStorage.getItem(DRIVE_FILE_ID_KEY);
        if (!fileId) {
            const found = await findDriveBackupFileId(accessToken);
            if (found.status === "expired") return "expired";
            fileId = found.id;
        }
        const boundary = "cvack-" + Date.now();
        const metadata = fileId ? {} : { name: DRIVE_BACKUP_NAME, mimeType: "application/json", parents: ["appDataFolder"] };
        const body =
            `--${boundary}\r\n` +
            `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
            `${JSON.stringify(metadata)}\r\n` +
            `--${boundary}\r\n` +
            `Content-Type: application/json\r\n\r\n` +
            `${json}\r\n` +
            `--${boundary}--`;

        const url = fileId
            ? `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`
            : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart`;

        const res = await fetch(url, {
            method: fileId ? "PATCH" : "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": `multipart/related; boundary=${boundary}`
            },
            body
        });

        if (res.status === 401) return "expired";
        if (res.status === 404 && fileId) {
            localStorage.removeItem(DRIVE_FILE_ID_KEY);
            return uploadBackupToDrive(accessToken, json);
        }
        if (!res.ok) throw new Error(`Drive API error ${res.status}`);

        const result = await res.json();
        localStorage.setItem(DRIVE_FILE_ID_KEY, result.id);
        return "ok";
    } catch (err) {
        console.error(err);
        return "error";
    }
}

// Resolves to { status: "ok", text } | { status: "none" } | { status: "expired" } | { status: "error" }.
async function downloadBackupFromDrive(accessToken) {
    try {
        let fileId = localStorage.getItem(DRIVE_FILE_ID_KEY);
        if (!fileId) {
            const found = await findDriveBackupFileId(accessToken);
            if (found.status === "expired") return { status: "expired" };
            fileId = found.id;
        }
        if (!fileId) return { status: "none" };

        const res = await fetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (res.status === 401) return { status: "expired" };
        if (res.status === 404) {
            // Stale cached id (deleted file, or another Google account):
            // look the backup up by name instead.
            localStorage.removeItem(DRIVE_FILE_ID_KEY);
            return downloadBackupFromDrive(accessToken);
        }
        if (!res.ok) throw new Error(`Drive API error ${res.status}`);

        localStorage.setItem(DRIVE_FILE_ID_KEY, fileId);
        return { status: "ok", text: await res.text() };
    } catch (err) {
        console.error(err);
        return { status: "error" };
    }
}

const SYNC_LABELS = {
    saved: "Saved to Google",
    saving: "Saving…",
    error: "Not saved · Retry",
    expired: "Session expired · Sign in"
};
function setSyncStatus(state) {
    syncState = state;
    const el = document.getElementById("syncStatus");
    if (!el) return;
    el.dataset.state = state;
    el.textContent = t(SYNC_LABELS[state]);
    el.disabled = state === "saved" || state === "saving";
}

function showSignedInUI(isSignedIn) {
    document.getElementById("signinGate").hidden = isSignedIn;
    document.getElementById("syncStatus").hidden = !isSignedIn;
    document.getElementById("signOut").hidden = !isSignedIn;
    document.getElementById("pdf").hidden = !isSignedIn;
}

// Called by save() after every edit.
function scheduleDriveSync() {
    if (!signedIn) return;
    editVersion++;
    localStorage.setItem(unsyncedKey(), "1");
    setSyncStatus("saving");
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncToDrive, DRIVE_SYNC_DELAY);
}

async function syncToDrive() {
    syncTimer = null;
    if (syncing) { syncAgain = true; return; }
    const token = getCachedDriveAccessToken();
    if (!token) { setSyncStatus("expired"); return; }

    syncing = true;
    setSyncStatus("saving");
    const version = editVersion;
    const result = await uploadBackupToDrive(token, JSON.stringify(data, null, 2));
    syncing = false;

    if (result === "expired") {
        clearCachedDriveAccessToken();
        setSyncStatus("expired");
        return;
    }
    if (result === "error") {
        setSyncStatus("error");
        return;
    }
    if (syncAgain) {
        syncAgain = false;
        return syncToDrive();
    }
    if (version === editVersion) {
        localStorage.removeItem(unsyncedKey());
        setSyncStatus("saved");
    }
    // Otherwise a newer edit is waiting on its own timer.
}

function startSignedIn() {
    signedIn = true;
    showSignedInUI(true);
    setSyncStatus("saved");
}

// Uploads the current local CV as the account's Drive copy.
function adoptLocalCV() {
    startSignedIn();
    editVersion++;
    localStorage.setItem(unsyncedKey(), "1");
    syncToDrive();
}

function loadCV(raw) {
    data = sanitizeData(raw);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    localStorage.removeItem(unsyncedKey());
    render();
    preview();
}

async function onSignedIn(token) {
    const signinBtn = document.getElementById("signinBtn");
    signinBtn.disabled = true;
    const result = await downloadBackupFromDrive(token);
    signinBtn.disabled = false;

    if (result.status === "expired") {
        clearCachedDriveAccessToken();
        toast(t("The Google session expired, try again"));
        return;
    }
    if (result.status === "error") {
        // Stay behind the gate: editing now could overwrite a Drive copy we
        // couldn't read.
        toast(t("Could not load your CV from Google Drive"));
        return;
    }

    const hasUnsynced = !!localStorage.getItem(unsyncedKey());
    const hasLocalCV = JSON.stringify(data) !== JSON.stringify(sanitizeData(null));

    if (result.status === "ok") {
        if (hasUnsynced && confirm(t("This browser has changes that never reached Google Drive. Keep them and replace the copy in your Google account?"))) {
            adoptLocalCV();
            return;
        }
        try {
            loadCV(JSON.parse(result.text));
        } catch (err) {
            console.error(err);
            toast(t("Could not load your CV from Google Drive"));
            return;
        }
        startSignedIn();
        toast(t("CV restored from your Google account"));
        return;
    }

    // No CV in this Google account yet.
    if (hasLocalCV && confirm(t("There's a CV saved in this browser. Save it to your Google account? Choose Cancel to start a new CV."))) {
        adoptLocalCV();
        return;
    }
    loadCV(null);
    startSignedIn();
}

function signOut() {
    if ((syncTimer || syncing || localStorage.getItem(unsyncedKey())) &&
        !confirm(t("Some changes haven't reached Google Drive yet and will be lost. Sign out anyway?"))) return;
    clearTimeout(syncTimer);
    syncTimer = null;
    signedIn = false;
    clearCachedDriveAccessToken();
    // Leave nothing of this account's CV behind on a shared computer.
    [STORAGE_KEY, DRIVE_FILE_ID_KEY, unsyncedKey()].forEach(k => localStorage.removeItem(k));
    data = sanitizeData(null);
    render();
    preview();
    showSignedInUI(false);
}

document.getElementById("signinBtn").onclick = () => requestDriveAccessToken(onSignedIn);
document.getElementById("signOut").onclick = () => signOut();
document.getElementById("syncStatus").onclick = () => requestDriveAccessToken(() => syncToDrive());
window.addEventListener("beforeunload", e => {
    if (signedIn && (syncTimer || syncing)) e.preventDefault();
});

// Same-tab reload with a still-valid token: no popup needed, sign straight
// back in. Waits for DOMContentLoaded, which only fires once every classic
// <script> (including the page script declaring data/STORAGE_KEY/etc.) has
// run — a plain setTimeout can fire between two scripts while the parser
// waits for the next one to download.
document.addEventListener("DOMContentLoaded", () => {
    const token = getCachedDriveAccessToken();
    if (token) onSignedIn(token);
});
