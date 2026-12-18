// Atom-Slot: Spielautomat auf dem Handy (handy.js öffnet ihn mit AtomSlot.start(...)).
// Drei Walzen ergeben ein Molekül: Rest links, Mitte (C=O oder CH–OH), Rest rechts.
// Dazu kann auf jeder Walze Herr Mertz kommen (Wahrscheinlichkeit P_MZ). Die Mitte zeigt öfter CH–OH als C=O (P_CO).
// Gewinn: Alkohol ×0, Aldehyd ×2, Keton ×5, Aceton ×25, 1× Mertz ×0, 2× Mertz ×15,
// 3× Mertz ×200 + exklusiver Skin „Goldener Mertz“ (teacher.js / Skins).
// Gewollt: Der Slot ist die beste Elektronen-Quelle (im Schnitt etwa das 2,6-Fache des Einsatzes zurück).
// Gespielt wird mit den Elektronen aus wallet.js, nicht mit Geld.
window.AtomSlot = (function () {
  const MZ = "MZ", REST = ["H", "CH₃", "C₂H₅", MZ], MITTE = ["C=O", "CH–OH", MZ];
  const NAME = { "C=O": [["Methanal", "Ethanal", "Propanal"], [null, "Propanon", "Butanon"], [null, null, "Pentan-3-on"]], "CH–OH": [["Methanol", "Ethanol", "Propan-1-ol"], [null, "Propan-2-ol", "Butan-2-ol"], [null, null, "Pentan-3-ol"]] };
  const KLASSE = (m, a, b) => (m === "CH–OH" ? "Alkohol" : a && b ? "Keton" : "Aldehyd");
  // Gewinntabelle je Einsatz: kleine Einsätze zahlen viel (im Schnitt ×2,6 zurück), 10 e⁻ auch gut (×2), 50 e⁻ wenig (×0,7 – man verliert eher).
  const TABELLE = {
    1: { Aldehyd: 2, Keton: 5, Aceton: 25, MZ2: 15, MZ3: 200 },
    5: { Aldehyd: 2, Keton: 5, Aceton: 25, MZ2: 15, MZ3: 200 },
    10: { Aldehyd: 1.5, Keton: 4, Aceton: 18, MZ2: 12, MZ3: 150 },
    50: { Aldehyd: 0.5, Keton: 1.5, Aceton: 8, MZ2: 4, MZ3: 50 }
  };
  const EINSATZ = [1, 5, 10, 50], P_MZ = 0.15, P_CO = 0.32;
  const zahl = (x) => String(x).replace(".", ",");
  const H = 76; // Höhe einer Zelle in px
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
    function groesse() { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function da() {
      if (cv && cv.isConnected) return;
      cv = document.createElement("canvas"); cv.className = "fx-welt"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
      g = cv.getContext("2d"); groesse(); addEventListener("resize", groesse);
    }
    const teil = (x, y, vx, vy) => { const r = Math.random(), typ = r < 0.45 ? "m" : r < 0.85 ? "k" : "f"; P.push({ x, y, vx, vy, typ, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: typ === "m" ? 9 + Math.random() * 6 : 4 + Math.random() * 5, c: FAR[(Math.random() * FAR.length) | 0] }); };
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
          if (p.typ === "m") { const sx = Math.abs(Math.cos(p.rot)); g.scale(Math.max(0.15, sx), 1); g.fillStyle = "#ffd54a"; g.strokeStyle = "#111827"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); g.stroke(); if (sx > 0.5) { g.fillStyle = "#111827"; g.font = `900 ${p.s}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("e⁻", 0, 1); } }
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

  function start(root, S, save) {
    const B = S.slot || (S.slot = {}); B.einsatz = B.einsatz || 1; Ton.stumm = B.stumm;
    const kopf = () => `<span class="sl-mz">${window.Teacher ? Teacher.svg(null, { kopf: 1 }) : "MZ"}</span>`;
    // Atome in Elementfarben: C dunkel, H blau, O rot; Indizes nehmen die Farbe des Atoms davor
    const farbig = (s) => { let k = "a-c"; return [...s].map((ch) => { if (ch === "C") k = "a-c"; else if (ch === "H") k = "a-h"; else if (ch === "O") k = "a-o"; else if (ch === "=" || ch === "–") return `<i class="a-b">${ch}</i>`; return `<i class="${k}">${ch}</i>`; }).join(""); };
    const zelle = (t) => `<span class="sl-z${t === MZ ? " mz" : ""}">${t === MZ ? kopf() : `<span class="sl-t">${farbig(t)}</span>`}</span>`;
    const streifen = (L) => { let h = ""; for (let i = 0; i < 12; i++) h += L.map(zelle).join(""); return h; };
    root.innerHTML = `<div class="sl"><div class="sl-kopf"><b>Atom-Slot</b><button class="sl-demo-k" aria-label="Alle Animationen ansehen">🎬</button><button class="sl-ton" aria-label="Ton an oder aus"></button><span class="sl-e" aria-live="polite"></span></div>
      <div class="sl-auto"><span class="sl-serie" aria-live="polite" hidden></span><div class="sl-lampen" aria-hidden="true">${"<i></i>".repeat(9)}</div>
        <div class="sl-walzen" aria-label="Walzen">${[REST, MITTE, REST].map((L, i) => `<div class="sl-w"><div class="sl-s" data-w="${i}">${streifen(L)}</div></div>`).join("")}<div class="sl-linie" aria-hidden="true"></div></div>
        <button class="sl-hebel" aria-label="Hebel ziehen"><span></span></button></div>
      <div class="sl-unten"><div class="sl-plan"></div>
        <div class="sl-einsatz" role="group" aria-label="Einsatz">${EINSATZ.map((n) => `<button data-n="${n}">${n} e⁻${n === 50 ? "<small>Risiko</small>" : ""}</button>`).join("")}</div>
        <button class="hy-cta sl-dreh">Drehen</button></div>
      <div class="sl-erg" role="status" hidden><div class="sl-mol"></div><b class="sl-name"></b><p class="sl-msg"></p></div>
      <div class="sl-pleite" hidden><h2>Zu wenig Elektronen</h2><p>Verdien neue in Übungen, im Quiz oder in den Spielen auf dem Handy.</p></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".sl"), dreh = $(".sl-dreh"), erg = $(".sl-erg");
    const s = [0, 1, 2].map((i) => $(`[data-w="${i}"]`)), pos = [0, 0, 0];
    let laeuft = false, wurf = null, show = null, serie = 0, anzeige = null, demo = null;
    const Tb = () => TABELLE[B.einsatz] || TABELLE[1];
    const plan = () => { const x = Tb(); $(".sl-plan").innerHTML = `<span data-k="alkohol">Alkohol ×0</span><span data-k="aldehyd">Aldehyd ×${zahl(x.Aldehyd)}</span><span data-k="keton">Keton ×${zahl(x.Keton)}</span><span data-k="aceton">Aceton ×${x.Aceton}</span><span data-k="mz1">1× ${kopf()} ×0</span><span data-k="mz2">2× ${kopf()} ×${x.MZ2}</span><span data-k="mz3">3× ${kopf()} ×${x.MZ3} + Skin</span>`; $(".sl-plan").dataset.einsatz = B.einsatz; };
    if (!TABELLE[B.einsatz]) B.einsatz = 1;
    const zeig = () => {
      if ($(".sl-plan").dataset.einsatz != B.einsatz) plan();
      if (!box.isConnected) return removeEventListener("elektronen", zeig);
      if (anzeige == null) $(".sl-e").textContent = Wallet.e() + " e⁻";
      $(".sl-ton").textContent = Ton.stumm ? "🔇" : "🔊";
      root.querySelectorAll("[data-n]").forEach((b) => { b.classList.toggle("an", +b.dataset.n === B.einsatz); b.disabled = laeuft; });
      dreh.textContent = `Drehen · ${B.einsatz} e⁻`; dreh.disabled = laeuft || Wallet.e() < B.einsatz;
      $(".sl-pleite").hidden = laeuft || !!show || Wallet.e() >= EINSATZ[0];
    };
    addEventListener("elektronen", zeig);
    root.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { B.einsatz = +b.dataset.n; save(); zeig(); }));
    $(".sl-ton").onclick = () => { Ton.stumm = B.stumm = !Ton.stumm; save(); zeig(); };
    function setz(i, idx, dauer) { // Walze i bleibt auf Feld idx stehen (Mitte des Fensters)
      const L = i === 1 ? MITTE : REST, n = L.length, ziel = (n * 9 + idx) * H - H;
      s[i].style.transition = dauer ? `transform ${dauer}ms cubic-bezier(.2,.75,.25,1.04)` : "none";
      s[i].style.transform = `translateY(${-ziel}px)`; pos[i] = idx;
    }
    // kleine Effekte (alle nur, wenn keine reduzierte Bewegung gewünscht ist)
    const fx = (cls, x, y, txt) => { const d = document.createElement("i"); d.className = cls; d.style.left = x + "px"; d.style.top = y + "px"; if (txt) d.textContent = txt; box.appendChild(d); return d; };
    const mitte = (el) => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };
    function funken(i) { // Funken, wenn Walze i einrastet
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
    const ziehe = (L) => (Math.random() < P_MZ ? L.length - 1 : L === MITTE ? (Math.random() < P_CO ? 0 : 1) : Math.floor(Math.random() * (L.length - 1)));
    // r (nur für Tests): feste Walzen-Indizes
    // d (Demo): kostet nichts, bringt nichts – nur zum Anschauen der Animationen
    function drehen(r, d) {
      if (laeuft || show) return;
      demo = d ? { serie } : null;
      if (d && d.serie != null) serie = d.serie;
      if (!demo && !Wallet.sub(B.einsatz, "Atom-Slot")) return;
      box.classList.toggle("ist-demo", !!demo); box.removeAttribute("data-hit");
      Ton.start();
      laeuft = true; erg.hidden = true; zeig();
      box.classList.remove("treffer", "verloren"); root.querySelectorAll(".sl-z.hit").forEach((z) => z.classList.remove("hit"));
      if (!CALM()) $(".sl-auto").animate([{ transform: "none" }, { transform: "translateY(6px) rotate(-1deg)" }, { transform: "translateY(-3px) rotate(.6deg)" }, { transform: "none" }], { duration: 380, easing: "ease-out" });
      const h = $(".sl-hebel"); h.classList.remove("zug"); void h.offsetWidth; h.classList.add("zug");
      box.classList.add("dreht");
      r = Array.isArray(r) ? r : [ziehe(REST), ziehe(MITTE), ziehe(REST)];
      s.forEach((x, i) => { const L = i === 1 ? MITTE : REST; x.style.transition = "none"; x.style.transform = `translateY(${-(L.length * 2 + pos[i]) * H + H}px)`; });
      void s[0].offsetWidth;
      const spannung = r[0] === 3 && r[1] === 2; // zwei Mertz liegen schon: die letzte Walze lässt sich Zeit
      const T = CALM() ? [0, 0, 0] : [1300, 1800, spannung ? 4400 : 2400];
      r.forEach((idx, i) => setz(i, idx, T[i]));
      let tk = 0; const tic = setInterval(() => { Ton.tick(); if (++tk * 70 > T[2]) clearInterval(tic); }, 70);
      [0, 1].forEach((i) => setTimeout(() => { Ton.stop(); s[i].parentNode.classList.add("steht"); funken(i); }, T[i]));
      if (spannung && !CALM()) setTimeout(() => { box.classList.add("spannung"); let k = 0; const sp = setInterval(() => { Ton.spannung(k++); if (k > 22) clearInterval(sp); }, 110); }, T[1]);
      setTimeout(() => { clearInterval(tic); Ton.stop(); funken(2); s.forEach((x) => x.parentNode.classList.remove("steht")); fertig(r); }, T[2] + 120);
    }
    function fertig(r) {
      const warSpannung = box.classList.contains("spannung");
      laeuft = false; box.classList.remove("dreht", "spannung");
      const nMZ = [r[0] === 3, r[1] === 2, r[2] === 3].filter(Boolean).length;
      let f, titel, text, mol = "";
      wurf = { mz: nMZ, jackpot: false, skin: false };
      if (nMZ === 3) {
        f = Tb().MZ3; wurf.jackpot = true; wurf.name = "3× Herr Mertz"; wurf.k = "Mertz";
        wurf.skin = demo ? true : window.Skins ? Skins.geben("gold") : false;
        titel = "3× HERR MERTZ!"; text = `×${zahl(f)} → +${Math.round(B.einsatz * f)} e⁻`;
      } else if (nMZ) {
        f = nMZ === 2 ? Tb().MZ2 : 0; wurf.name = nMZ + "× Herr Mertz"; wurf.k = "Mertz";
        titel = nMZ === 2 ? "Doppel-Mertz!" : "Herr Mertz";
        text = nMZ === 2 ? `×${zahl(f)} → +${Math.round(B.einsatz * f)} e⁻` : "hat deinen Einsatz eingesammelt.";
        mol = `<div class="teacher-fig t-${nMZ === 2 ? "nod" : "shake"} sl-fig">${Teacher.svg()}</div>`;
      } else {
        const m = MITTE[r[1]], lo = Math.min(r[0], r[2]), hi = Math.max(r[0], r[2]);
        wurf.name = NAME[m][lo][hi]; wurf.k = KLASSE(m, lo, hi); wurf.aceton = wurf.name === "Propanon";
        f = wurf.aceton ? Tb().Aceton : wurf.k === "Alkohol" ? 0 : Tb()[wurf.k];
        titel = wurf.aceton ? "Aceton!" : `${wurf.name} · ${wurf.k}`;
        text = f > 1 ? `×${zahl(f)} → +${Math.round(B.einsatz * f)} e⁻` : f === 1 ? "Einsatz zurück" : f ? `Nur ×${zahl(f)} – ${Math.round(B.einsatz * f)} e⁻ zurück` : "Alkohol – leider nichts";
        mol = STRUKTUR.svg(wurf.name, { still: 1 });
      }
      const gewinn = Math.round(B.einsatz * f); wurf.gewinn = gewinn; wurf.f = f;
      if (gewinn && !demo) Wallet.add(gewinn, nMZ === 3 ? "Atom-Slot: 3× Herr Mertz" : "Atom-Slot: " + (wurf.aceton ? "Aceton" : nMZ === 2 ? "Doppel-Mertz" : wurf.k));
      $(".sl-mol").innerHTML = mol; $(".sl-name").textContent = titel; $(".sl-msg").textContent = text;
      erg.className = "sl-erg " + (wurf.aceton || nMZ === 3 ? "jack" : f > 1 ? "gut" : f >= 1 ? "" : "nix"); erg.hidden = nMZ === 3;
      // Gewinnlinie: getroffene Felder leuchten, bei Mertz nur seine Köpfe
      // Gleiche Farbe für alles, was zusammengehört: Felder auf der Linie, Eintrag in der Gewinntabelle, Ergebnis
      const art = nMZ ? "mz" + nMZ : wurf.aceton ? "aceton" : wurf.k.toLowerCase(), mzAn = [r[0] === 3, r[1] === 2, r[2] === 3];
      box.dataset.hit = art; wurf.art = art;
      trefferZellen().forEach((z, i) => { if (!nMZ || mzAn[i]) z.classList.add("hit"); if (nMZ === 1 && mzAn[i]) z.classList.add("klau"); });
      box.classList.add(f ? "treffer" : "verloren");
      serie = f > 1 ? serie + 1 : 0; serieZeigen();
      zeig();
      if (f > 1) { muenzenFliegen(gewinn, Wallet.e()); feiern(f, gewinn, titel, warSpannung && nMZ === 2); }
      else { if (!f) Ton.verlust(); else muenzenFliegen(gewinn, Wallet.e()); dreh.focus({ preventScroll: true }); demoEnde(); }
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
      if (!ruhig) {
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
      })(t0);
      const zu = () => { if (!show) return; const w = show; show = null; box.classList.remove("gewinn", "regen"); w.classList.add("weg"); setTimeout(() => w.remove(), ruhig ? 0 : 250); demoEnde(); zeig(); dreh.focus({ preventScroll: true }); };
      show.querySelector(".sw-weiter").onclick = zu;
      if (stufe === 1) show.onclick = zu;
      const an = show.querySelector(".sw-an"); if (an) an.onclick = (e) => { e.stopPropagation(); Skins.anziehen("gold"); an.textContent = "Angezogen ✓"; an.disabled = true; };
      show.querySelector(stufe === 4 && an ? ".sw-an" : ".sw-weiter").focus({ preventScroll: true });
    }
    // Demo: alle Animationen ansehen, ohne Elektronen
    function demoEnde() { if (!demo) return; serie = demo.serie; demo = null; box.classList.remove("ist-demo"); serieZeigen(); }
    const DEMOS = [
      ["Alkohol – verloren", [0, 1, 1]], ["Aldehyd", [0, 0, 1]], ["Keton", [1, 0, 2]],
      ["Aceton – BIG WIN", [1, 0, 1]], ["1× Mertz – klaut den Einsatz", [3, 1, 1]], ["2× Mertz", [3, 0, 3]],
      ["Spannung → So knapp!", [3, 2, 1]], ["Serie – ON FIRE", [2, 0, 2], 2], ["3× Mertz – JACKPOT", [3, 2, 3]]
    ];
    $(".sl-demo-k").onclick = () => {
      if (laeuft || show) return;
      const m = document.createElement("div"); m.className = "sl-demo"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Alle Animationen");
      m.innerHTML = `<h2>Alle Animationen</h2><p>Kostet nichts und bringt nichts – nur zum Anschauen.</p><div>${DEMOS.map(([n], i) => `<button data-d="${i}">${n}</button>`).join("")}</div><button class="sl-demo-zu">Schließen</button>`;
      box.appendChild(m);
      m.querySelector(".sl-demo-zu").onclick = () => m.remove();
      m.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const [, rr, se] = DEMOS[+b.dataset.d]; m.remove(); drehen(rr, { serie: se }); }));
      m.querySelector("[data-d]").focus({ preventScroll: true });
    };
    dreh.onclick = () => drehen(); $(".sl-hebel").onclick = () => drehen();
    [0, 1, 2].forEach((i) => setz(i, [1, 0, 1][i], 0));
    zeig();
    return { drehen, get wurf() { return wurf; }, get show() { return show; } };
  }
  return { start, Ton, regen };
})();
