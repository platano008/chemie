// Mertz-Store: Skins (teacher.js / Skins), Handy-Hintergründe, Handy-Hüllen und Mystery-Boxen.
// Bezahlt wird mit Elektronen (wallet.js). Hintergründe und Hüllen liegen in mertzlab-deko.
// Seltenheit: g = gewöhnlich, s = selten, e = episch, l = legendär. Manches gibt es nur aus Boxen (p: null).
window.Deko = (function () {
  const KEY = "mertzlab-deko";
  // SVG-Muster als url(...) ohne Anführungszeichen, damit es auch in style="…" funktioniert
  const svg = (inner, w, h) => `url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${inner}</svg>`).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29")})`;
  const WAENDE = [
    { id: "std", n: "Mertzlab", p: 0, r: "g", bg: "linear-gradient(#c9d9f0 48%,#2f5d9e 48%)" },
    { id: "sunset", n: "Sonnenuntergang", p: 25, r: "g", bg: "linear-gradient(180deg,#2b1055,#7a2a8c 35%,#e8576b 65%,#ffb347)" },
    { id: "kupfer", n: "Kupferblech", p: 25, r: "g", bg: "linear-gradient(135deg,#6e3412,#c8743a 30%,#f2b27a 45%,#b8622c 60%,#5a2a0e)" },
    { id: "pse", n: "Periodensystem", p: 45, r: "s", bg: `${svg("<rect x='3' y='3' width='34' height='34' rx='5' fill='none' stroke='white' stroke-opacity='.22' stroke-width='2'/><text x='20' y='26' font-family='sans-serif' font-weight='900' font-size='14' fill='white' fill-opacity='.28' text-anchor='middle'>C</text>", 40, 40)},linear-gradient(160deg,#1f4e8c,#2f5d9e 50%,#163a6b)` },
    { id: "formel", n: "Strukturformeln", p: 45, r: "s", bg: `${svg("<g font-family='sans-serif' font-weight='900' fill='white' fill-opacity='.22'><text x='6' y='30' font-size='18'>C=O</text><text x='62' y='70' font-size='16'>OH</text><text x='10' y='104' font-size='15'>CH₃</text></g>", 110, 120)},linear-gradient(160deg,#0f766e,#14b8a6)` },
    { id: "kuerbis", n: "Kürbisfeld", p: 45, r: "s", bg: `${svg("<ellipse cx='30' cy='34' rx='16' ry='12' fill='%23f28c28' fill-opacity='.85'/><path d='M30 22 q2 -6 6 -7' stroke='%234d7a2a' stroke-width='3' fill='none'/><path d='M24 32 l3 -3 l3 3z M33 32 l3 -3 l3 3z' fill='%23221'/>", 60, 60).replace(/%2523/g, "%23")},linear-gradient(180deg,#1b0f2e,#3a1d5c)` },
    { id: "weltraum", n: "Weltraum", p: 80, r: "e", bg: `${svg("<circle cx='12' cy='18' r='1.4' fill='white'/><circle cx='70' cy='40' r='1' fill='white'/><circle cx='40' cy='90' r='1.6' fill='white'/><circle cx='95' cy='110' r='.9' fill='white'/><circle cx='110' cy='12' r='1.2' fill='white' fill-opacity='.7'/>", 120, 120)},radial-gradient(circle at 75% 25%,rgba(162,89,255,.55),transparent 45%),radial-gradient(circle at 20% 80%,rgba(37,244,238,.35),transparent 50%),#0b1026` },
    { id: "matrix", n: "e⁻-Matrix", p: 80, r: "e", bg: `${svg("<g font-family='monospace' font-weight='700' fill='%2300ff66'><text x='4' y='16' font-size='13' fill-opacity='.9'>e⁻</text><text x='4' y='40' font-size='13' fill-opacity='.45'>e⁻</text><text x='4' y='64' font-size='13' fill-opacity='.2'>e⁻</text><text x='26' y='30' font-size='13' fill-opacity='.6'>e⁻</text><text x='26' y='54' font-size='13' fill-opacity='.3'>e⁻</text></g>", 46, 72).replace(/%2523/g, "%23")},#020d06` },
    { id: "tresor", n: "Gold-Tresor", p: null, r: "l", bg: `${svg("<path d='M20 4 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 l12 -4z' fill='white' fill-opacity='.55'/>", 70, 70)},radial-gradient(circle at 50% 30%,#fff3c4,#ffd54a 35%,#b8860b 80%)` }
  ];
  const RAHMEN = [
    { id: "std", n: "Schwarz", p: 0, r: "g", bg: "#111827" },
    { id: "kupfer", n: "Kupfer", p: 25, r: "g", bg: "linear-gradient(135deg,#6e3412,#e09a5e 35%,#b8622c 60%,#f2b27a 80%,#6e3412)" },
    { id: "candy", n: "Zuckerstange", p: 25, r: "g", bg: "repeating-linear-gradient(45deg,#e5383b 0 10px,#fff 10px 20px)" },
    { id: "gold", n: "Gold", p: 45, r: "s", bg: "linear-gradient(135deg,#fff3c4,#e9b52f 30%,#b8860b 55%,#ffd54a 75%,#fff3c4)" },
    { id: "neon", n: "Neon", p: 80, r: "e", bg: "linear-gradient(90deg,#25f4ee,#fe2c55,#25f4ee,#fe2c55,#25f4ee)", anim: "lauf" },
    { id: "regenbogen", n: "Regenbogen", p: 80, r: "e", bg: "linear-gradient(90deg,#ff3b3b,#ff9f1c,#ffe14d,#2fd56b,#25c6f4,#5b6bff,#c45bff,#ff3b3b)", anim: "lauf" },
    { id: "feuer", n: "Feuer", p: null, r: "l", bg: "linear-gradient(0deg,#ff3d00,#ff9100,#ffd600,#ff9100,#ff3d00,#ff9100)", anim: "feuer" },
    { id: "diamant", n: "Diamant", p: null, r: "l", bg: "linear-gradient(120deg,#e0f7ff,#9be7ff,#ffffff,#c7b8ff,#e0f7ff,#9be7ff,#ffffff)", anim: "glanz" }
  ];
  const SKIN_R = { kupfer: "g", kittel: "s", xmas: "s", kuerbis: "e", drip: "e", zombie: "l" };
  const R = { g: { n: "Gewöhnlich", c: "#9aa8bb", wert: 10 }, s: { n: "Selten", c: "#3d8bff", wert: 20 }, e: { n: "Episch", c: "#a259ff", wert: 45 }, l: { n: "Legendär", c: "#ffb800", wert: 100 } };
  const BOXEN = [
    { id: "mystery", n: "Mystery-Box", p: 50, q: { g: 55, s: 30, e: 12, l: 3 } },
    { id: "goldbox", n: "Gold-Box", p: 150, q: { s: 45, e: 40, l: 15 } }
  ];
  const load = () => { let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!d || !Array.isArray(d.hab)) d = { hab: [], wand: "std", rahmen: "std" }; return d; };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} dispatchEvent(new CustomEvent("deko")); };
  const liste = (typ) => (typ === "wand" ? WAENDE : RAHMEN);
  const k = (typ, id) => typ + ":" + id;
  const D = {
    WAENDE, RAHMEN, R, BOXEN, SKIN_R,
    hat: (typ, id) => id === "std" || load().hab.includes(k(typ, id)),
    an: (typ) => { const d = load(), id = d[typ]; return liste(typ).some((x) => x.id === id) && D.hat(typ, id) ? id : "std"; },
    item: (typ, id) => liste(typ).find((x) => x.id === id) || liste(typ)[0],
    anlegen(typ, id) { if (!D.hat(typ, id)) return false; const d = load(); d[typ] = id; save(d); return true; },
    geben(typ, id) { const d = load(); if (D.hat(typ, id)) return false; d.hab.push(k(typ, id)); save(d); return true; },
    kaufen(typ, id) { const x = D.item(typ, id); if (x.p == null || D.hat(typ, id) || !Wallet.sub(x.p, "Mertz-Store: " + x.n)) return false; D.geben(typ, id); return true; },
    // alles, was in Boxen stecken kann (Skins, Hintergründe, Hüllen), nach Seltenheit
    pool(r) {
      const a = [];
      Skins.SKINS.forEach((s) => SKIN_R[s.id] === r && a.push({ typ: "skin", id: s.id, n: s.n, r }));
      WAENDE.forEach((x) => x.id !== "std" && x.r === r && a.push({ typ: "wand", id: x.id, n: x.n, r }));
      RAHMEN.forEach((x) => x.id !== "std" && x.r === r && a.push({ typ: "rahmen", id: x.id, n: x.n, r }));
      return a;
    },
    // Box öffnen: gibt {item, neu, rueck} zurück oder null, wenn zu wenig Elektronen
    oeffnen(boxId, test) {
      const b = BOXEN.find((x) => x.id === boxId);
      if (!b || (!test && !Wallet.sub(b.p, "Mertz-Store: " + b.n))) return null;
      let z = Math.random() * 100, r = "g";
      for (const [kk, v] of Object.entries(b.q)) { if ((z -= v) < 0) { r = kk; break; } r = kk; }
      if (test && test.r) r = test.r;
      const P = D.pool(r), it = P[Math.floor(Math.random() * P.length)];
      const neu = it.typ === "skin" ? Skins.geben(it.id) : D.geben(it.typ, it.id);
      const rueck = neu ? 0 : R[r].wert;
      if (rueck) Wallet.add(rueck, "Mystery-Box: doppelt");
      return { item: it, neu, rueck };
    }
  };
  return D;
})();

