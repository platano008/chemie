// Kürbis-Katapult: Minispiel auf dem Handy (handy.js öffnet es mit Katapult.start(...)).
// Vor jedem Schuss eine Frage: richtig = schießen, falsch = der Kürbis ist weg.
// 5 Kürbisse pro Runde. Zielen wie bei der Steinschleuder: zurückziehen, Flugbahn sehen, loslassen.
// Tastatur: Pfeile = Winkel und Kraft, Leertaste oder Enter = Feuer. Es ist Sonntag, die Schule ist leer.
//
// Trefferzonen der Grundschule: Glocke (Bullseye), Fenster, Dach, Wand – jede bringt andere Punkte.
// Treffer in Folge geben eine Combo (×1,5, ×2 …). Manchmal kommt ein goldener Kürbis (doppelte Punkte),
// eine Taube fliegt vorbei (getroffen = Extra-Kürbis) oder ein Baum steht im Weg.
window.Katapult = (function () {
  const INK = "#111827", GOLD = "#e9c46a", ROT = "#c0392b", GRUEN = "#2e7d4f", HELL = "#c9d9f0", ORANGE = "#e07a2b";
  const G = 30, MUNI = 5;
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ton = () => (window.AtomSlot && AtomSlot.Ton) || null;
  const ZONEN = { glocke: { n: "GLOCKE! BULLSEYE", p: 250, e: 15 }, fenster: { n: "KLIRR! Fenster", p: 160, e: 10 }, dach: { n: "PLATSCH! Aufs Dach", p: 120, e: 8 }, wand: { n: "Volltreffer!", p: 100, e: 8 } };

  function start(root, S, save) {
    const B = S.kat || (S.kat = { best: 0 });
    root.innerHTML = `<div class="kp"><canvas aria-label="Katapult und Grundschule"></canvas>
      <div class="kp-hud"><span class="kp-muni" aria-label="Kürbisse übrig"></span><span class="kp-combo" aria-live="polite" hidden></span><b class="kp-pkt">0</b></div>
      <p class="kp-ruf" role="status"></p>
      <div class="kp-frage" hidden><strong></strong><div class="kp-mol"></div><div class="kp-a"></div></div>
      <div class="kp-ziel" hidden><span class="kp-hand" aria-hidden="true">👆</span><b>Zieh zurück und lass los!</b><small class="kp-wert"></small></div>
      <div class="kp-menu"><h2>Kürbis-Katapult</h2><p class="kp-info">Beantworte die Frage, dann darfst du schießen. Triff die Grundschule – die Glocke gibt am meisten!</p><p class="kp-erg"></p><button class="hy-cta">Los</button></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".kp"), cv = $("canvas"), c = cv.getContext("2d");
    const frage = $(".kp-frage"), ziel = $(".kp-ziel"), menu = $(".kp-menu"), ruf = $(".kp-ruf");
    let winkel = 45, kraft = 0, zug = null, jetzt = null; // kraft 0 … 100, zug = Startpunkt beim Ziehen
    let W = 0, H = 0, D = 1, M = 1, WW = 100, gy = 0, last = 0, ids = [];
    const g = { an: false, muni: MUNI, pkt: 0, treffer: 0, schule: 62, phase: "menu", arm: 0, k: null, spur: [], platsch: [], t: 0, wind: 0,
      combo: 0, bestCombo: 0, gold: false, vogel: null, baum: null, flecken: [], teile: [], rauch: [], texte: [], beben: 0, zeit: 1, frost: 0, zonen: {} };
    // Welt: x 0 … WW (hochkant schmaler, damit alles groß genug ist), y nach oben. M = Pixel pro Einheit
    const size = () => { W = box.clientWidth; H = box.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; const ww = W > H ? 100 : 64; if (ww !== WW) { g.schule *= ww / WW; if (g.baum) g.baum.x *= ww / WW; WW = ww; } M = W / WW; gy = H * 0.8; };
    const X = (x) => x * M, Y = (y) => gy - y * M;
    const sag = (t, gut) => { ruf.textContent = t; ruf.className = "kp-ruf " + (gut === 2 ? "super" : gut ? "gut" : "schlecht"); if (ruf.animate) ruf.animate([{ transform: "scale(.4) rotate(-8deg)", opacity: 0 }, { transform: "scale(1.2) rotate(2deg)", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1600, fill: "forwards" }); };
    const muni = () => ($(".kp-muni").innerHTML = Array.from({ length: Math.max(MUNI, g.muni) }, (_, i) => `<i class="${i < g.muni ? "an" : ""}"></i>`).join(""));
    const pkt = () => ($(".kp-pkt").textContent = g.pkt);
    const comboZeigen = () => { const el = $(".kp-combo"); el.hidden = g.combo < 2; if (g.combo >= 2) { el.textContent = `🔥 ×${(1 + (g.combo - 1) * 0.5).toString().replace(".", ",")}`; if (el.animate && !CALM()) el.animate([{ transform: "scale(1.7) rotate(-10deg)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,1.8,.4,1)" }); } };
    const werte = () => { $(".kp-wert").textContent = kraft ? `${Math.round(winkel)}° · Kraft ${Math.round(kraft)}` : ""; };
    const start0 = () => { const w = (winkel * Math.PI) / 180, v = 12 + kraft * 0.42; return { x: 13, y: 9, vx: Math.cos(w) * v, vy: Math.sin(w) * v }; };

    // neue Lage nach einem Treffer: Schule woanders, Wind, vielleicht ein Baum
    function neueLage() {
      g.schule = WW * (0.5 + Math.random() * 0.35); g.flecken = [];
      g.wind = Math.round((Math.random() - 0.5) * (4 + Math.min(6, g.treffer * 1.5)));
      g.baum = g.treffer >= 1 && Math.random() < 0.55 ? { x: 22 + Math.random() * (g.schule - 36), h: 9 + Math.random() * 9 } : null;
      if (g.baum && g.baum.x > g.schule - 14) g.baum = null;
    }
    function neueFrage() {
      if (g.muni <= 0) return ende();
      g.phase = "frage"; ziel.hidden = true;
      if (!ids.length) ids = mix(CBahn.FRAGEN.map((_, i) => i));
      const q = (g.q = CBahn.FRAGEN[ids.pop()]), a = mix(q.a);
      frage.querySelector("strong").textContent = q.f;
      frage.querySelector(".kp-mol").innerHTML = q.m ? STRUKTUR.svg(q.m, { still: 1 }) : "";
      const ab = frage.querySelector(".kp-a"); ab.innerHTML = "";
      a.forEach((x) => { const b = document.createElement("button"); b.textContent = x; b.onclick = () => antwort(x === q.a[0], q.a[0], b); ab.appendChild(b); });
      frage.hidden = false; ab.firstChild.focus({ preventScroll: true });
    }
    function antwort(ok, richtig, b) {
      frage.querySelectorAll(".kp-a button").forEach((x) => { x.disabled = true; x.classList.toggle("ok", x.textContent === richtig); });
      if (!ok) b.classList.add("no");
      setTimeout(() => {
        frage.hidden = true;
        if (!ok) { g.muni--; muni(); g.combo = 0; comboZeigen(); sag("Falsch! Kürbis weg 🥲", 0); return setTimeout(neueFrage, 1300); }
        g.phase = "zielen"; kraft = 0; ziel.hidden = false; werte(); box.focus({ preventScroll: true });
        g.gold = Math.random() < 0.18; if (g.gold) sag("✨ Goldener Kürbis! ×2", 2);
        g.vogel = Math.random() < 0.4 ? { x: -6, y: 24 + Math.random() * 8, vx: 5 + Math.random() * 4, f: 0 } : null;
      }, ok ? 450 : 1100);
    }
    function feuer() {
      if (g.phase !== "zielen" || kraft < 12) { kraft = 0; werte(); return; }
      ziel.hidden = true; g.phase = "wurf"; g.arm = 0; g.muni--; muni();
      g.k = Object.assign(start0(), { r: 0, los: 0.2 }); g.spur = []; g.rauch = [];
      const T = ton(); if (T) { T.punch(); setTimeout(() => T.stop(), 200); }
    }
    // Ziehen: weg vom Ziel = Richtung, Länge = Kraft
    const ziehen = (e) => {
      jetzt = [e.clientX, e.clientY];
      const dx = e.clientX - zug[0], dy = e.clientY - zug[1], len = Math.hypot(dx, dy);
      if (len < 6) { kraft = 0; return werte(); }
      winkel = Math.max(10, Math.min(85, (Math.atan2(dy, -dx) * 180) / Math.PI));
      if (dx > 0 && dy < 0) winkel = dy < -dx ? 85 : 10; // nach vorn gezogen: nur am Rand
      const alt = Math.round(kraft / 10);
      kraft = Math.min(100, (len / (Math.min(W, H) * 0.62)) * 100); werte();
      const T = ton(); if (T && Math.round(kraft / 10) !== alt) T.tick();
    };
    box.addEventListener("pointerdown", (e) => { if (g.phase !== "zielen" || e.target.closest("button")) return; zug = [e.clientX, e.clientY]; kraft = 0; box.setPointerCapture(e.pointerId); ziel.classList.add("zieht"); e.preventDefault(); });
    box.addEventListener("pointermove", (e) => { if (zug) ziehen(e); });
    box.addEventListener("pointerup", (e) => { if (!zug) return; ziehen(e); zug = jetzt = null; ziel.classList.remove("zieht"); feuer(); });
    box.addEventListener("pointercancel", () => { zug = jetzt = null; kraft = 0; werte(); ziel.classList.remove("zieht"); });
    box.tabIndex = -1;
    box.addEventListener("keydown", (e) => {
      if (g.phase !== "zielen") return;
      const d = { ArrowUp: [3, 0], ArrowDown: [-3, 0], ArrowRight: [0, 4], ArrowLeft: [0, -4] }[e.key];
      if (d) { e.preventDefault(); if (!kraft) kraft = 50; winkel = Math.max(10, Math.min(85, winkel + d[0])); kraft = Math.max(12, Math.min(100, kraft + d[1])); werte(); }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); feuer(); }
    });

    // Kürbis zerplatzt: Stücke, Kerne, Saft
    function zerplatzen(x, y, n, gold) {
      if (CALM()) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 16, kern = Math.random() < 0.35;
        g.teile.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 6, t: 0, r: kern ? 0.35 : 0.5 + Math.random() * 0.8, f: kern ? "#fff3c4" : gold ? (Math.random() < 0.5 ? "#ffd54a" : "#e9a23b") : Math.random() < 0.5 ? ORANGE : "#f4a259", rot: Math.random() * 6, kern });
      }
    }
    function text(x, y, t, farbe) { g.texte.push({ x, y, t: 0, s: t, f: farbe || "#fff" }); }

    function landung(zone, x, y) {
      g.phase = "pause"; g.k = null; const T = ton();
      if (zone) {
        g.treffer++; g.combo++; g.bestCombo = Math.max(g.bestCombo, g.combo); g.zonen[zone] = (g.zonen[zone] || 0) + 1;
        const Z = ZONEN[zone], mult = (1 + (g.combo - 1) * 0.5) * (g.gold ? 2 : 1);
        const p = Math.round((Z.p + Math.max(0, Math.round((g.schule / WW - 0.4) * 300))) * mult);
        g.pkt += p; pkt(); comboZeigen();
        const e = Math.round(Z.e * (g.gold ? 2 : 1) + (g.combo - 1) * 2);
        if (window.Wallet) Wallet.add(e, "Katapult: " + Z.n.replace(/!.*/, "!"));
        if (window.Boerse) Boerse.schub("DACH", zone === "glocke" ? 0.12 : 0.06);
        sag(`${Z.n}${g.combo >= 2 ? `\nCombo ${g.combo}` : ""}`, zone === "glocke" || g.gold ? 2 : 1);
        text(x, y + 3, `+${p}`, g.gold ? "#ffd54a" : "#fff"); text(x, y + 7, `+${e} ${window.EINH || "e⁻"}`, "#00d632");
        g.flecken.push({ dx: x - g.schule, dy: y, r: 2 + Math.random() * 1.4, gold: g.gold });
        zerplatzen(x, y, zone === "glocke" ? 70 : 45, g.gold);
        g.beben = zone === "glocke" ? 1 : 0.6; g.wackel = 0.6; g.frost = 0.12;
        if (T) { T.boom(); T.gewinn(zone === "glocke" ? 2 : 1); }
        if (zone === "glocke" || g.combo >= 3) { if (window.AtomSlot && AtomSlot.regen) AtomSlot.regen(cv, zone === "glocke" ? 2 : 1, 1200); if (window.HandyFX) HandyFX.aura(zone === "glocke" ? "#ffd54a" : ORANGE, 2000, zone === "glocke"); }
        try { navigator.vibrate && navigator.vibrate(zone === "glocke" ? [60, 40, 120] : [50]); } catch (er) {}
      } else {
        g.combo = 0; comboZeigen();
        const baum = y > 0.5; // am Baum zerplatzt
        sag(baum ? "Baum im Weg! 🌳" : x < g.schule - 8 ? "Zu kurz!" : "Zu weit!", 0);
        g.platsch.push({ x, y: baum ? y : 0, t: 0, matsch: 1 }); zerplatzen(x, Math.max(0.5, y), 22, g.gold); g.beben = 0.25;
        if (T) T.verlust();
      }
      setTimeout(() => { if (zone) neueLage(); g.gold = false; neueFrage(); }, zone ? 1700 : 1500);
    }
    function treffer(k) {
      const s = g.schule;
      if (Math.abs(k.x - s) < 1.9 && k.y > 18 && k.y < 23.5) return "glocke";
      if (k.x > s - 11.5 && k.x < s + 11.5 && k.y < 19 - Math.abs(k.x - s) * 0.52 && k.y > 13) return "dach";
      if (k.x > s - 10 && k.x < s + 10 && k.y < 13) return k.y > 4.2 && k.y < 7.8 ? "fenster" : "wand"; // auf Fensterhöhe: Scheibe kaputt
      return null;
    }
    function schritt(dtEcht) {
      if (g.frost > 0) { g.frost -= dtEcht; return; } // kurzer Standbild-Moment beim Einschlag
      // Zeitlupe kurz vor der Schule
      let ziel_ = 1;
      if (g.phase === "wurf" && g.k && g.k.los <= 0 && !CALM()) { const d = g.schule - g.k.x; if (d > -12 && d < 14 && g.k.vy < 3 && g.k.y < 26) ziel_ = 0.35; }
      g.zeit += (ziel_ - g.zeit) * Math.min(1, dtEcht * 10);
      const dt = dtEcht * g.zeit;
      g.t += dt; g.wackel = Math.max(0, (g.wackel || 0) - dtEcht); g.beben = Math.max(0, g.beben - dtEcht * 1.8);
      if (g.vogel) { const v = g.vogel; v.x += v.vx * dt; v.f += dt * 10; if (v.x > WW + 8) g.vogel = null; }
      if (g.phase === "wurf" && g.k) {
        const k = g.k; g.arm = Math.min(1, g.arm + dt * 7);
        if (k.los > 0) { k.los -= dt; return; }
        k.vy -= G * dt; k.vx += g.wind * dt * 0.6; k.x += k.vx * dt; k.y += k.vy * dt; k.r += dt * 9;
        if (g.spur.length === 0 || Math.hypot(k.x - g.spur[g.spur.length - 1][0], k.y - g.spur[g.spur.length - 1][1]) > 2.2) g.spur.push([k.x, k.y]);
        if (!CALM() && Math.random() < 0.6) g.rauch.push({ x: k.x - k.vx * 0.02, y: k.y - k.vy * 0.02, t: 0, gold: g.gold });
        if (g.vogel && Math.hypot(k.x - g.vogel.x, k.y - g.vogel.y) < 2.6) { // Taube getroffen
          const v = g.vogel; g.vogel = null; g.muni++; muni(); g.pkt += 50; pkt(); text(v.x, v.y + 2, "+1 🎃  +50", "#ffd54a"); sag("Taube! Extra-Kürbis", 2);
          for (let i = 0; i < 14; i++) g.teile.push({ x: v.x, y: v.y, vx: (Math.random() - 0.5) * 10, vy: Math.random() * 6, t: 0, r: 0.5, f: "#fff", rot: 0, feder: 1 });
          const T = ton(); if (T) T.gewinn(1);
        }
        if (g.baum) { const b = g.baum; if (Math.hypot(k.x - b.x, k.y - b.h) < 4.2 || (Math.abs(k.x - b.x) < 0.9 && k.y < b.h - 2)) return landung(null, k.x, k.y); }
        const z = treffer(k); if (z) return landung(z, k.x, k.y);
        if (k.y <= 0 || k.x > WW + 10) return landung(null, Math.min(k.x, WW), 0);
      } else if (g.phase !== "wurf") g.arm = Math.max(0, g.arm - dt * 1.5);
      g.platsch.forEach((p) => (p.t += dt));
      for (let i = g.teile.length - 1; i >= 0; i--) { const p = g.teile[i]; p.t += dt; p.vy -= (p.feder ? 6 : G) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 8; if (p.y < 0 && !p.feder) { p.y = 0; p.vy *= -0.3; p.vx *= 0.6; } if (p.t > 2.2) g.teile.splice(i, 1); }
      for (let i = g.rauch.length - 1; i >= 0; i--) { g.rauch[i].t += dt; if (g.rauch[i].t > 0.6) g.rauch.splice(i, 1); }
      for (let i = g.texte.length - 1; i >= 0; i--) { g.texte[i].t += dtEcht; if (g.texte[i].t > 1.5) g.texte.splice(i, 1); }
    }
    // ---------- Zeichnen ----------
    const kreis = (x, y, r, f, lw) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    const re = (x, y, w, h, f, lw) => { c.beginPath(); c.rect(x, y, w, h); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    function kuerbis(x, y, r, rot, gold) {
      c.save(); c.translate(x, y); c.rotate(rot || 0);
      if (gold) { c.shadowColor = "#ffd54a"; c.shadowBlur = r * 2.2; }
      c.beginPath(); c.ellipse(0, 0, r * 1.25, r, 0, 0, 7); c.fillStyle = gold ? "#ffd54a" : ORANGE; c.fill(); c.shadowBlur = 0; c.lineWidth = Math.max(2, r * 0.18); c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(-r * 0.45, -r * 0.85); c.quadraticCurveTo(-r * 0.9, 0, -r * 0.45, r * 0.85); c.moveTo(r * 0.45, -r * 0.85); c.quadraticCurveTo(r * 0.9, 0, r * 0.45, r * 0.85); c.strokeStyle = gold ? "#b8860b" : "#b55a17"; c.lineWidth = Math.max(1, r * 0.12); c.stroke();
      // Gesicht
      c.fillStyle = INK; c.beginPath(); c.moveTo(-r * 0.55, -r * 0.15); c.lineTo(-r * 0.3, -r * 0.45); c.lineTo(-r * 0.1, -r * 0.15); c.moveTo(r * 0.1, -r * 0.15); c.lineTo(r * 0.3, -r * 0.45); c.lineTo(r * 0.55, -r * 0.15); c.fill();
      c.beginPath(); c.moveTo(-r * 0.55, r * 0.2); c.quadraticCurveTo(0, r * 0.75, r * 0.55, r * 0.2); c.quadraticCurveTo(0, r * 0.45, -r * 0.55, r * 0.2); c.fill();
      c.beginPath(); c.moveTo(0, -r * 0.9); c.lineTo(r * 0.15, -r * 1.35); c.strokeStyle = GRUEN; c.lineWidth = Math.max(2, r * 0.22); c.stroke();
      c.restore();
    }
    function wolke(x, y, s) { c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.ellipse(X(x), Y(y), 6 * s * M, 2.2 * s * M, 0, 0, 7); c.ellipse(X(x - 2.6 * s), Y(y + 0.6 * s), 3 * s * M, 2.3 * s * M, 0, 0, 7); c.ellipse(X(x + 2 * s), Y(y + 1.2 * s), 3.4 * s * M, 2.8 * s * M, 0, 0, 7); c.fill(); }
    function baumZeichnen(x, h, klein) {
      const l = Math.max(2, M * 0.4), s = klein ? 0.6 : 1;
      re(X(x - 0.7 * s), Y(h - 2), 1.4 * s * M, (h - 2) * M, "#8a5a34", l);
      c.beginPath(); c.arc(X(x), Y(h), 4 * s * M, 0, 7); c.arc(X(x - 2.6 * s), Y(h - 1.4 * s), 2.6 * s * M, 0, 7); c.arc(X(x + 2.6 * s), Y(h - 1.2 * s), 2.8 * s * M, 0, 7);
      c.fillStyle = klein ? "#4f9a5f" : "#3f8a4f"; c.fill(); c.lineWidth = l; c.strokeStyle = INK; c.stroke();
    }
    function schule(s) {
      const l = Math.max(2, M * 0.45), x0 = X(s - 10), w = 20 * M;
      c.save(); if (g.wackel) c.translate(Math.sin(g.t * 60) * 4 * g.wackel, 0);
      // Glockenturm mit Fahne (zeigt den Wind)
      re(X(s - 1.6), Y(22.4), 3.2 * M, 4.6 * M, "#fff", l * 0.8);
      c.beginPath(); c.moveTo(X(s - 2.3), Y(22.4)); c.lineTo(X(s), Y(24.6)); c.lineTo(X(s + 2.3), Y(22.4)); c.closePath(); c.fillStyle = ROT; c.fill(); c.lineWidth = l * 0.8; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(X(s), Y(19.6), 0.95 * M, Math.PI, 0); c.lineTo(X(s + 1.15), Y(18.9)); c.lineTo(X(s - 1.15), Y(18.9)); c.closePath(); c.fillStyle = GOLD; c.fill(); c.lineWidth = l * 0.6; c.stroke();
      c.beginPath(); c.moveTo(X(s), Y(24.6)); c.lineTo(X(s), Y(28.5)); c.lineWidth = l * 0.6; c.stroke();
      const fw = Math.max(0.6, Math.min(4, Math.abs(g.wind))) * (g.wind < 0 ? -1 : 1), wel = Math.sin(g.t * 8) * 0.35;
      c.beginPath(); c.moveTo(X(s), Y(28.4)); c.quadraticCurveTo(X(s + fw * 0.5), Y(28 + wel), X(s + fw), Y(27.8)); c.lineTo(X(s + fw), Y(26.6)); c.quadraticCurveTo(X(s + fw * 0.5), Y(26.8 - wel), X(s), Y(26.9)); c.closePath();
      c.fillStyle = g.wind ? ROT : "#e5383b"; c.fill(); c.lineWidth = l * 0.5; c.stroke();
      re(x0, Y(13), w, 13 * M, "#fff", l);
      for (let i = 0; i < 6; i++) re(x0, Y(13 - i * 2.2), w, 0.01, null, 0), c.beginPath(), c.moveTo(x0, Y(1 + i * 2.2)), c.lineTo(x0 + w, Y(1 + i * 2.2)), c.lineWidth = 1, c.strokeStyle = "rgba(17,24,39,.08)", c.stroke();
      c.beginPath(); c.moveTo(X(s - 11.5), Y(13)); c.lineTo(X(s), Y(19)); c.lineTo(X(s + 11.5), Y(13)); c.closePath(); c.fillStyle = ROT; c.fill(); c.lineWidth = l; c.strokeStyle = INK; c.stroke();
      for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(X(s - 11.5 + i * 2.9), Y(13 + i * 1.5)); c.lineTo(X(s + 11.5 - i * 2.9), Y(13 + i * 1.5)); c.lineWidth = 1.2; c.strokeStyle = "rgba(17,24,39,.3)"; c.stroke(); }
      for (const fx of [-7.5, -3.5, 3.5]) { re(X(s + fx), Y(7.5), 3 * M, 3 * M, HELL, l * 0.8); c.beginPath(); c.moveTo(X(s + fx + 1.5), Y(7.5)); c.lineTo(X(s + fx + 1.5), Y(4.5)); c.moveTo(X(s + fx), Y(6)); c.lineTo(X(s + fx + 3), Y(6)); c.lineWidth = l * 0.5; c.stroke(); }
      re(X(s + 6.5), Y(5.5), 2.6 * M, 5.5 * M, "#2f5d9e", l * 0.8);
      re(X(s - 8), Y(12), 16 * M, 3 * M, GOLD, l * 0.8);
      c.fillStyle = INK; c.font = `${1.55 * M}px "Archivo Black",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GRUNDSCHULE", X(s), Y(10.5));
      c.save(); c.translate(X(s + 7.8), Y(3.2)); c.rotate(-0.1); re(-1.6 * M, -0.7 * M, 3.2 * M, 1.4 * M, "#fff", l * 0.6); c.fillStyle = INK; c.font = `${0.95 * M}px "Archivo Black",sans-serif`; c.fillText("ZU", 0, 0); c.restore();
      // Kürbisflecken, die an der Schule kleben bleiben
      for (const f of g.flecken) { c.save(); c.translate(X(s + f.dx), Y(f.dy)); c.beginPath(); for (let i = 0; i < 14; i++) { const r = (i % 2 ? 0.55 : 1) * f.r * M, a = (i / 14) * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = f.gold ? "#ffd54a" : ORANGE; c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
        c.beginPath(); c.moveTo(0, f.r * M * 0.6); c.lineTo(0, f.r * M * 1.8); c.lineWidth = f.r * M * 0.3; c.strokeStyle = f.gold ? "#ffd54a" : ORANGE; c.stroke(); c.restore(); }
      c.restore();
    }
    function bild() {
      c.setTransform(D, 0, 0, D, 0, 0); c.lineJoin = c.lineCap = "round";
      if (g.beben && !CALM()) c.translate((Math.random() - 0.5) * 14 * g.beben, (Math.random() - 0.5) * 10 * g.beben);
      // Himmel
      const hg = c.createLinearGradient(0, 0, 0, gy); hg.addColorStop(0, "#7fb3ef"); hg.addColorStop(1, "#d6e6fa"); c.fillStyle = hg; c.fillRect(-20, -20, W + 40, gy + 20);
      // Sonne mit Strahlen
      c.save(); c.translate(X(WW * 0.84), Y(39)); c.rotate(g.t * 0.2); c.fillStyle = "rgba(255,213,74,.35)"; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(10 * M, -1.3 * M); c.lineTo(10 * M, 1.3 * M); c.fill(); } c.restore();
      kreis(X(WW * 0.84), Y(39), 5.5 * M, "#ffd54a", 2.5);
      // Wolken ziehen mit dem Wind
      for (const [x0, y, s, v] of [[0.2, 41, 1, 1], [0.6, 46, 0.8, 0.7], [0.95, 36, 0.65, 1.3]]) { const span = WW + 30; let x = ((x0 * WW + g.t * (0.8 + g.wind * 0.5) * v) % span + span) % span - 15; wolke(x, y, s); }
      // Hügel im Hintergrund
      c.fillStyle = "#9cc8a0"; c.beginPath(); c.moveTo(-10, gy); for (let x = 0; x <= WW + 2; x += 2) c.lineTo(X(x), Y(6 + Math.sin(x * 0.09) * 3 + Math.sin(x * 0.23) * 1.4)); c.lineTo(W + 10, gy); c.fill();
      c.fillStyle = "#7fb685"; c.beginPath(); c.moveTo(-10, gy); for (let x = 0; x <= WW + 2; x += 2) c.lineTo(X(x), Y(3 + Math.sin(x * 0.13 + 2) * 2)); c.lineTo(W + 10, gy); c.fill();
      for (const x of [WW * 0.38, WW * 0.95]) baumZeichnen(x, 6.5, true);
      // Boden mit Streifen
      re(-20, gy, W + 40, H - gy + 20, GRUEN); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.05)"; c.fillRect((i * W) / 12, gy, W / 12, H - gy); }
      c.beginPath(); c.moveTo(-20, gy); c.lineTo(W + 20, gy); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      // Wind
      if (g.wind) { c.fillStyle = INK; c.font = `800 ${2.2 * M}px "Inter Tight",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`Wind ${g.wind > 0 ? "→" : "←"} ${Math.abs(g.wind)}`, X(WW / 2), Y(33)); }
      schule(g.schule);
      if (g.baum) baumZeichnen(g.baum.x, g.baum.h);
      // Taube
      if (g.vogel) { const v = g.vogel, fl = Math.sin(v.f) * 1.2; c.save(); c.translate(X(v.x), Y(v.y)); c.beginPath(); c.ellipse(0, 0, 1.4 * M, 0.9 * M, 0, 0, 7); c.fillStyle = "#e5e7eb"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-0.3 * M, -0.2 * M); c.lineTo(-1.2 * M, -fl * M - 0.6 * M); c.lineTo(0.6 * M, -0.3 * M); c.fillStyle = "#cbd2dc"; c.fill(); c.stroke(); kreis(1.3 * M, -0.5 * M, 0.6 * M, "#e5e7eb", 2); kreis(1.5 * M, -0.6 * M, 0.12 * M, INK); c.beginPath(); c.moveTo(1.85 * M, -0.45 * M); c.lineTo(2.3 * M, -0.3 * M); c.strokeStyle = "#e9a23b"; c.lineWidth = 2; c.stroke(); c.restore(); }
      // Matsch am Boden
      for (const p of g.platsch) { c.fillStyle = ORANGE; c.beginPath(); c.ellipse(X(p.x), Y(p.y), 2.6 * M, 0.9 * M, 0, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
      // Flugbahn und Rauch
      for (const [x, y] of g.spur) kreis(X(x), Y(y), Math.max(1.5, 0.3 * M), "rgba(17,24,39,.28)");
      for (const r of g.rauch) { const a = 1 - r.t / 0.6; c.globalAlpha = a * 0.7; kreis(X(r.x), Y(r.y), (0.5 + r.t * 2.4) * M, r.gold ? "#fff3c4" : "#fff"); c.globalAlpha = 1; }
      // Katapult: Arm dreht beim Schuss nach vorn
      const l = Math.max(2.5, M * 0.55), ax = X(12), ay = Y(6.5), a = -0.25 + g.arm * 1.9;
      c.beginPath(); c.moveTo(X(6), gy); c.lineTo(ax, ay); c.lineTo(X(18), gy); c.lineWidth = l * 3.2; c.strokeStyle = INK; c.stroke(); c.lineWidth = l * 1.8; c.strokeStyle = "#b07a48"; c.stroke();
      const spann = g.phase === "zielen" ? kraft / 100 : 0; // beim Ziehen geht der Arm weiter nach hinten
      if (spann) { c.beginPath(); c.moveTo(X(6), gy - 2 * M); c.lineTo(ax - Math.cos(-a + spann * 0.55) * 6 * M, ay - Math.sin(-a + spann * 0.55) * 6 * M); c.lineWidth = 2; c.strokeStyle = "#5a3d20"; c.stroke(); }
      c.save(); c.translate(ax, ay); c.rotate(-a + spann * 0.55 + (spann ? Math.sin(g.t * 50) * 0.01 * spann : 0));
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-9 * M, 0); c.lineWidth = l * 2.4; c.strokeStyle = "#8a5a34"; c.stroke();
      c.beginPath(); c.arc(-9 * M, -0.6 * M, 1.6 * M, 0, Math.PI); c.lineWidth = l; c.strokeStyle = INK; c.stroke();
      if ((g.phase !== "wurf" && g.phase !== "pause" && g.muni > 0) || (g.phase === "wurf" && g.k && g.k.los > 0)) kuerbis(-9 * M, -2.1 * M, 1.4 * M, 0, g.gold && g.phase !== "frage");
      c.restore(); kreis(ax, ay, M * 0.9, GOLD, l * 0.7);
      for (const x of [6.5, 17.5]) kreis(X(x), gy - M * 1.2, M * 1.4, GOLD, l * 0.7);
      if (g.k && g.k.los <= 0) kuerbis(X(g.k.x), Y(g.k.y), 1.4 * M, g.k.r, g.gold);
      // Stücke und Kerne
      for (const p of g.teile) { c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(p.rot); c.globalAlpha = Math.min(1, 2.2 - p.t); c.fillStyle = p.f; c.beginPath(); if (p.kern || p.feder) c.ellipse(0, 0, p.r * M, p.r * 0.5 * M, 0, 0, 7); else { c.moveTo(-p.r * M, 0); c.lineTo(0, -p.r * M); c.lineTo(p.r * M, p.r * 0.4 * M); c.closePath(); } c.fill(); if (!p.kern && !p.feder) { c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); } c.restore(); }
      c.globalAlpha = 1;
      // Punkte steigen auf
      for (const t of g.texte) { const s = Math.min(1, t.t * 6), y = Y(t.y) - t.t * 40; c.save(); c.globalAlpha = Math.min(1, (1.5 - t.t) * 2); c.translate(X(t.x), y); c.scale(0.6 + s * 0.5, 0.6 + s * 0.5); c.font = `${2.6 * M}px "Archivo Black",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(t.s, 0, 0); c.fillStyle = t.f; c.fillText(t.s, 0, 0); c.restore(); }
      // Vorschau der Flugbahn beim Zielen (das erste Stück, wie bei der Steinschleuder)
      if (g.phase === "zielen" && kraft >= 12) {
        const k = start0(); let n = 0;
        for (let t = 0; t < 0.85; t += 0.05) { const x = k.x + k.vx * t + 0.3 * g.wind * t * t, y = k.y + k.vy * t - 0.5 * G * t * t; if (y < 0) break; kreis(X(x), Y(y), Math.max(2.5, (0.6 - n * 0.025) * M), n % 2 ? "#fff" : INK, n % 2 ? 1.5 : 0); n++; }
      }
      if (zug && jetzt && g.phase === "zielen") { // Gummiband vom Startpunkt zum Finger
        const r = box.getBoundingClientRect(); c.setLineDash([4, 6]); c.beginPath(); c.moveTo(zug[0] - r.left, zug[1] - r.top); c.lineTo(jetzt[0] - r.left, jetzt[1] - r.top); c.lineWidth = 3; c.strokeStyle = "rgba(17,24,39,.55)"; c.stroke(); c.setLineDash([]);
        kreis(zug[0] - r.left, zug[1] - r.top, 5, INK); kreis(jetzt[0] - r.left, jetzt[1] - r.top, 9, "#e07a2b", 2.5);
      }
      // Zeitlupe: dunkler Rand
      if (g.zeit < 0.8) { const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${(0.8 - g.zeit) * 0.8})`); c.fillStyle = v; c.fillRect(-20, -20, W + 40, H + 40); }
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
      g.phase = "menu"; ziel.hidden = frage.hidden = true;
      const rek = g.pkt > B.best; if (rek) { B.best = g.pkt; save(); }
      menu.querySelector("h2").textContent = rek && g.pkt ? "Neuer Rekord!" : g.treffer ? "Schulschluss!" : "Keine Kürbisse mehr";
      menu.querySelector(".kp-info").hidden = true;
      const z = Object.entries(ZONEN).filter(([k]) => g.zonen[k]).map(([k, x]) => `${x.n.split("!")[0]}! ×${g.zonen[k]}`).join(" · ");
      menu.querySelector(".kp-erg").innerHTML = `<b>${g.pkt}</b> Punkte<br>${g.treffer} Treffer${g.bestCombo >= 2 ? ` · beste Combo ${g.bestCombo}` : ""}${z ? `<br><small>${z}</small>` : ""}${rek ? "" : `<br>Rekord: ${B.best}`}`;
      menu.querySelector("button").textContent = "Nochmal"; menu.hidden = false; menu.querySelector("button").focus({ preventScroll: true });
      if (rek && g.pkt && window.AtomSlot && AtomSlot.regen && !CALM()) AtomSlot.regen(cv, 2, 1500);
    }
    menu.querySelector("button").onclick = () => { Object.assign(g, { muni: MUNI, pkt: 0, treffer: 0, schule: WW * 0.62, platsch: [], spur: [], wind: 0, k: null, combo: 0, bestCombo: 0, baum: null, flecken: [], teile: [], texte: [], zonen: {}, vogel: null }); muni(); pkt(); comboZeigen(); menu.hidden = true; neueFrage(); };
    menu.querySelector(".kp-erg").textContent = B.best ? "Rekord: " + B.best : "";
    document.addEventListener("visibilitychange", () => (last = 0));
    size(); muni(); werte(); requestAnimationFrame(lauf);
    // schuss(w, k): nur für Tests – feuert direkt mit Winkel und Kraft
    return { g, schuss(w, k) { if (g.phase !== "zielen") return false; winkel = w; kraft = k; feuer(); return true; } };
  }
  return { start };
})();
