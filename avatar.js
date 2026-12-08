// Avatare: Profil speichern, anzeigen und bearbeiten.
// Statt Farben wählt man einen Rahmen (Glow, Gold, Kette …).
const AV_FRAMES = [
  { id: "glow", label: "Glow", color: "#eeb6b7" },
  { id: "neon", label: "Neon", color: "#7d8ca5" },
  { id: "gold", label: "Gold poliert", color: "#d4a94a" },
  { id: "silber", label: "Silber poliert", color: "#b9bec8" },
  { id: "kette", label: "Kette", color: "#3a3230" },
  { id: "regenbogen", label: "Regenbogen", color: "linear-gradient(180deg,#f7a1b5,#f9d48a,#b6e38c,#8fd3f4,#b39cf2)" },
  { id: "atom", label: "Atom", color: "#55647c" },
  { id: "schlicht", label: "Schlicht", color: "#836763" },
  { id: "banane", label: "Bananenschale", color: "#f2d16b" },
  { id: "karte", label: "Rote Karte", color: "#e05a4f" },
  { id: "engel", label: "Engel", color: "#f3dfa0" },
  { id: "kugel", label: "Schneekugel", color: "#bcd6ee" },
  { id: "nerd", label: "Nerd", color: "#8d8bc2" }
];
// Deko-Zeichnungen um das Profilbild (Koordinaten: Profilbild = 0..100)
const AV_DECO = {
  banane: { front: `<g class="dk-wob"><path d="M28 -2 q-14 -2 -18 8 q10 -4 20 0z" fill="#f2d16b" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M72 -2 q14 -2 18 8 q-10 -4 -20 0z" fill="#f2d16b" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M50 -2 q-4 14 6 18 q-12 4 -14 -6" fill="#f7e19a" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M30 0 q20 -16 40 0 q-2 6 -20 6 q-18 0 -20 -6z" fill="#f2d16b" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M48 -10 q2 -6 6 -6" stroke="#5e4131" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="44" cy="-3" r="1.6" fill="#5e4131"/><circle cx="56" cy="-3" r="1.6" fill="#5e4131"/><path d="M47 1 q3 2 6 0" stroke="#5e4131" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>` },
  karte: { front: `<g class="dk-card"><rect x="86" y="30" width="26" height="36" rx="4" fill="#e05a4f" stroke="#5e4131" stroke-width="2.4"/>
      <path d="M90 34 h8" stroke="#f6a39b" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M84 70 q-2 -10 6 -12 l8 -1 q5 0 5 5 v12 q0 10 -10 12 l-5 1 q-6 0 -6 -6z" fill="#f6d2b4" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M88 64 h9 M88 70 h9" stroke="#5e4131" stroke-width="1.8" stroke-linecap="round"/><path d="M86 86 l-4 10 h16 l-2 -9" fill="#3a3230"/></g>` },
  engel: { back: `<g class="dk-wingL"><path d="M6 46 q-20 -10 -26 4 q8 0 8 6 q-8 2 -6 10 q8 -2 10 2 q-4 6 2 10 q8 -8 16 -14z" fill="#fff" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8 52 q4 4 8 2 M-6 64 q4 2 8 -1" stroke="#f3b8c4" stroke-width="2" fill="none" stroke-linecap="round"/></g>
      <g class="dk-wingR"><path d="M94 46 q20 -10 26 4 q-8 0 -8 6 q8 2 6 10 q-8 -2 -10 2 q4 6 -2 10 q-8 -8 -16 -14z" fill="#fff" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/><path d="M108 52 q-4 4 -8 2 M106 64 q-4 2 -8 -1" stroke="#f3b8c4" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
    front: `<ellipse class="dk-halo" cx="50" cy="-12" rx="26" ry="7" fill="none" stroke="#e8c15a" stroke-width="5"/><ellipse class="dk-halo" cx="50" cy="-12" rx="26" ry="7" fill="none" stroke="#fff3c4" stroke-width="1.6"/>` },
  kugel: { front: `<circle cx="50" cy="46" r="66" fill="rgba(220,236,250,.16)" stroke="#bcd6ee" stroke-width="2.4"/>
      <path d="M8 30 q6 -26 34 -36" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M98 70 q-4 14 -16 22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
      <g class="dk-snow"><circle cx="14" cy="10" r="2.4" fill="#fff"/><circle cx="84" cy="0" r="2" fill="#fff"/><circle cx="30" cy="-12" r="1.8" fill="#fff"/><circle cx="96" cy="30" r="2.2" fill="#fff"/><circle cx="66" cy="-14" r="2" fill="#fff"/><circle cx="2" cy="50" r="1.8" fill="#fff"/></g>
      <path d="M-6 100 q56 18 112 0 l6 14 q-62 18 -124 0z" fill="#bcd6ee" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-12 118 q62 18 124 0 l2 10 q-64 18 -128 0z" fill="#9fc0e2" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-4 104 q54 14 108 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` },
  nerd: { front: `<g><rect x="8" y="34" width="36" height="24" rx="8" fill="rgba(255,255,255,.18)" stroke="#8d8bc2" stroke-width="6"/>
      <rect x="56" y="34" width="36" height="24" rx="8" fill="rgba(255,255,255,.18)" stroke="#8d8bc2" stroke-width="6"/>
      <rect x="43" y="36" width="14" height="8" rx="2" fill="#f6e3c8" stroke="#5e4131" stroke-width="1.6"/>
      <path d="M8 40 l-10 -4 M92 40 l10 -4" stroke="#8d8bc2" stroke-width="6" stroke-linecap="round"/></g>
      <g class="dk-finger">
      <rect x="-15" y="50" width="11" height="40" rx="5.5" fill="#f6d2b4" stroke="#5e4131" stroke-width="2.4"/>
      <path d="M-12.5 56 h6" stroke="#e9b896" stroke-width="2" stroke-linecap="round"/>
      <rect x="-25" y="80" width="30" height="26" rx="10" fill="#f6d2b4" stroke="#5e4131" stroke-width="2.4"/>
      <path d="M-3 86 q5 0 5 4 M-3 93 q5 0 5 4 M-3 100 q4 0 4 3" stroke="#5e4131" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <rect x="-23" y="86" width="17" height="9" rx="4.5" fill="#f6d2b4" stroke="#5e4131" stroke-width="2.4"/>
      <rect x="-27" y="104" width="34" height="11" rx="4" fill="#8d8bc2" stroke="#5e4131" stroke-width="2.4"/>
      </g>` }
};
const AV_FRAME_IDS = AV_FRAMES.map((f) => f.id);
const AV_COLORS = AV_FRAMES.map((f) => f.color); // (für ältere Stellen)
const AV_KEY = "chemiequiz-profil";

function frameOf(id) { return AV_FRAMES.find((f) => f.id === id) || AV_FRAMES[AV_FRAMES.length - 1]; }
function loadProfile() {
  try { const p = JSON.parse(localStorage.getItem(AV_KEY) || "null"); return p && p.name ? cleanProfile(p) : null; } catch (e) { return null; }
}
function saveProfile(p) {
  try { localStorage.setItem(AV_KEY, JSON.stringify(p)); } catch (e) {}
}
function cleanProfile(p) {
  const name = String((p && p.name) || "").trim().slice(0, 20);
  const frame = AV_FRAME_IDS.includes(p && p.frame) ? p.frame : "schlicht";
  const photo = p && typeof p.photo === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo) && p.photo.length < 90000 ? p.photo : null;
  const known = typeof PETS !== "undefined" ? PETS.map((x) => x.id) : null;
  let pet = (p && p.pet) || "hoppel";
  if (known ? !known.includes(pet) : !/^[a-z]{2,12}$/.test(pet)) pet = "hoppel";
  return { name, frame, color: frameOf(frame).color, photo, pet };
}
function initials(name) {
  return (String(name || "").trim().split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase()) || "?";
}
function avatarHTML(p, size) {
  const c = cleanProfile(p || {});
  const inner = c.photo ? `<img src="${c.photo}" alt="">` : esc(initials(c.name));
  const d = AV_DECO[c.frame];
  const svg = (s, cls) => `<span class="${cls}"><svg viewBox="-35 -35 170 170" aria-hidden="true">${s}</svg></span>`;
  return `<span class="av f-${c.frame}" style="--avs:${size || "2.4em"}">${d && d.back ? svg(d.back, "dkb") : ""}<span class="in">${inner}</span>${d && d.front ? svg(d.front, "dk") : ""}</span>`;
}

