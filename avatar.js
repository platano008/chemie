// Avatare: Profil speichern, anzeigen und bearbeiten.
const AV_COLORS = ["#184e77", "#1e6091", "#1a759f", "#168aad", "#34a0a4", "#52b69a", "#76c893", "#99d98c", "#b5e48c", "#d9ed92"];
const AV_LIGHT = new Set(["#76c893", "#99d98c", "#b5e48c", "#d9ed92"]);
const AV_KEY = "chemiequiz-profil";

function loadProfile() {
  try { const p = JSON.parse(localStorage.getItem(AV_KEY) || "null"); return p && p.name ? p : null; } catch (e) { return null; }
}
function saveProfile(p) {
  try { localStorage.setItem(AV_KEY, JSON.stringify(p)); } catch (e) {}
}
function cleanProfile(p) {
  const name = String((p && p.name) || "").trim().slice(0, 20);
  const color = AV_COLORS.includes(p && p.color) ? p.color : AV_COLORS[2];
  const photo = p && typeof p.photo === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo) && p.photo.length < 90000 ? p.photo : null;
  return { name, color, photo };
}
function initials(name) {
  return (String(name || "").trim().split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase()) || "?";
}
function avatarHTML(p, size) {
  const c = cleanProfile(p);
  const inner = c.photo ? `<img src="${c.photo}" alt="">` : esc(initials(c.name));
  return `<span class="av${AV_LIGHT.has(c.color) ? " light" : ""}" style="--avc:${c.color};--avs:${size || "2.4em"}">${inner}</span>`;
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

// Editor: el = Container, opts = { title, button, error, onDone(profile), onBack }
function avatarEditor(el, opts) {
  let p = Object.assign({ name: "", color: AV_COLORS[2], photo: null }, loadProfile() || {});
  el.innerHTML = `
    <div class="aved">
      <div class="aved-top">
        <div id="avPrev"></div>
        <div><div class="kicker">${esc(opts.kicker || "Dein Avatar")}</div><h2 class="aved-title">${esc(opts.title || "Avatar bearbeiten")}</h2></div>
      </div>
      <label class="lbl" for="avName">Name</label>
      <input class="field" id="avName" maxlength="20" placeholder="z. B. Radikal Rudi" value="${esc(p.name)}" autocomplete="off">
      <label class="lbl">Farbe</label>
      <div class="swatches">${AV_COLORS.map((c) => `<button type="button" class="sw" data-c="${c}" style="background:${c}" aria-label="Farbe ${c}"></button>`).join("")}</div>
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
    el.querySelectorAll(".sw").forEach((b) => b.classList.toggle("on", b.dataset.c === p.color));
    el.querySelector("#avDel").disabled = !p.photo;
  };
  name.addEventListener("input", () => { p.name = name.value; paint(); });
  el.querySelectorAll(".sw").forEach((b) => (b.onclick = () => { p.color = b.dataset.c; paint(); }));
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
