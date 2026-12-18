// Kürbis-Katapult: Minispiel auf dem Handy (handy.js öffnet es mit Katapult.start(...)).
// Vor jedem Schuss eine Frage: richtig = schießen, falsch = der Kürbis ist weg.
// 5 Kürbisse pro Runde. Zielen wie bei der Steinschleuder: zurückziehen, Flugbahn sehen, loslassen.
// Tastatur: Pfeile = Winkel und Kraft, Leertaste oder Enter = Feuer. Es ist Sonntag, die Schule ist leer.
window.Katapult = (function () {
  const INK = "#111827", GOLD = "#e9c46a", ROT = "#c0392b", GRUEN = "#2e7d4f", HELL = "#c9d9f0", ORANGE = "#e07a2b";
  const G = 30, MUNI = 5;
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function start(root, S, save) {
    const B = S.kat || (S.kat = { best: 0 });
    root.innerHTML = `<div class="kp"><canvas aria-label="Katapult und Grundschule"></canvas>
      <div class="kp-hud"><span class="kp-muni" aria-label="Kürbisse übrig"></span><b class="kp-pkt">0</b></div>
      <p class="kp-ruf" role="status"></p>
      <div class="kp-frage" hidden><strong></strong><div class="kp-mol"></div><div class="kp-a"></div></div>
      <div class="kp-ziel" hidden><span class="kp-hand" aria-hidden="true">👆</span><b>Zieh zurück und lass los!</b><small class="kp-wert"></small></div>
      <div class="kp-menu"><h2>Kürbis-Katapult</h2><p class="kp-info">Beantworte die Frage, dann darfst du schießen. Triff die Grundschule!</p><p class="kp-erg"></p><button class="hy-cta">Los</button></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".kp"), cv = $("canvas"), c = cv.getContext("2d");
    const frage = $(".kp-frage"), ziel = $(".kp-ziel"), menu = $(".kp-menu"), ruf = $(".kp-ruf");
    let winkel = 45, kraft = 0, zug = null, jetzt = null; // kraft 0 … 100, zug = Startpunkt beim Ziehen
    let W = 0, H = 0, D = 1, M = 1, WW = 100, gy = 0, last = 0, ids = [];
    const g = { an: false, muni: MUNI, pkt: 0, treffer: 0, schule: 62, phase: "menu", arm: 0, k: null, spur: [], platsch: [], t: 0, wind: 0 };
    // Welt: x 0 … WW (hochkant schmaler, damit alles groß genug ist), y nach oben. M = Pixel pro Einheit
    const size = () => { W = box.clientWidth; H = box.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; const ww = W > H ? 100 : 64; if (ww !== WW) { g.schule *= ww / WW; WW = ww; } M = W / WW; gy = H * 0.8; };
    const X = (x) => x * M, Y = (y) => gy - y * M;
    const sag = (t, gut) => { ruf.textContent = t; ruf.className = "kp-ruf " + (gut ? "gut" : "schlecht"); if (ruf.animate) ruf.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, fill: "forwards" }); };
    const muni = () => ($(".kp-muni").innerHTML = Array.from({ length: MUNI }, (_, i) => `<i class="${i < g.muni ? "an" : ""}"></i>`).join(""));
    const pkt = () => ($(".kp-pkt").textContent = g.pkt);
    const werte = () => { $(".kp-wert").textContent = kraft ? `${Math.round(winkel)}° · Kraft ${Math.round(kraft)}` : ""; };
    const start0 = () => { const w = (winkel * Math.PI) / 180, v = 12 + kraft * 0.42; return { x: 13, y: 9, vx: Math.cos(w) * v, vy: Math.sin(w) * v }; };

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
        if (!ok) { g.muni--; muni(); sag("Falsch! Kürbis weg 🥲", 0); return setTimeout(neueFrage, 1300); }
        g.phase = "zielen"; kraft = 0; ziel.hidden = false; werte(); box.focus({ preventScroll: true });
      }, ok ? 450 : 1100);
    }
    function feuer() {
      if (g.phase !== "zielen" || kraft < 12) { kraft = 0; werte(); return; }
      ziel.hidden = true; g.phase = "wurf"; g.arm = 0; g.muni--; muni();
      g.k = Object.assign(start0(), { r: 0, los: 0.2 }); g.spur = [];
    }
    // Ziehen: weg vom Ziel = Richtung, Länge = Kraft
    const ziehen = (e) => {
      jetzt = [e.clientX, e.clientY];
      const dx = e.clientX - zug[0], dy = e.clientY - zug[1], len = Math.hypot(dx, dy);
      if (len < 6) { kraft = 0; return werte(); }
      winkel = Math.max(10, Math.min(85, (Math.atan2(dy, -dx) * 180) / Math.PI));
      if (dx > 0 && dy < 0) winkel = dy < -dx ? 85 : 10; // nach vorn gezogen: nur am Rand
      kraft = Math.min(100, (len / (Math.min(W, H) * 0.62)) * 100); werte();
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
    function landung(hit, x, y) {
      g.phase = "pause"; g.k = null;
      if (hit) { g.treffer++; const p = 100 + Math.round((g.schule / WW - 0.4) * 400); g.pkt += p; pkt(); if (window.Wallet) Wallet.add(8, "Katapult-Treffer"); if (window.Boerse) Boerse.schub("DACH", 0.06);
        sag(hit === "dach" ? `PLATSCH! Aufs Dach +${p}` : `Volltreffer! +${p}`, 1); g.platsch.push({ x, y, t: 0 }); g.wackel = 0.5; }
      else { sag(x < g.schule - 8 ? "Zu kurz!" : "Zu weit!", 0); g.platsch.push({ x, y: 0, t: 0, matsch: 1 }); }
      setTimeout(() => { if (hit) { g.schule = WW * (0.48 + Math.random() * 0.37); g.wind = Math.round((Math.random() - 0.5) * 6); } neueFrage(); }, 1500);
    }
    function schritt(dt) {
      g.t += dt; g.wackel = Math.max(0, (g.wackel || 0) - dt);
      if (g.phase === "wurf" && g.k) {
        const k = g.k; g.arm = Math.min(1, g.arm + dt * 7);
        if (k.los > 0) { k.los -= dt; return; }
        k.vy -= G * dt; k.vx += g.wind * dt * 0.6; k.x += k.vx * dt; k.y += k.vy * dt; k.r += dt * 9;
        if (g.spur.length === 0 || Math.hypot(k.x - g.spur[g.spur.length - 1][0], k.y - g.spur[g.spur.length - 1][1]) > 2.2) g.spur.push([k.x, k.y]);
        const s = g.schule;
        if (k.x > s - 11 && k.x < s + 11 && k.y < 19 - Math.abs(k.x - s) * 0.55 && k.y > 13) return landung("dach", k.x, k.y);
        if (k.x > s - 10 && k.x < s + 10 && k.y < 13) return landung("wand", k.x, k.y);
        if (k.y <= 0 || k.x > WW + 10) return landung(false, Math.min(k.x, WW), 0);
      } else if (g.phase !== "wurf") g.arm = Math.max(0, g.arm - dt * 1.5);
      g.platsch.forEach((p) => (p.t += dt));
    }
    // ---------- Zeichnen ----------
    const kreis = (x, y, r, f, lw) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    const re = (x, y, w, h, f, lw) => { c.beginPath(); c.rect(x, y, w, h); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    function kuerbis(x, y, r, rot) {
      c.save(); c.translate(x, y); c.rotate(rot || 0);
      c.beginPath(); c.ellipse(0, 0, r * 1.25, r, 0, 0, 7); c.fillStyle = ORANGE; c.fill(); c.lineWidth = Math.max(2, r * 0.18); c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(-r * 0.45, -r * 0.85); c.quadraticCurveTo(-r * 0.9, 0, -r * 0.45, r * 0.85); c.moveTo(r * 0.45, -r * 0.85); c.quadraticCurveTo(r * 0.9, 0, r * 0.45, r * 0.85); c.strokeStyle = "#b55a17"; c.lineWidth = Math.max(1, r * 0.12); c.stroke();
      c.beginPath(); c.moveTo(0, -r * 0.9); c.lineTo(r * 0.15, -r * 1.35); c.strokeStyle = GRUEN; c.lineWidth = Math.max(2, r * 0.22); c.stroke();
      c.restore();
    }
    function schule(s) {
      const l = Math.max(2, M * 0.45), x0 = X(s - 10), w = 20 * M;
      c.save(); if (g.wackel) c.translate(Math.sin(g.t * 60) * 4 * g.wackel, 0);
      re(x0, Y(13), w, 13 * M, "#fff", l);
      c.beginPath(); c.moveTo(X(s - 11.5), Y(13)); c.lineTo(X(s), Y(19)); c.lineTo(X(s + 11.5), Y(13)); c.closePath(); c.fillStyle = ROT; c.fill(); c.lineWidth = l; c.strokeStyle = INK; c.stroke();
      for (const fx of [-7.5, -3.5, 3.5]) { re(X(s + fx), Y(7.5), 3 * M, 3 * M, HELL, l * 0.8); }
      re(X(s + 6.5), Y(5.5), 2.6 * M, 5.5 * M, "#2f5d9e", l * 0.8);
      re(X(s - 8), Y(12), 16 * M, 3 * M, GOLD, l * 0.8);
      c.fillStyle = INK; c.font = `${1.55 * M}px "Archivo Black",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GRUNDSCHULE", X(s), Y(10.5));
      c.save(); c.translate(X(s + 7.8), Y(3.2)); c.rotate(-0.1); re(-1.6 * M, -0.7 * M, 3.2 * M, 1.4 * M, "#fff", l * 0.6); c.fillStyle = INK; c.font = `${0.95 * M}px "Archivo Black",sans-serif`; c.fillText("ZU", 0, 0); c.restore();
      c.restore();
    }
    function bild() {
      c.setTransform(D, 0, 0, D, 0, 0); c.lineJoin = c.lineCap = "round";
      c.fillStyle = HELL; c.fillRect(0, 0, W, H);
      kreis(X(WW * 0.82), Y(38), 6 * M, GOLD);
      c.fillStyle = "#fff"; for (const [x, y] of [[WW * 0.22, 40], [WW * 0.55, 46]]) { c.beginPath(); c.ellipse(X(x), Y(y), 7 * M, 2.4 * M, 0, 0, 7); c.fill(); }
      re(0, gy, W, H - gy, GRUEN); c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      // Wind
      if (g.wind) { c.fillStyle = INK; c.font = `800 ${2.4 * M}px "Inter Tight",sans-serif`; c.textAlign = "center"; c.fillText(`Wind ${g.wind > 0 ? "→" : "←"} ${Math.abs(g.wind)}`, X(WW / 2), Y(32)); }
      schule(g.schule);
      // Matsch und Platsch
      for (const p of g.platsch) {
        if (p.matsch) { c.fillStyle = ORANGE; c.beginPath(); c.ellipse(X(p.x), gy, 2.6 * M, 0.9 * M, 0, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); continue; }
        const s = Math.min(1, p.t * 6); c.save(); c.translate(X(p.x), Y(p.y)); c.scale(s, s); c.beginPath();
        for (let i = 0; i < 16; i++) { const r = (i % 2 ? 1.6 : 3.4) * M, a = (i / 16) * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        c.closePath(); c.fillStyle = ORANGE; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore();
      }
      // Flugbahn
      c.fillStyle = "rgba(17,24,39,.35)"; for (const [x, y] of g.spur) kreis(X(x), Y(y), Math.max(1.5, 0.35 * M), "rgba(17,24,39,.35)");
      // Katapult: Arm dreht beim Schuss nach vorn
      const l = Math.max(2.5, M * 0.55), ax = X(12), ay = Y(6.5), a = -0.25 + g.arm * 1.9;
      c.beginPath(); c.moveTo(X(6), gy); c.lineTo(ax, ay); c.lineTo(X(18), gy); c.lineWidth = l * 3.2; c.strokeStyle = INK; c.stroke(); c.lineWidth = l * 1.8; c.strokeStyle = "#b07a48"; c.stroke();
      const spann = g.phase === "zielen" ? kraft / 100 : 0; // beim Ziehen geht der Arm weiter nach hinten
      c.save(); c.translate(ax, ay); c.rotate(-a + spann * 0.55);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-9 * M, 0); c.lineWidth = l * 2.4; c.strokeStyle = "#8a5a34"; c.stroke();
      c.beginPath(); c.arc(-9 * M, -0.6 * M, 1.6 * M, 0, Math.PI); c.lineWidth = l; c.strokeStyle = INK; c.stroke();
      if (g.phase !== "wurf" && g.phase !== "pause" && g.muni > 0) kuerbis(-9 * M, -2.1 * M, 1.4 * M);
      if (g.phase === "wurf" && g.k && g.k.los > 0) kuerbis(-9 * M, -2.1 * M, 1.4 * M);
      c.restore(); kreis(ax, ay, M * 0.9, GOLD, l * 0.7);
      for (const x of [6.5, 17.5]) kreis(X(x), gy - M * 1.2, M * 1.4, GOLD, l * 0.7);
      if (g.k && g.k.los <= 0) kuerbis(X(g.k.x), Y(g.k.y), 1.4 * M, g.k.r);
      // Vorschau der Flugbahn beim Zielen (das erste Stück, wie bei der Steinschleuder)
      if (g.phase === "zielen" && kraft >= 12) {
        const k = start0(); let n = 0;
        for (let t = 0; t < 0.85; t += 0.05) { const x = k.x + k.vx * t + 0.3 * g.wind * t * t, y = k.y + k.vy * t - 0.5 * G * t * t; if (y < 0) break; kreis(X(x), Y(y), Math.max(2.5, (0.6 - n * 0.025) * M), n % 2 ? "#fff" : INK, n % 2 ? 1.5 : 0); n++; }
      }
      if (zug && jetzt && g.phase === "zielen") { // Gummiband vom Startpunkt zum Finger
        const r = box.getBoundingClientRect(); c.setLineDash([4, 6]); c.beginPath(); c.moveTo(zug[0] - r.left, zug[1] - r.top); c.lineTo(jetzt[0] - r.left, jetzt[1] - r.top); c.lineWidth = 3; c.strokeStyle = "rgba(17,24,39,.55)"; c.stroke(); c.setLineDash([]);
        kreis(zug[0] - r.left, zug[1] - r.top, 5, INK); kreis(jetzt[0] - r.left, jetzt[1] - r.top, 9, "#e07a2b", 2.5);
      }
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
      menu.querySelector(".kp-erg").innerHTML = `<b>${g.pkt}</b> Punkte<br>${g.treffer} von ${MUNI} getroffen${rek ? "" : `<br>Rekord: ${B.best}`}`;
      menu.querySelector("button").textContent = "Nochmal"; menu.hidden = false; menu.querySelector("button").focus({ preventScroll: true });
    }
    menu.querySelector("button").onclick = () => { Object.assign(g, { muni: MUNI, pkt: 0, treffer: 0, schule: WW * 0.62, platsch: [], spur: [], wind: 0, k: null }); muni(); pkt(); menu.hidden = true; neueFrage(); };
    menu.querySelector(".kp-erg").textContent = B.best ? "Rekord: " + B.best : "";
    document.addEventListener("visibilitychange", () => (last = 0));
    size(); muni(); werte(); requestAnimationFrame(lauf);
    return { g };
  }
  return { start };
})();