// Foto verkleinern und quadratisch zuschneiden
function photoToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const S = 160, c = document.createElement("canvas");
      c.width = S; c.height = S;
      const s = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, S, S);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Bild konnte nicht geladen werden")); };
    img.src = url;
  });
}

// Editor: el = Container, opts = { title, button, error, onDone(profile), onBack, backLabel, kicker }
function avatarEditor(el, opts) {
  let p = Object.assign({ name: "", frame: "glow", photo: null, pet: "hoppel" }, loadProfile() || {});
  el.innerHTML = `
    <div class="aved">
      <div class="aved-top">
        <div id="avPrev"></div>
        <div><div class="kicker">${esc(opts.kicker || "Dein Avatar")}</div><h2 class="aved-title">${esc(opts.title || "Avatar bearbeiten")}</h2></div>
      </div>
      <label class="lbl" for="avName">Name</label>
      <input class="field" id="avName" maxlength="20" placeholder="z. B. Radikal Rudi" value="${esc(p.name)}" autocomplete="off">
      <label class="lbl">Rahmen</label>
      <div class="frames">${AV_FRAMES.map((f) => `<button type="button" class="fr" data-f="${f.id}" aria-label="${esc(f.label)}">
        ${avatarHTML({ name: p.name || "?", frame: f.id, photo: p.photo }, "2.3rem")}<small>${esc(f.label)}</small></button>`).join("")}</div>
      ${typeof PETS !== "undefined" ? `<label class="lbl">Dein Begleiter</label>
      <div class="pets">${PETS.map((x) => `<button type="button" class="pt" data-p="${x.id}">${x.id === "keins" ? `<span class="none">✕</span>` : petEl(x.id, "idle")}<small>${esc(x.label)}</small></button>`).join("")}</div>` : ""}
      <label class="lbl">Foto</label>
      <div class="photo-row">
        <label class="btn ghost small" for="avFile">Foto wählen</label>
        <input type="file" id="avFile" accept="image/*" hidden>
        <button type="button" class="btn ghost small" id="avDel">Entfernen</button>
      </div>
      ${opts.error ? `<div class="err">${esc(opts.error)}</div>` : ""}
      <div class="err" id="avErr" hidden></div>
      <button class="btn" id="avDone" style="width:100%;margin-top:1.2rem">${esc(opts.button || "Speichern")}</button>
      ${opts.onBack ? `<button class="btn ghost" id="avBack" style="width:100%;margin-top:.6rem">${esc(opts.backLabel || "Zurück")}</button>` : ""}
    </div>`;
  const prev = el.querySelector("#avPrev"), name = el.querySelector("#avName"), err = el.querySelector("#avErr");
  const paint = () => {
    prev.innerHTML = avatarHTML(p, "5.5rem");
    el.querySelectorAll(".fr").forEach((b) => {
      b.classList.toggle("on", b.dataset.f === p.frame);
      b.querySelector(".in").innerHTML = p.photo ? `<img src="${p.photo}" alt="">` : esc(initials(p.name));
    });
    el.querySelector("#avDel").disabled = !p.photo;
    el.querySelectorAll(".pt").forEach((b) => b.classList.toggle("on", b.dataset.p === p.pet));
  };
  name.addEventListener("input", () => { p.name = name.value; paint(); });
  el.querySelectorAll(".fr").forEach((b) => (b.onclick = () => { p.frame = b.dataset.f; paint(); }));
  el.querySelectorAll(".pt").forEach((b) => (b.onclick = () => { p.pet = b.dataset.p; paint(); const pe = b.querySelector(".pet"); if (pe && window.petReact) petReact(pe, true, true); }));
  el.querySelector("#avFile").onchange = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try { p.photo = await photoToDataUrl(f); err.hidden = true; } catch (x) { err.textContent = x.message; err.hidden = false; }
    paint();
  };
  el.querySelector("#avDel").onclick = () => { p.photo = null; paint(); };
  const done = () => {
    p.name = name.value.trim();
    if (!p.name) { err.textContent = "Gib dir einen Namen."; err.hidden = false; name.focus(); return; }
    const c = cleanProfile(p);
    saveProfile(c);
    opts.onDone(c);
  };
  el.querySelector("#avDone").onclick = done;
  name.addEventListener("keydown", (e) => { if (e.key === "Enter") done(); });
  if (opts.onBack) el.querySelector("#avBack").onclick = opts.onBack;
  paint();
}