window.MertzStore = (function () {
  const TABS = [["skins", "Skins"], ["wand", "Hintergründe"], ["rahmen", "Hüllen"], ["boxen", "🎁 Boxen"]];
  const rLabel = (r) => `<em class="ms-r" style="--rc:${Deko.R[r].c}">${Deko.R[r].n}</em>`;
  // Vorschau-Bildchen für alles, was der Store anbietet
  function bild(typ, id) {
    if (typ === "skin") return `<span class="teacher-fig t-idle">${Teacher.svg(id)}</span>`;
    if (typ === "wand") return `<span class="ms-wand" style="background:${Deko.item("wand", id).bg}"><b>10:24</b><i></i><i></i><i></i><i></i></span>`;
    const x = Deko.item("rahmen", id);
    return `<span class="ms-huelle ${x.anim ? "anim-" + x.anim : ""}" style="background:${x.bg}"><span></span></span>`;
  }
  function start(root, o) {
    o = o || {};
    let tab = o.tab || "skins", vor = Skins.an(), knall = null;
    const ich = String(Math.random()); root.dataset.store = ich; // nur die zuletzt geöffnete Store-Ansicht zeichnet neu
    function karte(typ, x, hab, an, r, gesperrt) {
      const e = Wallet.e();
      let knopf;
      if (an) knopf = `<button class="ms-k an" disabled>${typ === "skin" ? "Angezogen" : "Aktiv"} ✓</button>`;
      else if (hab) knopf = `<button class="ms-k zieh" data-an="${typ}:${x.id}">${typ === "skin" ? "Anziehen" : "Benutzen"}</button>`;
      else if (gesperrt) knopf = gesperrt;
      else knopf = `<button class="ms-k kauf" data-kauf="${typ}:${x.id}" ${e < x.p ? "disabled" : ""}>${e < x.p ? `${x.p} e⁻ · fehlen ${x.p - e}` : `Kaufen · ${x.p} e⁻`}</button>`;
      return `<li class="${x.gold ? "gold" : ""} ${typ === "skin" && vor === x.id ? "vor" : ""} ${knall === typ + ":" + x.id ? "knall" : ""}" style="--rc:${r ? Deko.R[r].c : "transparent"}">
        <button class="ms-bild" ${typ === "skin" ? `data-vor="${x.id}" aria-label="${x.n} anprobieren"` : `tabindex="-1" aria-hidden="true"`}>${r ? rLabel(r) : x.tag ? `<em>${x.tag}</em>` : ""}${bild(typ, x.id)}</button>
        <b>${x.n}</b><small>${hab ? (an ? "In Benutzung" : "Gehört dir") : x.gold ? "3× Herr Mertz im Slot" : x.p == null ? "Nur aus Boxen" : x.p + " e⁻"}</small>${knopf}</li>`;
    }
    function zeichnen() {
      const e = Wallet.e(), sc = root.querySelector(".ms-body") ? root.querySelector(".ms-body").scrollTop : 0;
      let inhalt = "";
      if (tab === "skins") {
        const an = Skins.an(), v = Skins.SKINS.find((s) => s.id === vor) || Skins.SKINS[0], vHab = Skins.hat(v.id);
        inhalt = `<section class="ms-hero ${v.gold ? "gold" : ""}"><div class="teacher-fig t-${v.id === an ? "idle" : "nod"}">${Teacher.svg(v.id)}</div>
          <div><small>${v.id === an ? "Du trägst gerade" : vHab ? "In deinem Schrank" : "Anprobe"}</small><h2>${v.n}</h2><p>${v.t}</p></div></section>
          <ul class="ms-grid">${Skins.SKINS.map((s) => karte("skin", s, Skins.hat(s.id), s.id === an, Deko.SKIN_R[s.id], s.gold ? `<button class="ms-k slot" data-slot>🔒 Atom-Slot</button>` : s.box ? `<button class="ms-k box" data-tab="boxen">🎁 Boxen</button>` : "")).join("")}</ul>
          <p class="ms-fuss">Tippe auf einen Skin zum Anprobieren.</p>`;
      } else if (tab === "wand" || tab === "rahmen") {
        const L = tab === "wand" ? Deko.WAENDE : Deko.RAHMEN, an = Deko.an(tab);
        inhalt = `<p class="ms-info">${tab === "wand" ? "Hintergründe für den Startbildschirm deines Handys." : "Hüllen sind der Rand um dein Handy."}</p>
          <ul class="ms-grid">${L.map((x) => karte(tab, x, Deko.hat(tab, x.id), x.id === an, x.id === "std" ? null : x.r, x.p == null ? `<button class="ms-k box" data-tab="boxen">🎁 Boxen</button>` : "")).join("")}</ul>`;
      } else {
        inhalt = `<p class="ms-info">In jeder Box steckt ein Skin, ein Hintergrund oder eine Hülle. Manche Sachen gibt es nur hier. Hast du etwas schon, bekommst du Elektronen zurück.</p>
          <ul class="ms-boxen">${Deko.BOXEN.map((b) => `<li class="${b.id}"><div class="ms-boxbild">${BOX_SVG(b.id)}</div><b>${b.n}</b>
            <ul class="ms-quote">${Object.entries(b.q).map(([r, v]) => `<li style="--rc:${Deko.R[r].c}"><span>${Deko.R[r].n}</span><b>${v} %</b></li>`).join("")}</ul>
            <button class="ms-k kauf" data-box="${b.id}" ${e < b.p ? "disabled" : ""}>${e < b.p ? `${b.p} e⁻ · fehlen ${b.p - e}` : `Öffnen · ${b.p} e⁻`}</button></li>`).join("")}</ul>
          <p class="ms-fuss">Doppelt? Du bekommst ${Object.entries(Deko.R).map(([, x]) => `${x.n} ${x.wert} e⁻`).join(", ")} zurück.</p>`;
      }
      root.innerHTML = `<div class="ms"><header><b>MERTZ<i>STORE</i></b><span>${e} e⁻</span></header>
        <nav class="ms-tabs" role="tablist">${TABS.map(([t, n]) => `<button role="tab" data-tab="${t}" aria-selected="${tab === t}" class="${tab === t ? "an" : ""}">${n}</button>`).join("")}</nav>
        <div class="ms-body">${inhalt}</div></div>`;
      root.querySelector(".ms-body").scrollTop = sc;
      root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; zeichnen(); root.querySelector(".ms-body").scrollTop = 0; }));
      root.querySelectorAll("[data-vor]").forEach((b) => (b.onclick = () => { vor = b.dataset.vor; zeichnen(); root.querySelector(".ms-body").scrollTo({ top: 0, behavior: "smooth" }); }));
      root.querySelectorAll("[data-an]").forEach((b) => (b.onclick = () => { const [t, id] = b.dataset.an.split(":"); if (t === "skin") { Skins.anziehen(id); vor = id; } else Deko.anlegen(t, id); zeichnen(); }));
      root.querySelectorAll("[data-kauf]").forEach((b) => (b.onclick = () => {
        const [t, id] = b.dataset.kauf.split(":"), ok = t === "skin" ? Skins.kaufen(id) : Deko.kaufen(t, id);
        if (!ok) return;
        if (t === "skin") { Skins.anziehen(id); vor = id; } else Deko.anlegen(t, id);
        knall = t + ":" + id; zeichnen(); if (window.AtomSlot && AtomSlot.Ton) AtomSlot.Ton.gewinn(1); setTimeout(() => { knall = null; }, 900);
      }));
      root.querySelectorAll("[data-box]").forEach((b) => (b.onclick = () => oeffnen(b.dataset.box)));
      const sl = root.querySelector("[data-slot]"); if (sl) sl.onclick = () => o.zumSlot && o.zumSlot();
    }

    // Mystery-Box öffnen: Wackeln mit steigendem Leuchten, Deckel fliegt weg, Gegenstand erscheint
    function oeffnen(boxId, test) {
      const erg = Deko.oeffnen(boxId, test);
      if (!erg) return;
      const { item, neu, rueck } = erg, R = Deko.R[item.r], ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches, T = AtomSlot && AtomSlot.Ton;
      const stufen = ["g", "s", "e", "l"].slice(0, ["g", "s", "e", "l"].indexOf(item.r) + 1);
      const ov = document.createElement("div");
      ov.className = "mb-show r-" + item.r; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Mystery-Box");
      ov.innerHTML = `<div class="mb-rays"></div><canvas aria-hidden="true"></canvas><div class="mb-box">${BOX_SVG(boxId)}</div>
        <div class="mb-preis" hidden><small style="--rc:${R.c}">${R.n}</small><div class="mb-bild">${bild(item.typ, item.id)}</div><b>${item.n}</b>
        <span>${{ skin: "Skin für Herr Mertz", wand: "Handy-Hintergrund", rahmen: "Handy-Hülle" }[item.typ]}</span>
        <p>${neu ? "Neu in deiner Sammlung!" : `Hast du schon – dafür +${rueck} e⁻`}</p>
        <div class="mb-k">${neu ? `<button class="hy-cta mb-an">${item.typ === "skin" ? "Anziehen" : "Benutzen"}</button>` : ""}<button class="mb-nochmal">Nochmal öffnen</button><button class="mb-zu">Fertig</button></div></div>`;
      root.querySelector(".ms").appendChild(ov);
      const box = ov.querySelector(".mb-box"), preis = ov.querySelector(".mb-preis");
      // Spannung: das Leuchten wechselt durch die Seltenheiten bis zur echten
      const dauer = ruhig ? 0 : 900 + stufen.length * 550;
      if (!ruhig) {
        stufen.forEach((r, i) => setTimeout(() => { ov.style.setProperty("--glow", Deko.R[r].c); box.className = "mb-box wackel" + (i + 1); if (T) T.spannung(i * 4); }, 300 + i * 550));
        let tk = 0; const tic = setInterval(() => { if (T) T.tick(); if (++tk * 90 > dauer) clearInterval(tic); }, 90);
      } else ov.style.setProperty("--glow", R.c);
      setTimeout(() => {
        box.classList.add("auf"); ov.classList.add("offen"); preis.hidden = false;
        const lvl = { g: 0, s: 1, e: 2, l: 4 }[item.r];
        if (T) { if (item.r === "l") T.boom(); T.gewinn(Math.max(1, lvl)); }
        if (!ruhig && lvl && AtomSlot.regen) AtomSlot.regen(ov.querySelector("canvas"), lvl, lvl === 4 ? 4000 : 1800);
        if (!ruhig && item.r === "l") ov.animate([{ transform: "translate(0,0)" }, { transform: "translate(-6px,4px)" }, { transform: "translate(6px,-4px)" }, { transform: "none" }], { duration: 300, iterations: 3 });
        try { navigator.vibrate && navigator.vibrate(item.r === "l" ? [80, 50, 200] : [40]); } catch (x) {}
        (ov.querySelector(".mb-an") || ov.querySelector(".mb-zu")).focus({ preventScroll: true });
      }, dauer);
      const zu = () => { ov.remove(); zeichnen(); };
      ov.querySelector(".mb-zu").onclick = zu;
      ov.querySelector(".mb-nochmal").onclick = () => { const b = Deko.BOXEN.find((x) => x.id === boxId); zu(); if (Wallet.e() >= b.p) oeffnen(boxId); };
      const an = ov.querySelector(".mb-an");
      if (an) an.onclick = () => { if (item.typ === "skin") { Skins.anziehen(item.id); vor = item.id; } else Deko.anlegen(item.typ, item.id); an.textContent = "Aktiv ✓"; an.disabled = true; };
      return erg;
    }
    const neu = () => { if (!root.querySelector(".ms") || root.dataset.store !== ich) return aus(); if (!root.querySelector(".mb-show")) zeichnen(); };
    function aus() { removeEventListener("elektronen", neu); removeEventListener("skin", neu); removeEventListener("deko", neu); }
    addEventListener("elektronen", neu); addEventListener("skin", neu); addEventListener("deko", neu);
    zeichnen();
    return { oeffnen, tab: (t) => { tab = t; zeichnen(); } };
  }
  function BOX_SVG(id) {
    const g = id === "goldbox", a = g ? "#ffd54a" : "#a259ff", b = g ? "#b8860b" : "#6b2fd6", band = g ? "#e5383b" : "#ffd54a";
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="mb-deckel"><rect x="14" y="30" width="92" height="22" rx="5" fill="${a}" stroke="#111827" stroke-width="4"/><rect x="52" y="30" width="16" height="22" fill="${band}" stroke="#111827" stroke-width="3"/><path d="M60 30 c-10 -18 -30 -14 -22 -2 z M60 30 c10 -18 30 -14 22 -2 z" fill="${band}" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/></g>
      <rect x="20" y="52" width="80" height="56" rx="5" fill="${b}" stroke="#111827" stroke-width="4"/><rect x="52" y="52" width="16" height="56" fill="${band}" stroke="#111827" stroke-width="3"/><text x="36" y="90" font-family="Archivo Black,sans-serif" font-size="26" fill="#fff" text-anchor="middle">?</text><text x="84" y="90" font-family="Archivo Black,sans-serif" font-size="26" fill="#fff" text-anchor="middle">?</text></svg>`;
  }
  return { start };
})();
