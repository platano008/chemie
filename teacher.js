// Herr Mertz: steht unten am Lernzettel und gibt Tipps.
// Pulli, blaue Jeans, kräftige Statur, ganz kurze Haare (1 mm).
(function () {
  const L = "#1f2937";
  const S = `stroke="${L}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const SKIN = "#f0c8ab", SKIN_D = "#d9a98a", PULLI = "#2b2e34", PULLI_D = "#1e2025", JEANS = "#3d5f93", JEANS_D = "#2f4c78", SHOE = "#2b2522";
  const g = (cls, ox, oy, inner) => `<g class="${cls}" style="transform-origin:${ox}px ${oy}px">${inner}</g>`;
  const hand = (x, y) => `<path d="M${x - 6} ${y - 2} q0 9 6 9 q6 0 6 -9 q0 -4 -6 -4 q-6 0 -6 4z" fill="${SKIN}" ${S}/>`;

  function svg() {
    // Süßer Stil nach Pauls Foto: sehr kurze dunkelblonde Haare mit hohen Geheimratsecken,
    // kurzer rotbrauner Vollbart, breite kräftige Statur, dunkles Oberteil, Jeans, Daumen hoch.
    const SH = "#3a3e46", BEARD = "#9b6a48", HAIR = "#9a7a58";
    return `<svg viewBox="0 0 140 200" aria-hidden="true">
      <ellipse class="t-shadow" cx="70" cy="194" rx="40" ry="4.5" fill="#000" opacity=".1"/>
      <g class="t-all" style="transform-origin:70px 192px">
      <!-- Beine (einzeln beweglich) -->
      <g class="t-legL" style="transform-origin:55px 148px">
        <path d="M40 146 h29 v38 q0 4 -4 4 h-21 q-4 0 -4 -4z" fill="${JEANS}" ${S}/>
        <path d="M55 152 v30 M41 178 h27" stroke="${JEANS_D}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M37 186 q0 -4 5 -4 h24 q4 0 4 4 v3 q0 4 -4 4 h-25 q-4 0 -4 -4z" fill="${SHOE}" ${S}/>
      </g>
      <g class="t-legR" style="transform-origin:85px 148px">
        <path d="M71 146 h29 v38 q0 4 -4 4 h-21 q-4 0 -4 -4z" fill="${JEANS}" ${S}/>
        <path d="M85 152 v30 M72 178 h27" stroke="${JEANS_D}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M70 186 q0 -4 4 -4 h24 q5 0 5 4 v3 q0 4 -4 4 h-25 q-4 0 -4 -4z" fill="${SHOE}" ${S}/>
      </g>
      <!-- Oberarme (Haut), dick und muskulös – hinter dem Körper -->
      <g class="t-armL" style="transform-origin:16px 112px">
        <path d="M4 116 q0 -8 12 -8 q12 0 12 8 v20 q0 7 -12 7 q-12 0 -12 -7z" fill="${SKIN}" ${S}/>
      </g>
      <g class="t-armR" style="transform-origin:124px 112px">
        <path d="M112 116 q0 -8 12 -8 q12 0 12 8 q4 8 1 16 l-1 16 q0 7 -12 7 q-12 0 -12 -7z" fill="${SKIN}" ${S}/><path d="M122 127 q8 1 12 -2" stroke="${SKIN_D}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M126 130 q4 6 0 13" stroke="${SKIN_D}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <circle cx="124" cy="160" r="9" fill="${SKIN}" ${S}/><path d="M118 158 h6 M118 162 h6" stroke="${SKIN_D}" stroke-width="1.3" stroke-linecap="round"/>
      </g>
      <!-- T-Shirt: massiver Oberkörper mit Nacken-/Trapezmuskeln -->
      <path d="M50 92 C36 93 22 97 15 106 C11 112 13 120 16 124 L30 122 L32 148 Q32 152 36 152 L104 152 Q108 152 108 148 L110 122 L124 124 C127 120 129 112 125 106 C118 97 104 93 90 92 Z" fill="${PULLI}" ${S}/>
      <path d="M33 146 q37 6 74 0" stroke="${SH}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M56 93 q14 8 28 0" fill="none" stroke="${PULLI_D}" stroke-width="6" stroke-linecap="round"/>
      <path d="M52.6 92 q17.4 11 34.8 0" fill="none" stroke="${L}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M44 114 q12 7 24 2 M72 116 q12 5 24 -2" stroke="${SH}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M70 118 v18" stroke="${SH}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
      <!-- kurze Ärmel, eng um die Oberarme (bewegen sich mit den Armen) -->
      <g class="t-armR" style="transform-origin:124px 112px"><path d="M138 118 q0 -13 -14 -13 q-12 0 -15 9 l1 12 q14 4 28 0z" fill="${PULLI}" ${S}/></g>
      <g class="t-armL" style="transform-origin:16px 112px">
      <path d="M2 118 q0 -13 14 -13 q12 0 15 9 l-1 12 q-14 4 -28 0z" fill="${PULLI}" ${S}/>
      <!-- linker Unterarm vor dem Körper (dick), Daumen hoch -->
      <g class="t-thumb" style="transform-origin:17px 138px">
      <path d="M14 134 q8 -2 12 6" stroke="${SKIN_D}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <g transform="translate(17 138) rotate(-50)"><rect x="-8" y="-11" width="40" height="22" rx="11" fill="${SKIN}" ${S}/><path d="M6 -4 q8 -3 18 -1" stroke="${SKIN_D}" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>
      <path d="M33.6 106 q0 -5.4 5.4 -5.4 h12.4 q5.4 0 5.4 5.4 v9 q0 5.4 -5.4 5.4 h-12.4 q-5.4 0 -5.4 -5.4z" fill="${SKIN}" ${S}/>
      <path d="M35.6 101.6 q-1.8 -9.4 1.6 -11.6 q4 -2.4 6.6 1.6 q1.6 2.8 .6 10" fill="${SKIN}" ${S}/>
      <path d="M50.6 105 q5 0 5 3.6 M50.6 109.8 q5 0 5 3.6 M50.6 114.6 q4.4 0 4.4 3" stroke="${SKIN_D}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M44.4 102.4 q2.2 4.4 4.8 3.2" stroke="${SKIN_D}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      </g>
      </g>
      <!-- Kopf: breit, rund -->
      <g class="t-head" style="transform-origin:70px 94px">
      <ellipse cx="30.6" cy="62" rx="6.6" ry="9" fill="${SKIN}" ${S}/><path d="M29.6 58 q3 4 0 8" stroke="${SKIN_D}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="109.4" cy="62" rx="6.6" ry="9" fill="${SKIN}" ${S}/><path d="M110.4 58 q-3 4 0 8" stroke="${SKIN_D}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <defs><clipPath id="mz-head"><path d="M33 52 q0 -35 37 -35 q37 0 37 35 v12 q0 30 -37 30 q-37 0 -37 -30z"/></clipPath></defs>
      <path d="M33 52 q0 -35 37 -35 q37 0 37 35 v12 q0 30 -37 30 q-37 0 -37 -30z" fill="${SKIN}"/>
      <g clip-path="url(#mz-head)">
      <!-- sehr kurze Haare mit hohen Geheimratsecken -->
      <path d="M34.4 47 q0 -29 35.6 -29 q35.6 0 35.6 29 q-2 -8 -6 -12 q-3 6 -10 6 q-3 -6 -8 -7 q-6 4 -11.6 4 q-5.6 0 -11.6 -4 q-5 1 -8 7 q-7 0 -10 -6 q-4 4 -6 12z" fill="${HAIR}" opacity=".6"/>
      ${Array.from({ length: 46 }, (_, i) => { const a = Math.PI * (1.1 + (i / 45) * 0.8), r = 25 + (i % 4) * 2.4; return `<circle cx="${(70 + Math.cos(a) * r * 1.2).toFixed(1)}" cy="${(48 + Math.sin(a) * r).toFixed(1)}" r=".7" fill="#6e5238" opacity=".55"/>`; }).join("")}
      <!-- kurzer Vollbart -->
      <path d="M36 64 q1 16 10 22 q10 8 24 8 q14 0 24 -8 q9 -6 10 -22 q-3 9 -9 12 q-4 -6 -11 -6 q-7 -3 -14 -3 q-7 0 -14 3 q-7 0 -11 6 q-6 -3 -9 -12z" fill="${BEARD}" opacity=".55"/>
      ${Array.from({ length: 38 }, (_, i) => { const a = Math.PI * (0.12 + (i / 37) * 0.76), r = 26 + (i % 3) * 2; return `<circle cx="${(70 + Math.cos(a) * r * 1.22).toFixed(1)}" cy="${(64 + Math.sin(a) * r * 0.95).toFixed(1)}" r=".75" fill="#7a4e33" opacity=".5"/>`; }).join("")}
      </g>
      <path d="M33 52 q0 -35 37 -35 q37 0 37 35 v12 q0 30 -37 30 q-37 0 -37 -30z" fill="none" ${S}/>
      <!-- Gesicht -->
      <g class="t-brows"><path d="M49 56 q7 -4 13 -1.4 M78 54.6 q6 -2.6 13 1.4" stroke="${HAIR}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
      <g class="t-eyes" style="transform-origin:70px 65px"><ellipse cx="56" cy="65" rx="3.8" ry="4.4" fill="#2c3e5c"/><circle cx="57.2" cy="63.4" r="1.3" fill="#fff"/>
      <ellipse cx="84" cy="65" rx="3.8" ry="4.4" fill="#2c3e5c"/><circle cx="85.2" cy="63.4" r="1.3" fill="#fff"/></g>
      <g class="t-hearteyes"><path d="M56 61.6 c-2.2 -3.6 -8 -1.4 -5.6 3.4 l5.6 5.4 l5.6 -5.4 c2.4 -4.8 -3.4 -7 -5.6 -3.4z M84 61.6 c-2.2 -3.6 -8 -1.4 -5.6 3.4 l5.6 5.4 l5.6 -5.4 c2.4 -4.8 -3.4 -7 -5.6 -3.4z" fill="#ef4f74" stroke="#1f2937" stroke-width="1.4" stroke-linejoin="round"/><circle cx="53.6" cy="63" r="1" fill="#fff"/><circle cx="81.6" cy="63" r="1" fill="#fff"/></g>
      <g class="t-joy"><path d="M51.6 66.4 q4.4 -6 8.8 0 M79.6 66.4 q4.4 -6 8.8 0" stroke="#2c3e5c" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <g class="t-blush"><ellipse cx="45" cy="73" rx="6" ry="3.4" fill="#f08a8a"/><ellipse cx="95" cy="73" rx="6" ry="3.4" fill="#f08a8a"/></g>
      <path d="M68 68 q-1.4 5 2 6.2 q2 .2 3 -1" stroke="${SKIN_D}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M61 77.4 q9 -3 18 0" stroke="${BEARD}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
      <path class="t-smile" d="M61 82 q10 4.6 19 -.8" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path class="t-open" d="M63 80.6 q7.4 9 15 0z" fill="#8a3434" ${S}/>
      <path class="t-wavy" d="M62 83 q3 -2.4 5.4 0 q3 2.4 5.4 0 q3 -2.4 5.4 0" stroke="${L}" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
      <!-- Effekte -->
      <g class="t-fx">
        <path class="fx-heart h1" d="M108 40 c-3 -5 -11 -2 -7.6 4.4 l7.6 7.2 l7.6 -7.2 c3.4 -6.4 -4.6 -9.4 -7.6 -4.4z" fill="#f2708a" ${S}/>
        <path class="fx-heart h2" d="M28 30 c-2.4 -4 -8.8 -1.6 -6 3.6 l6 5.8 l6 -5.8 c2.8 -5.2 -3.6 -7.6 -6 -3.6z" fill="#f2708a" ${S}/>
        <path class="fx-heart h3" d="M118 66 c-2 -3.4 -7.4 -1.4 -5 3 l5 4.8 l5 -4.8 c2.4 -4.4 -3 -6.4 -5 -3z" fill="#f7a1b5" ${S}/>
        ${[[112, 22, 5], [24, 52, 4], [120, 52, 3.4]].map(([x, y, k], i) => `<path class="fx-spark s${i + 1}" d="M${x} ${y - k} Q${x + k * 0.2} ${y - k * 0.2} ${x + k} ${y} Q${x + k * 0.2} ${y + k * 0.2} ${x} ${y + k} Q${x - k * 0.2} ${y + k * 0.2} ${x - k} ${y} Q${x - k * 0.2} ${y - k * 0.2} ${x} ${y - k}Z" fill="#ffd45e" stroke="${L}" stroke-width="1"/>`).join("")}
        <path class="fx-sweat" d="M101 40 q-4.4 6.4 -4.4 9 a4.4 4.4 0 0 0 8.8 0 q0 -2.6 -4.4 -9z" fill="#9fd3f5" ${S}/>
      </g>
      </g>
    </svg>`;
  }

  const LOB = ["Richtig. Sauber gearbeitet.", "Genau so.", "Sehr gut!", "Passt. Weiter so.", "Stark – das sitzt."];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const PROMPT = "Für Tipps auf mich tippen!";
  let root = null, bubble = null, fig = null, opts = {}, hideT = 0, poseT = 0, idleT = 0, streak = 0, fails = 0;
  function pose(name, ms) {
    if (!fig) return;
    fig.className = "teacher-fig t-idle"; void fig.offsetWidth;
    fig.className = "teacher-fig t-" + name;
    clearTimeout(poseT);
    if (ms) poseT = setTimeout(() => fig && (fig.className = "teacher-fig t-idle"), ms);
  }
  // Danach steht wieder die Aufforderung in der Sprechblase
  function prompt() { if (!root) return; clearTimeout(hideT); bubble.textContent = PROMPT; bubble.classList.add("on"); }
  function say(text, mood, ms) {
    if (!root) return;
    bubble.textContent = text;
    bubble.classList.add("on");
    pose({ ok: "nod", love: "love", no: "shake", dance: "dance", sad: "sad" }[mood] || "tip", mood === "dance" ? 4300 : mood === "sad" ? 3600 : 2600);
    clearTimeout(hideT);
    hideT = setTimeout(prompt, ms || 6500);
    idleLater();
  }
  // Zwischendurch bewegt er sich von allein
  function idleLater() {
    clearTimeout(idleT);
    idleT = setTimeout(() => { if (root && document.body.contains(root)) { if (!document.hidden) pose(pick(["tip", "nod"]), 2600); idleLater(); } }, 11000 + Math.random() * 6000);
  }
  const HEART = (c) => `<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 21 C5 15 1 11.4 1 7 A5.6 5.6 0 0 1 12 4.2 A5.6 5.6 0 0 1 23 7 C23 11.4 19 15 12 21Z" fill="${c}" stroke="#1f2937" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="7" cy="7.4" rx="2" ry="1.4" fill="#fff" opacity=".7" transform="rotate(-30 7 7.4)"/></svg>`;
  function loveBurst(el) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.42;
    const COLS = ["#ef4f74", "#f2708a", "#f7a1b5", "#ff8fab", "#e8436a", "#ffc2d1"];
    // Druckwelle
    const ring = document.createElement("div");
    ring.className = "mz-ring"; ring.style.left = cx + "px"; ring.style.top = cy + "px";
    document.body.appendChild(ring);
    ring.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(3.2)", opacity: 0 }], { duration: 700, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => ring.remove();
    // Herzen fliegen in alle Richtungen
    const N = 26;
    for (let i = 0; i < N; i++) {
      const h = document.createElement("div");
      h.className = "mz-heart";
      const size = 14 + Math.random() * 26;
      h.style.width = size + "px"; h.style.height = size * 0.92 + "px";
      h.style.left = cx + "px"; h.style.top = cy + "px";
      h.innerHTML = HEART(COLS[i % COLS.length]);
      document.body.appendChild(h);
      const ang = (i / N) * Math.PI * 2 + Math.random() * 0.4, dist = 110 + Math.random() * 230;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 60, rot = (Math.random() - 0.5) * 70;
      h.animate([
        { transform: "translate(-50%,-50%) scale(.2) rotate(0deg)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.55}px)) scale(1.25) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 80}px)) scale(.8) rotate(${rot}deg)`, opacity: 0 }
      ], { duration: 1100 + Math.random() * 700, easing: "cubic-bezier(.15,.7,.4,1)", delay: Math.random() * 120 }).onfinish = () => h.remove();
    }
    // ein paar große Herzen schweben langsam nach oben
    for (let i = 0; i < 5; i++) {
      const h = document.createElement("div");
      h.className = "mz-heart"; const size = 30 + Math.random() * 22;
      h.style.width = size + "px"; h.style.height = size * 0.92 + "px";
      h.style.left = cx + (Math.random() - 0.5) * 120 + "px"; h.style.top = cy + "px";
      h.innerHTML = HEART(COLS[i % 3]);
      document.body.appendChild(h);
      h.animate([
        { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
        { transform: "translate(-50%,-80%) scale(1.1)", opacity: 1, offset: 0.2 },
        { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 60}px), -${260 + Math.random() * 120}px) scale(.9)`, opacity: 0 }
      ], { duration: 2000 + Math.random() * 600, easing: "ease-out", delay: 150 + i * 120 }).onfinish = () => h.remove();
    }
  }
  window.Teacher = {
    // opts.onTip(): zeigt die Stelle im Lernzettel und gibt den Text für die Sprechblase zurück; opts.onBack(): zurück zur Frage
    mount(container, o) {
      this.unmount();
      opts = o || {};
      root = document.createElement("div");
      root.className = "teacher";
      root.innerHTML = `<div class="teacher-say" role="status"></div><button class="teacher-btn" type="button" aria-label="Herr Mertz – Tipp anzeigen"><div class="teacher-fig t-idle">${svg()}</div><span class="teacher-name">Herr Mertz</span></button>`;
      container.appendChild(root);
      bubble = root.querySelector(".teacher-say");
      fig = root.querySelector(".teacher-fig");
      root.querySelector(".teacher-btn").onclick = () => {
        say((opts.onTip && opts.onTip()) || PROMPT, "tip", 12000);
        if (!opts.onBack) return;
        const b = document.createElement("button"); b.type = "button"; b.textContent = "Zurück zur Frage →"; b.onclick = opts.onBack;
        bubble.appendChild(b);
      };
      this.greet();
    },
    greet() { prompt(); pose("tip", 2600); idleLater(); },
    unmount() { clearTimeout(hideT); clearTimeout(poseT); clearTimeout(idleT); if (root) root.remove(); root = bubble = fig = null; },
    // Serien: 5 richtig in Folge = Tanz, 3 falsch in Folge = enttäuscht. Gibt die Stimmung zurück.
    react(ok) {
      streak = ok ? streak + 1 : 0; fails = ok ? 0 : fails + 1;
      const da = root && fig.getBoundingClientRect().width;
      if (ok && streak % 5 === 0) { say(pick(["Fünf in Folge! Da muss ich tanzen.", streak + " richtig am Stück! 🕺", "Läuft bei dir! Fünf richtig in Folge."]), "dance", 4500); if (da) loveBurst(fig); return "dance"; }
      if (ok && streak % 3 === 0) { say(streak + " richtig in Folge!", "love", 3500); if (da) loveBurst(fig); return "love"; }
      if (!ok && fails % 3 === 0) { say(pick(["Dreimal daneben … Komm, wir schauen zusammen in den Lernzettel.", "Oh je. Tipp mich an, ich zeig dir, wo's steht."]), "sad", 9000); return "sad"; }
      say(ok ? pick(LOB) : "Nicht ganz. Tipp mich an, ich zeig dir die Stelle!", ok ? "ok" : "no", ok ? 3500 : 9000);
      return ok ? "nod" : "shake";
    },
    streak() { return streak; },
    say,
    svg
  };
})();
