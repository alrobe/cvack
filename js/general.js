const CV_TYPE = "general";
const SCHEMA_VERSION = 1;
const empty = {
    cvType: CV_TYPE,
    schemaVersion: SCHEMA_VERSION,
    personal: {
        name: "",
        lastname: "",
        headline2: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        website: "",
        linkedin: "",
        description: "",
        photo: ""
    },
    skills: [],
    employment: [],
    education: [],
    languages: [],
    hobbies: [],
    theme: "classic"
};
const ARRAY_FIELDS = ["education", "employment", "skills", "languages", "hobbies"];
const ITEM_TEMPLATES = {
    education: { title: "", organization: "", startDate: "", endDate: "", description: "" },
    employment: { title: "", organization: "", startDate: "", endDate: "", description: "" },
    skills: { skill: "", level: "Good" },
    languages: { language: "", level: "B2" }
};
const MIGRATIONS = {
    // No real migrations yet - today's shape IS schema version 1. This
    // registry exists so a future schema change has somewhere to plug in.
    // Shape: { [fromVersion]: (raw) => raw reshaped to look like fromVersion + 1 }
    //
    // Example of what a *future* entry would look like (not real, do not add):
    // 1: (raw) => { raw.skills = (raw.skills || []).map(s => ({ ...s, category: "" })); return raw; }
};
const STORAGE_KEY = "cvack-general";
const DRIVE_BACKUP_NAME = "cvack-general.json";
const DRIVE_FILE_ID_KEY = "cvack-general-drive-file-id";
// App interface language (see i18n.js). A browser preference, not CV data.
const UI_LANGUAGE_KEY = "cvack-ui-language";
uiLanguage = localStorage.getItem(UI_LANGUAGE_KEY) || (navigator.language?.toLowerCase().startsWith("es") ? "es" : "en");
let data = sanitizeData(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

function render() {
    const p = data.personal;
    applyStaticI18n();
    document.getElementById("uiLanguage").value = currentLanguage();

    const collapsedSections = new Set(
        [...document.querySelectorAll(".section.collapsed [data-collapse]")]
            .map(el => el.dataset.collapse)
    );

    document.getElementById("editor").innerHTML = `
 <section class="section" data-section="personal">
  <div class="section-head"><div class="section-title"><span class="grip">⠿</span>${t("Personal details")}</div><button class="circle" data-collapse="personal">⌃</button></div>
  <div class="section-body">
   <div class="photo-row"><div class="photo-box">${p.photo ? `<img src="${p.photo}">` : "<span>＋</span>"}</div><div class="photo-info"><b>${t("Photo")}</b><br>${t("Optional. Recommendation: square professional image.")}<br><button class="btn small" id="photoBtn">${t("Add photo")}</button><button class="btn small hidden" id="removePhoto">${t("Remove")}</button><input id="photoFile" type="file" accept="image/*" hidden></div></div>
   <div class="grid">
    ${field(t("First name"), "name", p.name, "", `data-p="name"`)}
    ${field(t("Last name"), "lastname", p.lastname, "", `data-p="lastname"`)}
    ${field(t("Desired position"), "headline2", p.headline2 || "", "full", `data-p="headline2"`)}
    ${field(t("Email"), "email", p.email, "", `data-p="email"`)}
    ${field(t("Phone"), "phone", p.phone, "", `data-p="phone"`)}
    ${field(t("Address"), "address", p.address, "full", `data-p="address"`)}
    ${field(t("City"), "city", p.city, "full", `data-p="city"`)}
    ${field(t("Website"), "website", p.website, "", `data-p="website"`)}
    ${field("LinkedIn", "linkedin", p.linkedin, "", `data-p="linkedin"`)}
   </div>
   ${richField(t("Description"), p.description, "", `id="description"`)}
  </div>
 </section>

 <section class="section">
  <div class="section-head"><div class="section-title"><span class="grip">⠿</span>${t("Skills")}</div><button class="circle" data-collapse="skills">⌃</button></div>
  <div class="section-body"><div id="skills">${data.skills.map((x, i) => skill(x, i)).join("")}</div><button class="add" id="addSkill">${t("＋ Add skill")}</button></div>
 </section>

 <section class="section">
  <div class="section-head"><div class="section-title"><span class="grip">⠿</span>${t("Work experience")}</div><button class="circle" data-collapse="employment">⌃</button></div>
  <div class="section-body"><div id="jobs">${data.employment.map((x, i) => job(x, i)).join("")}</div><button class="add" id="addJob">${t("＋ Add experience")}</button></div>
 </section>

 <section class="section">
  <div class="section-head"><div class="section-title"><span class="grip">⠿</span>${t("Education")}</div><button class="circle" data-collapse="education">⌃</button></div>
  <div class="section-body"><div id="edu">${data.education.map((x, i) => edu(x, i)).join("")}</div><button class="add" id="addEdu">${t("＋ Add education")}</button></div>
 </section>

 <section class="section">
  <div class="section-head"><div class="section-title"><span class="grip">⠿</span>${t("Languages")}</div><button class="circle" data-collapse="languages">⌃</button></div>
  <div class="section-body"><div id="langs">${data.languages.map((x, i) => lang(x, i)).join("")}</div><button class="add" id="addLang">${t("＋ Add language")}</button></div>
 </section>

 <section class="section">
  <div class="section-head"><div class="section-title"><span class="grip">⠿</span>${t("Hobbies")}</div><button class="circle" data-collapse="hobbies">⌃</button></div>
  <div class="section-body"><div>${data.hobbies.map((x, i) => `<div class="hobby"><input data-hobby="${i}" value="${esc(x)}"><button class="icon danger" data-del-hobby="${i}">×</button></div>`).join("")}</div><button class="add" id="addHobby">${t("＋ Add hobby")}</button>
  <div class="note">${t("Everything is saved automatically in this browser. Use Back up with Google to keep a copy or move the CV to another computer.")}</div></div>
 </section>`;
    bind();
    document.querySelectorAll("[data-collapse]").forEach(button => {
        if (collapsedSections.has(button.dataset.collapse)) {
            button.closest(".section").classList.add("collapsed");
        }
    });
}
function job(x, i) {
    return `<div class="item"><div class="item-head"><strong>${t("Experience {n}", { n: i + 1 })}</strong>${itemButtons("employment", i)}</div><div class="grid">
 ${field(t("Position"), "title", x.title, "", `data-job="${i}" data-key="title"`)}${field(t("Company / client"), "organization", x.organization, "", `data-job="${i}" data-key="organization"`)}
 ${field(t("Start"), "startDate", x.startDate, "", `data-job="${i}" data-key="startDate"`)}${field(t("End"), "endDate", x.endDate, "", `data-job="${i}" data-key="endDate"`)}
 ${richField(t("Description / achievements"), x.description, "full", `data-job="${i}" data-key="description"`)}
 </div></div>`}

function bind() {
    bindCommon();
    document.querySelectorAll("[data-hobby]").forEach(e => e.oninput = () => { data.hobbies[+e.dataset.hobby] = e.value; save() });
    document.querySelectorAll("[data-del-hobby]").forEach(b => b.onclick = () => { data.hobbies.splice(+b.dataset.delHobby, 1); render(); save() });
    document.getElementById("addJob").onclick = () => { data.employment.push(structuredClone(ITEM_TEMPLATES.employment)); render(); save() };
    document.getElementById("addHobby").onclick = () => { data.hobbies.push(""); render(); save() };
}

function preview() {
    let p = data.personal;
    let addressLines = [p.address, p.city].filter(Boolean);
    let contact = [
        p.email && { value: p.email, icon: EMAIL_ICON },
        p.phone && { value: p.phone, icon: PHONE_ICON },
        addressLines.length && { lines: addressLines, icon: HOME_ICON },
        p.linkedin && { value: p.linkedin, icon: LINKEDIN_ICON },
        p.website && { value: p.website, icon: WEBSITE_ICON }
    ].filter(Boolean);
    const navy = data.theme === "navy";
    document.getElementById("themeLabel").textContent = t("{theme} Resume · A4", { theme: t(navy ? "Navy" : "Classic") });
    document.getElementById("themeToggle").textContent = t("Switch to {theme}", { theme: t(navy ? "Classic" : "Navy") });
    document.getElementById("preview").innerHTML = `<div class="paper${navy ? " navy" : ""}">
 <aside class="side">
  ${p.photo ? `<div class="photo"><img src="${p.photo}"></div>` : ""}
  <h1>${esc([p.name, p.lastname].filter(Boolean).join(" ") || t("Your name"))}</h1>
  ${p.headline2 ? `<div class="headline">${esc(p.headline2)}</div>` : ""}
  <h3>${t("Personal details")}</h3>
  <div class="contact">${contact.map(c => c.lines ? `<div class="contact-row">${c.icon}<div>${c.lines.map(esc).join("<br>")}</div></div>` : `<div>${c.icon || ""}${esc(c.value)}</div>`).join("") || `<div style="opacity:.6">${t("Email · phone · city")}</div>`}</div>
  ${data.skills.some(x => x.skill) ? `<h3>${t("Skills")}</h3>${data.skills.filter(x => x.skill).map(x => `<div class="cvskill"><span>${esc(x.skill)}</span>${dots(x.level)}</div>`).join("")}` : ""}
  ${data.languages.some(x => x.language) ? `<h3>${t("Languages")}</h3>${data.languages.filter(x => x.language).map(x => `<div class="cvskill"><span>${esc(x.language)}</span>${langDots(x.level)}</div>`).join("")}` : ""}
  ${data.hobbies.filter(Boolean).length ? `<h3>${t("Hobbies")}</h3><div class="contact">${data.hobbies.filter(Boolean).map(x => `<div>${esc(x)}</div>`).join("")}</div>` : ""}
 </aside>
 <main class="main">
  <section><h2>${t("Profile")}</h2><div class="profile">${p.description ? toRichHTML(p.description) : `<span class="empty">${t("Add a professional description.")}</span>`}</div></section>
  ${data.employment.filter(x => x.title || x.organization).length ? `<section><h2>${t("Employment")}</h2>${data.employment.filter(x => x.title || x.organization).map(x => `<div class="job"><div class="date">${esc(x.startDate)}${x.endDate ? ` - ${esc(x.endDate)}` : ""}</div><div><div class="role">${esc(x.title)}</div><div class="org">${esc(x.organization)}</div>
  ${x.description ? `<div style="margin-top:4px">${toRichHTML(x.description)}</div>` : ""}</div></div>`).join("")}</section>` : ""}
  ${data.education.filter(x => x.title || x.organization).length ? `<section><h2>${t("Education")}</h2>${data.education.filter(x => x.title || x.organization).map(x => `<div class="edu"><div class="date">${esc(x.startDate)}${x.endDate ? ` - ${esc(x.endDate)}` : ""}</div><div><div class="role">${esc(x.title)}</div><div class="org">${esc(x.organization)}</div>${x.description ? `<div style="margin-top:4px">${toRichHTML(x.description)}</div>` : ""}</div></div>`).join("")}</section>` : ""}
  </main></div>`;
}

document.getElementById("uiLanguage").onchange = e => {
    uiLanguage = e.target.value;
    localStorage.setItem(UI_LANGUAGE_KEY, uiLanguage);
    render(); preview();
};

render(); preview();
