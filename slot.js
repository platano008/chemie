// Atom-Slot: Spielautomat auf dem Handy (handy.js öffnet ihn mit AtomSlot.start(...)).
// Drei Walzen ergeben ein Molekül: Rest links, Mitte (C=O oder CH–OH), Rest rechts.
// Dazu kann auf jeder Walze Herr Mertz kommen (Wahrscheinlichkeit P_MZ). Die Mitte zeigt öfter CH–OH als C=O (P_CO).
// Gewinn: Alkohol ×0, Aldehyd ×2, Keton ×5, Aceton ×25, 1× Mertz ×0, 2× Mertz ×15,
// 3× Mertz ×200 + exklusiver Skin „Goldener Mertz“ (teacher.js / Skins).
// Gewollt: Der Slot ist die beste Elektronen-Quelle (im Schnitt etwa das 2,6-Fache des Einsatzes zurück).
// Gespielt wird mit den Elektronen aus wallet.js, nicht mit Geld.
window.AtomSlot = (function () {
  // ⭐ (STERN) gibt es nur auf den äußeren Walzen: zwei Sterne auf der Linie = 10 Freispiele
  const MZ = "MZ", STERN = "STERN", REST = ["H", "CH₃", "C₂H₅", MZ, STERN], MITTE = ["C=O", "CH–OH", MZ];
  // Level: Erfahrung pro Dreh, neue Automaten-Designs
  const XP_FUER = (l) => 20 + l * 10;
  const LVL_FS = 5; // Freispiele bei jedem Level-Up (dazu das Glücksrad)
  const DESIGNS = [["std", "Klassik", 1], ["neon", "Neon", 3], ["gold", "Gold", 6], ["weltraum", "Weltraum", 10], ["regenbogen", "Regenbogen", 15],
    ["lava", "Lava", 20], ["eis", "Eis", 25], ["matrix", "Matrix", 30], ["candy", "Candy", 35], ["mertz", "Mertz-Edition", 40]];
  const SPRUCH = {
    los: ["Viel Glück!", "Na, traust du dich?", "Los geht's!", "Heute ist dein Tag.", "Dreh, dreh, dreh!"],
    spannung: ["Oh … nur noch eine Walze!", "Jetzt wird's spannend!", "Komm schon …"],
    alkohol: ["Alkohol. Klassiker.", "Tja.", "Leider ein Alkohol.", "Nicht oxidiert, nichts gewonnen."],
    klau: ["Danke für die Spende! 😏", "Das nehm ich mal mit.", "Für die Kaffeekasse!"],
    klein: ["Sauber!", "Schön oxidiert!", "Läuft!", "Na also."],
    keton: ["Ein Keton! Stark.", "Sekundär oxidiert – sauber!"],
    aceton: ["ACETON! Wie im Nagellack!", "Wahnsinn – Propanon!"],
    mz2: ["Zwei von mir? Nicht schlecht!", "Doppel-Mertz!"],
    mz3: ["UNGLAUBLICH! 🕺", "Ich bin sprachlos!"],
    fast: ["Knapp am Bonus vorbei!", "Ein Stern fehlt noch!"],
    bonus: ["FREISPIELE! Lass laufen!", "Bonus-Zeit! 🎉"],
    pleite: ["Lern erst mal ein bisschen 😉", "Ohne Elektronen geht nix."]
  };
  const NAME = { "C=O": [["Methanal", "Ethanal", "Propanal"], [null, "Propanon", "Butanon"], [null, null, "Pentan-3-on"]], "CH–OH": [["Methanol", "Ethanol", "Propan-1-ol"], [null, "Propan-2-ol", "Butan-2-ol"], [null, null, "Pentan-3-ol"]] };
  const KLASSE = (m, a, b) => (m === "CH–OH" ? "Alkohol" : a && b ? "Keton" : "Aldehyd");
  // Mertz-Handy ohne Chemie (handy.html): gleiche Regeln, aber Obst statt Molekülen.
  // H = Kirsche, CH₃ = Zitrone, C₂H₅ = Traube, C=O = Glocke (muss in die Mitte), CH–OH = Niete.
  // Kirsche + Glocke = „Kirsche“ ×2, Glocke ohne Kirsche = „Fruchtmix“ ×5, Zitrone–Glocke–Zitrone = „Zitronen-Jackpot“ ×25.
  const SOLO = !!window.NUR_HANDY;
  const BILD = { H: "kirsche", "CH₃": "zitrone", "C₂H₅": "traube", "C=O": "glocke", "CH–OH": "niete" };
  // Jedes Level-Design hat eigene Objekte (Rollen wie oben: klein, Jackpot-Paar, mittel, Schlüssel in der Mitte, Niete)
  const PACKS = {
    neon: { H: "💜", "CH₃": "⚡", "C₂H₅": "🎧", "C=O": "💿", "CH–OH": "✖️" },
    gold: { H: "💍", "CH₃": "👑", "C₂H₅": "💰", "C=O": "💎", "CH–OH": "⚫" },
    weltraum: { H: "🌍", "CH₃": "🚀", "C₂H₅": "👽", "C=O": "🛸", "CH–OH": "☄️" },
    regenbogen: { H: "🦄", "CH₃": "🌈", "C₂H₅": "🍭", "C=O": "💖", "CH–OH": "☁️" },
    lava: { H: "🌶️", "CH₃": "🔥", "C₂H₅": "🐉", "C=O": "🌋", "CH–OH": "🪨" },
    eis: { H: "🐧", "CH₃": "❄️", "C₂H₅": "⛄", "C=O": "🧊", "CH–OH": "💧" },
    matrix: { H: "💾", "CH₃": "🤖", "C₂H₅": "👾", "C=O": "🔋", "CH–OH": "❌" },
    candy: { H: "🍬", "CH₃": "🍩", "C₂H₅": "🧁", "C=O": "🍭", "CH–OH": "🦷" },
    mertz: { H: "☕", "CH₃": "🎓", "C₂H₅": "📚", "C=O": "🏆", "CH–OH": "💤" }
  };
  let PACK = null; // aktuelles Paket (nur im Mertz-Handy ohne Chemie)
  const ico = (tok, kl) => PACK && PACK[tok] ? `<span class="sl-ico emo${kl ? " " + kl : ""}">${PACK[tok]}</span>` : `<span class="sl-ico${kl ? " " + kl : ""}">${window.OBST ? OBST[BILD[tok]] : tok}</span>`;
  // Laufschrift pro Design
  const D_TXT = {
    neon: ["CYBER JACKPOT", "NEON NIGHTS", "⚡ VOLLE POWER ⚡"], gold: ["👑 KÖNIGSKLASSE 👑", "PURES GOLD", "💎 LUXUS 💎"],
    weltraum: ["🚀 ZUM MOND 🚀", "HOUSTON, GEWINN!", "👽 ALIEN-BONUS"], regenbogen: ["🌈 MAGIE 🌈", "EINHORN-POWER", "💖 ZAUBERDREH"],
    lava: ["🔥 HEISS HEISS HEISS", "🌋 AUSBRUCH!", "DRACHEN-JACKPOT"], eis: ["❄️ EISKALT ❄️", "FROSTIGER GEWINN", "🐧 PINGU-BONUS"],
    matrix: ["SYSTEM.HACK()", "01001010 JACKPOT", "👾 GLITCH-BONUS"], candy: ["🍭 ZUCKERSCHOCK", "SÜSSER GEWINN", "🍩 DONUT-TIME"],
    mertz: ["🎓 MERTZ-EDITION", "PRÜFUNG BESTANDEN", "🏆 KLASSENBESTER"]
  };
  const DN = SOLO ? { Alkohol: "Niete", Aldehyd: "Kirsche", Keton: "Fruchtmix", Aceton: "Zitronen-Jackpot", Bonus: "Bonus", Stern: "Stern", Mertz: "Mertz" } : null;
  const dn = (k) => (DN ? DN[k] || k : k);
  if (SOLO) Object.assign(SPRUCH, {
    alkohol: ["Niete. Klassiker.", "Tja.", "Leider nichts.", "Das war wohl nix."],
    klein: ["Sauber!", "Läuft!", "Na also.", "Kirsche, lecker!"],
    keton: ["Fruchtmix! Stark.", "Das schmeckt!"],
    aceton: ["ZITRONEN-JACKPOT!", "Sauer macht reich!"],
    pleite: ["Geh mal zur Bank 😉", "Ohne Geld geht nix."]
  });
  // Gewinntabelle je Einsatz (mit Freispielen gerechnet, siehe tools/ev.py): 1 und 5 e⁻ im Schnitt ×2,9 zurück, 10 e⁻ ×2, 50 e⁻ wenig (×0,7 – man verliert eher).
  const TABELLE = {
    1: { Aldehyd: 2, Keton: 5, Aceton: 25, MZ2: 15, MZ3: 200 },
    5: { Aldehyd: 2, Keton: 5, Aceton: 25, MZ2: 15, MZ3: 200 },
    10: { Aldehyd: 1.5, Keton: 3.5, Aceton: 15, MZ2: 10, MZ3: 120 },
    50: { Aldehyd: 0.5, Keton: 1.2, Aceton: 6, MZ2: 3, MZ3: 40 }
  };
  const EINSATZ = [1, 5, 10, 50], P_MZ = 0.15, P_CO = 0.32, P_STERN = 0.08, FREI = 10;
  const zahl = (x) => String(x).replace(".", ",");
  // Höhe einer Walzen-Zelle in px: passt sich an, damit auf jedem Handy alles Platz hat (siehe passen())
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sounds mit WebAudio (keine Dateien). Stumm schaltbar, Einstellung in S.slot.stumm.
  const Ton = (function () {
    let ac = null, aus = false;
    const ctx = () => { if (aus) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { ac = null; } return ac; };
    function ton(f, d, typ, vol, wann, f2) {
      const c = ctx(); if (!c) return;
      const t = c.currentTime + (wann || 0), o = c.createOscillator(), g = c.createGain();
      o.type = typ || "square"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
    }
    return {
      set stumm(v) { aus = !!v; }, get stumm() { return aus; },
      start: () => ctx(),
      tick: () => ton(1400, 0.025, "square", 0.025),
      stop: () => ton(220, 0.12, "triangle", 0.18, 0, 90),
      spannung: (i) => ton(300 + i * 60, 0.09, "sawtooth", 0.04),
      verlust: () => { ton(392, 0.18, "triangle", 0.1); ton(330, 0.18, "triangle", 0.1, 0.16); ton(262, 0.35, "triangle", 0.1, 0.32, 200); },
      muenze: (h) => { ton(1600 + (h || 0) * 40, 0.07, "square", 0.04); ton(2400 + (h || 0) * 40, 0.12, "sine", 0.05, 0.04); },
      gewinn(stufe) {
        const N = [523, 659, 784, 1047, 1319, 1568, 2093], k = stufe >= 3 ? 7 : stufe === 2 ? 5 : 4;
        for (let i = 0; i < k; i++) ton(N[i], 0.16, "square", 0.07, i * 0.085);
        if (stufe >= 2) for (let i = 0; i < 3; i++) ton(N[k - 1], 0.25, "sawtooth", 0.05, k * 0.085 + i * 0.12);
      },
      boom: () => { ton(110, 0.6, "sawtooth", 0.2, 0, 40); ton(55, 0.8, "sine", 0.3, 0, 30); },
      punch: () => ton(880, 0.25, "square", 0.08, 0, 1760)
    };
  })();

  // Partikel (e⁻-Münzen, Konfetti, Funken) auf einer Leinwand über dem ganzen Bildschirm,
  // damit die Effekte über den Rand des Handys hinausfliegen. regen(el, stufe, dauer): el gibt die Stelle vor.
  const Welt = (function () {
    let cv = null, g = null, W = 0, Hh = 0, laeuft = false;
    const P = [], Q = [], FAR = ["#ffd54a", "#e5383b", "#25f4ee", "#fe2c55", "#00d632", "#ffffff", "#6b3fc4"];
    function groesse() { const dpr = Math.min(matchMedia("(pointer: coarse)").matches ? 1.25 : 2, devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function da() {
      if (cv && cv.isConnected) return;
      cv = document.createElement("canvas"); cv.className = "fx-welt"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
      g = cv.getContext("2d"); groesse(); addEventListener("resize", groesse);
    }
    const teil = (x, y, vx, vy) => { if (P.length > (matchMedia("(pointer: coarse)").matches ? 160 : 320)) return; // Obergrenze, damit Handys und iPads nicht abstürzen
 const r = Math.random(), typ = r < 0.45 ? "m" : r < 0.85 ? "k" : "f"; P.push({ x, y, vx, vy, typ, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: typ === "m" ? 9 + Math.random() * 6 : 4 + Math.random() * 5, c: FAR[(Math.random() * FAR.length) | 0] }); };
    function schleife() {
      let alt = performance.now();
      (function f(jetzt) {
        const dt = Math.min(2, (jetzt - alt) / 16.7); alt = jetzt;
        for (let i = Q.length - 1; i >= 0; i--) { // Quellen: Regen von oben und weitere Knalle
          const q = Q[i], lauf = jetzt - q.t0, r = q.el.isConnected ? q.el.getBoundingClientRect() : q.r; q.r = r;
          if (lauf > q.dauer) { Q.splice(i, 1); continue; }
          if (q.stufe >= 2 && Math.random() < 0.35 * q.stufe) teil(r.left - 80 + Math.random() * (r.width + 160), r.top - 20, (Math.random() - 0.5) * 2, 2 + Math.random() * 3);
          if (q.nach && lauf > q.nach) { q.knall(40 + q.stufe * 15); q.nach = q.nach * 2.2 < q.dauer ? q.nach * 2.2 : 0; }
        }
        g.clearRect(0, 0, W, Hh);
        for (let i = P.length - 1; i >= 0; i--) {
          const p = P[i]; p.vy += 0.28 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y > Hh + 30) { P.splice(i, 1); continue; }
          g.save(); g.translate(p.x, p.y);
          if (p.typ === "m") { const sx = Math.abs(Math.cos(p.rot)); g.scale(Math.max(0.15, sx), 1); g.fillStyle = "#ffd54a"; g.strokeStyle = "#111827"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); g.stroke(); if (sx > 0.5) { g.fillStyle = "#111827"; g.font = `900 ${p.s}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(window.EINH || "e⁻", 0, 1); } }
          else if (p.typ === "k") { g.rotate(p.rot); g.scale(1, Math.cos(p.rot * 2)); g.fillStyle = p.c; g.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); }
          else { g.rotate(p.rot); g.fillStyle = "#fff6c9"; g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? p.s * 0.35 : p.s * 1.4, a = (k * Math.PI) / 4; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); }
          g.restore();
        }
        if (P.length || Q.length) requestAnimationFrame(f); else { laeuft = false; g.clearRect(0, 0, W, Hh); }
      })(alt);
    }
    return function regen(el, stufe, dauer) {
      da();
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
      const knall = (n) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.8, v = 7 + Math.random() * (9 + stufe * 2.5); teil(cx, cy, Math.cos(a) * v, Math.sin(a) * v); } };
      knall([0, 60, 110, 160, 260][stufe] || 60);
      Q.push({ el, r, stufe, dauer, t0: performance.now(), nach: [0, 0, 600, 1200, 1800][stufe] || 0, knall });
      if (!laeuft) { laeuft = true; schleife(); }
    };
  })();
  const regen = Welt;

  // Mini-Slot: läuft Auto-Dreh (oder Freispiele) und man verlässt die App, dreht der Automat oben links klein weiter
  let MINI = null;
  function start(root, S, save) {
    if (MINI) { const m = MINI; MINI = null; return m.zurueck(root); } // App wieder geöffnet: denselben Automaten zurückholen
    const B = S.slot || (S.slot = {}); B.einsatz = B.einsatz || 1; Ton.stumm = B.stumm;
    const kopf = () => `<span class="sl-mz">${window.Teacher ? Teacher.svg(null, { kopf: 1 }) : "MZ"}</span>`;
    // Atome in Elementfarben: C dunkel, H blau, O rot; Indizes nehmen die Farbe des Atoms davor
    const farbig = (s) => { let k = "a-c"; return [...s].map((ch) => { if (ch === "C") k = "a-c"; else if (ch === "H") k = "a-h"; else if (ch === "O") k = "a-o"; else if (ch === "=" || ch === "–") return `<i class="a-b">${ch}</i>`; return `<i class="${k}">${ch}</i>`; }).join(""); };
    const zelle = (t) => SOLO && BILD[t] ? `<span class="sl-z frucht">${ico(t)}</span>` : t === STERN ? `<span class="sl-z stern"><b>⭐</b><small>BONUS</small></span>` : `<span class="sl-z${t === MZ ? " mz" : ""}">${t === MZ ? kopf() : `<span class="sl-t">${farbig(t)}</span>`}</span>`;
    B.xp = B.xp || 0; B.lvl = B.lvl || 1; B.design = B.design || "std";
    const streifen = (L) => { let h = ""; for (let i = 0; i < 12; i++) h += L.map(zelle).join(""); return h; };
    root.innerHTML = `<div class="sl"><div class="sl-kopf"><b>Atom-Slot</b><button class="sl-ton" aria-label="Ton an oder aus"></button><span class="sl-e" aria-live="polite"></span></div>
      <div class="sl-lvl"><b></b><span class="sl-bar"><i></i></span><small></small><button class="sl-design" aria-label="Automaten-Design wechseln" hidden>🎨</button><button class="sl-alle" aria-label="Alle Designs anschauen">👀</button></div>
      <div class="sl-auto"><span class="sl-serie" aria-live="polite" hidden></span><span class="sl-fs" aria-live="polite" hidden></span><div class="sl-lampen" aria-hidden="true">${"<i></i>".repeat(9)}</div>
        <div class="sl-walzen" aria-label="Walzen">${[REST, MITTE, REST].map((L, i) => `<div class="sl-w"><div class="sl-s" data-w="${i}">${streifen(L)}</div></div>`).join("")}<div class="sl-linie" aria-hidden="true"></div></div>
        <button class="sl-hebel" aria-label="Hebel ziehen"><span></span></button></div>
      <div class="sl-unten"><div class="sl-plan"></div>
        <div class="sl-einsatz" role="group" aria-label="Einsatz">${EINSATZ.map((n) => `<button data-n="${n}">${n} e⁻${n === 50 ? "<small>Risiko</small>" : ""}</button>`).join("")}<button class="sl-eigen" aria-label="Eigener Einsatz">✎</button></div>
        <div class="sl-zeile"><div class="sl-mod" aria-live="polite"><p class="sl-sag" hidden></p><div class="teacher-fig t-idle">${window.Teacher ? Teacher.svg() : ""}</div></div><button class="hy-cta sl-dreh">Drehen</button><button class="sl-autok" aria-pressed="false" aria-label="Automatisch drehen">AUTO<small>▶</small></button></div></div>
      <div class="sl-erg" role="status" hidden><div class="sl-mol"></div><b class="sl-name"></b><p class="sl-msg"></p></div>
      <div class="sl-pleite" hidden><h2>Zu wenig Elektronen</h2><p>${SOLO ? "Hol dir einen Kredit bei der Bank oder spiel die anderen Spiele." : "Verdien neue in Übungen, im Quiz oder in den Spielen auf dem Handy."}</p></div></div>`;
    let mini = null; // { wrap, … } solange der Automat oben links klein läuft
    const box = root.querySelector(".sl"), $ = (s) => box.querySelector(s), dreh = $(".sl-dreh"), erg = $(".sl-erg");
    const s = [0, 1, 2].map((i) => $(`[data-w="${i}"]`)), pos = [0, 0, 0];
    let laeuft = false, wurf = null, show = null, serie = 0, anzeige = null, demo = null, fs = null, warPleite = false, ZH = 76;
    const da = () => box.isConnected; // App noch offen? Sonst laufen keine Zeitgeber mehr weiter
    // Platz: Zellenhöhe so wählen, dass Knöpfe und Drehen-Knopf immer sichtbar bleiben
    function passen() {
      if (!da() || mini) return;
      const setze = (h) => { ZH = h; box.style.setProperty("--zh", h + "px"); };
      const GROSS = box.clientWidth > 900 ? 210 : box.clientWidth > 600 ? 175 : 108; // Tablet: größere Walzen
      setze(GROSS);
      // gebraucht = Oberkante bis Unterkante des Drehen-Knopfs (absolut liegende Effekte zählen nicht mit)
      // Tablet quer: Bedienfeld steht neben dem Automaten und zählt dann nicht zur Höhe
      const au = $(".sl-auto").getBoundingClientRect(), un = $(".sl-unten").getBoundingClientRect(), daneben = un.left >= au.right - 4;
      const h = (q) => $(q).getBoundingClientRect().height, frei = box.clientHeight - (h(".sl-kopf") + h(".sl-lvl") + h(".sl-auto") + (daneben ? 0 : h(".sl-unten")) + (box.clientWidth > 600 ? 90 : 44));
      if (frei < 0) setze(Math.max(44, GROSS - Math.ceil(-frei / 3)));
      [0, 1, 2].forEach((i) => { s[i].style.transition = "none"; s[i].style.transform = `translateY(${-(((i === 1 ? MITTE : REST).length * 9 + pos[i]) * ZH - ZH)}px)`; });
    }
    const ro = window.ResizeObserver ? new ResizeObserver(() => { if (!da()) return ro.disconnect(); if (!laeuft && !mini) passen(); }) : null;
    // Skin von Herr Mertz: Moderator und Köpfe auf den Walzen ziehen ihn mit an
    const skinNeu = () => {
      if (!da()) return removeEventListener("skin", skinNeu);
      if (!window.Teacher) return;
      $(".sl-mod .teacher-fig").innerHTML = Teacher.svg();
      box.querySelectorAll(".sl-mz").forEach((k) => (k.innerHTML = Teacher.svg(null, { kopf: 1 })));
    };
    addEventListener("skin", skinNeu);
    // ---------- Herr Mertz kommentiert ----------
    let sagT = 0;
    const fokus = (el) => { if (!mini && el) el.focus({ preventScroll: true }); };
    const zufall = (a) => a[Math.floor(Math.random() * a.length)];
    // Effekte rund um Herr Mertz: Herzen, Sterne, Münzen, Regenwolke, Blitze, Schweiß, Noten, Fragezeichen
    const FX = { herzen: ["💖", "💗", "💕"], sterne: ["✨", "⭐", "🌟"], geld: ["e⁻"], blitz: ["⚡"], schweiss: ["💦"], noten: ["🎵", "🎶"], frage: ["❓", "❔"], feuer: ["🔥"], party: ["🎉", "🎊", "✨"] };
    function mertzFx(typ, n) {
      if (!da() || CALM() || mini) return;
      const m = $(".sl-mod"), r0 = m.getBoundingClientRect(), b0 = box.getBoundingClientRect(), cx = r0.left - b0.left + r0.width / 2, cy = r0.top - b0.top + r0.height * 0.25;
      if (typ === "wolke") { // Regenwolke über dem Kopf
        const w = fx("sl-wolke", cx, cy - 22, "☁️"); w.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.15 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2200, fill: "forwards" }).onfinish = () => w.remove();
        for (let i = 0; i < 10; i++) { const d = fx("sl-tropfen", cx - 14 + Math.random() * 28, cy - 12); d.animate([{ transform: "translateY(0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateY(42px)", opacity: 0 }], { duration: 500, delay: 200 + i * 170, easing: "ease-in", fill: "both" }).onfinish = () => d.remove(); }
        return;
      }
      if (typ === "ring") { const g = fx("sl-mglow", cx, cy + r0.height * 0.25); g.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => g.remove(); return; }
      const L = FX[typ] || FX.sterne;
      for (let i = 0; i < (n || 8); i++) {
        const z = L[i % L.length], d = fx("sl-mfx" + (typ === "geld" ? " geld" : ""), cx, cy, z), a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 40 + Math.random() * 60;
        d.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: `translate(calc(-50% + ${Math.cos(a) * v * 0.5}px), calc(-50% + ${Math.sin(a) * v * 0.5}px)) scale(1.2)`, opacity: 1, offset: 0.3 }, { transform: `translate(calc(-50% + ${Math.cos(a) * v}px), calc(-50% + ${Math.sin(a) * v - 30}px)) scale(.8) rotate(${(Math.random() - 0.5) * 60}deg)`, opacity: 0 }], { duration: 1000 + Math.random() * 500, delay: i * 60, easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" }).onfinish = () => d.remove();
      }
    }
    const POSE_FX = { love: "herzen", jubel: "sterne", dance: "noten", staunen: "frage", zittern: "schweiss", sad: "wolke", shake: "wolke" };
    function mertz(art, pose, ms) {
      if (!da()) return;
      if (POSE_FX[pose] && (pose !== "shake" || Math.random() < 0.5)) mertzFx(POSE_FX[pose]);
      const fig = $(".sl-mod .teacher-fig"), p = $(".sl-sag");
      p.textContent = Array.isArray(art) ? zufall(art) : SPRUCH[art] ? zufall(SPRUCH[art]) : art; p.hidden = false;
      fig.className = "teacher-fig t-idle"; void fig.offsetWidth; fig.className = "teacher-fig t-" + (pose || "nod");
      if (!CALM()) p.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "ease-out" });
      clearTimeout(sagT); sagT = setTimeout(() => { p.hidden = true; fig.className = "teacher-fig t-idle"; }, ms || 2600);
    }
    // ---------- Level ----------
    const designs = () => DESIGNS.filter(([, , l]) => B.lvl >= l);
    function levelZeigen() {
      const need = XP_FUER(B.lvl);
      $(".sl-lvl b").textContent = "Lv " + B.lvl; $(".sl-lvl small").textContent = `${B.xp}/${need} XP`; $(".sl-bar i").style.width = Math.min(100, (B.xp / need) * 100) + "%";
      $(".sl-design").hidden = designs().length < 2;
      const zeigD = ansicht || B.design;
      DESIGNS.forEach(([d]) => box.classList.toggle("design-" + d, d === zeigD && d !== "std"));
      objekteSetzen();
    }
    // Objekte zum Design: Walzen-Streifen und Gewinntabelle neu zeichnen (nur wenn gerade nicht gedreht wird)
    let packFuer = null, ansicht = null; // ansicht: Design, das gerade nur zur Vorschau gezeigt wird
    // „Alle Designs anschauen“: Vorschau-Leiste mit Pfeilen, auch für noch gesperrte Designs
    function vorschau(i) {
      if (laeuft || show || fs) return;
      if (auto) autoSetzen(false);
      const n = DESIGNS.length; i = ((i % n) + n) % n;
      const [id, name, lv] = DESIGNS[i], frei = B.lvl >= lv;
      ansicht = id; box.classList.add("vorschau"); levelZeigen(); zeig();
      let bar = $(".sl-vbar");
      if (!bar) { bar = document.createElement("div"); bar.className = "sl-vbar"; bar.setAttribute("role", "dialog"); bar.setAttribute("aria-label", "Designs anschauen"); box.appendChild(bar); }
      bar.innerHTML = `<button class="vb-pf" data-d="-1" aria-label="Vorheriges Design">◀</button>
        <div class="vb-mitte"><small>DESIGN ${i + 1}/${n}</small><b>${name}</b><em class="${frei ? "frei" : "zu"}">${frei ? (B.design === id ? "✓ Aktiv" : "✓ Freigeschaltet") : `🔒 ab Level ${lv}`}</em></div>
        <button class="vb-pf" data-d="1" aria-label="Nächstes Design">▶</button>
        <div class="vb-k">${frei && B.design !== id ? `<button class="vb-nimm">Benutzen</button>` : ""}<button class="vb-zu">Fertig</button></div>`;
      bar.querySelectorAll(".vb-pf").forEach((b) => (b.onclick = () => vorschau(i + +b.dataset.d)));
      const nimm = bar.querySelector(".vb-nimm"); if (nimm) nimm.onclick = () => { B.design = id; save(); vorschau(i); mertz(`${name}! Schick.`, "jubel", 1800); };
      bar.querySelector(".vb-zu").onclick = vorschauEnde;
      if (!CALM()) bar.querySelector(".vb-mitte").animate([{ transform: "scale(.85)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.2,1.5,.4,1)" });
    }
    function vorschauEnde() {
      ansicht = null; box.classList.remove("vorschau"); const bar = $(".sl-vbar"); if (bar) bar.remove();
      levelZeigen(); zeig(); fokus(dreh);
    }
    function objekteSetzen() {
      if (!SOLO) return;
      const dd = ansicht || B.design, ziel = PACKS[dd] ? dd : "std";
      if (ziel === packFuer) return;
      if (laeuft) return setTimeout(objekteSetzen, 400);
      packFuer = ziel; PACK = PACKS[ziel] || null;
      s.forEach((x, i) => (x.innerHTML = streifen(i === 1 ? MITTE : REST)));
      try { plan(); } catch (e) {}
    }
    function xpPlus() {
      if (demo) return;
      B.xp += 5 + Math.round(B.einsatz / 2);
      let auf = false;
      while (B.xp >= XP_FUER(B.lvl)) { B.xp -= XP_FUER(B.lvl); B.lvl++; auf = true; }
      levelZeigen(); save();
      if (!auf) return;
      const neu = DESIGNS.find(([, , l]) => l === B.lvl);
      B.rad = (B.rad || 0) + 1; // Glücksrad + Level-Freispiele warten, bis die Runde fertig ist
      if (neu) B.design = neu[0];
      save(); levelZeigen();
      banner(`LEVEL ${B.lvl}!`, `Glücksrad + ${LVL_FS} Freispiele!${neu ? ` · Neues Design: ${neu[1]}` : ""}`, "lvl", 2400);
      setTimeout(() => { mertz(`Level ${B.lvl}! Stark.`, "jubel"); mertzFx("ring"); }, 300);
      if (!CALM() && !mini) { regen($(".sl-lvl"), 1, 600); $(".sl-lvl").animate([{ transform: "scale(1.15)" }, { transform: "none" }], { duration: 500, easing: "cubic-bezier(.2,1.8,.4,1)" }); }
    }
    $(".sl-alle").onclick = () => (ansicht ? vorschauEnde() : vorschau(Math.max(0, DESIGNS.findIndex(([d]) => d === B.design))));
    $(".sl-design").onclick = () => { const L = designs().map(([d]) => d); B.design = L[(L.indexOf(B.design) + 1) % L.length]; save(); levelZeigen(); };
    // Banner mitten über dem Automaten (Level-Up, Freispiele)
    function banner(titel, sub, cls, ms) {
      const d = document.createElement("div"); d.className = "sl-banner " + (cls || "");
      d.innerHTML = `<b>${titel}</b><small>${sub || ""}</small>`; box.appendChild(d);
      if (!CALM()) d.animate([{ transform: "translate(-50%,-50%) scale(.2) rotate(-12deg)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.15) rotate(3deg)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.85 }, { transform: "translate(-50%,-50%) scale(1.3)", opacity: 0 }], { duration: ms || 2200, easing: "ease-out", fill: "forwards" });
      setTimeout(() => d.remove(), ms || 2200);
    }
    // ---------- Freispiele ----------
    function fsZeigen() { const el = $(".sl-fs"); el.hidden = !fs; box.classList.toggle("freispiel", !!fs); if (fs) { const n = (fs.start || FREI) + fs.extra; el.innerHTML = `⭐ FREISPIEL <b>${n - fs.rest}/${n}</b> · ×2`; } }
    function bonusStart() { OV.bonus();
      if (!da()) return;
      if (fs) { fs.rest += FREI; fs.extra += FREI; banner(`+${FREI} FREISPIELE!`, "Noch mehr Bonus!", "bonus", 2000); mertz("Noch mehr Freispiele!", "jubel", 2200); fsZeigen(); setTimeout(naechste, 2100); return; }
      fs = { rest: FREI, start: FREI, extra: 0, gesamt: 0 }; fsZeigen(); box.classList.add("regen");
      banner(`${FREI} FREISPIELE!`, "Alle Gewinne ×2", "bonus", 2400); mertz("bonus", "dance", 2800); mertzFx("party", 14); mertzFx("ring");
      Ton.gewinn(3); if (!CALM() && !mini) regen(box, 2, 1500);
      if (window.HandyFX && !mini) HandyFX.aura("#a259ff", 2400, true);
      setTimeout(() => { if (!da()) return; box.classList.remove("regen"); naechste(); }, 2500);
    }
    function bonusEnde() {
      if (!fs || !da()) return;
      const g = fs.gesamt; fs = null; fsZeigen();
      banner("BONUS VORBEI", `+${g} e⁻ aus den Freispielen`, "bonus", 2800);
      mertz(g > 0 ? `${g} e⁻ im Bonus – stark!` : "Kein Glück im Bonus …", g > 0 ? "love" : "sad", 3000);
      if (g > 0 && !CALM() && !mini) regen(box, 1, 800);
      zeig(); setTimeout(naechste, 3000);
    }
    // ---------- Glücksrad beim Level-Up ----------
    // Preise wachsen mit dem Level. Danach starten die Level-Freispiele (plus Freispiele vom Rad).
    function radPreise() {
      const L = B.lvl;
      return [
        { t: `${30 * L}`, e: 1, n: 30 * L, w: 20, f: "#ffd54a" }, { t: "+5", fs: 5, w: 15, f: "#a259ff" },
        { t: `${60 * L}`, e: 1, n: 60 * L, w: 12, f: "#2fbf6b" }, { t: "+3", fs: 3, w: 15, f: "#4fb3ff" },
        { t: `${20 * L}`, e: 1, n: 20 * L, w: 20, f: "#ff8a1f" }, { t: "+10", fs: 10, w: 6, f: "#ff4d6d" },
        { t: `${40 * L}`, e: 1, n: 40 * L, w: 10, f: "#2fbf6b" }, { t: "JACKPOT", e: 1, n: 250 * L, w: 2, f: "#111827", jp: 1 }
      ];
    }
    function gluecksrad(testIdx) {
      if (!da() || laeuft || show || fs || mini || box.querySelector(".sl-rad")) return;
      const P = radPreise(), N = P.length, SEG = 360 / N;
      const ov = document.createElement("div"); ov.className = "sl-rad"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Glücksrad");
      const pt = (r, a) => [100 + r * Math.sin((a * Math.PI) / 180), 100 - r * Math.cos((a * Math.PI) / 180)];
      const stuecke = P.map((p, i) => {
        const a0 = i * SEG - SEG / 2, a1 = a0 + SEG, [x0, y0] = pt(94, a0), [x1, y1] = pt(94, a1), [tx, ty] = pt(62, i * SEG);
        return `<path d="M100 100 L${x0} ${y0} A94 94 0 0 1 ${x1} ${y1}Z" fill="${p.f}" stroke="#111827" stroke-width="2.5"/>
          <g transform="rotate(${i * SEG} ${tx} ${ty})"><text x="${tx}" y="${ty - 5}" class="rad-t${p.jp ? " jp" : ""}">${p.t}</text><text x="${tx}" y="${ty + 11}" class="rad-u">${p.fs ? "FREISPIELE" : p.jp ? `${p.n}` : "e⁻"}</text></g>`;
      }).join("");
      const lampen = Array.from({ length: 24 }, (_, k) => { const [x, y] = pt(97, k * 15); return `<circle cx="${x}" cy="${y}" r="3" class="rad-l" style="--k:${k % 3}"/>`; }).join("");
      ov.innerHTML = `<div class="rad-karte"><b class="rad-titel">LEVEL ${B.lvl}</b><small>Dreh am Glücksrad! Danach: ${LVL_FS} Freispiele</small>
        <div class="rad-box"><svg viewBox="0 0 200 200" class="rad-svg" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#ffd54a" stroke="#111827" stroke-width="3"/><g class="rad-dreh">${stuecke}</g>${lampen}<circle cx="100" cy="100" r="18" fill="#fff" stroke="#111827" stroke-width="3"/></svg>
          <span class="rad-mz">${window.Teacher ? Teacher.svg(null, { kopf: 1 }) : ""}</span><i class="rad-zeiger" aria-hidden="true"></i></div>
        <p class="rad-erg" aria-live="polite"></p><button class="hy-cta rad-los">DREHEN!</button></div>`;
      box.appendChild(ov); fokus(ov.querySelector(".rad-los"));
      mertz("Glücksrad! Dreh!", "jubel", 2200); Ton.gewinn(1);
      let gedreht = false;
      const los = () => {
        if (gedreht || !da()) return; gedreht = true;
        const knopf = ov.querySelector(".rad-los"); knopf.disabled = true; knopf.textContent = "…";
        let z = Math.random() * P.reduce((a, p) => a + p.w, 0), idx = 0;
        for (; idx < N - 1; idx++) { if ((z -= P[idx].w) < 0) break; }
        if (typeof testIdx === "number") idx = testIdx;
        const p = P[idx], ende = 360 * 6 + (360 - idx * SEG) + (Math.random() - 0.5) * SEG * 0.6, dauer = CALM() ? 300 : 5200;
        const rad = ov.querySelector(".rad-dreh");
        rad.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${ende}deg)` }], { duration: dauer, easing: "cubic-bezier(.12,.7,.15,1)", fill: "forwards" });
        ov.classList.add("dreht"); OV.start();
        // Klicken an jedem Feld, immer langsamer
        if (!CALM()) { let tt = 0, d = 45; const klack = () => { if (!da() || tt > dauer - 250) return; Ton.tick(); tt += d; d *= 1.075; setTimeout(klack, d); }; klack(); }
        setTimeout(() => {
          if (!da()) return;
          ov.classList.remove("dreht"); ov.classList.add("fertig");
          B.rad = Math.max(0, (B.rad || 1) - 1); save();
          const erg = ov.querySelector(".rad-erg");
          let fsN = LVL_FS;
          if (p.fs) { fsN += p.fs; erg.innerHTML = `<b>+${p.fs} FREISPIELE!</b> Zusammen ${fsN} Freispiele`; }
          else { Wallet.add(p.n, `Atom-Slot: Glücksrad Level ${B.lvl}`); erg.innerHTML = `<b>${p.jp ? "JACKPOT! " : ""}+${p.n} e⁻</b> und ${fsN} Freispiele`; }
          Ton.gewinn(p.jp ? 3 : 2); OV.gewinn(p.jp ? 4 : 2); mertz(p.jp ? "JACKPOT am Rad!" : "Sauber gedreht!", p.jp ? "dance" : "jubel", 2400);
          knopf.disabled = false; knopf.textContent = `${fsN} FREISPIELE STARTEN`;
          const weiter = () => { if (!ov.isConnected) return; ov.remove(); freispieleStart(fsN); };
          knopf.onclick = weiter; setTimeout(weiter, auto ? 2600 : 6000);
        }, dauer + 100);
      };
      ov.querySelector(".rad-los").onclick = los;
      if (auto) setTimeout(los, 1800); // bei Auto-Dreh dreht das Rad von selbst
      if (!CALM()) ov.querySelector(".rad-karte").animate([{ transform: "scale(.3) rotate(-10deg)", opacity: 0 }, { transform: "scale(1.06) rotate(2deg)", opacity: 1, offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,1.3,.4,1)" });
    }
    function freispieleStart(n) {
      if (!da()) return;
      if (fs) { fs.rest += n; fs.extra += n; fsZeigen(); return; }
      fs = { rest: n, start: n, extra: 0, gesamt: 0 }; fsZeigen();
      banner(`${n} FREISPIELE!`, "Level-Bonus · Alle Gewinne ×2", "bonus", 2200); OV.bonus();
      setTimeout(() => { if (da()) naechste(); }, 2300);
    }
    // nach jeder Runde: im Bonus automatisch weiterdrehen
    // Auto-Dreh: dreht nach jeder Runde von selbst weiter, bis man STOP drückt oder die Elektronen nicht reichen
    let auto = false;
    function autoSetzen(an) {
      auto = an; const k = $(".sl-autok");
      k.classList.toggle("an", auto); k.setAttribute("aria-pressed", auto); k.innerHTML = auto ? "STOP<small>■</small>" : "AUTO<small>▶</small>";
      box.classList.toggle("auto", auto); zeig();
      if (auto) { mertz("Auto-Dreh an!", "kurbel", 1500); if (!laeuft && !show && !fs) setTimeout(() => auto && !laeuft && !show && da() && drehen(), 300); }
    }
    function naechste() {
      if (demo || !da()) return;
      if (B.rad > 0 && !fs && !laeuft && !show && !mini && !box.querySelector(".sl-rad")) return setTimeout(gluecksrad, 700);
      if (fs) {
        if (fs.rest <= 0) return setTimeout(bonusEnde, 700);
        return setTimeout(() => { if (fs && !laeuft && !show && da()) drehen(); }, 1000);
      }
      if (!auto) return;
      setTimeout(() => {
        if (!auto || laeuft || show || fs || !da()) return;
        if (Wallet.e() < B.einsatz) { autoSetzen(false); mertz("Auto-Dreh gestoppt: zu wenig Elektronen.", "sad", 3000); return; }
        drehen();
      }, 900);
    }
    // Eigener Einsatz: Gewinnfaktoren wie bei der nächstkleineren Stufe (1/5 viel, 10 mittel, ab 50 wenig)
    const stufeVon = (e) => (e >= 50 ? 50 : e >= 10 ? 10 : e >= 5 ? 5 : 1);
    const Tb = () => TABELLE[stufeVon(B.einsatz)];
    const plan = () => { const x = Tb(); $(".sl-plan").innerHTML = `${SOLO ? `<span data-k="alkohol">${ico("CH–OH", "pi")} ×0</span><span data-k="aldehyd">${ico("H", "pi")}${ico("C=O", "pi")} ×${zahl(x.Aldehyd)}</span><span data-k="keton">${ico("C=O", "pi")} ×${zahl(x.Keton)}</span><span data-k="aceton">${ico("CH₃", "pi")}${ico("C=O", "pi")}${ico("CH₃", "pi")} ×${x.Aceton}</span>` : `<span data-k="alkohol">Alkohol ×0</span><span data-k="aldehyd">Aldehyd ×${zahl(x.Aldehyd)}</span><span data-k="keton">Keton ×${zahl(x.Keton)}</span><span data-k="aceton">Aceton ×${x.Aceton}</span>`}<span data-k="mz1">1× ${kopf()} ×0</span><span data-k="mz2">2× ${kopf()} ×${x.MZ2}</span><span data-k="mz3">3× ${kopf()} ×${x.MZ3} + Skin</span>`; $(".sl-plan").dataset.einsatz = B.einsatz; };
    B.einsatz = Math.max(1, Math.floor(+B.einsatz) || 1);
    const zeig = () => {
      if (!box.isConnected) return removeEventListener("elektronen", zeig); // App schon zu: nichts mehr anfassen
      if ($(".sl-plan").dataset.einsatz != B.einsatz) plan();
      if (anzeige == null) $(".sl-e").textContent = Wallet.e() + " e⁻";
      $(".sl-ton").textContent = Ton.stumm ? "🔇" : "🔊";
      box.querySelectorAll("[data-n]").forEach((b) => { b.classList.toggle("an", +b.dataset.n === B.einsatz); b.disabled = laeuft; });
      const eg = $(".sl-eigen"), eigen = !EINSATZ.includes(B.einsatz);
      eg.classList.toggle("an", eigen); eg.textContent = eigen ? (B.einsatz >= 10000 ? Math.round(B.einsatz / 1000) + "k" : B.einsatz) + " ✎" : "✎"; eg.disabled = laeuft || !!fs;
      dreh.textContent = ansicht ? "Vorschau" : fs ? `Freispiel läuft …` : auto ? `Auto läuft …` : `Drehen · ${B.einsatz} e⁻`; dreh.disabled = !!ansicht || laeuft || !!fs || auto || Wallet.e() < B.einsatz;
      $(".sl-autok").disabled = !!ansicht;
      if (fs) box.querySelectorAll("[data-n]").forEach((b) => (b.disabled = true));
      const pleite = !laeuft && !show && !fs && Wallet.e() < EINSATZ[0];
      $(".sl-pleite").hidden = !pleite;
      if (pleite && !warPleite) mertz("pleite", "sad", 3500); warPleite = pleite;
    };
    addEventListener("elektronen", zeig);
    box.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { B.einsatz = +b.dataset.n; save(); zeig(); }));
    $(".sl-eigen").onclick = () => eingabe({ titel: "Eigener Einsatz", wert: B.einsatz, max: Wallet.e(), ok: (n) => { B.einsatz = n; save(); zeig(); } }, box);
    $(".sl-ton").onclick = () => { Ton.stumm = B.stumm = !Ton.stumm; save(); zeig(); };
    function setz(i, idx, dauer) { // Walze i bleibt auf Feld idx stehen (Mitte des Fensters)
      const L = i === 1 ? MITTE : REST, n = L.length, ziel = (n * 9 + idx) * ZH - ZH;
      s[i].style.transition = dauer ? `transform ${dauer}ms cubic-bezier(.2,.75,.25,1.04)` : "none";
      s[i].style.transform = `translateY(${-ziel}px)`; pos[i] = idx;
    }
    // kleine Effekte (alle nur, wenn keine reduzierte Bewegung gewünscht ist)
    const fx = (cls, x, y, txt) => { const d = document.createElement("i"); d.className = cls; d.style.left = x + "px"; d.style.top = y + "px"; if (txt) d.textContent = txt; box.appendChild(d); return d; };
    // ---------- ÜBERLADEN: Effekte ohne Ende (Hintergrund, Laufschrift, Knalle, Emoji-Regen) ----------
    // Alles läuft über eine Obergrenze an gleichzeitigen Teilchen, damit nichts abstürzt; aus bei „Bewegung reduzieren“ und im Mini-Slot.
    const OV = (() => {
      const lagen = document.createElement("div"); lagen.className = "sl-ov"; lagen.setAttribute("aria-hidden", "true");
      lagen.innerHTML = `<i class="ov-szene"></i><i class="ov-strahl"></i><i class="ov-strahl b"></i><i class="ov-puls"></i><i class="ov-spot"></i><i class="ov-spot b"></i><i class="ov-vign"></i>${Array.from({ length: 18 }, (_, k) => `<b style="--x:${(k * 37) % 100}%;--y:${(k * 53) % 100}%;--d:${(k % 6) * 0.7}s;--s:${0.6 + (k % 4) * 0.35}"></b>`).join("")}`;
      box.prepend(lagen);
      const blitzEl = document.createElement("i"); blitzEl.className = "ov-blitz"; blitzEl.setAttribute("aria-hidden", "true"); box.appendChild(blitzEl);
      const TXT = ["★ MEGA JACKPOT ★", "FREISPIELE ×2", "HEUTE HEISS 🔥", "3× MERTZ = ×200", "💰💰💰", "LUCKY DAY", "BONUS · BONUS · BONUS", "DREH DREH DREH"];
      const ticker = document.createElement("div"); ticker.className = "sl-ticker"; ticker.setAttribute("aria-hidden", "true");
      const tickerText = (extra) => { ticker.innerHTML = `<span>${((extra ? [extra, extra] : []).concat(D_TXT[B.design] || [], TXT).join("  ✦  ") + "  ✦  ").repeat(3)}</span>`; };
      tickerText(); $(".sl-auto").prepend(ticker);
      const aus = () => CALM() || !!mini || !da();
      // Touch-Geräte (iPad, Handy) bekommen weniger Teilchen; wird es ruckelig, schaltet der Leistungswächter auf Sparmodus
      const TOUCH = matchMedia("(pointer: coarse)").matches;
      let n = 0, MAX = TOUCH ? 110 : 220, Q = TOUCH ? 0.5 : 1, spar = false;
      const anz = (x) => Math.max(1, Math.round(x * Q));
      function sparen() { if (spar) return; spar = true; MAX = 45; Q = 0.25; box.classList.add("ov-spar"); }
      function waechter(ms) { // misst die Bildrate eine Weile; viele langsame Bilder = Sparmodus
        if (spar) return; let alt = performance.now(), lahm = 0; const ende = alt + ms;
        (function f(jetzt) { if (lahm >= 6) return sparen(); if (jetzt - alt > 400) lahm += 3; else if (jetzt - alt > 60) lahm++; alt = jetzt; if (jetzt < ende && da()) requestAnimationFrame(f); })(alt);
      }
      const ZUF = (a) => a[Math.floor(Math.random() * a.length)];
      const FARBEN = ["#ffd54a", "#ff4d6d", "#4fb3ff", "#2fbf6b", "#a259ff", "#ff8a1f", "#fff"];
      function teil(cls, x, y, inhalt, frames, opt) {
        if (n >= MAX || aus()) return null;
        const d = document.createElement("i"); d.className = "ov-t " + cls; d.style.left = x + "px"; d.style.top = y + "px";
        if (inhalt) d.textContent = inhalt; box.appendChild(d); n++;
        const a = d.animate(frames, Object.assign({ duration: 900, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }, opt));
        a.onfinish = a.oncancel = () => { d.remove(); n--; };
        return d;
      }
      function knall(x, y, anzahl, groesse) {
        const g = groesse || 1;
        for (let k = 0; k < 3; k++) { const d = teil("ov-ring", x, y, "", [{ transform: "translate(-50%,-50%) scale(.1)", opacity: 1 }, { transform: `translate(-50%,-50%) scale(${(2 + k * 1.4) * g})`, opacity: 0 }], { duration: 600 + k * 180, delay: k * 70 }); if (d) d.style.borderColor = ZUF(FARBEN); }
        for (let k = 0; k < anzahl; k++) {
          const w = Math.random() * Math.PI * 2, v = (50 + Math.random() * 110) * g, d = teil("ov-funke", x, y, "", [{ transform: "translate(-50%,-50%) scale(1.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(w) * v}px), calc(-50% + ${Math.sin(w) * v + 30}px)) scale(0)`, opacity: 0 }], { duration: 600 + Math.random() * 500 });
          if (d) d.style.background = ZUF(FARBEN);
        }
      }
      function wort(x, y, txt, gross) {
        const d = teil("ov-wort" + (gross ? " gross" : ""), x, y, txt, [{ transform: "translate(-50%,-50%) scale(.2) rotate(-20deg)", opacity: 0 }, { transform: "translate(-50%,-60%) scale(1.25) rotate(6deg)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,-70%) scale(1) rotate(-3deg)", opacity: 1, offset: 0.7 }, { transform: "translate(-50%,-110%) scale(.8)", opacity: 0 }], { duration: gross ? 1600 : 900 });
        if (d) d.style.color = ZUF(FARBEN);
      }
      function regen(anzahl, emojis) {
        const W = box.clientWidth, H = box.clientHeight;
        for (let k = 0; k < anzahl; k++) {
          const x = Math.random() * W, dauer = 1400 + Math.random() * 1600, dreh = (Math.random() - 0.5) * 720;
          teil("ov-emoji", x, -40, ZUF(emojis), [{ transform: "translate(-50%,0) rotate(0)", opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 120}px), ${H + 80}px) rotate(${dreh}deg)`, opacity: 1 }], { duration: dauer, delay: Math.random() * 900, easing: "cubic-bezier(.4,.1,.8,.6)" });
        }
      }
      function blitz(farbe, staerke) { if (aus()) return; blitzEl.style.background = farbe; blitzEl.animate([{ opacity: staerke }, { opacity: 0 }], { duration: 420, easing: "ease-out" }); }
      function kick(px) { if (aus()) return; box.animate([{ transform: "none" }, { transform: `translate(${(Math.random() - 0.5) * px}px, ${px * 0.7}px)` }, { transform: `translate(${(Math.random() - 0.5) * px}px, ${-px * 0.4}px)` }, { transform: "none" }], { duration: 260 }); }
      function feuerwerk(dauer) {
        const ende = Date.now() + dauer;
        (function eins() { if (Date.now() > ende || aus()) return; knall(Math.random() * box.clientWidth, Math.random() * box.clientHeight * 0.6 + 20, anz(22), 1.2); setTimeout(eins, (spar ? 500 : TOUCH ? 330 : 220) + Math.random() * 200); })();
      }
      const WOERTER = ["BAM!", "ZACK!", "BOOM!", "KLONK!", "WUMMS!", "POW!", "KRACH!", "PENG!"];
      // Geldkanonen: aus beiden unteren Ecken fliegen Geld und Emojis im Bogen nach oben
      function kanonen(anzahl, emojis) {
        const W = box.clientWidth, H = box.clientHeight;
        for (let k = 0; k < anzahl; k++) {
          const links = k % 2 === 0, x0 = links ? 10 : W - 10, vx = (links ? 1 : -1) * (W * (0.25 + Math.random() * 0.5)), hoch = H * (0.45 + Math.random() * 0.45);
          teil("ov-emoji", x0, H - 10, ZUF(emojis), [{ transform: "translate(-50%,0) scale(.6) rotate(0)", opacity: 1 }, { transform: `translate(calc(-50% + ${vx * 0.5}px), ${-hoch}px) scale(1.3) rotate(${(Math.random() - 0.5) * 360}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(calc(-50% + ${vx}px), ${-hoch * 0.2}px) scale(1) rotate(${(Math.random() - 0.5) * 720}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, delay: Math.floor(k / 2) * 45, easing: "linear" });
        }
      }
      // Sternschnuppe quer über den Hintergrund
      function schnuppe() {
        const W = box.clientWidth, y = Math.random() * box.clientHeight * 0.5;
        teil("ov-schnuppe", -60, y, "", [{ transform: "translateX(0) rotate(12deg)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translateX(${W + 160}px) rotate(12deg)`, opacity: 0 }], { duration: 900, easing: "ease-in" });
      }
      // Funken sprühen aus dem Automaten-Rand, solange gedreht wird
      let spruehT = 0;
      function spruehen() {
        clearInterval(spruehT);
        spruehT = setInterval(() => {
          if (!box.classList.contains("dreht") || aus()) return clearInterval(spruehT);
          const a = $(".sl-auto").getBoundingClientRect(), bb = box.getBoundingClientRect(), seite = Math.random() < 0.5;
          const x = (seite ? a.left : a.right) - bb.left, y = a.top - bb.top + Math.random() * a.height, w = (seite ? Math.PI : 0) + (Math.random() - 0.5) * 1.2, v = 40 + Math.random() * 70;
          const d = teil("ov-funke", x, y, "", [{ transform: "translate(-50%,-50%) scale(1.2)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(w) * v}px), calc(-50% + ${Math.sin(w) * v + 40}px)) scale(0)`, opacity: 0 }], { duration: 650 });
          if (d) d.style.background = ZUF(FARBEN);
        }, spar ? 400 : TOUCH ? 110 : 55);
      }
      // Zwischendurch passiert immer etwas: Sternschnuppe, Blitz, aufsteigendes Geld
      const hype = setInterval(() => {
        if (!da()) return clearInterval(hype);
        if (aus() || laeuft || show) return;
        const z = Math.random();
        if (z < 0.4) schnuppe();
        else if (z < 0.6) { blitz(ZUF(FARBEN), 0.1); }
        else if (z < 0.85) { const W = box.clientWidth, H = box.clientHeight; for (let k = 0; k < 4; k++) teil("ov-emoji klein", Math.random() * W, H, ZUF(["💰", "✨", "💵", "⭐"]), [{ transform: "translate(-50%,0)", opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: `translate(-50%,${-H * 0.7}px)`, opacity: 0 }], { duration: 2600, delay: k * 200, easing: "ease-out" }); }
        else wort(box.clientWidth * (0.25 + Math.random() * 0.5), box.clientHeight * 0.2, ZUF(["HOT!", "LUCKY!", "DREH!", "JETZT!", "🔥🔥🔥"]));
      }, 2600);
      // Tippen irgendwo im Slot: Glitzer
      box.addEventListener("pointerdown", (e) => { if (aus()) return; const b = box.getBoundingClientRect(); knall(e.clientX - b.left, e.clientY - b.top, 8, 0.45); });
      const api = {
        start() {
          if (aus()) return; waechter(1500); blitz("#fff", 0.3); kick(8); tickerText(ZUF(["DREH!", "LOS GEHT'S!", "KOMM SCHON!", "JETZT!"])); spruehen();
          const [x, y] = mitte($(".sl-walzen")); knall(x, y, 10, 1.4);
          $(".sl-auto").animate([{ scale: "1" }, { scale: "1.04" }, { scale: ".98" }, { scale: "1" }], { duration: 420, composite: "add" });
        },
        stopp(i) {
          if (aus()) return;
          const w = s[i].parentNode, [x, y] = mitte(w);
          knall(x, y, anz(22), 1 + i * 0.15); kick(6 + i * 4); blitz(ZUF(FARBEN), 0.18);
          for (let k = 0; k < 2; k++) setTimeout(() => knall(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 120, 8, 0.6), 80 + k * 90);
          w.classList.remove("ov-stopp"); void w.offsetWidth; w.classList.add("ov-stopp");
          if (Math.random() < 0.55) wort(x, y - 30, ZUF(WOERTER));
        },
        gewinn(stufe) {
          if (aus()) return;
          const st = Math.max(1, stufe), [x, y] = mitte($(".sl-walzen"));
          blitz("#fff", 0.45 + st * 0.1); kick(8 + st * 4);
          for (let k = 0; k < st + 1; k++) setTimeout(() => knall(x + (Math.random() - 0.5) * 160, y + (Math.random() - 0.5) * 100, 26, 1 + st * 0.2), k * 160);
          kanonen(anz(18 + st * 12), stufe >= 4 ? ["💎", "👑", "💰", "💵"] : ["💰", "💵", "🪙", "⭐"]);
          box.querySelectorAll(".sl-z.hit").forEach((z, k) => setTimeout(() => { if (!da()) return; const [zx, zy] = mitte(z); knall(zx, zy, 18, 1.1); }, 120 + k * 140));
          teil("ov-welle", x, y, "", [{ transform: "translate(-50%,-50%) scale(0)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(14)", opacity: 0 }], { duration: 900 });
          regen(anz(12 + st * 14), stufe >= 4 ? ["💎", "👑", "💰", "🔥", "⭐", "🎉"] : ["💰", "⭐", "🎉", "🔥", "🍒", "💵"]);
          wort(x, y - 80, ZUF(stufe >= 4 ? ["MEGA!!!", "WAHNSINN!", "JACKPOT!!!"] : stufe >= 2 ? ["KRASS!", "BIG!", "OMG!"] : ["NICE!", "YES!", "WIN!", "STARK!"]), true);
          box.classList.remove("ov-party"); void box.offsetWidth; box.classList.add("ov-party", "ov-st" + Math.min(4, st));
          clearTimeout(box._ovT); box._ovT = setTimeout(() => box.classList.remove("ov-party", "ov-st1", "ov-st2", "ov-st3", "ov-st4"), 1800 + st * 900);
          if (st >= 2) feuerwerk((spar ? 500 : TOUCH ? 900 : 1500) * st);
          waechter(2500);
          tickerText(st >= 4 ? "💎 JACKPOT GEKNACKT 💎" : st >= 2 ? "🔥 BIG WIN 🔥" : "✔ GEWONNEN");
        },
        niete() {
          if (aus()) return;
          if (Math.random() < 0.35) { const [nx, ny] = mitte(s[1].parentNode); wort(nx, ny - 50, ZUF(["NOPE!", "MIST!", "ARGH!", "NÖ!"])); }
          const [x, y] = mitte(s[1].parentNode);
          for (let k = 0; k < 8; k++) { const w = Math.random() * Math.PI * 2; teil("ov-staub", x, y, "", [{ transform: "translate(-50%,-50%) scale(.6)", opacity: .7 }, { transform: `translate(calc(-50% + ${Math.cos(w) * 40}px), calc(-50% + ${Math.sin(w) * 40}px)) scale(1.8)`, opacity: 0 }], { duration: 700 }); }
          tickerText(ZUF(["NÄCHSTES MAL!", "FAST!", "WEITER!", "GLEICH KOMMT'S!"]));
        },
        bonus() { if (aus()) return; blitz("#a259ff", 0.6); kick(14); regen(anz(36), ["⭐", "🌟", "✨", "💜"]); kanonen(anz(30), ["⭐", "🌟", "💜", "✨"]); feuerwerk(spar ? 800 : 3200); waechter(3000); tickerText("⭐ FREISPIELE ⭐"); }
      };
      const sicher = {};
      Object.keys(api).forEach((k) => (sicher[k] = (...a) => { try { api[k](...a); } catch (e) { sparen(); } }));
      return sicher;
    })();
    const mitte = (el) => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };
    function funken(i) { // Funken, wenn Walze i einrastet
      OV.stopp(i);
      if (CALM()) return;
      const [x, y] = mitte(s[i].parentNode);
      for (let k = 0; k < 10; k++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 45, d = fx("sl-funke", x, y); d.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * v}px), calc(-50% + ${Math.sin(a) * v}px)) scale(.2)`, opacity: 0 }], { duration: 420 + Math.random() * 200, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => d.remove(); }
    }
    const trefferZellen = () => [0, 1, 2].map((i) => s[i].children[(i === 1 ? MITTE : REST).length * 9 + pos[i]]);
    function muenzenFliegen(n, bis) { if (demo) bis += n; // in der Demo bleibt der echte Kontostand gleich // Münzen fliegen von der Gewinnlinie zum Kontostand, der hochzählt
      const ziel = $(".sl-e"), [zx, zy] = mitte(ziel), [lx, ly] = mitte($(".sl-linie"));
      const start = bis - n; anzeige = start; ziel.textContent = start + " e⁻";
      if (CALM()) { anzeige = null; zeig(); return; }
      const k = Math.min(18, Math.max(4, Math.round(Math.sqrt(n) * 2))); let da = 0;
      for (let j = 0; j < k; j++) {
        const d = fx("sl-flug", lx + (Math.random() - 0.5) * 120, ly + (Math.random() - 0.5) * 30, "e⁻"), hx = (Math.random() - 0.5) * 80;
        d.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 0 }, { transform: `translate(calc(-50% + ${hx}px), calc(-50% - 60px)) scale(1.2)`, opacity: 1, offset: 0.3 }, { transform: `translate(calc(-50% + ${zx - parseFloat(d.style.left)}px), calc(-50% + ${zy - parseFloat(d.style.top)}px)) scale(.5)`, opacity: 1 }], { duration: 700 + j * 45, delay: j * 40, easing: "cubic-bezier(.5,0,.6,1)", fill: "both" }).onfinish = () => {
          d.remove(); da++; anzeige = Math.round(start + (n * da) / k); ziel.textContent = anzeige + " e⁻"; Ton.muenze(da);
          ziel.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 160 });
          if (da === k) setTimeout(() => { anzeige = null; zeig(); }, demo ? 500 : 0);
        };
      }
    }
    const ziehe = (L) => { const z = Math.random(); if (z < P_MZ) return L.indexOf(MZ); if (L === REST && z < P_MZ + P_STERN) return L.indexOf(STERN); return L === MITTE ? (Math.random() < P_CO ? 0 : 1) : Math.floor(Math.random() * 3); };
    // r (nur für Tests): feste Walzen-Indizes
    // d (Demo): kostet nichts, bringt nichts – nur zum Anschauen der Animationen
    function drehen(r, d) {
      if (laeuft || show || !da()) return;
      demo = d ? { serie } : null;
      if (d && d.serie != null) serie = d.serie;
      if (!demo && !fs && !Wallet.sub(B.einsatz, "Atom-Slot")) return;
      if (fs && !demo) { fs.rest--; fsZeigen(); }
      else if (!demo) { if (Math.random() < 0.35) mertz("los", "kurbel", 1600); else { const fig = $(".sl-mod .teacher-fig"); fig.className = "teacher-fig t-kurbel"; setTimeout(() => da() && fig.className === "teacher-fig t-kurbel" && (fig.className = "teacher-fig t-idle"), 900); } }
      box.classList.toggle("ist-demo", !!demo); box.removeAttribute("data-hit");
      Ton.start();
      laeuft = true; erg.hidden = true; zeig();
      box.classList.remove("treffer", "verloren"); box.querySelectorAll(".sl-z.hit").forEach((z) => z.classList.remove("hit"));
      if (!CALM()) $(".sl-auto").animate([{ transform: "none" }, { transform: "translateY(6px) rotate(-1deg)" }, { transform: "translateY(-3px) rotate(.6deg)" }, { transform: "none" }], { duration: 380, easing: "ease-out" });
      const h = $(".sl-hebel"); h.classList.remove("zug"); void h.offsetWidth; h.classList.add("zug");
      box.classList.add("dreht"); OV.start();
      r = Array.isArray(r) ? r : [ziehe(REST), ziehe(MITTE), ziehe(REST)];
      s.forEach((x, i) => { const L = i === 1 ? MITTE : REST; x.style.transition = "none"; x.style.transform = `translateY(${-(L.length * 2 + pos[i]) * ZH + ZH}px)`; });
      void s[0].offsetWidth;
      const spannung = r[0] === 3 && r[1] === 2; // zwei Mertz liegen schon: die letzte Walze lässt sich Zeit
      const T = CALM() ? [0, 0, 0] : [1300, 1800, spannung ? 4600 : 2400];
      r.forEach((idx, i) => setz(i, idx, T[i]));
      if (spannung && !CALM()) s[2].style.transition = `transform ${T[2]}ms cubic-bezier(.12,.62,.04,1)`; // ganz langsames Auslaufen
      // Kamera: zoomt auf die letzte Walze, sobald die ersten beiden stehen
      if (!CALM()) setTimeout(() => box.classList.add("zoom"), T[1] - 150);
      let tk = 0; const tic = setInterval(() => { Ton.tick(); if (++tk * 70 > T[2]) clearInterval(tic); }, 70);
      [0, 1].forEach((i) => setTimeout(() => { Ton.stop(); s[i].parentNode.classList.add("steht"); funken(i); }, T[i]));
      if (spannung && !CALM()) setTimeout(() => { box.classList.add("spannung"); mertz("spannung", "zittern", 2800); let k = 0; const sp = setInterval(() => { Ton.spannung(k++); if (k > 22) clearInterval(sp); }, 110); }, T[1]);
      setTimeout(() => { clearInterval(tic); if (!da()) return; Ton.stop(); funken(2); s.forEach((x) => x.parentNode.classList.remove("steht")); fertig(r); }, T[2] + 120);
    }
    function fertig(r) {
      const warSpannung = box.classList.contains("spannung");
      laeuft = false; box.classList.remove("dreht", "spannung", "zoom");
      const nMZ = [r[0] === 3, r[1] === 2, r[2] === 3].filter(Boolean).length, nS = (r[0] === 4) + (r[2] === 4);
      let f, titel, text, mol = "";
      wurf = { mz: nMZ, stern: nS, jackpot: false, skin: false };
      const mult = fs && !demo ? 2 : 1; // im Bonus zählt alles doppelt
      if (nS === 2 && nMZ < 3) {
        f = 1; wurf.name = "2× Stern"; wurf.k = "Bonus"; wurf.bonus = true;
        titel = "⭐ BONUS ⭐"; text = `${FREI} Freispiele + Einsatz zurück`;
      } else if (nMZ === 3) {
        f = Tb().MZ3; wurf.jackpot = true; wurf.name = "3× Herr Mertz"; wurf.k = "Mertz";
        wurf.skin = demo ? true : window.Skins ? Skins.geben("gold") : false;
        titel = "3× HERR MERTZ!"; text = `×${zahl(f)} → +${Math.round(B.einsatz * f)} e⁻`;
      } else if (nMZ === 1 && nS === 1 || (nS === 1 && !nMZ)) {
        f = 1; wurf.name = "1× Stern"; wurf.k = "Stern"; wurf.fast = true;
        titel = "⭐ Fast Bonus!"; text = "Einsatz zurück – ein Stern fehlte";
      } else if (nMZ) {
        f = nMZ === 2 ? Tb().MZ2 : 0; wurf.name = nMZ + "× Herr Mertz"; wurf.k = "Mertz";
        titel = nMZ === 2 ? "Doppel-Mertz!" : "Herr Mertz";
        text = nMZ === 2 ? `×${zahl(f)} → +${Math.round(B.einsatz * f)} e⁻` : "hat deinen Einsatz eingesammelt.";
        mol = `<div class="teacher-fig t-${nMZ === 2 ? "nod" : "shake"} sl-fig">${Teacher.svg()}</div>`;
      } else {
        const m = MITTE[r[1]], lo = Math.min(r[0], r[2]), hi = Math.max(r[0], r[2]);
        wurf.name = NAME[m][lo][hi]; wurf.k = KLASSE(m, lo, hi); wurf.aceton = wurf.name === "Propanon";
        f = wurf.aceton ? Tb().Aceton : wurf.k === "Alkohol" ? 0 : Tb()[wurf.k];
        titel = SOLO ? (wurf.aceton ? "Zitronen-Jackpot!" : dn(wurf.k)) : wurf.aceton ? "Aceton!" : `${wurf.name} · ${wurf.k}`;
        text = f > 1 ? `×${zahl(f)} → +${Math.round(B.einsatz * f)} e⁻` : f === 1 ? "Einsatz zurück" : f ? `Nur ×${zahl(f)} – ${Math.round(B.einsatz * f)} e⁻ zurück` : SOLO ? "Niete – leider nichts" : "Alkohol – leider nichts";
        mol = SOLO ? `<div class="sl-drei">${ico(REST[r[0]])}${ico(m)}${ico(REST[r[2]])}</div>` : STRUKTUR.svg(wurf.name, { still: 1 });
      }
      const gewinn = Math.round(B.einsatz * f * (f > 1 ? mult : 1)); wurf.gewinn = gewinn; wurf.f = f;
      if (fs && !demo) fs.gesamt += gewinn;
      if (gewinn && !demo) Wallet.add(gewinn, nMZ === 3 ? "Atom-Slot: 3× Herr Mertz" : "Atom-Slot: " + (wurf.aceton ? (SOLO ? "Zitronen-Jackpot" : "Aceton") : nMZ === 2 ? "Doppel-Mertz" : dn(wurf.k)));
      $(".sl-mol").innerHTML = mol; $(".sl-name").textContent = titel; $(".sl-msg").textContent = text;
      erg.className = "sl-erg " + (wurf.aceton || nMZ === 3 ? "jack" : f > 1 ? "gut" : f >= 1 ? "" : "nix"); erg.hidden = nMZ === 3 || !!wurf.bonus || !(f > 1); // nur Gewinne zeigen eine Karte
      // Gewinnlinie: getroffene Felder leuchten, bei Mertz nur seine Köpfe
      // Gleiche Farbe für alles, was zusammengehört: Felder auf der Linie, Eintrag in der Gewinntabelle, Ergebnis
      const art = wurf.bonus || wurf.fast ? "stern" : nMZ ? "mz" + nMZ : wurf.aceton ? "aceton" : wurf.k.toLowerCase(), mzAn = [r[0] === 3, r[1] === 2, r[2] === 3], sAn = [r[0] === 4, false, r[2] === 4];
      box.dataset.hit = art; wurf.art = art;
      trefferZellen().forEach((z, i) => { if (art === "stern" ? sAn[i] : !nMZ || mzAn[i]) z.classList.add("hit"); if (art !== "stern" && nMZ === 1 && mzAn[i]) z.classList.add("klau"); });
      xpPlus();
      // Herr Mertz sagt was dazu
      if (wurf.bonus) {} else if (nMZ === 3) { mertz("mz3", "dance", 3500); mertzFx("party", 12); mertzFx("ring"); } else if (nMZ === 2 && f > 0) mertz("mz2", "staunen"); else if (wurf.fast) mertz("fast", "shake");
      else if (nMZ === 1) { mertz("klau", "love"); mertzFx("geld", 6); mertzFx("blitz", 3); } else if (wurf.aceton) { mertz("aceton", "jubel", 3000); mertzFx("feuer", 6); mertzFx("ring"); } else if (wurf.k === "Keton") mertz("keton", Math.random() < 0.5 ? "dreh" : "nod"); else if (f > 1) mertz("klein", zufall(["nod", "jubel", "dreh"])); else if (!f) { if (Math.random() < 0.6) mertz("alkohol", zufall(["shake", "sad"])); }
      box.classList.add(f ? "treffer" : "verloren");
      if (f > 1) OV.gewinn(wurf.mz === 3 ? 4 : wurf.aceton ? 2 : f >= 5 ? 2 : 1); else if (!f && !wurf.bonus) OV.niete();
      serie = f > 1 ? serie + 1 : 0; serieZeigen();
      zeig();
      if (wurf.bonus) { muenzenFliegen(gewinn, Wallet.e()); demoEnde(); if (mini) miniPlus(0, 3); if (!demo) setTimeout(bonusStart, 500); else { banner(`${FREI} FREISPIELE!`, "Alle Gewinne ×2", "bonus", 2400); mertz("bonus", "dance", 2800); } return; }
      if (f > 1) { muenzenFliegen(gewinn, Wallet.e()); feiern(f * mult, gewinn, titel + (mult > 1 ? " · Freispiel ×2" : ""), warSpannung && nMZ === 2); }
      else { if (!f) Ton.verlust(); else muenzenFliegen(gewinn, Wallet.e()); if (mini && gewinn) miniPlus(gewinn, 0); fokus(dreh); demoEnde(); naechste(); }
    }

    function serieZeigen() {
      const el = $(".sl-serie"); el.hidden = serie < 2; box.classList.toggle("heiss", serie >= 3);
      if (serie >= 2) { el.textContent = `🔥 ${serie}er-Serie`; if (!CALM()) el.animate([{ transform: "translateX(-50%) scale(1.6) rotate(-8deg)" }, { transform: "translateX(-50%)" }], { duration: 400, easing: "cubic-bezier(.2,1.8,.4,1)" }); }
    }
    // Die große Gewinn-Show. Stufe 1: ×2/×3, 2: Aceton ×6, 4: 3× Mertz
    function feiern(f, gewinn, was, knapp) {
      const stufe = wurf.mz === 3 ? 4 : wurf.aceton ? 2 : 1, ruhig = CALM();
      const TITEL = { 1: knapp ? "SO KNAPP!" : wurf.mz === 2 ? "DOPPEL-MERTZ!" : serie >= 3 ? "ON FIRE!" : "WIN!", 2: "BIG WIN!", 4: "MERTZ JACKPOT" }[stufe];
      const buch = (t) => [...t].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");
      show = document.createElement("div");
      show.className = `sl-win st${stufe} k-${wurf.art}`; show.setAttribute("role", "dialog"); show.setAttribute("aria-label", TITEL + " " + gewinn + " Elektronen");
      show.innerHTML = `${demo ? `<span class="sw-demo">Demo</span>` : ""}<div class="sw-blitz"></div><div class="sw-rays"></div><canvas aria-hidden="true"></canvas>
        <div class="sw-in">${stufe === 4 ? `<div class="sw-fig teacher-fig t-dance">${Teacher.svg("gold")}</div>` : ""}
          <div class="sw-titel">${buch(TITEL)}</div>
          <div class="sw-zahl">+<b>0</b> e⁻</div><div class="sw-sub">×${zahl(f)} · ${was.replace(/!$/, "")}</div>
          ${stufe === 4 ? (wurf.skin ? `<div class="sw-skin"><small>Exklusiver Skin freigeschaltet</small><b>Goldener Mertz</b></div>${demo ? "" : `<button class="sw-an hy-cta">Gleich anziehen</button>`}` : `<div class="sw-skin"><small>Den Goldenen Mertz hast du schon.</small><b>Dafür extra Elektronen!</b></div>`) : ""}
          <button class="sw-weiter">${stufe >= 2 ? "Weiter" : "Tippen zum Weiter"}</button></div>`;
      box.appendChild(show); box.classList.add("gewinn"); zeig();
      // Regenbogen im Hintergrund bei besonderen Gewinnen: Aceton, Mertz, Serie
      if (wurf.aceton || wurf.mz >= 2 || serie >= 3) box.classList.add("regen");
      const zEl = show.querySelector(".sw-zahl b"), dauer = ruhig ? 0 : [0, 900, 1800, 0, 2600][stufe];
      if (mini) miniPlus(gewinn, stufe);
      if (!ruhig && !mini) {
        regen(show.querySelector("canvas"), stufe, [0, 1400, 3200, 0, 6000][stufe]);
        if (window.HandyFX) HandyFX.aura(stufe >= 4 ? "#ffd54a" : stufe >= 2 ? "#ff8a1f" : "#2fbf6b", [0, 1800, 3500, 0, 7000][stufe], stufe >= 2);
        if (stufe >= 2) { Ton.boom(); (root.closest(".hy-screen") || box).animate([{ transform: "translate(0,0)" }, { transform: "translate(-6px,4px)" }, { transform: "translate(6px,-4px)" }, { transform: "translate(-4px,-2px)" }, { transform: "translate(0,0)" }], { duration: 320, iterations: stufe === 4 ? 3 : 2 }); }
        try { navigator.vibrate && navigator.vibrate(stufe >= 2 ? [80, 50, 80, 50, 200] : [50, 30, 50]); } catch (e) {}
      }
      Ton.gewinn(stufe);
      const t0 = performance.now(); let alt = -1;
      (function z(jetzt) {
        if (!show) return;
        const k = dauer ? Math.min(1, (jetzt - t0) / dauer) : 1, n = Math.round(gewinn * (1 - Math.pow(1 - k, 3)));
        if (n !== alt) { zEl.textContent = n; if (n && n % Math.max(1, Math.round(gewinn / 25)) === 0) Ton.muenze(n % 12); alt = n; }
        if (k < 1) return requestAnimationFrame(z);
        show.classList.add("fertig"); Ton.punch();
        if (stufe === 1) setTimeout(() => zu(), 1800);
        else if (fs || auto || mini) setTimeout(() => zu(), 3200); // im Bonus und bei Auto-Dreh geht es von allein weiter
      })(t0);
      const zu = () => { if (!show) return; const w = show; show = null; box.classList.remove("gewinn", "regen"); w.classList.add("weg"); setTimeout(() => w.remove(), ruhig ? 0 : 250); demoEnde(); zeig(); fokus(dreh); naechste(); };
      show.querySelector(".sw-weiter").onclick = zu;
      if (stufe === 1) show.onclick = zu;
      const an = show.querySelector(".sw-an"); if (an) an.onclick = (e) => { e.stopPropagation(); Skins.anziehen("gold"); an.textContent = "Angezogen ✓"; an.disabled = true; };
      fokus(show.querySelector(stufe === 4 && an ? ".sw-an" : ".sw-weiter"));
    }
    // Demo: alle Animationen ansehen, ohne Elektronen
    function demoEnde() { if (!demo) return; serie = demo.serie; demo = null; box.classList.remove("ist-demo"); serieZeigen(); }
    const DEMOS = [
      ["Alkohol – verloren", [0, 1, 1]], ["Aldehyd", [0, 0, 1]], ["Keton", [1, 0, 2]],
      ["Aceton – BIG WIN", [1, 0, 1]], ["1× Mertz – klaut den Einsatz", [3, 1, 1]], ["2× Mertz", [3, 0, 3]],
      ["Spannung → So knapp!", [3, 2, 1]], ["Serie – ON FIRE", [2, 0, 2], 2], ["3× Mertz – JACKPOT", [3, 2, 3]], ["1 Stern – Fast Bonus", [4, 0, 1]], ["2 Sterne – Freispiele", [4, 0, 4]]
    ];
    // Demo-Menü (ohne Knopf auf der Seite; nur noch für Tests über SL.demo())
    const demoMenue = () => {
      if (laeuft || show) return;
      const m = document.createElement("div"); m.className = "sl-demo"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Alle Animationen");
      m.innerHTML = `<h2>Alle Animationen</h2><p>Kostet nichts und bringt nichts – nur zum Anschauen.</p><div>${DEMOS.map(([n], i) => `<button data-d="${i}">${n}</button>`).join("")}</div><button class="sl-demo-zu">Schließen</button>`;
      box.appendChild(m);
      m.querySelector(".sl-demo-zu").onclick = () => m.remove();
      m.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [, rr, se] = DEMOS[+b.dataset.d]; m.remove(); drehen(rr, { serie: se }); }));
      m.querySelector("[data-d]").focus({ preventScroll: true });
    };
    dreh.onclick = () => !fs && !auto && drehen(); $(".sl-hebel").onclick = () => !fs && !auto && drehen();
    $(".sl-autok").onclick = () => autoSetzen(!auto);
    [0, 1, 2].forEach((i) => setz(i, [1, 0, 1][i], 0));
    // ---------- Mini-Slot oben links ----------
    // In Übungen, im Quiz und beim Quiz-Leiten ist der Mini ausgeblendet; über den Spielen im Handy bleibt er sichtbar
    const lernt = () => !!document.querySelector(".game, .leiten") || (typeof P !== "undefined" && P && !!P.conn);
    const laeuftNoch = () => auto || !!fs || laeuft || !!show;
    function zuMini() {
      if (mini || MINI) return;
      const wrap = document.createElement("div"); wrap.className = "sl-mini";
      wrap.setAttribute("role", "button"); wrap.tabIndex = 0; wrap.setAttribute("aria-label", "Atom-Slot läuft – groß öffnen");
      wrap.innerHTML = `<div class="slm-fenster" aria-hidden="true"></div><span class="slm-plus" aria-live="polite"></span><span class="slm-e" aria-hidden="true"></span>`;
      document.body.appendChild(wrap);
      const fenster = wrap.querySelector(".slm-fenster");
      if (box.parentNode) box.remove();
      box.classList.add("mini"); box.classList.remove("zoom"); fenster.appendChild(box);
      mini = { wrap, fenster, aus: null, geldT: 0 };
      MINI = { zurueck };
      groesseMini(); ausCheck();
      const auf = () => { if (window.Handy && Handy.app) Handy.app("slot"); };
      ziehbar(wrap, auf); wrap.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); auf(); } };
      if (!CALM()) wrap.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.2,1.4,.4,1)" });
    }
    // Mini-Slot mit dem Finger verschieben; kurzes Tippen öffnet ihn groß. Er rastet am linken oder rechten Rand ein, die Stelle wird gemerkt.
    const POSKEY = "mertzlab-mini-pos";
    function posSetzen(wrap, p) {
      const w = wrap.offsetWidth || 140, h = wrap.offsetHeight || 140, m = 10;
      const x = p.seite === "r" ? innerWidth - w - m : m, y = Math.max(m, Math.min(innerHeight - h - m, p.y * innerHeight));
      wrap.style.left = x + "px"; wrap.style.top = y + "px";
    }
    function ziehbar(wrap, auf) {
      let p = null; try { p = JSON.parse(localStorage.getItem(POSKEY)); } catch (e) {}
      if (p && (p.seite === "l" || p.seite === "r") && typeof p.y === "number") requestAnimationFrame(() => posSetzen(wrap, p));
      let start = null, zieht = false;
      wrap.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY, l: wrap.offsetLeft, t: wrap.offsetTop }; zieht = false; try { wrap.setPointerCapture(e.pointerId); } catch (x) {} });
      wrap.addEventListener("pointermove", (e) => {
        if (!start) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!zieht && Math.hypot(dx, dy) < 8) return;
        zieht = true; wrap.classList.add("zieht");
        wrap.style.left = Math.max(0, Math.min(innerWidth - wrap.offsetWidth, start.l + dx)) + "px";
        wrap.style.top = Math.max(0, Math.min(innerHeight - wrap.offsetHeight, start.t + dy)) + "px";
      });
      const los = () => {
        if (!start) return; start = null;
        if (!zieht) return auf();
        wrap.classList.remove("zieht");
        const pos = { seite: wrap.offsetLeft + wrap.offsetWidth / 2 > innerWidth / 2 ? "r" : "l", y: wrap.offsetTop / innerHeight };
        try { localStorage.setItem(POSKEY, JSON.stringify(pos)); } catch (e) {}
        wrap.classList.add("rastet"); posSetzen(wrap, pos); setTimeout(() => wrap.classList.remove("rastet"), 300);
      };
      wrap.addEventListener("pointerup", los); wrap.addEventListener("pointercancel", () => { start = null; wrap.classList.remove("zieht"); });
      addEventListener("resize", () => { if (wrap.isConnected && wrap.style.left) { const q = { seite: wrap.offsetLeft + wrap.offsetWidth / 2 > innerWidth / 2 ? "r" : "l", y: wrap.offsetTop / innerHeight }; posSetzen(wrap, q); } });
    }
    function groesseMini() { // Automat auf feste Breite bringen und verkleinern; das Fenster bekommt die verkleinerte Größe
      if (!mini) return;
      const k = Math.min((innerWidth < 600 ? 112 : 150) / Math.max(1, box.offsetWidth), (innerWidth < 600 ? 110 : 140) / Math.max(1, box.offsetHeight));
      box.style.setProperty("--mk", k);
      mini.fenster.style.width = Math.round(box.offsetWidth * k) + "px"; mini.fenster.style.height = Math.round(box.offsetHeight * k) + "px";
    }
    // Kontostand kurz einblenden, sobald sich etwas ändert (Einsatz bezahlt, Gewinn)
    const miniGeld = () => {
      if (!mini) return;
      const el = mini.wrap.querySelector(".slm-e"); el.textContent = Wallet.e() + " e⁻"; el.classList.add("zeig");
      clearTimeout(mini.geldT); mini.geldT = setTimeout(() => el.classList.remove("zeig"), 1500);
    };
    addEventListener("elektronen", miniGeld);
    function miniPlus(n, stufe) {
      if (!mini) return;
      const p = mini.wrap.querySelector(".slm-plus");
      p.textContent = stufe === 3 ? "⭐ FREISPIELE!" : stufe === 4 ? `MERTZ! +${n} e⁻` : `+${n} e⁻`;
      p.className = "slm-plus st" + stufe; void p.offsetWidth; p.classList.add("zeig");
      mini.wrap.classList.remove("blink"); void mini.wrap.offsetWidth; mini.wrap.classList.add("blink");
    }
    function miniWeg() { // Auto aus und Runde fertig: Mini verschwindet, der Automat ist dann zu
      if (!mini) return;
      const w = mini.wrap; mini = null; if (MINI && MINI.zurueck === zurueck) MINI = null;
      removeEventListener("elektronen", miniGeld);
      if (CALM()) return w.remove();
      w.animate([{ opacity: 1 }, { transform: "scale(.5)", opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = () => w.remove();
    }
    function zurueck(r2) { // zurück in die App
      const w = mini && mini.wrap; mini = null;
      box.classList.remove("mini"); box.style.removeProperty("--mk");
      r2.innerHTML = ""; r2.appendChild(box); if (w) w.remove();
      root = r2; beobachten();
      if (!laeuft) passen(); zeig(); fokus(dreh);
      if (ro) ro.observe(box);
      if (B.rad > 0 && !laeuft && !show && !fs) setTimeout(() => da() && !mini && gluecksrad(), 600);
      return api;
    }
    // Fragen in den Spielen (C-Bahn, Katapult …) dürfen nie verdeckt sein: liegt eine unter dem Mini, blendet er sich aus
    const FRAGE = '[class*="-frage"]:not([hidden])';
    function frageDrunter() {
      const r = mini.wrap.getBoundingClientRect();
      return [...document.querySelectorAll(FRAGE)].some((f) => { if (mini.wrap.contains(f) || !f.offsetParent) return false; const q = f.getBoundingClientRect(); return q.width && q.height && q.left < r.right + 8 && q.right > r.left - 8 && q.top < r.bottom + 8 && q.bottom > r.top - 8; });
    }
    function ausCheck() {
      if (!mini) return;
      const aus = lernt();
      if (aus !== mini.aus) { mini.aus = aus; mini.wrap.classList.toggle("aus", aus); }
      const weg = !aus && frageDrunter();
      if (weg !== mini.weg) { mini.weg = weg; mini.wrap.classList.toggle("weg", weg); }
    }
    let mo = null;
    function beobachten() {
      if (mo) mo.disconnect();
      if (!window.MutationObserver) return;
      // App verlassen (Handy zeigt etwas anderes): bei Auto-Dreh in den Mini, sonst ist der Automat zu
      mo = new MutationObserver(() => { if (box.parentNode === root) return; mo.disconnect(); if (laeuftNoch() && (auto || fs)) zuMini(); });
      mo.observe(root, { childList: true });
    }
    beobachten();
    const takt = setInterval(() => {
      if (!box.isConnected) { if (!mini) clearInterval(takt); return; }
      if (!mini) { if ((auto || fs) && !box.offsetParent && box.parentNode === root) zuMini(); return; } // Handy weggelegt
      if (!auto && !fs && !laeuft && !show) return miniWeg();
      ausCheck();
    }, 150);
    addEventListener("resize", () => groesseMini());

    levelZeigen(); zeig(); passen(); if (ro) ro.observe(box);
    if (B.rad > 0) setTimeout(() => { if (da() && !mini) gluecksrad(); }, 900); // offenes Glücksrad vom letzten Mal
    setTimeout(() => box.isConnected && mertz(B.lvl > 1 ? `Willkommen zurück! Level ${B.lvl}.` : "Na, ein Dreh?", "tip", 2200), 600);
    const api = { drehen, demo: demoMenue, auto: autoSetzen, rad: gluecksrad, get wurf() { return wurf; }, get show() { return show; }, get fs() { return fs; }, get mini() { return !!mini; }, B };
    return api;
  }
  // Zahlenfeld für eigene Einsätze (Slot und Roulette). o: { titel, wert, max, ok(n) }
  function eingabe(o, wo) {
    const alt = wo.querySelector(".ein-box"); if (alt) alt.remove();
    const max = Math.max(1, Math.floor(o.max || 1)), el = document.createElement("div");
    el.className = "ein-box"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", o.titel);
    el.innerHTML = `<form class="ein-karte" novalidate><b>${o.titel}</b><small>${o.info || `Du hast ${max} e⁻`}</small>
      <div class="ein-zeile"><button type="button" data-d="-10">−10</button><input type="number" inputmode="numeric" min="1" max="${max}" step="1" value="${Math.min(o.wert || 1, max)}" aria-label="${o.label || "Einsatz in Elektronen"}"><button type="button" data-d="10">+10</button></div>
      <div class="ein-schnell">${[["½", 0.5], ["¼", 0.25], ["10 %", 0.1], ["ALL IN", 1]].map(([t, f]) => `<button type="button" data-f="${f}">${t}</button>`).join("")}</div>
      <p class="ein-vor" aria-live="polite"></p><p class="ein-fehler" aria-live="polite"></p>
      <div class="ein-k"><button type="button" class="ein-ab">Abbrechen</button><button type="submit" class="ein-ok">OK</button></div></form>`;
    wo.appendChild(el);
    const inp = el.querySelector("input"), fehler = el.querySelector(".ein-fehler");
    const vor = el.querySelector(".ein-vor"), zeigVor = () => { if (o.vorschau) vor.textContent = o.vorschau(Math.floor(+inp.value) || 0); };
    const setz = (n) => { inp.value = Math.max(1, Math.min(max, Math.floor(n) || 1)); fehler.textContent = ""; zeigVor(); };
    inp.oninput = zeigVor;
    el.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => setz((+inp.value || 0) + +b.dataset.d)));
    el.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => setz(max * +b.dataset.f)));
    const zu = () => el.remove();
    el.querySelector(".ein-ab").onclick = zu; el.onclick = (e) => { if (e.target === el) zu(); };
    el.onkeydown = (e) => { if (e.key === "Escape") { e.stopPropagation(); zu(); } };
    el.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const n = Math.floor(+inp.value);
      if (!n || n < 1) { fehler.textContent = `Mindestens 1 ${o.einheit || "e⁻"}.`; return; }
      if (n > max) { fehler.textContent = `Das geht nicht (max. ${max} ${o.einheit || "e⁻"}).`; return; }
      zu(); o.ok(n);
    };
    zeigVor(); inp.focus(); inp.select();
  }
  return { start, Ton, regen, eingabe };
})();
