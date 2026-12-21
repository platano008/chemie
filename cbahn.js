// C-Bahn: Laufspiel auf dem Handy (handy.js öffnet es mit CBahn.start(...)).
// Drei Gleise. Wischen oder Pfeiltasten: links, rechts, hoch = springen, runter = ducken.
// Alle paar Sekunden kommt ein Tor mit einer Frage: aufs Gleis mit der richtigen Antwort wechseln.
// FRAGEN: f = Frage, m = Molekül (Strukturformel, optional), a = [richtig, falsch, falsch]
window.CBahn = (function () {
  const FRAGEN = [
    { f: "Was ist das?", m: "Propanal", a: ["Aldehyd", "Keton", "Alkohol"] }, { f: "Was ist das?", m: "Propanon", a: ["Keton", "Aldehyd", "Alkohol"] },
    { f: "Was ist das?", m: "Propan-2-ol", a: ["Alkohol", "Keton", "Aldehyd"] }, { f: "Was ist das?", m: "Ethanal", a: ["Aldehyd", "Alkohol", "Keton"] },
    { f: "Welche Endung?", m: "Propanon", a: ["-on", "-al", "-ol"] }, { f: "Welche Endung?", m: "Propanal", a: ["-al", "-on", "-ol"] },
    { f: "Wird mit Kupferoxid zum …", m: "Ethanol", a: ["Aldehyd", "Keton", "Alkan"] }, { f: "Wird mit Kupferoxid zum …", m: "Propan-2-ol", a: ["Keton", "Aldehyd", "Alkan"] },
    { f: "Wie viele H am C mit der OH-Gruppe?", m: "2-Methylpropan-2-ol", a: ["0", "1", "2"] },
    { f: "Das O in der C=O-Gruppe ist …", a: ["δ−", "δ+", "neutral"] }, { f: "Das C in der C=O-Gruppe ist …", a: ["δ+", "δ−", "neutral"] },
    { f: "Freie Elektronenpaare am O der C=O?", a: ["2", "1", "3"] }, { f: "Ein Keton hat mindestens …", a: ["3 C", "2 C", "1 C"] },
    { f: "Sitzt immer am Kettenende:", a: ["Aldehyd", "Keton", "Alkan"] }, { f: "Cu²⁺ bekommt 2 Elektronen. Das ist eine …", a: ["Reduktion", "Oxidation", "Lösung"] },
    { f: "Wer siedet zuerst?", a: ["Propan", "Propanal", "Propanon"] }
  ];
  // Mertz-Handy ohne Chemie: Allgemeinwissen statt Chemie (auch für das Katapult)
  if (window.NUR_HANDY) FRAGEN.splice(0, FRAGEN.length,
    { f: "Wie viele Beine hat eine Spinne?", a: ["8", "6", "10"] }, { f: "Hauptstadt von Spanien?", a: ["Madrid", "Barcelona", "Lissabon"] },
    { f: "7 × 8 = ?", a: ["56", "54", "64"] }, { f: "Größter Planet?", a: ["Jupiter", "Saturn", "Erde"] },
    { f: "Wie viele Minuten hat eine Stunde?", a: ["60", "100", "30"] }, { f: "Welches Tier ist am schnellsten?", a: ["Gepard", "Löwe", "Pferd"] },
    { f: "Hauptstadt von Frankreich?", a: ["Paris", "Lyon", "Brüssel"] }, { f: "12 + 19 = ?", a: ["31", "29", "33"] },
    { f: "Wie viele Spieler hat ein Fußballteam auf dem Feld?", a: ["11", "10", "12"] }, { f: "Welche Farbe hat eine Banane, wenn sie reif ist?", a: ["Gelb", "Blau", "Lila"] },
    { f: "Wie viele Tage hat ein Schaltjahr?", a: ["366", "365", "364"] }, { f: "Höchster Berg der Welt?", a: ["Mount Everest", "Zugspitze", "Kilimandscharo"] },
    { f: "100 − 37 = ?", a: ["63", "73", "67"] }, { f: "Wie viele Kontinente gibt es?", a: ["7", "5", "9"] },
    { f: "Welches Tier legt Eier?", a: ["Huhn", "Hund", "Katze"] }, { f: "Hauptstadt von Italien?", a: ["Rom", "Mailand", "Neapel"] },
    { f: "Wie viele Seiten hat ein Würfel?", a: ["6", "8", "4"] }, { f: "9 × 9 = ?", a: ["81", "72", "99"] },
    { f: "Welcher Monat hat 28 oder 29 Tage?", a: ["Februar", "April", "Juni"] }, { f: "Größtes Meer der Erde?", a: ["Pazifik", "Atlantik", "Ostsee"] },
    { f: "Wie viele Farben hat ein Regenbogen?", a: ["7", "5", "9"] }, { f: "Wer wohnt in einem Iglu?", a: ["Inuit", "Wikinger", "Römer"] },
    { f: "Wie viele Stunden hat ein Tag?", a: ["24", "12", "20"] }, { f: "Welches Instrument hat Tasten?", a: ["Klavier", "Geige", "Trommel"] },
    { f: "15 × 4 = ?", a: ["60", "45", "50"] }, { f: "Längster Fluss in Deutschland?", a: ["Rhein", "Elbe", "Main"] },
    { f: "Was ist gefrorenes Wasser?", a: ["Eis", "Dampf", "Nebel"] }, { f: "Hauptstadt von Österreich?", a: ["Wien", "Graz", "Salzburg"] },
    { f: "Wie viele Zähne hat ein Erwachsener meist?", a: ["32", "28", "40"] }, { f: "Welches Tier ist das größte?", a: ["Blauwal", "Elefant", "Giraffe"] }
  );
  const HERZ = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 C4 15 2.5 11 2.5 8.4 A4.9 4.9 0 0 1 12 6.6 A4.9 4.9 0 0 1 21.5 8.4 C21.5 11 20 15 12 20.5Z"/></svg>`;
  const INK = "#111827", GOLD = "#e9c46a", BLAU = "#2f5d9e", ROT = "#c0392b", HELL = "#c9d9f0";
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function start(root, S, save) {
    const B = S.bahn || (S.bahn = { best: 0 });
    root.innerHTML = `<div class="cb"><canvas aria-label="Laufspiel mit drei Gleisen"></canvas>
      <div class="cb-hud"><span class="cb-leben"></span><b class="cb-pkt">0</b></div>
      <div class="cb-frage" role="status" hidden><strong></strong><div class="cb-mol"></div><ol><li></li><li></li><li></li></ol></div><p class="cb-ruf" role="status"></p>
      <div class="cb-menu"><h2>C-Bahn</h2><div class="cb-hilfe"><span>←→<small>Gleis wechseln</small></span><span>↑<small>springen</small></span><span>↓<small>ducken</small></span></div><p></p><button class="hy-cta">Losrennen</button></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".cb"), cv = $("canvas"), c = cv.getContext("2d"), menu = $(".cb-menu"), frage = $(".cb-frage"), ruf = $(".cb-ruf"), pktEl = $(".cb-pkt"), lebEl = $(".cb-leben");
    let W = 0, H = 0, D = 1, K = 1, hor = 0, bod = 0, last = 0, G = null, ids = [];
    const size = () => { W = box.clientWidth; H = box.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; hor = H * 0.3; bod = H * 0.87; K = Math.min(W * 0.155, H * 0.1); };
    // Perspektive: x in Spurbreiten (2 = eine Spur), y Höhe, z Entfernung
    const F = 7, sk = (z) => F / (F + z), px = (x, z) => W / 2 + x * K * sk(z), py = (y, z) => hor + (bod - hor - y * K) * sk(z);
    const neu = () => ({ an: true, spur: 1, x: 0, y: 0, vy: 0, duck: 0, v: 15, weg: 0, pkt: 0, e: 0, leben: 3, schutz: 0, o: [], bis: 26, frei: 1, tor: 150, t: 0, wackel: 0, funken: [] });
    const vor = () => Object.assign(neu(), { an: false });

    function reihe(g) { // eine neue Reihe Hindernisse, ein Gleis bleibt immer schaffbar
      const z = g.bis;
      if (g.weg + z > g.tor) {
        if (!ids.length) ids = mix(FRAGEN.map((_, i) => i));
        const q = FRAGEN[ids.pop()], a = mix(q.a); // Platz zum Lesen
        g.o.push({ k: "tor", z: z + g.v * 3.4, q, a, r: a.indexOf(q.a[0]) }); g.tor += 230 + g.v * 6; g.bis = z + g.v * 3.4 + 16; return;
      }
      g.frei = Math.max(0, Math.min(2, g.frei + Math.floor(Math.random() * 3) - 1));
      let zug = 0;
      for (let s = 0; s < 3; s++) {
        if (s === g.frei) { const art = Math.random(); if (art < 0.3) g.o.push({ k: "huerde", s, z }); else if (art < 0.5) g.o.push({ k: "balken", s, z }); const hoch = art < 0.3; for (let i = 0; i < 5; i++) g.o.push({ k: "e", s, z: z - 4 + i * 2, y: hoch ? 1.9 - Math.abs(i - 2) * 0.55 : 0.6 }); continue; }
        const w = Math.random();
        if (w < 0.55 && zug < 2) { zug++; g.o.push({ k: "zug", s, z, len: 9, f: Math.random() < 0.5 ? BLAU : ROT }); } else if (w < 0.8) g.o.push({ k: Math.random() < 0.5 ? "huerde" : "balken", s, z });
      }
      g.bis = z + 17 + g.v * 0.35;
    }
    const sag = (t, gut) => { ruf.textContent = t; ruf.className = "cb-ruf " + (gut ? "gut" : "schlecht"); if (ruf.animate) ruf.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1100, fill: "forwards" }); };
    const leben = () => (lebEl.innerHTML = [0, 1, 2].map((i) => `<i class="${i < G.leben ? "an" : ""}">${HERZ}</i>`).join(""));
    function autsch(g, text) {
      g.leben--; g.schutz = 1.6; g.wackel = 0.35; leben(); sag(text, 0);
      if (g.leben > 0) return;
      g.an = false; const p = Math.round(g.pkt), rek = p > B.best; if (rek) { B.best = p; save(); } const lohn = Math.round(g.e / 3) + Math.floor(p / 1000); // jedes 3. eingesammelte e⁻ und 1 pro 1000 Punkte
      if (window.Wallet) Wallet.add(lohn, "C-Bahn");
      frage.hidden = true; menu.querySelector("h2").textContent = rek ? "Neuer Rekord!" : "Entgleist!"; menu.querySelector("p").innerHTML = `<b>${p}</b> Punkte<br>${lohn} e⁻ verdient${rek ? "" : `<br>Rekord: ${B.best}`}`; menu.querySelector("button").textContent = "Nochmal"; menu.classList.add("ende"); menu.hidden = false; menu.querySelector("button").focus({ preventScroll: true });
    }
    function schritt(g, dt) {
      g.t += dt; if (!g.an) return;
      g.v = Math.min(30, g.v + dt * 0.16); const d = g.v * dt; g.weg += d; g.pkt += d; g.bis -= d;
      const zx = (g.spur - 1) * 2; g.x += (zx - g.x) * Math.min(1, dt * 14);
      if (g.y > 0 || g.vy > 0) { g.vy -= 34 * dt; g.y += g.vy * dt; if (g.y <= 0) { g.y = 0; g.vy = 0; } }
      g.duck = Math.max(0, g.duck - dt); g.schutz = Math.max(0, g.schutz - dt); g.wackel = Math.max(0, g.wackel - dt);
      while (g.bis < 78) reihe(g);
      let naechst = null;
      for (const o of g.o) {
        o.z -= d;
        if (o.k === "tor") { if (!o.weg && (!naechst || o.z < naechst.z)) naechst = o; if (!o.weg && o.z <= 0.2) { o.weg = 1; const s = Math.round(g.x / 2) + 1; o.wahl = s; if (s === o.r) { g.pkt += 100; sag("Richtig! +100", 1); funken(g, 16); } else autsch(g, "Richtig war: " + o.a[o.r]); } continue; }
        const ox = (o.s - 1) * 2, dx = Math.abs(ox - g.x);
        if (o.k === "e") { if (!o.weg && Math.abs(o.z) < 0.7 && dx < 0.9 && Math.abs(o.y - g.y - 0.7) < 1.2) { o.weg = 1; g.e++; g.pkt += 5; } continue; }
        const lang = o.k === "zug" ? o.len : 0.3;
        if (o.weg || g.schutz || o.z > 0.5 || o.z + lang < -0.3 || dx > 1.15 || !g.an) continue;
        if (o.k === "huerde" && g.y > 0.75) continue;
        if (o.k === "balken" && g.duck > 0) continue;
        o.weg = 1; autsch(g, o.k === "zug" ? "Zug getroffen!" : o.k === "huerde" ? "Spring drüber!" : "Duck dich!");
      }
      g.o = g.o.filter((o) => o.z + (o.len || 0) > -5 && !(o.k === "e" && o.weg));
      // Frage zeigen, sobald das Tor nah genug ist
      const zeig = g.an && naechst && naechst.z < g.v * 4.6 ? naechst : null;
      if (zeig !== g.zeig) { g.zeig = zeig; frage.hidden = !zeig; if (zeig) { frage.querySelector("strong").textContent = zeig.q.f; frage.querySelector(".cb-mol").innerHTML = zeig.q.m ? STRUKTUR.svg(zeig.q.m, { still: 1 }) : ""; frage.querySelectorAll("li").forEach((l, i) => (l.textContent = zeig.a[i])); } }
      if (zeig) frage.querySelectorAll("li").forEach((l, i) => l.classList.toggle("hier", i === g.spur));
      pktEl.textContent = Math.round(g.pkt);
    }
    const funken = (g, n) => { for (let i = 0; i < n; i++) g.funken.push({ x: px(g.x, 0), y: py(1, 0), vx: (Math.random() - 0.5) * 500, vy: -200 - Math.random() * 350, l: 0.8, f: i % 2 ? GOLD : "#fff" }); };

    // ---------- Zeichnen ----------
    const eck = (pts, fill, lw) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    const rr = (x, y, w, h, r, fill, lw) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    function kasten(x0, x1, h, z0, z1, vorn, seite, dach) {
      z0 = Math.max(z0, -4.2); if (z1 <= z0) return; const l = Math.max(1, 3 * sk(z0));
      const A = (x, y, z) => [px(x, z), py(y, z)];
      if (x0 > 0) eck([A(x0, 0, z0), A(x0, h, z0), A(x0, h, z1), A(x0, 0, z1)], seite, l); if (x1 < 0) eck([A(x1, 0, z0), A(x1, h, z0), A(x1, h, z1), A(x1, 0, z1)], seite, l);
      eck([A(x0, h, z0), A(x1, h, z0), A(x1, h, z1), A(x0, h, z1)], dach, l); eck([A(x0, 0, z0), A(x1, 0, z0), A(x1, h, z0), A(x0, h, z0)], vorn, l);
    }
    function ding(o) {
      const s = sk(Math.max(o.z, -4)), u = K * s, X = (o.s - 1) * 2;
      if (o.k === "e") { const y = py(o.y, o.z), r = 0.36 * u; if (o.z < -2) return; c.beginPath(); c.ellipse(px(X, o.z), y, r * Math.abs(Math.cos(G.t * 4 + o.z * 0.3)) * 0.35 + r * 0.65, r, 0, 0, 7); c.fillStyle = GOLD; c.fill(); c.lineWidth = Math.max(1, 2.6 * s); c.strokeStyle = INK; c.stroke(); if (r > 5) { c.fillStyle = INK; c.font = `800 ${r * 1.05}px "Inter Tight",sans-serif`; c.fillText(window.EINH || "e⁻", px(X, o.z), y + r * 0.06); } return; }
      if (o.k === "zug") {
        kasten(X - 0.88, X + 0.88, 2.7, o.z, o.z + o.len, o.f, o.f === BLAU ? "#24497d" : "#93291e", "#dfe5ee");
        if (o.z > -2) { const x = px(X, o.z), w = 1.76 * u; rr(x - w * 0.38, py(2.35, o.z), w * 0.76, 0.85 * u, 0.12 * u, HELL, 2.4 * s); for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * w * 0.32, py(0.55, o.z), 0.16 * u, 0, 7); c.fillStyle = GOLD; c.fill(); c.stroke(); } if (u > 9) { c.fillStyle = "#fff"; c.font = `${0.5 * u}px "Archivo Black",sans-serif`; c.fillText(window.NUR_HANDY ? "M" : "C", x, py(0.95, o.z)); } }
        return;
      }
      if (o.z < -2.5) return; const l = Math.max(1, 3 * s), x0 = px(X - 0.85, o.z), w = 1.7 * u;
      if (o.k === "huerde") { for (const k of [0.12, 0.8]) rr(x0 + w * k, py(0.8, o.z), w * 0.08, 0.8 * u, 0, "#5b6575", l * 0.7); rr(x0, py(0.95, o.z), w, 0.5 * u, 0.08 * u, "#fff", l); for (let i = 0; i < 3; i++) eck([[x0 + w * (0.08 + i * 0.32), py(0.95, o.z)], [x0 + w * (0.24 + i * 0.32), py(0.95, o.z)], [x0 + w * (0.17 + i * 0.32), py(0.45, o.z)], [x0 + w * (0.01 + i * 0.32), py(0.45, o.z)]], ROT); rr(x0, py(0.95, o.z), w, 0.5 * u, 0.08 * u, null, l); }
      else { for (const k of [0, 0.93]) rr(x0 + w * k, py(2.5, o.z), w * 0.07, 2.5 * u, 0, "#5b6575", l * 0.7); rr(x0 - w * 0.03, py(2.6, o.z), w * 1.06, 1.35 * u, 0.1 * u, GOLD, l); if (u > 8) { c.fillStyle = INK; c.font = `${0.75 * u}px "Archivo Black",sans-serif`; c.fillText("↓", px(X, o.z), py(1.9, o.z)); } }
    }
    function tor(o) {
      if (o.z < -2.5) return; const s = sk(o.z), u = K * s, l = Math.max(1, 3 * s);
      for (const x of [-3.1, 3.1]) rr(px(x, o.z) - 0.14 * u, py(4.1, o.z), 0.28 * u, 4.1 * u, 0, INK);
      for (let i = 0; i < 3; i++) { const x = px((i - 1) * 2, o.z), f = o.weg ? (i === o.r ? "#2e7d4f" : i === o.wahl ? ROT : "#fff") : "#fff"; rr(x - 0.95 * u, py(4.2, o.z), 1.9 * u, 1.15 * u, 0.15 * u, f, l); if (u > 5) { c.fillStyle = f === "#fff" ? INK : "#fff"; let g = 0.5 * u; c.font = `800 ${g}px "Inter Tight",sans-serif`; const b = c.measureText(o.a[i]).width; if (b > 1.7 * u) c.font = `800 ${(g * 1.7 * u) / b}px "Inter Tight",sans-serif`; c.fillText(o.a[i], x, py(3.62, o.z)); } }
    }
    function mertz(g) { // Herr Mertz von hinten
      const u = K, x = px(g.x, 0), y = py(g.y, 0), duck = g.duck > 0, luft = g.y > 0.05, ph = g.t * 13, b = !duck && !luft ? Math.abs(Math.sin(ph)) * 0.07 * u : 0, q = duck ? 0.55 : 1;
      c.fillStyle = "rgba(17,24,39,.28)"; c.beginPath(); c.ellipse(x, py(0, 0) + 2, 0.55 * u, 0.13 * u, 0, 0, 7); c.fill();
      if (g.schutz && Math.floor(g.t * 12) % 2) return;
      c.save(); c.translate(x, y - b); c.rotate(((g.spur - 1) * 2 - g.x) * 0.1); c.scale(duck ? 1.12 : 1, q); c.lineJoin = c.lineCap = "round";
      const L = Math.max(1.6, 0.045 * u), strich = (p, w, f) => { c.beginPath(); p.forEach((a, i) => (i ? c.lineTo(a[0] * u, a[1] * u) : c.moveTo(a[0] * u, a[1] * u))); c.strokeStyle = INK; c.lineWidth = w * u + 2 * L; c.stroke(); c.strokeStyle = f; c.lineWidth = w * u; c.stroke(); };
      const s1 = luft ? 0.5 : Math.sin(ph), bein = (k, s) => { const h = Math.max(0, s) * 0.36; strich([[k * 0.2, -0.75], [k * 0.22, -0.16 - h]], 0.25, "#3d5f93"); rr((k * 0.22 - 0.16) * u, (-0.2 - h) * u, 0.32 * u, 0.2 * u, 0.08 * u, "#2b2522", L); };
      bein(-1, s1); bein(1, luft ? 0.15 : -s1);
      const arm = (k, s) => { strich([[k * 0.5, -1.42], [k * 0.66, -1.05 - s * 0.1], [k * 0.56, -0.86 - Math.max(0, s) * 0.42]], 0.17, "#f0c8ab"); }; arm(-1, luft ? 1 : -s1); arm(1, luft ? 1 : s1);
      rr(-0.52 * u, -1.62 * u, 1.04 * u, 0.95 * u, 0.24 * u, "#2b2e34", L); for (const k of [-1, 1]) rr((k * 0.53 - 0.15) * u, -1.6 * u, 0.3 * u, 0.36 * u, 0.12 * u, "#2b2e34", L);
      c.fillStyle = "#fff"; c.font = `${0.32 * u}px "Archivo Black",sans-serif`; c.fillText(window.NUR_HANDY ? "M" : "C=O", 0, -1.18 * u);
      for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 0.4 * u, -1.98 * u, 0.1 * u, 0.13 * u, 0, 0, 7); c.fillStyle = "#f0c8ab"; c.fill(); c.lineWidth = L; c.strokeStyle = INK; c.stroke(); }
      rr(-0.4 * u, -2.42 * u, 0.8 * u, 0.86 * u, 0.36 * u, "#f0c8ab", L); c.save(); c.beginPath(); c.rect(-u, -2.5 * u, 2 * u, 0.68 * u); c.clip(); rr(-0.4 * u, -2.42 * u, 0.8 * u, 0.86 * u, 0.36 * u, "#9a7a58", L); c.restore();
      c.restore();
    }
    function bild(g) {
      c.setTransform(D, 0, 0, D, 0, 0); c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      if (g.wackel) c.translate(Math.sin(g.t * 70) * 7 * g.wackel, 0);
      c.fillStyle = HELL; c.fillRect(-20, 0, W + 40, hor + 2); c.fillStyle = GOLD; c.beginPath(); c.arc(W * 0.5, hor, Math.min(W, H) * 0.17, Math.PI, 0); c.fill();
      c.fillStyle = "#3f6aa8"; c.fillRect(-20, hor, W + 40, H);
      // Schwellen und Schienen
      const A = (x, z) => [px(x, z), py(0, z)], off = g.weg % 2.4;
      eck([A(-3.15, -4), A(-3.15, 90), A(3.15, 90), A(3.15, -4)], "#24497d");
      for (let z = 60; z > -4; z -= 2.4) { const a = z - off; if (a < -4) continue; for (let i = -1; i < 2; i++) eck([A(i * 2 - 0.8, a), A(i * 2 - 0.8, a + 0.6), A(i * 2 + 0.8, a + 0.6), A(i * 2 + 0.8, a)], "#1b3763"); }
      for (let i = -1; i < 2; i++) for (const k of [-0.5, 0.5]) eck([A(i * 2 + k - 0.05, -4), A(i * 2 + k - 0.02, 90), A(i * 2 + k + 0.02, 90), A(i * 2 + k + 0.05, -4)], HELL);
      // Häuser am Rand
      const n = 14, o2 = g.weg % n, nr = Math.floor(g.weg / n);
      for (let i = 5; i >= -1; i--) for (const k of [-1, 1]) { const z = i * n - o2, j = (nr + i) * 2 + (k > 0 ? 1 : 0), h = 3.4 + ((j * 37) % 5) * 0.55, fa = ["#fff", "#dfe5ee", GOLD, "#8fb0dc"][((j % 4) + 4) % 4]; kasten(k > 0 ? 4.1 : -7.6, k > 0 ? 7.6 : -4.1, h, z, z + 10, fa, fa === "#fff" ? "#e4ecf7" : fa, "#5b6575"); }
      const L = g.o.slice().sort((a, b) => b.z + (b.len || 0) - a.z - (a.len || 0)); let da = false;
      for (const o of L) { if (!da && o.z < 0 && !(o.k === "zug" && Math.abs((o.s - 1) * 2 - g.x) > 1)) { mertz(g); da = true; } o.k === "tor" ? tor(o) : ding(o); }
      if (!da) mertz(g);
      g.funken = g.funken.filter((p) => p.l > 0); for (const p of g.funken) { c.fillStyle = p.f; c.fillRect(p.x - 4, p.y - 4, 8, 8); }
    }
    function lauf(ms) {
      if (!cv.isConnected) return;
      requestAnimationFrame(lauf);
      if (!box.offsetParent && !box.getClientRects().length) { last = 0; return; }
      if (W !== box.clientWidth || H !== box.clientHeight) size();
      const dt = Math.min(0.04, (ms - (last || ms)) / 1000); last = ms;
      schritt(G, dt); for (const p of G.funken) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
      bild(G);
    }
    function los() { G = neu(); ids = []; menu.hidden = true; frage.hidden = true; leben(); box.focus({ preventScroll: true }); }
    const tu = (r) => { if (!G.an) return; if (r === "l") G.spur = Math.max(0, G.spur - 1); if (r === "r") G.spur = Math.min(2, G.spur + 1); if (r === "h" && G.y === 0) { G.vy = 12.2; G.duck = 0; } if (r === "u") { G.duck = 0.65; if (G.y > 0) G.vy = -16; } };
    box.tabIndex = -1; let p0 = null;
    box.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) p0 = [e.clientX, e.clientY]; });
    box.addEventListener("pointermove", (e) => { if (!p0) return; const x = e.clientX - p0[0], y = e.clientY - p0[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 24) return; p0 = null; tu(Math.abs(x) > Math.abs(y) ? (x > 0 ? "r" : "l") : y > 0 ? "u" : "h"); });
    ["pointerup", "pointercancel"].forEach((t) => box.addEventListener(t, () => (p0 = null)));
    box.addEventListener("keydown", (e) => { const r = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "h", ArrowDown: "u", " ": "h" }[e.key]; if (r && G.an) { e.preventDefault(); tu(r); } });
    document.addEventListener("visibilitychange", () => (last = 0));
    menu.querySelector("button").onclick = los;
    menu.querySelector("p").textContent = B.best ? "Rekord: " + B.best : "";
    G = vor(); size(); leben(); requestAnimationFrame(lauf);
    return { get G() { return G; }, tu };
  }
  return { start, FRAGEN };
})();
