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
  { id: "schlicht", label: "Schlicht", color: "#836763" }
];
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
  return `<span class="av f-${c.frame}" style="--avs:${size || "2.4em"}"><span class="in">${inner}</span></span>`;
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
        <span class="av f-${f.id}" style="--avs:2.6rem"><span class="in"></span></span><small>${esc(f.label)}</small></button>`).join("")}</div>
      ${typeof PETS !== "undefined" ? `<label class="lbl">Dein Pet</label>
      <div class="pets">${PETS.map((x) => `<button type="button" class="pt" data-p="${x.id}">${x.id === "keins" ? `<span class="none">✕</span>` : `<span class="pet">${petSVG(x.id)}</span>`}<small>${esc(x.label)}</small></button>`).join("")}</div>` : ""}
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
