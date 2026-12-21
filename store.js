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
    { id: "mint", n: "Mint", p: 20, r: "g", bg: "linear-gradient(135deg,#b8f2e0,#7fdcc0 50%,#b8f2e0)" },
    { id: "holz", n: "Holz", p: 25, r: "g", bg: "repeating-linear-gradient(100deg,#8a5a34 0 6px,#a26d42 6px 9px,#7a4d2a 9px 14px,#9b6538 14px 18px)" },
    { id: "tarn", n: "Tarnmuster", p: 30, r: "g", bg: "radial-gradient(circle at 20% 30%,#3f5a2c 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#6b5a35 0 20%,transparent 21%),radial-gradient(circle at 40% 80%,#2a3a1e 0 15%,transparent 16%),radial-gradient(circle at 85% 15%,#2a3a1e 0 12%,transparent 13%),#56703a" },
    { id: "karbon", n: "Karbon", p: 45, r: "s", bg: "repeating-linear-gradient(45deg,#1b1f27 0 4px,#2c323d 4px 8px),#1b1f27" },
    { id: "pse", n: "Periodensystem", p: 50, r: "s", bg: "repeating-linear-gradient(90deg,transparent 0 13px,rgba(17,24,39,.5) 13px 15px),repeating-linear-gradient(0deg,transparent 0 13px,rgba(17,24,39,.5) 13px 15px),linear-gradient(135deg,#ff8a8a,#ffd54a 25%,#7fdc9a 50%,#7fc4ff 75%,#c39bff)" },
    { id: "kuerbis", n: "Kürbis", p: 50, r: "s", bg: `${svg("<ellipse cx='12' cy='12' rx='7' ry='5.5' fill='%23f28c28' stroke='%23111827' stroke-width='1.5'/><path d='M12 6.5 l1 -3' stroke='%232e7d4f' stroke-width='2'/>", 24, 24).replace(/%2523/g, "%23")},#3a1d5c` },
    { id: "galaxie", n: "Galaxie", p: 55, r: "s", bg: `${svg("<circle cx='5' cy='6' r='1' fill='white'/><circle cx='22' cy='18' r='.8' fill='white'/><circle cx='14' cy='27' r='1.2' fill='white' fill-opacity='.7'/>", 30, 32)},radial-gradient(circle at 30% 30%,#a259ff,transparent 60%),radial-gradient(circle at 75% 75%,#25c6f4,transparent 55%),#140a2e` },
    { id: "lava", n: "Lava", p: 85, r: "e", bg: "linear-gradient(135deg,#3a0a0a,#e5383b 20%,#ff9100 35%,#3a0a0a 50%,#e5383b 70%,#ffd600 85%,#3a0a0a)", anim: "lava" },
    { id: "aurora", n: "Polarlicht", p: 85, r: "e", bg: "linear-gradient(120deg,#0b1026,#2fd56b 25%,#25c6f4 45%,#a259ff 65%,#2fd56b 85%,#0b1026)", anim: "lava" },
    { id: "glitch", n: "Glitch", p: 90, r: "e", bg: "repeating-linear-gradient(0deg,#25f4ee 0 3px,#111827 3px 7px,#fe2c55 7px 10px,#111827 10px 15px)", anim: "glitch" },
    { id: "hologramm", n: "Hologramm", p: null, r: "l", bg: "linear-gradient(90deg,#ff9ad5,#9ad5ff,#b5ffcf,#fff59a,#ff9ad5,#9ad5ff,#b5ffcf)", anim: "lauf" },
    { id: "blitz", n: "Blitz", p: null, r: "l", bg: `${svg("<path d='M14 2 L6 18 H13 L9 32 L22 12 H15 L19 2z' fill='%23ffe14d' stroke='%23111827' stroke-width='1.5' stroke-linejoin='round'/>", 30, 34).replace(/%2523/g, "%23")},linear-gradient(135deg,#1a1f4a,#3b2a8a)`, anim: "blitz" },
    { id: "mertz", n: "Mertz-Muster", p: null, r: "l", bg: `${svg("<circle cx='14' cy='15' r='9' fill='%23f0c8ab' stroke='%23111827' stroke-width='1.5'/><path d='M6 15 q1 8 8 9 q7 -1 8 -9 q-2 3 -8 3 q-6 0 -8 -3z' fill='%239b6a48'/><circle cx='11' cy='13' r='1.2' fill='%23111827'/><circle cx='17' cy='13' r='1.2' fill='%23111827'/>", 28, 30).replace(/%2523/g, "%23")},#ffd54a` },
    { id: "feuer", n: "Feuer", p: null, r: "l", bg: "linear-gradient(0deg,#ff3d00,#ff9100,#ffd600,#ff9100,#ff3d00,#ff9100)", anim: "feuer" },
    { id: "diamant", n: "Diamant", p: null, r: "l", bg: "linear-gradient(120deg,#e0f7ff,#9be7ff,#ffffff,#c7b8ff,#e0f7ff,#9be7ff,#ffffff)", anim: "glanz" }
  ];
  // Elektronen-Gewinne je Seltenheit und Nieten (Pech)
  const GELD = { g: 30, s: 80, e: 200, l: 600 };
  const PECH = [
    { id: "kohle", n: "Ein Stück Kohle", t: "Leider nichts.", e: 0 },
    { id: "klau", n: "Herr Mertz kassiert ab", t: "−25 e⁻ für die Kaffeekasse.", e: -25 },
    { id: "ethanal", n: "Stinkendes Ethanal", t: "Riecht stechend. Sonst nichts.", e: 0 },
    { id: "ha", n: "Extra-Hausaufgabe", t: "Zwei Seiten über Ketone. Bringt nichts.", e: 0 },
    { id: "loch", n: "Loch im Geldbeutel", t: "−10 e⁻ sind rausgefallen.", e: -10 }
  ];
  const SKIN_R = { kupfer: "g", kittel: "s", xmas: "s", kuerbis: "e", drip: "e", zombie: "l" };
  const R = { p: { n: "Pech", c: "#5b1a1a", wert: 0 }, g: { n: "Gewöhnlich", c: "#9aa8bb", wert: 10 }, s: { n: "Selten", c: "#3d8bff", wert: 20 }, e: { n: "Episch", c: "#a259ff", wert: 45 }, l: { n: "Legendär", c: "#ffb800", wert: 100 } };
  const BOXEN = [
    { id: "billig", n: "Schrott-Box", p: 10, q: { p: 55, g: 33, s: 9, e: 2.5, l: 0.5 } },
    { id: "mystery", n: "Mystery-Box", p: 50, q: { p: 20, g: 42, s: 24, e: 11, l: 3 } },
    { id: "goldbox", n: "Gold-Box", p: 150, q: { p: 10, s: 40, e: 35, l: 15 } }
  ];
  const load = () => { let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!d || !Array.isArray(d.hab)) d = { hab: [], wand: "std", rahmen: "std" }; return d; };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} dispatchEvent(new CustomEvent("deko")); };
  // Profilbild-Rahmen (avatar.js): nur im Store gegen Elektronen, nie in Boxen
  const PROFIL = () => (typeof AV_FRAMES !== "undefined" ? AV_FRAMES.filter((f) => f.shop).map((f) => ({ id: f.id, n: f.label, p: f.shop, r: f.r })) : []);
  // Mertz-Handy ohne Chemie: die zwei Hintergründe mit Formeln bekommen neutrale Muster
  if (window.NUR_HANDY) {
    const pse = WAENDE.find((x) => x.id === "pse"), formel = WAENDE.find((x) => x.id === "formel");
    if (pse) pse.bg = `${svg("<rect x='3' y='3' width='34' height='34' rx='8' fill='white' fill-opacity='.08' stroke='white' stroke-opacity='.22' stroke-width='2'/><circle cx='20' cy='20' r='5' fill='white' fill-opacity='.25'/>", 40, 40)},linear-gradient(160deg,#1f4e8c,#2f5d9e 50%,#163a6b)`;
    // Elektronen-Zeichen in Mustern (z. B. Matrix) werden zu $
    WAENDE.concat(RAHMEN).forEach((x) => { if (x.bg && x.bg.includes("e%E2%81%BB")) x.bg = x.bg.split("e%E2%81%BB").join("%24"); });
    if (formel) formel.bg = `${svg("<g fill='none' stroke='white' stroke-opacity='.25' stroke-width='3' stroke-linecap='round'><path d='M8 30 q12 -18 24 0 t24 0'/><path d='M60 78 l10 10 l14 -18'/><path d='M14 96 l12 12 M26 96 l-12 12'/></g>", 110, 120)},linear-gradient(160deg,#0f766e,#14b8a6)`;
  }
  const liste = (typ) => (typ === "wand" ? WAENDE : typ === "profil" ? PROFIL() : RAHMEN);
  const k = (typ, id) => typ + ":" + id;
  const D = {
    WAENDE, RAHMEN, R, BOXEN, SKIN_R,
    PROFIL,
    hat: (typ, id) => id === "std" || (typ === "profil" && !PROFIL().some((x) => x.id === id)) || load().hab.includes(k(typ, id)),
    an: (typ) => {
      if (typ === "profil") { const pr = typeof loadProfile === "function" && loadProfile(); return (pr && pr.frame) || load().profil || "schlicht"; }
      const d = load(), id = d[typ]; return liste(typ).some((x) => x.id === id) && D.hat(typ, id) ? id : "std";
    },
    item: (typ, id) => liste(typ).find((x) => x.id === id) || liste(typ)[0],
    anlegen(typ, id) {
      if (!D.hat(typ, id)) return false; const d = load(); d[typ] = id; save(d);
      if (typ === "profil" && typeof loadProfile === "function") { const pr = loadProfile(); if (pr) { pr.frame = id; saveProfile(cleanProfile(pr)); } dispatchEvent(new CustomEvent("profil")); }
      return true;
    },
    geben(typ, id) { const d = load(); if (D.hat(typ, id)) return false; d.hab.push(k(typ, id)); save(d); return true; },
    kaufen(typ, id) { const x = D.item(typ, id); if (x.p == null || D.hat(typ, id) || !Wallet.sub(x.p, "Mertz-Store: " + x.n)) return false; D.geben(typ, id); return true; },
    // alles, was in Boxen stecken kann (Skins, Hintergründe, Hüllen), nach Seltenheit
    pool(r) {
      if (r === "p") return PECH.map((x) => ({ typ: "pech", id: x.id, n: x.n, t: x.t, e: x.e, r }));
      const a = [{ typ: "geld", id: "geld-" + r, n: `${GELD[r]} Elektronen`, e: GELD[r], r }];
      Skins.SKINS.forEach((s) => SKIN_R[s.id] === r && a.push({ typ: "skin", id: s.id, n: s.n, r }));
      WAENDE.forEach((x) => x.id !== "std" && x.r === r && a.push({ typ: "wand", id: x.id, n: x.n, r }));
      RAHMEN.forEach((x) => x.id !== "std" && x.r === r && a.push({ typ: "rahmen", id: x.id, n: x.n, r }));
      return a;
    },
    // irgendein Gegenstand nach den Chancen der Box (für die Walze beim Öffnen)
    zufall(b) { let z = Math.random() * 100, r = "g"; for (const [kk, v] of Object.entries(b.q)) { r = kk; if ((z -= v) < 0) break; } const P = D.pool(r); return P[Math.floor(Math.random() * P.length)]; },
    // Box öffnen: gibt {item, neu, rueck} zurück oder null, wenn zu wenig Elektronen
    oeffnen(boxId, test) {
      const b = BOXEN.find((x) => x.id === boxId);
      if (!b || (!test && !Wallet.sub(b.p, "Mertz-Store: " + b.n))) return null;
      let z = Math.random() * 100, r = "g";
      for (const [kk, v] of Object.entries(b.q)) { if ((z -= v) < 0) { r = kk; break; } r = kk; }
      if (test && test.r) r = test.r;
      const P = D.pool(r), it = (test && test.typ && P.find((x) => x.typ === test.typ)) || P[Math.floor(Math.random() * P.length)];
      if (it.typ === "geld") { Wallet.add(it.e, "Mystery-Box: Elektronen"); return { item: it, neu: true, rueck: 0 }; }
      if (it.typ === "pech") { const weg = Math.min(-it.e, Wallet.e()); if (weg > 0) Wallet.sub(weg, "Mystery-Box: " + it.n); return { item: it, neu: false, rueck: 0, weg }; }
      const neu = it.typ === "skin" ? Skins.geben(it.id) : D.geben(it.typ, it.id);
      const rueck = neu ? 0 : R[r].wert;
      if (rueck) Wallet.add(rueck, "Mystery-Box: doppelt");
      return { item: it, neu, rueck };
    }
  };
  return D;
})();

