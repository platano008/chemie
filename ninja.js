// Molekül-Ninja: Handy-Spiel (handy.js öffnet es mit Ninja.start(...)).
// Strukturformeln fliegen hoch. Mission oben: „Schneide alle KETONE!“ oder „… ALDEHYDE!“ – Alkohole nie schneiden.
// Falsch geschnitten oder ein gesuchtes Molekül fallen gelassen = ein Leben weg. Herr Mertz nicht schneiden!
// Mehrere richtige in einem Wisch = Combo. Goldene Moleküle zählen dreifach. Elektronen gibt es am Ende.
window.Ninja = (function () {
  const ART = {
    Aldehyd: { n: "Aldehyde", c: "#2fbf6b", mol: ["Methanal", "Ethanal", "Propanal", "Butanal", "Pentanal"] },
    Keton: { n: "Ketone", c: "#9b6bff", mol: ["Propanon", "Butanon", "Pentan-2-on", "Pentan-3-on"] },
    Alkohol: { n: "Alkohole", c: "#4fb3ff", mol: ["Methanol", "Ethanol", "Propan-1-ol", "Propan-2-ol", "Butan-1-ol", "Butan-2-ol", "Pentan-3-ol", "2-Methylpropan-2-ol"] }
  };
  // Mertz-Handy ohne Chemie: Obst-Ninja. Rot und Gelb wechseln sich als Mission ab, Bomben nie schneiden.
  const SOLO = !!window.NUR_HANDY;
  if (SOLO) {
    ART.Aldehyd = { n: "roten Früchte", c: "#e5383b", mol: ["Apfel", "Erdbeere", "Kirsche", "Tomate"] };
    ART.Keton = { n: "gelben Früchte", c: "#ffc43d", mol: ["Banane", "Zitrone", "Ananas", "Mango"] };
    ART.Alkohol = { n: "Bomben", c: "#4fb3ff", mol: ["Bombe"] };
  }
  const OBST_BILD = { Apfel: "apfel", Erdbeere: "erdbeere", Kirsche: "kirsche", Tomate: "tomate", Banane: "banane", Zitrone: "zitrone", Ananas: "ananas", Mango: "mango", Bombe: "bombe" };
  const objBild = (name) => (SOLO && window.OBST ? OBST[OBST_BILD[name]] : STRUKTUR.svg(name, { still: 1 }));
  const KLASSE = {}; Object.entries(ART).forEach(([k, a]) => a.mol.forEach((m) => (KLASSE[m] = k)));
  const LEBEN = 3, PRO_MISSION = 6, ZIELE = ["Aldehyd", "Keton"]; // Alkohole sind nie die Mission
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ton = () => (window.AtomSlot && AtomSlot.Ton) || null;
  const zufall = (a) => a[Math.floor(Math.random() * a.length)];

  function start(root, S, save) {
    const B = S.ninja || (S.ninja = { best: 0 });
    root.innerHTML = `<div class="nj"><canvas aria-hidden="true"></canvas><div class="nj-welt"></div>
      <div class="nj-hud"><span class="nj-leben" aria-label="Leben"></span><b class="nj-pkt">0</b></div>
      <div class="nj-mission" aria-live="polite"></div>
      <div class="nj-menu">${SOLO ? `<div class="nj-logo">OBST<span>NINJA</span></div><p class="nj-info">Wisch nur durch die gesuchten roten oder gelben Früchte.<br><b class="nj-alk">Bomben niemals schneiden!</b><br>Falsche Frucht oder fallen gelassen = Leben weg.<br><b>Herrn Mertz niemals schneiden!</b></p>` : `<div class="nj-logo">MOLEKÜL<span>NINJA</span></div><p class="nj-info">Wisch nur durch die gesuchten Aldehyde oder Ketone.<br><b class="nj-alk">Alkohole niemals schneiden!</b><br>Falsch geschnitten oder fallen gelassen = Leben weg.<br><b>Herrn Mertz niemals schneiden!</b></p>`}<p class="nj-erg"></p><button class="hy-cta">Los</button></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".nj"), welt = $(".nj-welt"), cv = $("canvas"), c = cv.getContext("2d"), menu = $(".nj-menu"), mission = $(".nj-mission");
    let W = 0, H = 0, D = 1, last = 0;
    const g = { phase: "menu", leben: LEBEN, pkt: 0, richtig: 0, falsch: 0, ziel: "Keton", seitMission: 0, objs: [], teile: [], spur: [], texte: [], naechste: 0, welle: 0, t: 0, beben: 0, bestCombo: 0, wisch: null };
    const size = () => { W = box.clientWidth; H = box.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; };
    const leben = () => ($(".nj-leben").innerHTML = Array.from({ length: LEBEN }, (_, i) => `<i class="${i < g.leben ? "an" : ""}">✕</i>`).join(""));
    const pkt = () => ($(".nj-pkt").textContent = g.pkt);
    function missionZeigen(neu) {
      const a = ART[g.ziel];
      mission.innerHTML = `<small>${neu ? "Neue Mission" : "Mission"}</small>Schneide alle <b style="--k:${a.c}">${a.n.toUpperCase()}</b>`;
      mission.style.setProperty("--k", a.c);
      if (neu && !CALM()) mission.animate([{ transform: "translateX(-50%) scale(1.6)", filter: "brightness(2)" }, { transform: "translateX(-50%) scale(1)", filter: "none" }], { duration: 500, easing: "cubic-bezier(.2,1.6,.4,1)" });
    }

    // ---------- Objekte ----------
    function werfen() {
      // höchstens 3 auf einmal, jedes Molekül bekommt eine eigene Spur (links, Mitte, rechts), damit sie sich nicht überlappen
      const frei = Math.max(0, 3 - g.objs.filter((o) => !o.weg).length), n = Math.min(frei, 3, 1 + Math.floor(Math.random() * (1.6 + g.welle / 4)));
      const spuren = [0, 1, 2].sort(() => Math.random() - 0.5);
      for (let i = 0; i < n; i++) setTimeout(() => g.phase === "spiel" && eins(spuren[i], n), i * 380);
      g.welle++;
    }
    function eins(spur, anzahl) {
      let typ = "mol", name, klasse;
      const r = Math.random();
      if (g.welle > 2 && r < 0.09) typ = "mertz";
      else { klasse = Math.random() < 0.45 ? g.ziel : zufall(Object.keys(ART)); name = zufall(ART[klasse].mol); }
      const gold = typ === "mol" && klasse === g.ziel && Math.random() < 0.08;
      const el = document.createElement("div");
      el.className = "nj-o" + (typ === "mertz" ? " mertz" : "") + (gold ? " gold" : "");
      el.innerHTML = typ === "mertz" ? `<div class="teacher-fig t-idle">${Teacher.svg(null, { kopf: 1 })}</div>` : objBild(name);
      welt.appendChild(el);
      // Größe nach Länge des Moleküls: kurze klein, lange breiter – Schrift bleibt gleich groß
      if (typ === "mol") { const vb = el.querySelector("svg").viewBox.baseVal; el.style.width = (SOLO ? Math.min(W * 0.26, 96) : Math.min(W * 0.5, vb.width * 0.55)) + "px"; }
      const tempo = 1 + Math.min(0.45, g.welle * 0.02), hoehe = H * (0.5 + Math.random() * 0.3), gr = H * 0.7 * tempo * tempo; // wenig Schwerkraft: lange Flugzeit
      const breite = anzahl > 1 ? 1 / 3 : 0.7, mitte = anzahl > 1 ? (spur + 0.5) / 3 : 0.5;
      const x = W * (mitte + (Math.random() - 0.5) * breite * 0.5), ziel = x + W * (Math.random() - 0.5) * 0.12;
      const vy = -Math.sqrt(2 * gr * hoehe), flug = (2 * -vy) / gr;
      g.objs.push({ el, typ, name, klasse, gold, x, y: H + 50, vx: (ziel - x) / flug, vy, gr, rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 1.6, r: el.offsetWidth * (typ === "mertz" ? 0.42 : 0.46), weg: false });
    }

    // ---------- Schneiden ----------
    function schneiden(o, ax, ay, bx, by) {
      o.weg = true;
      const winkel = Math.atan2(by - ay, bx - ax), T = ton();
      // zwei Hälften fliegen auseinander
      if (!CALM()) [0, 1].forEach((s) => {
        const h = o.el.cloneNode(true); h.classList.add("haelfte", s ? "rechts" : "links"); welt.appendChild(h);
        h.style.transform = o.el.style.transform;
        const nx = -Math.sin(winkel), ny = Math.cos(winkel), d = s ? 1 : -1;
        h.animate([{ transform: o.el.style.transform, opacity: 1 }, { transform: `translate(${o.x + nx * d * 70 - o.el.offsetWidth / 2}px, ${o.y + ny * d * 70 + 140 - o.el.offsetHeight / 2}px) rotate(${o.rot + d * 0.9}rad)`, opacity: 0 }], { duration: 750, easing: "cubic-bezier(.3,.2,.6,1)", fill: "forwards" }).onfinish = () => h.remove();
      });
      o.el.remove();
      const farbe = o.typ === "mertz" ? "#e5383b" : ART[o.klasse].c;
      spritzer(o.x, o.y, farbe, o.gold ? 40 : 22, winkel);
      if (o.typ === "mertz") {
        g.leben--; leben(); g.beben = 1; text(o.x, o.y, "AUA! Nicht Herr Mertz!", "#ff6b6b"); if (T) { T.boom(); T.verlust(); }
        blitz("#e5383b"); if (g.leben <= 0) setTimeout(ende, 300); return "falsch";
      }
      if (o.klasse === g.ziel) {
        g.richtig++; g.seitMission++;
        const p = (o.gold ? 30 : 10); g.pkt += p; pkt();
        text(o.x, o.y - 10, (o.gold ? "GOLD +" : "+") + p, o.gold ? "#ffd54a" : "#fff"); text(o.x, o.y + 22, o.name, farbe, true);
        if (T) T.punch();
        if (o.gold && window.AtomSlot && AtomSlot.regen) AtomSlot.regen(o.el.isConnected ? o.el : box, 1, 300);
        return "richtig";
      }
      g.falsch++; g.leben--; leben(); g.beben = 0.6; blitz("#e5383b");
      text(o.x, o.y - 10, "✗ " + o.name, "#ff6b6b"); text(o.x, o.y + 22, SOLO ? (o.klasse === "Alkohol" ? "BUMM! Bombe!" : `ist ${o.klasse === "Keton" ? "gelb" : "rot"}`) : `ist ein ${o.klasse === "Alkohol" ? "Alkohol" : o.klasse}`, "#ffb3b3", true);
        if (SOLO && o.klasse === "Alkohol" && T) T.boom();
      if (T) T.verlust();
      if (g.leben <= 0) setTimeout(ende, 300);
      return "falsch";
    }
    function spritzer(x, y, f, n, w) {
      if (CALM()) return;
      for (let i = 0; i < n; i++) { const a = (w || 0) + (Math.random() - 0.5) * Math.PI * 1.2 + (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2), v = 120 + Math.random() * 380; g.teile.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, r: 2 + Math.random() * 5, f }); }
    }
    function text(x, y, s, f, klein) { g.texte.push({ x, y, s, f, t: 0, klein }); }
    function blitz(f) { if (CALM()) return; box.animate([{ boxShadow: `inset 0 0 0 0 ${f}` }, { boxShadow: `inset 0 0 80px 20px ${f}` }, { boxShadow: `inset 0 0 0 0 ${f}` }], { duration: 400 }); try { navigator.vibrate && navigator.vibrate(120); } catch (e) {} }

    // Wischen
    const pos = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    box.addEventListener("pointerdown", (e) => {
      if (g.phase !== "spiel" || e.target.closest("button")) return;
      box.setPointerCapture(e.pointerId); const p = pos(e); g.wisch = { p, treffer: 0, mertz: false }; g.spur = [[...p, performance.now()]]; e.preventDefault();
      // Antippen schneidet auch (für die Maus)
      pruefen(p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1, true);
    });
    box.addEventListener("pointermove", (e) => {
      if (!g.wisch) return; const p = pos(e), a = g.wisch.p; g.wisch.p = p;
      g.spur.push([...p, performance.now()]); if (g.spur.length > 14) g.spur.shift();
      if (Math.hypot(p[0] - a[0], p[1] - a[1]) > 4) pruefen(a[0], a[1], p[0], p[1]);
    });
    const loslassen = () => {
      if (!g.wisch) return; const w = g.wisch; g.wisch = null;
      if (w.treffer >= 2) { // Combo
        const bonus = w.treffer * 10; g.pkt += bonus; pkt(); g.bestCombo = Math.max(g.bestCombo, w.treffer);
        text(W / 2, H * 0.42, `${w.treffer}er COMBO! +${bonus}`, "#ffd54a"); const T = ton(); if (T) T.gewinn(w.treffer >= 3 ? 2 : 1);
        if (window.AtomSlot && AtomSlot.regen && !CALM()) AtomSlot.regen(box, w.treffer >= 3 ? 2 : 1, 600);
      }
      if (g.seitMission >= PRO_MISSION) { g.seitMission = 0; g.ziel = zufall(ZIELE.filter((k) => k !== g.ziel)); missionZeigen(true); const T = ton(); if (T) T.gewinn(1); }
      if (g.leben <= 0) ende();
    };
    box.addEventListener("pointerup", loslassen); box.addEventListener("pointercancel", loslassen);
    function pruefen(ax, ay, bx, by, tipp) {
      for (const o of g.objs) {
        if (o.weg) continue;
        // Abstand Mittelpunkt – Wischstrecke
        const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((o.x - ax) * dx + (o.y - ay) * dy) / L)), qx = ax + t * dx - o.x, qy = ay + t * dy - o.y;
        if (qx * qx + qy * qy < o.r * o.r * (tipp ? 0.7 : 1)) { const e = schneiden(o, ax, ay, bx, by); if (e === "richtig" && g.wisch) g.wisch.treffer++; }
      }
      if (tipp && g.leben <= 0) ende();
    }

    // ---------- Schleife ----------
    function schritt(dt) {
      g.t += dt; g.beben = Math.max(0, g.beben - dt * 2.5);
      if (g.phase === "spiel") {
        g.naechste -= dt;
        if (g.naechste <= 0) { werfen(); g.naechste = Math.max(1.4, 2.6 - g.welle * 0.05); }
      }
      // Moleküle schieben sich sanft auseinander, wenn sie sich zu nahe kommen
      const L = g.objs.filter((o) => !o.weg);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = (a.r + b.r) * 1.25;
        if (d < min) { const ux = dx / d, uy = dy / d, schub = (min - d) / 2; a.x -= ux * schub; b.x += ux * schub; a.y -= uy * schub * 0.5; b.y += uy * schub * 0.5; a.vx -= ux * 60 * dt * 10; b.vx += ux * 60 * dt * 10; }
      }
      for (const o of g.objs) {
        if (o.weg) continue;
        const hw = o.el.offsetWidth / 2; // ganz im Bild bleiben
        if (o.x < hw) { o.x = hw; if (o.vx < 0) o.vx *= -0.5; } if (o.x > W - hw) { o.x = W - hw; if (o.vx > 0) o.vx *= -0.5; }
        o.vy += o.gr * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
        o.el.style.transform = `translate(${o.x - o.el.offsetWidth / 2}px, ${o.y - o.el.offsetHeight / 2}px) rotate(${o.rot}rad)`;
        if (o.y > H + 80 && o.vy > 0) {
          o.weg = true; o.el.remove();
          if (g.phase === "spiel" && o.typ === "mol" && o.klasse === g.ziel) { g.leben--; leben(); text(Math.min(W - 100, Math.max(100, o.x)), H - 40, `${o.name} verpasst!`, "#ff6b6b"); blitz("#e5383b"); const T = ton(); if (T) T.verlust(); if (g.leben <= 0) ende(); }
        }
      }
      g.objs = g.objs.filter((o) => !o.weg);
      for (let i = g.teile.length - 1; i >= 0; i--) { const p = g.teile[i]; p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 1.2 || p.y > H + 20) g.teile.splice(i, 1); }
      for (let i = g.texte.length - 1; i >= 0; i--) { g.texte[i].t += dt; if (g.texte[i].t > 1.3) g.texte.splice(i, 1); }
      const jetzt = performance.now(); while (g.spur.length && jetzt - g.spur[0][2] > 160) g.spur.shift();
    }
    function bild() {
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      if (g.beben && !CALM()) { const bx = (Math.random() - 0.5) * 16 * g.beben, by = (Math.random() - 0.5) * 12 * g.beben; c.translate(bx, by); welt.style.transform = `translate(${bx}px,${by}px)`; } else welt.style.transform = "";
      // Saftspritzer
      for (const p of g.teile) { c.globalAlpha = Math.max(0, 1 - p.t / 1.2); c.fillStyle = p.f; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      // Klinge
      if (g.spur.length > 1) {
        for (let pass = 0; pass < 2; pass++) {
          c.beginPath(); g.spur.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.lineCap = c.lineJoin = "round"; c.lineWidth = pass ? 4 : 14; c.strokeStyle = pass ? "#fff" : "rgba(125,211,252,.45)"; c.shadowColor = "#7dd3fc"; c.shadowBlur = pass ? 0 : 18; c.stroke();
        }
        c.shadowBlur = 0;
      }
      // Texte
      for (const t of g.texte) { const s = Math.min(1, t.t * 8), y = t.y - t.t * 50; c.save(); c.globalAlpha = Math.min(1, (1.3 - t.t) * 2.5); c.translate(t.x, y); c.scale(0.5 + s * 0.5, 0.5 + s * 0.5); c.font = `${t.klein ? 15 : 26}px "Archivo Black",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = t.klein ? 4 : 6; c.strokeStyle = "#0b1a12"; c.strokeText(t.s, 0, 0); c.fillStyle = t.f; c.fillText(t.s, 0, 0); c.restore(); }
    }
    function lauf(ms) {
      if (!cv.isConnected) return;
      requestAnimationFrame(lauf);
      if (!box.getClientRects().length) { last = 0; return; }
      if (W !== box.clientWidth || H !== box.clientHeight) size();
      const dt = Math.min(0.04, (ms - (last || ms)) / 1000); last = ms;
      schritt(dt); bild();
    }
    function ende() {
      if (g.phase !== "spiel") return;
      g.phase = "ende"; g.wisch = null;
      setTimeout(() => {
        g.objs.forEach((o) => o.el.remove()); g.objs = [];
        const rek = g.pkt > B.best; if (rek) { B.best = g.pkt; save(); }
        const e = g.richtig + g.bestCombo * 2;
        if (e && window.Wallet) Wallet.add(e, "Molekül-Ninja");
        menu.querySelector(".nj-info").hidden = true;
        menu.querySelector(".nj-erg").innerHTML = `${rek && g.pkt ? `<span class="nj-rek">NEUER REKORD!</span>` : ""}<b>${g.pkt}</b> Punkte<br>${g.richtig} richtig geschnitten${g.bestCombo >= 2 ? ` · beste Combo ${g.bestCombo}` : ""}<br><span class="nj-e">+${e} e⁻</span>${rek ? "" : `<br>Rekord: ${B.best}`}`;
        menu.querySelector("button").textContent = "Nochmal"; menu.hidden = false; mission.hidden = true; menu.querySelector("button").focus({ preventScroll: true });
        if (rek && g.pkt && window.AtomSlot && AtomSlot.regen && !CALM()) AtomSlot.regen(box, 2, 1500);
      }, 700);
    }
    menu.querySelector("button").onclick = () => {
      g.objs.forEach((o) => o.el.remove());
      Object.assign(g, { phase: "spiel", leben: LEBEN, pkt: 0, richtig: 0, falsch: 0, ziel: zufall(ZIELE), seitMission: 0, objs: [], teile: [], texte: [], naechste: 0.6, welle: 0, bestCombo: 0 });
      leben(); pkt(); menu.hidden = true; mission.hidden = false; missionZeigen(true);
    };
    menu.querySelector(".nj-erg").textContent = B.best ? "Rekord: " + B.best : "";
    mission.hidden = true;
    document.addEventListener("visibilitychange", () => (last = 0));
    size(); leben(); requestAnimationFrame(lauf);
    // nur für Tests
    return { g, schneideAlle(nurZiel) { for (const o of g.objs) if (!o.weg && (!nurZiel || o.klasse === g.ziel)) schneiden(o, o.x - 50, o.y, o.x + 50, o.y); } };
  }
  return { start, ART };
})();