window.MertzStore = (function () {
  const TABS = [["skins", "Skins", "👕"], ["profil", "Profilbild", "👤"], ["wand", "Hintergrund", "🖼️"], ["rahmen", "Hüllen", "📱"], ["boxen", "Boxen", "🎁"]];
  const COIN = `<i class="ms-coin" aria-hidden="true">e⁻</i>`;
  // Rubbellose: Preis in e⁻; Gewinn = Preis × Faktor des Symbols, das dreimal vorkommt
  const LOSE = [{ id: "mini", n: "Mini-Los", p: 5, c: "#9aa8bb" }, { id: "atom", n: "Atom-Los", p: 20, c: "#3d8bfd" }, { id: "mertz", n: "Mertz-Los", p: 100, c: "#ffd54a" }];
  const SYM = [
    { id: "h", t: "H", n: "Wasserstoff", f: 1, c: "#3d8bfd" },
    { id: "cho", t: "CHO", n: "Aldehyd", f: 2, c: "#2fbf6b" },
    { id: "co", t: "C=O", n: "Keton", f: 5, c: "#a259ff" },
    { id: "ace", t: "Aceton", n: "Aceton", f: 10, c: "#ff8a1f" },
    { id: "stern", t: "⭐", n: "Stern", f: 25, c: "#ffd54a" },
    { id: "mz", t: "MZ", n: "Herr Mertz", f: 100, c: "#ffd54a" }
  ];
  // Chancen in %: nichts, dann je Symbol (Durchschnitt: etwa 1,1× vom Preis zurück)
  const CHANCE = [64, 18, 10, 5, 2.3, 0.6, 0.1];
  function ziehung(test) {
    let z = Math.random() * 100, w = -1;
    for (let i = 0; i < CHANCE.length; i++) { if ((z -= CHANCE[i]) < 0) { w = i - 1; break; } }
    if (test && test.w != null) w = test.w;
    const zell = [], n = SYM.map(() => 0);
    if (w >= 0) { zell.push(w, w, w); n[w] = 3; }
    const knapp = w < 5 && Math.random() < 0.35; // zwei Herr Mertz: knapp daneben
    if (knapp) { zell.push(5, 5); n[5] = 2; }
    while (zell.length < 9) { const i = Math.floor(Math.random() * SYM.length); if (i === w || n[i] >= 2) continue; n[i]++; zell.push(i); }
    for (let i = zell.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [zell[i], zell[j]] = [zell[j], zell[i]]; }
    return { w, zell, knapp: knapp && w < 0 };
  }
  if (window.NUR_HANDY) { // Mertz-Handy ohne Chemie: Obst statt Formeln
    Object.assign(SYM[0], { o: "kirsche", n: "Kirsche" }); Object.assign(SYM[1], { o: "zitrone", n: "Zitrone" });
    Object.assign(SYM[2], { o: "traube", n: "Traube" }); Object.assign(SYM[3], { o: "glocke", n: "Glocke" });
  }
  const symHTML = (i) => SYM[i].o && window.OBST ? `<span class="rl-o">${OBST[SYM[i].o]}</span>` : SYM[i].id === "mz" ? `<span class="rl-mz">${window.Teacher ? Teacher.svg(null, { kopf: 1 }) : "MZ"}</span>` : `<span class="rl-t">${SYM[i].t}</span>`;
  const LOS_SVG = (l) => `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 6 h104 v20 a8 8 0 0 0 0 16 v32 h-104 v-32 a8 8 0 0 0 0 -16z" fill="${l.c}" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="14" width="72" height="44" rx="6" fill="#d5dae3" stroke="#111827" stroke-width="3"/><path d="M30 26 q8 -6 16 0 t16 0 t16 0 M30 40 q8 -6 16 0 t16 0" stroke="#9aa3b2" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62 36 l18 -14 l6 6 l-18 14z" fill="#ffd54a" stroke="#111827" stroke-width="3" stroke-linejoin="round"/><text x="60" y="72" font-size="9" font-family="Archivo Black,sans-serif" fill="#111827" text-anchor="middle">${l.p} e⁻</text></svg>`;
  const rLabel = (r) => `<em class="ms-r" style="--rc:${Deko.R[r].c}">${Deko.R[r].n}</em>`;
  // Vorschau-Bildchen für alles, was der Store anbietet
  function bild(typ, id) {
    if (typ === "skin") return `<span class="teacher-fig t-idle">${Teacher.svg(id)}</span>`;
    if (typ === "geld") return `<svg class="ms-icon" viewBox="0 0 60 60">${[0, 1, 2].map((i) => `<ellipse cx="30" cy="${46 - i * 9}" rx="20" ry="7" fill="#ffd54a" stroke="#111827" stroke-width="3"/><path d="M10 ${46 - i * 9} v5 a20 7 0 0 0 40 0 v-5" fill="#e9a23b" stroke="#111827" stroke-width="3"/>`).reverse().join("")}<ellipse cx="30" cy="28" rx="20" ry="7" fill="#ffd54a" stroke="#111827" stroke-width="3"/><text x="30" y="32" font-size="10" font-weight="900" text-anchor="middle" font-family="sans-serif">e⁻</text></svg>`;
    if (typ === "pech") return {
      kohle: `<svg class="ms-icon" viewBox="0 0 60 60"><path d="M12 40 l6 -16 l12 -8 l14 4 l6 14 l-6 12 l-18 4z" fill="#2a2a2e" stroke="#111827" stroke-width="3" stroke-linejoin="round"/><path d="M22 26 l6 4 M36 22 l2 8 M28 40 l8 2" stroke="#55555c" stroke-width="2.4" stroke-linecap="round"/></svg>`,
      klau: `<span class="ms-klau">${Teacher.svg(null, { kopf: 1 })}<b>−25</b></span>`,
      ethanal: `<svg class="ms-icon" viewBox="0 0 60 60"><path d="M24 10 h12 v14 l12 22 q2 6 -4 6 h-28 q-6 0 -4 -6 l12 -22z" fill="#c9f2b0" stroke="#111827" stroke-width="3" stroke-linejoin="round"/><path d="M16 40 h28" stroke="#7bc96f" stroke-width="8"/><path d="M14 8 q-4 -4 0 -8 M46 10 q4 -4 0 -8 M52 22 q4 -4 0 -8" stroke="#6b8e23" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
      ha: `<svg class="ms-icon" viewBox="0 0 60 60"><rect x="14" y="6" width="32" height="46" rx="3" fill="#fff" stroke="#111827" stroke-width="3"/><path d="M20 18 h20 M20 26 h20 M20 34 h14" stroke="#9aa8bb" stroke-width="2.6" stroke-linecap="round"/><text x="38" y="50" font-size="14" font-weight="900" fill="#c0392b" font-family="sans-serif">HA</text></svg>`,
      loch: `<svg class="ms-icon" viewBox="0 0 60 60"><rect x="8" y="16" width="44" height="30" rx="6" fill="#8b5a2b" stroke="#111827" stroke-width="3"/><ellipse cx="34" cy="42" rx="7" ry="4" fill="#111827"/><circle cx="34" cy="54" r="4" fill="#ffd54a" stroke="#111827" stroke-width="2"/></svg>`
    }[id];
    if (typ === "profil") { const pr = (typeof loadProfile === "function" && loadProfile()) || { name: "Du" }; return `<span class="ms-profil">${avatarHTML({ name: pr.name, photo: pr.photo, frame: id }, "4.4em")}</span>`; }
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
      if (an) knopf = `<button class="ms-k an" disabled>✓ ${typ === "skin" ? "Angezogen" : "Aktiv"}</button>`;
      else if (hab) knopf = `<button class="ms-k zieh" data-an="${typ}:${x.id}">${typ === "skin" ? "Anziehen" : "Benutzen"}</button>`;
      else if (gesperrt) knopf = gesperrt;
      else knopf = `<button class="ms-k kauf" data-kauf="${typ}:${x.id}" ${e < x.p ? "disabled" : ""} aria-label="${x.n} für ${x.p} Elektronen kaufen">${COIN}<b>${x.p}</b>${e < x.p ? `<small>fehlen ${x.p - e}</small>` : ""}</button>`;
      return `<li class="${x.gold ? "gold" : ""} ${hab ? "hat" : ""} ${an ? "aktiv" : ""} ${typ === "skin" && vor === x.id ? "vor" : ""} ${knall === typ + ":" + x.id ? "knall" : ""}" style="--rc:${r ? Deko.R[r].c : "#64748b"}">${hab ? `<i class="ms-hab" aria-label="gehört dir">✓</i>` : ""}
        <button class="ms-bild" ${typ === "skin" ? `data-vor="${x.id}" aria-label="${x.n} anprobieren"` : `tabindex="-1" aria-hidden="true"`}>${r ? rLabel(r) : x.tag ? `<em>${x.tag}</em>` : ""}${bild(typ, x.id)}</button>
        <b>${x.n}</b><small>${r ? Deko.R[r].n : "Standard"}${x.gold ? " · Slot-Jackpot" : x.aktie ? " · Aktien-Belohnung" : x.p == null ? " · nur Boxen" : ""}</small>${knopf}</li>`;
    }
    function zeichnen() {
      const e = Wallet.e(), sc = root.querySelector(".ms-body") ? root.querySelector(".ms-body").scrollTop : 0;
      let inhalt = "";
      if (tab === "skins") {
        const an = Skins.an(), v = Skins.SKINS.find((s) => s.id === vor) || Skins.SKINS[0], vHab = Skins.hat(v.id);
        const vr = Deko.SKIN_R[v.id] || (v.gold || v.aktie ? "l" : null);
        inhalt = `<section class="ms-hero ${v.gold ? "gold" : ""}" style="--rc:${vr ? Deko.R[vr].c : "#ff5a1f"}"><div class="ms-buehne"><div class="teacher-fig t-${v.id === an ? "idle" : "nod"}">${Teacher.svg(v.id)}</div></div>
          <div><small>${v.id === an ? "Du trägst gerade" : vHab ? "In deinem Schrank" : "Anprobe"}</small><h2>${v.n}</h2><p>${v.t}</p></div></section>
          <ul class="ms-grid">${Skins.SKINS.map((s) => karte("skin", s, Skins.hat(s.id), s.id === an, Deko.SKIN_R[s.id] || (s.aktie ? "l" : undefined), s.aktie ? `<button class="ms-k aktie" data-aktie>📈 100.000 im Depot</button>` : s.gold ? `<button class="ms-k slot" data-slot>🔒 Atom-Slot</button>` : s.box ? `<button class="ms-k box" data-tab="boxen">🎁 Boxen</button>` : "")).join("")}</ul>
          <p class="ms-fuss">Tippe auf einen Skin zum Anprobieren.</p>`;
      } else if (tab === "profil") {
        const an = Deko.an("profil"), pr = (typeof loadProfile === "function" && loadProfile()) || null, v = Deko.PROFIL().find((x) => x.id === an) || Deko.PROFIL()[Deko.PROFIL().length - 1];
        inhalt = `<section class="ms-hero ms-prof" style="--rc:${Deko.R[v.r].c}"><div class="ms-buehne">${avatarHTML({ name: pr ? pr.name : "Du", photo: pr && pr.photo, frame: an }, "6.2em")}</div>
          <div><small>Profilbild-Rahmen</small><h2>Nur hier im Store</h2><p>Animierte Rahmen für dein Profilbild – im Live-Quiz sieht sie die ganze Klasse.${pr ? "" : " Leg zuerst einen Avatar an (Startseite → Avatar bearbeiten)."}</p></div></section>
          <ul class="ms-grid">${Deko.PROFIL().sort((a, b) => a.p - b.p).map((x) => karte("profil", x, Deko.hat("profil", x.id), x.id === an, x.r, "")).join("")}</ul>`;
      } else if (tab === "wand" || tab === "rahmen") {
        const RF = { g: 1, s: 2, e: 3, l: 4 }, L = (tab === "wand" ? Deko.WAENDE : Deko.RAHMEN).slice().sort((x, y) => (x.id === "std" ? -1 : y.id === "std" ? 1 : RF[x.r] - RF[y.r] || (x.p || 999) - (y.p || 999))), an = Deko.an(tab);
        inhalt = `<p class="ms-info">${tab === "wand" ? "Hintergründe für den Startbildschirm deines Handys." : "Hüllen sind der Rand um dein Handy."}</p>
          <ul class="ms-grid">${L.map((x) => karte(tab, x, Deko.hat(tab, x.id), x.id === an, x.id === "std" ? null : x.r, x.p == null ? `<button class="ms-k box" data-tab="boxen">🎁 Boxen</button>` : "")).join("")}</ul>`;
      } else {
        inhalt = `<p class="ms-info">In jeder Box steckt ein Skin, ein Hintergrund, eine Hülle, ein Haufen Elektronen – oder eine Niete. Manche Sachen gibt es nur hier.</p>
          <ul class="ms-boxen">${Deko.BOXEN.map((b) => `<li class="${b.id}"><div class="ms-boxbild">${BOX_SVG(b.id)}</div><b>${b.n}</b>
            <div class="ms-balken" aria-hidden="true">${Object.entries(b.q).map(([r, v]) => `<i style="--rc:${Deko.R[r].c};flex:${v}"></i>`).join("")}</div>
            <ul class="ms-quote">${Object.entries(b.q).map(([r, v]) => `<li style="--rc:${Deko.R[r].c}"><span>${Deko.R[r].n}</span><b>${v} %</b></li>`).join("")}</ul>
            <button class="ms-k kauf" data-box="${b.id}" ${e < b.p ? "disabled" : ""}>${e < b.p ? `${b.p} e⁻ · fehlen ${b.p - e}` : `Öffnen · ${b.p} e⁻`}</button></li>`).join("")}</ul>
          <h3 class="ms-h">Rubbellose</h3>
          <p class="ms-info">9 Felder frei rubbeln – drei gleiche Symbole gewinnen. Bis zu ×100!</p>
          <ul class="ms-lose">${LOSE.map((l) => `<li class="los-${l.id}"><div class="ms-losbild">${LOS_SVG(l)}</div><b>${l.n}</b><small>Höchstgewinn ${l.p * 100} e⁻</small>
            <button class="ms-k kauf" data-los="${l.id}" ${e < l.p ? "disabled" : ""}>${e < l.p ? `${l.p} e⁻ · fehlen ${l.p - e}` : `Rubbeln · ${l.p} e⁻`}</button></li>`).join("")}</ul>
          <p class="ms-fuss">Pech = Niete, manchmal kostet sie sogar Elektronen. Doppelt? Du bekommst ${Object.entries(Deko.R).filter(([r]) => r !== "p").map(([, x]) => `${x.n} ${x.wert} e⁻`).join(", ")} zurück.</p>`;
      }
      root.innerHTML = `<div class="ms tab-${tab}"><header><b><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M13 22 h34 l-3 30 h-28z" fill="#ff5a1f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M22 24 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>MERTZ<i>STORE</i></b><span>${COIN}${e}</span></header>
        <nav class="ms-tabs" role="tablist">${TABS.map(([t, n, ic]) => `<button role="tab" data-tab="${t}" aria-selected="${tab === t}" class="${tab === t ? "an" : ""}"><span aria-hidden="true">${ic}</span>${n}</button>`).join("")}</nav>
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
      root.querySelectorAll("[data-los]").forEach((b) => (b.onclick = () => rubbeln(b.dataset.los)));
      root.querySelectorAll("[data-aktie]").forEach((b) => (b.onclick = () => window.Handy && Handy.app("cash")));
      const sl = root.querySelector("[data-slot]"); if (sl) sl.onclick = () => o.zumSlot && o.zumSlot();
    }

    // Mystery-Box öffnen in drei Akten:
    // 1. Box fällt rein, wackelt immer wilder und explodiert.
    // 2. Gewinn-Walze rast vorbei, wird langsamer und bleibt auf dem Gewinn stehen (überspringbar).
    // 3. Großer Auftritt des Gewinns – je seltener, desto krasser. Pech gibt es auch.
    function oeffnen(boxId, test) {
      const b = Deko.BOXEN.find((x) => x.id === boxId), erg = Deko.oeffnen(boxId, test);
      if (!erg) return;
      const { item, neu, rueck, weg } = erg, R = Deko.R[item.r], ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches, T = window.AtomSlot && AtomSlot.Ton;
      const N = 46, WIN = 40, karte = (x) => `<div class="mr-k" data-r="${x.r}" style="--rc:${Deko.R[x.r].c}"><div class="mr-b">${bild(x.typ, x.id)}</div><span>${x.n}</span></div>`;
      const reihe = Array.from({ length: N }, () => Deko.zufall(b));
      reihe[WIN] = item;
      if (item.r !== "l") { const L = Deko.pool("l"); reihe[WIN + 1] = L[Math.floor(Math.random() * L.length)]; } // knapp daneben ist auch vorbei
      const TITEL = { p: "PECH!", g: "GEWÖHNLICH", s: "SELTEN!", e: "EPISCH!!", l: "LEGENDÄR!!!" }[item.r];
      const buch = (s) => [...s].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");
      const text = item.typ === "geld" ? `+${item.e} e⁻ auf dein Konto!` : neu ? "Neu in deiner Sammlung!" : `Hast du schon – dafür +${rueck} e⁻`;
      const art = { skin: "Skin für Herr Mertz", wand: "Handy-Hintergrund", rahmen: "Handy-Hülle", geld: "Elektronen", pech: item.t }[item.typ];
      const ov = document.createElement("div");
      ov.className = "mb-show r-" + item.r; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", b.n + " öffnen");
      ov.innerHTML = `<div class="mb-rays"></div><div class="mb-blitz"></div><canvas aria-hidden="true"></canvas><div class="mb-welle"></div>
        <svg class="mb-blitze" viewBox="0 0 200 200" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2, p = [0, 1, 2, 3, 4].map((k) => { const rr = 38 + k * 14, j = (k % 2 ? 1 : -1) * 0.22; return `${(100 + Math.cos(a + j) * rr).toFixed(1)},${(100 + Math.sin(a + j) * rr).toFixed(1)}`; }).join(" "); return `<polyline points="${p}" style="--d:${i * 70}ms"/>`; }).join("")}</svg>
        <div class="mb-box">${BOX_SVG(boxId)}</div>
        <div class="mb-walze" hidden><div class="mr-fenster"><div class="mr-band">${reihe.map(karte).join("")}</div></div><i class="mr-zeiger"></i><button class="mr-skip">Überspringen</button></div>
        <div class="mb-preis" hidden><div class="mb-titel">${buch(TITEL)}</div><div class="mb-bild">${bild(item.typ, item.id)}</div><b>${item.n}</b>
        <span>${art}</span><p>${item.typ === "pech" ? (weg ? `−${weg} e⁻` : "Nichts gewonnen.") : text}</p>
        <div class="mb-k">${neu && item.typ !== "geld" ? `<button class="hy-cta mb-an">${item.typ === "skin" ? "Anziehen" : "Benutzen"}</button>` : ""}<button class="mb-nochmal">Nochmal öffnen · ${b.p} e⁻</button><button class="mb-zu">Fertig</button></div></div>`;
      root.querySelector(".ms").appendChild(ov);
      const box = ov.querySelector(".mb-box"), walze = ov.querySelector(".mb-walze"), band = ov.querySelector(".mr-band"), preis = ov.querySelector(".mb-preis");
      let fertig = false, anim = null;

      // Akt 3: Auftritt
      function auftritt() {
        if (fertig) return; fertig = true;
        const lvl = { p: 0, g: 0, s: 1, e: 2, l: 4 }[item.r];
        ov.style.setProperty("--glow", R.c);
        const gew = band.children[WIN]; if (gew) gew.classList.add("gewinner");
        setTimeout(() => {
          walze.hidden = true; preis.hidden = false; ov.classList.add("offen", "lvl" + lvl);
          welle(lvl >= 4 ? 3 : lvl >= 2 ? 2 : 1);
          if (item.r === "p") ov.insertAdjacentHTML("beforeend", `<svg class="mb-riss" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M52 40 L40 18 L44 6 M52 40 L70 26 L84 30 L96 18 M52 40 L78 52 L100 50 M52 40 L60 70 L54 86 L60 100 M52 40 L30 58 L12 54 L0 64 M52 40 L24 34 L6 30 M44 18 L30 12 M70 26 L72 10 M60 70 L76 80 M30 58 L34 80"/></svg>`);
          if (lvl === 4 && !ruhig) { const c = root.closest(".hy-case") || root; c.animate([{ transform: "none" }, { transform: "translate(-10px,6px) rotate(-1.5deg)" }, { transform: "translate(10px,-6px) rotate(1.5deg)" }, { transform: "none" }], { duration: 220, iterations: 6 }); [700, 1500, 2400].forEach((ms) => setTimeout(() => { if (ov.isConnected) { welle(2); if (T) T.boom(); } }, ms)); }
          if (window.HandyFX && item.r !== "g") HandyFX.aura(item.r === "p" ? "#e5383b" : R.c, lvl === 4 ? 7000 : 3000, lvl >= 2);
          if (T) { if (item.r === "p") T.verlust(); else { if (lvl >= 2) T.boom(); T.gewinn(Math.max(1, lvl)); } }
          if (!ruhig) {
            if (lvl && window.AtomSlot && AtomSlot.regen) AtomSlot.regen(ov.querySelector("canvas"), lvl, [0, 1600, 3000, 0, 6500][lvl]);
            if (item.typ === "geld" && AtomSlot.regen) AtomSlot.regen(ov.querySelector("canvas"), Math.max(1, lvl), 2500);
            if (lvl >= 2 || item.r === "p") ov.animate([{ transform: "none" }, { transform: "translate(-8px,5px) rotate(-1deg)" }, { transform: "translate(8px,-5px) rotate(1deg)" }, { transform: "none" }], { duration: 280, iterations: lvl === 4 ? 4 : 2 });
          }
          try { navigator.vibrate && navigator.vibrate(item.r === "l" ? [100, 60, 100, 60, 300] : item.r === "p" ? [200] : [50]); } catch (x) {}
          (ov.querySelector(".mb-an") || ov.querySelector(".mb-zu")).focus({ preventScroll: true });
        }, ruhig ? 0 : 650);
      }

      // Akt 2: Walze
      function walzeLos() {
        walze.hidden = false; box.remove();
        const K = [...band.children], g = K[WIN], mitte = walze.querySelector(".mr-fenster").clientWidth / 2;
        const ziel = g.offsetLeft + g.offsetWidth / 2 - mitte + (Math.random() - 0.5) * g.offsetWidth * 0.6;
        if (ruhig) { band.style.transform = `translateX(${-ziel}px)`; return auftritt(); }
        anim = band.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-ziel}px)` }], { duration: 5600, easing: "cubic-bezier(.08,.62,.12,1)", fill: "forwards" });
        let alt = -1, altX = 0, herz = 0;
        const zeiger = walze.querySelector(".mr-zeiger");
        (function tick() {
          if (fertig || !ov.isConnected) return;
          const x = -new DOMMatrix(getComputedStyle(band).transform).m41, v = Math.abs(x - altX); altX = x;
          let n = 0; while (n < K.length - 1 && K[n].offsetLeft + K[n].offsetWidth + 4 < x + mitte) n++;
          if (n !== alt) {
            if (K[alt]) K[alt].classList.remove("drunter");
            alt = n; K[n].classList.add("drunter"); if (T) T.tick();
            ov.style.setProperty("--glow", Deko.R[K[n].dataset.r].c); // Hintergrund leuchtet in der Farbe der Karte unter dem Zeiger
            zeiger.animate([{ transform: "scaleY(1.15)" }, { transform: "none" }], { duration: 120 });
          }
          walze.classList.toggle("schnell", v > 14);
          if (v < 2.2 && v > 0 && !ov.classList.contains("zeitlupe")) ov.classList.add("zeitlupe");
          if (ov.classList.contains("zeitlupe") && performance.now() - herz > 520) { herz = performance.now(); if (T) T.spannung(0); }
          requestAnimationFrame(tick);
        })();
        anim.onfinish = auftritt;
        walze.querySelector(".mr-skip").onclick = () => { if (anim) anim.finish(); };
      }

      // Akt 1: Box
      if (ruhig) walzeLos();
      else {
        ov.style.setProperty("--glow", "#a259ff");
        box.classList.add("rein");
        const FARBEN = Object.values(Deko.R).map((x) => x.c);
        setTimeout(() => {
          box.classList.add("wackel"); ov.classList.add("lade"); if (window.HandyFX) HandyFX.aura("#a259ff", 1200, false);
          let k = 0; const sp = setInterval(() => { if (T) T.spannung(k * 2); ov.style.setProperty("--glow", FARBEN[k % FARBEN.length]); if (++k > 14) clearInterval(sp); }, 70);
          saugen();
        }, 450);
        setTimeout(() => { ov.classList.remove("lade"); box.classList.add("boom"); ov.classList.add("blitz"); welle(2); if (T) T.boom(); if (AtomSlot.regen) AtomSlot.regen(ov.querySelector("canvas"), 2, 500); }, 1500);
        setTimeout(walzeLos, 1850);
      }
      // Schockwelle(n) aus der Mitte
      function welle(n) { if (ruhig) return; for (let i = 0; i < n; i++) { const w = document.createElement("i"); w.className = "mb-ring"; ov.appendChild(w); w.animate([{ transform: "translate(-50%,-50%) scale(.1)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(5)", opacity: 0 }], { duration: 700, delay: i * 140, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }).onfinish = () => w.remove(); } }
      // Funken werden in die Box gesaugt
      function saugen() { for (let i = 0; i < 28; i++) { const d = document.createElement("i"); d.className = "mb-saug"; ov.appendChild(d); const a = Math.random() * Math.PI * 2, rr = 180 + Math.random() * 120; d.animate([{ transform: `translate(calc(-50% + ${Math.cos(a) * rr}px), calc(-50% + ${Math.sin(a) * rr}px)) scale(1)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }], { duration: 600 + Math.random() * 400, delay: Math.random() * 450, easing: "cubic-bezier(.6,0,.9,.6)", fill: "both" }).onfinish = () => d.remove(); } }
      const zu = () => { ov.remove(); zeichnen(); };
      ov.querySelector(".mb-zu").onclick = zu;
      ov.querySelector(".mb-nochmal").onclick = () => { zu(); if (Wallet.e() >= b.p) oeffnen(boxId); };
      if (Wallet.e() < b.p) ov.querySelector(".mb-nochmal").disabled = true;
      const an = ov.querySelector(".mb-an");
      if (an) an.onclick = () => { if (item.typ === "skin") { Skins.anziehen(item.id); vor = item.id; } else Deko.anlegen(item.typ, item.id); an.textContent = "Aktiv ✓"; an.disabled = true; };
      return erg;
    }
    const neu = () => { if (!root.querySelector(".ms") || root.dataset.store !== ich) return aus(); if (!root.querySelector(".mb-show, .rl-show")) zeichnen(); };
    function aus() { removeEventListener("elektronen", neu); removeEventListener("skin", neu); removeEventListener("deko", neu); }
    addEventListener("elektronen", neu); addEventListener("skin", neu); addEventListener("deko", neu);
    zeichnen();
    // ---------- Rubbellos ----------
    // Ergebnis steht beim Kauf fest; das Freirubbeln ist die Show. Bezahlt wird beim Kauf, ausgezahlt am Ende (auch beim Schließen).
    function rubbeln(losId, test) {
      const L = LOSE.find((x) => x.id === losId);
      if (!L || (!test && !Wallet.sub(L.p, "Mertz-Store: " + L.n))) return null;
      const { w, zell, knapp } = ziehung(test), ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches, T = window.AtomSlot && AtomSlot.Ton;
      const gewinn = w >= 0 ? L.p * SYM[w].f : 0, stufe = w < 0 ? 0 : SYM[w].f <= 2 ? 1 : SYM[w].f <= 10 ? 2 : 4;
      const ov = document.createElement("div");
      ov.className = "rl-show los-" + L.id; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", L.n + " rubbeln");
      ov.innerHTML = `<div class="mb-rays"></div><canvas class="rl-fx" aria-hidden="true"></canvas>
        <div class="rl-los"><header><b>${L.n}</b><small>3 gleiche = Gewinn</small></header>
          <div class="rl-feld"><div class="rl-grid">${zell.map((s, i) => `<div class="rl-z s-${SYM[s].id}" data-i="${i}" data-s="${s}">${symHTML(s)}</div>`).join("")}</div><canvas class="rl-rubbel" aria-label="Rubbelfeld: mit dem Finger frei rubbeln"></canvas></div>
          <ul class="rl-plan">${SYM.map((s, i) => `<li class="s-${s.id}"><span>${symHTML(i)}</span><b>${s.f * L.p} e⁻</b></li>`).join("")}</ul>
          <p class="rl-msg" aria-live="polite">Rubbel mit dem Finger frei!</p>
          <div class="rl-k"><button class="rl-alles">Alles aufrubbeln</button><button class="rl-nochmal" hidden>Noch ein Los · ${L.p} e⁻</button><button class="rl-zu" hidden>Fertig</button></div></div>`;
      root.querySelector(".ms").appendChild(ov);
      const feld = ov.querySelector(".rl-feld"), cv = ov.querySelector(".rl-rubbel"), g = cv.getContext("2d"), Z = [...ov.querySelectorAll(".rl-z")], msg = ov.querySelector(".rl-msg");
      const dpr = Math.min(2, devicePixelRatio || 1), W = feld.clientWidth, H = feld.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // silberne Rubbelschicht mit e⁻-Muster
      const verlauf = g.createLinearGradient(0, 0, W, H);
      verlauf.addColorStop(0, "#c9ced8"); verlauf.addColorStop(0.45, "#f4f6fa"); verlauf.addColorStop(0.55, "#b4bac6"); verlauf.addColorStop(1, "#e3e7ee");
      g.fillStyle = verlauf; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(17,24,39,.13)"; g.font = "700 13px ui-monospace,monospace"; g.textAlign = "center"; g.textBaseline = "middle";
      for (let y = 12; y < H; y += 26) for (let x = (y / 26) % 2 ? 26 : 10; x < W; x += 34) g.fillText(window.EINH || "e⁻", x, y);
      g.fillStyle = "rgba(17,24,39,.55)"; g.font = `400 ${Math.round(W / 9)}px "Archivo Black",sans-serif`; g.fillText("RUBBELN", W / 2, H / 2);
      // pro Feld ein grobes Raster, um zu messen, wie viel frei ist
      const N = 6, frei = Z.map(() => new Uint8Array(N * N)), offen = Z.map(() => false);
      const zr = Z.map((z) => ({ x: z.offsetLeft, y: z.offsetTop, w: z.offsetWidth, h: z.offsetHeight }));
      let fertig = false, alt = null, tonT = 0, nOffen = 0;
      const RAD = Math.max(16, W / 11);
      function kratz(x, y) {
        g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = RAD * 2;
        g.beginPath(); g.moveTo(alt ? alt[0] : x, alt ? alt[1] : y); g.lineTo(x, y); g.stroke(); g.globalCompositeOperation = "source-over";
        const a = alt || [x, y]; alt = [x, y];
        for (let k = 0; k <= 4; k++) { const px = a[0] + ((x - a[0]) * k) / 4, py = a[1] + ((y - a[1]) * k) / 4; markiere(px, py); }
        if (T && performance.now() - tonT > 60) { tonT = performance.now(); T.tick(); }
      }
      function markiere(px, py) {
        zr.forEach((r, i) => {
          if (offen[i] || px < r.x - RAD || px > r.x + r.w + RAD || py < r.y - RAD || py > r.y + r.h + RAD) return;
          let n = 0;
          for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const cx = r.x + ((b + 0.5) * r.w) / N, cy = r.y + ((a + 0.5) * r.h) / N; if (!frei[i][a * N + b] && (cx - px) ** 2 + (cy - py) ** 2 < RAD * RAD) frei[i][a * N + b] = 1; n += frei[i][a * N + b]; }
          if (n >= N * N * 0.5) aufdecken(i);
        });
      }
      function aufdecken(i, still) {
        if (offen[i]) return; offen[i] = true; nOffen++;
        const r = zr[i]; g.clearRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
        Z[i].classList.add("auf");
        if (!ruhig && !still) Z[i].animate([{ transform: "scale(.7)" }, { transform: "scale(1.15)" }, { transform: "none" }], { duration: 300, easing: "ease-out" });
        if (T && !still) T.muenze(nOffen);
        // Spannung: zwei vom Gewinnsymbol (oder zwei Mertz) liegen offen
        const s = +Z[i].dataset.s, gleich = Z.filter((z, k) => offen[k] && +z.dataset.s === s).length;
        if (gleich === 2) { Z.filter((z, k) => offen[k] && +z.dataset.s === s).forEach((z) => z.classList.add("zwei")); if (T) T.spannung(4); msg.textContent = s === 5 ? "Zwei Mertz … noch einer!" : "Zwei gleiche … noch einer?"; }
        if (gleich === 3) Z.filter((z) => +z.dataset.s === s).forEach((z) => z.classList.add("hit"));
        if (nOffen === 9) setTimeout(ende, ruhig ? 0 : 350);
      }
      const punkt = (e) => { const b = cv.getBoundingClientRect(); return [((e.clientX - b.left) * W) / b.width, ((e.clientY - b.top) * H) / b.height]; };
      let drueck = false;
      cv.onpointerdown = (e) => { if (fertig) return; drueck = true; alt = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} kratz(...punkt(e)); };
      cv.onpointermove = (e) => { if (drueck && !fertig) kratz(...punkt(e)); };
      cv.onpointerup = cv.onpointercancel = () => { drueck = false; alt = null; };
      ov.querySelector(".rl-alles").onclick = () => {
        if (fertig) return;
        const rest = Z.map((z, i) => i).filter((i) => !offen[i]);
        rest.forEach((i, k) => setTimeout(() => !fertig && aufdecken(i), ruhig ? 0 : k * 130));
      };
      let ausgezahlt = false;
      function auszahlen() { if (ausgezahlt) return; ausgezahlt = true; if (gewinn && !test) Wallet.add(gewinn, `${L.n}: 3× ${SYM[w].n}`); }
      function ende() {
        if (fertig) return; fertig = true;
        Z.forEach((z, i) => offen[i] || aufdecken(i, true));
        g.clearRect(0, 0, W, H); cv.style.pointerEvents = "none";
        auszahlen();
        ov.querySelector(".rl-alles").hidden = true; ov.querySelector(".rl-nochmal").hidden = false; ov.querySelector(".rl-zu").hidden = false;
        if (Wallet.e() < L.p) ov.querySelector(".rl-nochmal").disabled = true;
        if (w < 0) {
          ov.classList.add("niete"); msg.innerHTML = knapp ? "<b>So knapp!</b> Nur zwei Mertz." : "<b>Niete.</b> Leider keine drei gleichen.";
          if (T) T.verlust(); try { navigator.vibrate && navigator.vibrate(120); } catch (x) {}
          ov.querySelector(".rl-nochmal").focus({ preventScroll: true }); return;
        }
        const plan = ov.querySelector(`.rl-plan .s-${SYM[w].id}`); if (plan) plan.classList.add("hit");
        const TITEL = { 1: "GEWONNEN!", 2: "BIG WIN!", 4: w === 5 ? "MERTZ JACKPOT!" : "MEGA WIN!" }[stufe];
        msg.innerHTML = `<span class="rl-titel">${TITEL}</span><span class="rl-zahl">+<b>0</b> e⁻</span>`;
        ov.classList.add("gewonnen", "st" + stufe); ov.style.setProperty("--glow", SYM[w].c);
        const zEl = msg.querySelector("b"), dauer = ruhig ? 0 : [0, 700, 1500, 0, 2600][stufe], t0 = performance.now(); let a = -1;
        (function z(jetzt) { const k = dauer ? Math.min(1, (jetzt - t0) / dauer) : 1, n = Math.round(gewinn * (1 - Math.pow(1 - k, 3))); if (n !== a) { zEl.textContent = n; a = n; if (T && n % Math.max(1, Math.round(gewinn / 20)) === 0) T.muenze(n % 12); } if (k < 1 && ov.isConnected) requestAnimationFrame(z); else if (T) T.punch(); })(t0);
        if (T) { if (stufe >= 2) T.boom(); T.gewinn(stufe === 4 ? 3 : stufe); }
        if (!ruhig) {
          if (window.AtomSlot && AtomSlot.regen) AtomSlot.regen(ov.querySelector(".rl-fx"), stufe, [0, 1400, 3000, 0, 6000][stufe]);
          if (window.HandyFX) HandyFX.aura(SYM[w].c, [0, 1800, 3500, 0, 7000][stufe], stufe >= 2);
          if (stufe >= 2) (root.closest(".hy-case") || ov).animate([{ transform: "none" }, { transform: "translate(-8px,5px) rotate(-1deg)" }, { transform: "translate(8px,-5px) rotate(1deg)" }, { transform: "none" }], { duration: 240, iterations: stufe === 4 ? 5 : 2 });
        }
        try { navigator.vibrate && navigator.vibrate(stufe >= 2 ? [80, 50, 80, 50, 200] : [50, 30, 50]); } catch (x) {}
        ov.querySelector(".rl-nochmal").focus({ preventScroll: true });
      }
      const zu = () => { auszahlen(); ov.remove(); zeichnen(); };
      ov.querySelector(".rl-zu").onclick = zu;
      ov.querySelector(".rl-nochmal").onclick = () => { zu(); if (Wallet.e() >= L.p) rubbeln(losId); };
      if (!ruhig) ov.querySelector(".rl-los").animate([{ transform: "translateY(60%) rotate(-8deg) scale(.6)", opacity: 0 }, { transform: "translateY(-4%) rotate(2deg) scale(1.03)", opacity: 1, offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,1.2,.4,1)" });
      return { w, gewinn, zell, ende, aufdecken };
    }
    return { oeffnen, rubbeln, tab: (t) => { tab = t; zeichnen(); } };
  }
  function BOX_SVG(id) {
    const g = id === "goldbox", s = id === "billig", a = g ? "#ffd54a" : s ? "#c99a62" : "#a259ff", b = g ? "#b8860b" : s ? "#9b6f3e" : "#6b2fd6", band = g ? "#e5383b" : s ? "#d8c3a0" : "#ffd54a";
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="mb-deckel"><rect x="14" y="30" width="92" height="22" rx="5" fill="${a}" stroke="#111827" stroke-width="4"/><rect x="52" y="30" width="16" height="22" fill="${band}" stroke="#111827" stroke-width="3"/><path d="M60 30 c-10 -18 -30 -14 -22 -2 z M60 30 c10 -18 30 -14 22 -2 z" fill="${band}" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/></g>
      <rect x="20" y="52" width="80" height="56" rx="5" fill="${b}" stroke="#111827" stroke-width="4"/><rect x="52" y="52" width="16" height="56" fill="${band}" stroke="#111827" stroke-width="3"/><text x="36" y="90" font-family="Archivo Black,sans-serif" font-size="26" fill="#fff" text-anchor="middle">?</text><text x="84" y="90" font-family="Archivo Black,sans-serif" font-size="26" fill="#fff" text-anchor="middle">?</text></svg>`;
  }
  return { start };
})();
