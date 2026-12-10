// Herr Mertz: steht unten am Lernzettel und gibt Tipps.
// Pulli, blaue Jeans, kräftige Statur, ganz kurze Haare (1 mm).
(function () {
  const L = "#1f2937";
  const S = `stroke="${L}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const SKIN = "#e8c3a6", SKIN_D = "#d4a98a", PULLI = "#3f4b5b", PULLI_D = "#323c49", JEANS = "#3d5f93", JEANS_D = "#2f4c78", SHOE = "#2b2522";
  const g = (cls, ox, oy, inner) => `<g class="${cls}" style="transform-origin:${ox}px ${oy}px">${inner}</g>`;
  const hand = (x, y) => `<path d="M${x - 6} ${y - 2} q0 9 6 9 q6 0 6 -9 q0 -4 -6 -4 q-6 0 -6 4z" fill="${SKIN}" ${S}/>`;

  function svg() {
    return `<svg viewBox="0 0 140 210" aria-hidden="true">
      <ellipse cx="70" cy="206" rx="40" ry="4" fill="#000" opacity=".1"/>
      <g class="t-all" style="transform-origin:70px 206px">
        <!-- Beine / Jeans -->
        <path d="M45 128 L43 196 h21 l3 -58 l3 58 h21 l-2 -68z" fill="${JEANS}" ${S}/>
        <path d="M70 138 v4 M54 150 q2 20 1 40 M86 150 q-2 20 -1 40" stroke="${JEANS_D}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M47 132 q8 4 16 2 M93 132 q-8 4 -16 2" stroke="#d9a441" stroke-width="1" fill="none" opacity=".8"/>
        <path d="M42 196 h23 q2 7 -4 8 h-21 q-4 0 -3 -4z M75 196 h23 q4 4 1 8 h-21 q-5 -1 -3 -8z" fill="${SHOE}" ${S}/>
        <!-- Pulli (kräftig, breite Schultern) -->
        <g class="t-body" style="transform-origin:70px 128px">
          <path d="M28 82 q2 -20 22 -24 q10 -2 20 -2 q10 0 20 2 q20 4 22 24 l-6 40 q-36 10 -72 0z" fill="${PULLI}" ${S}/>
          <path d="M34 116 q36 9 72 0 l-1 8 q-35 9 -70 0z" fill="${PULLI_D}" ${S}/>
          ${[40, 48, 56, 64, 72, 80, 88, 96].map((x) => `<path d="M${x} ${118 + (x < 70 ? (70 - x) * -0.03 : 0)} v6" stroke="#566376" stroke-width="1"/>`).join("")}
          <path d="M55 58 q15 10 30 0" fill="none" stroke="${PULLI_D}" stroke-width="6" stroke-linecap="round"/>
          <path d="M55 58 q15 10 30 0" fill="none" ${S}/>
          <path d="M70 72 v38" stroke="#566376" stroke-width="1" opacity=".6"/>
        </g>
        <!-- Arme -->
        ${g("t-armL", 34, 66, `<path d="M34 62 q-12 4 -14 22 l-2 30 q6 4 12 0 l4 -28z" fill="${PULLI}" ${S}/><path d="M17 110 h14 v5 h-14z" fill="${PULLI_D}" ${S}/>${hand(24, 121)}`)}
        ${g("t-armR", 106, 66, `<path d="M106 62 q12 4 14 22 l2 30 q-6 4 -12 0 l-4 -28z" fill="${PULLI}" ${S}/><path d="M109 110 h14 v5 h-14z" fill="${PULLI_D}" ${S}/>${hand(116, 121)}`)}
        ${g("t-armUp", 106, 66, `<path d="M106 64 L124 90 L127 58" fill="none" stroke="${L}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path d="M106 64 L124 90 L127 58" fill="none" stroke="${PULLI}" stroke-width="12.4" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="M120.6 60 h13 v5 h-13z" fill="${PULLI_D}" ${S}/>
          <path d="M120.4 60 v-14 q0 -3 3 -3 h8 q3 0 3 3 v14z" fill="${SKIN}" ${S}/>
          <path d="M120.4 47 q-5 1 -6 7 q-.4 3 2.6 3 q2 0 3.4 -4" fill="${SKIN}" ${S}/>
          <path d="M123.6 43 v-5 q0 -2.4 2 -2.4 q2 0 2 2.4 v5 M127.6 43 v-6 q0 -2.4 2 -2.4 q2 0 2 2.4 v6 M131.6 43.4 v-4.4 q0 -2.2 1.6 -2.2 q1.8 0 1.8 2.2 v5" fill="${SKIN}" ${S}/>`)}
        ${g("t-armThumb", 106, 66, `<path d="M106 64 L120 95 L124 76" fill="none" stroke="${L}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path d="M106 64 L120 95 L124 76" fill="none" stroke="${PULLI}" stroke-width="12.4" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="M117.6 77 h13 v5 h-13z" fill="${PULLI_D}" ${S}/>
          <path d="M117.6 77 v-9 q0 -3 3 -3 h8 q3 0 3 3 v9z" fill="${SKIN}" ${S}/>
          <path d="M119.6 65.4 v-10 q0 -3 2.6 -3 q2.6 0 2.6 3 v10" fill="${SKIN}" ${S}/>
          <path d="M126 68.6 h5 M126 72.6 h5" stroke="${L}" stroke-width="1.2" stroke-linecap="round"/>`)}
        <!-- Kopf -->
        ${g("t-head", 70, 58, `
          <path d="M60 48 v12 q10 5 20 0 v-12z" fill="${SKIN_D}" ${S}/>
          <ellipse cx="47" cy="33" rx="4" ry="6" fill="${SKIN}" ${S}/><ellipse cx="93" cy="33" rx="4" ry="6" fill="${SKIN}" ${S}/>
          <path d="M48 26 q0 -22 22 -22 q22 0 22 22 v8 q0 18 -22 20 q-22 -2 -22 -20z" fill="${SKIN}" ${S}/>
          <path d="M48.6 24 q0 -19 21.4 -19 q21.4 0 21.4 19 q-4 -9 -9 -11 q-12 -4 -24.8 0 q-5 2 -9 11z" fill="#7a6656" opacity=".38"/>
          ${Array.from({ length: 26 }, (_, i) => { const a = Math.PI * (1.08 + (i / 25) * 0.84), r = 17 + (i % 3) * 1.6; return `<circle cx="${(70 + Math.cos(a) * r).toFixed(1)}" cy="${(24 + Math.sin(a) * r * 1.05).toFixed(1)}" r=".55" fill="#5e4d40" opacity=".55"/>`; }).join("")}
          <g class="t-brows"><path d="M56 26 q5 -3 10 0 M74 26 q5 -3 10 0" stroke="${L}" stroke-width="2" fill="none" stroke-linecap="round"/></g>
          <g class="t-eyes"><circle cx="61" cy="32" r="1.9" fill="${L}"/><circle cx="79" cy="32" r="1.9" fill="${L}"/></g>
          <path d="M70 34 q-2 6 1 7" stroke="${SKIN_D}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          <path class="t-smile" d="M62 44 q8 5 16 0" stroke="${L}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path class="t-flat" d="M63 45 h14" stroke="${L}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path class="t-open" d="M64 43 q6 6 12 0z" fill="#7a2e2e" ${S}/>`)}
      </g></svg>`;
  }

  const TIPPS = {
    Aldehyde: [
      "Aldehyde erkennst du an der –CHO-Gruppe am Kettenende.",
      "Endung -al: Methanal, Ethanal, Propanal …",
      "Ein primärer Alkohol wird zum Aldehyd oxidiert.",
      "Fehling-Probe: ziegelroter Niederschlag → Aldehyd.",
      "Das C-Atom der Aldehydgruppe zählt in der Kette mit.",
      "Aldehyde lassen sich weiter zur Carbonsäure oxidieren."
    ],
    Ketone: [
      "Ketone: Die C=O-Gruppe sitzt mitten in der Kette.",
      "Endung -on – und die Position angeben: Butan-2-on.",
      "Ein sekundärer Alkohol wird zum Keton oxidiert.",
      "Ketone lassen sich nicht einfach weiter oxidieren – Fehling bleibt blau.",
      "Propanon heißt auch Aceton.",
      "Ein Keton braucht mindestens drei C-Atome."
    ],
    _: ["Lies die Frage genau – oft steckt der Hinweis im Namen.", "Schau in den Lernzettel, wenn du unsicher bist.", "Erst die Kette zählen, dann die Endung."]
  };
  const LOB = ["Richtig. Sauber gearbeitet.", "Genau so.", "Sehr gut!", "Passt. Weiter so.", "Stark – das sitzt."];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  let root = null, bubble = null, fig = null, hideT = 0, poseT = 0, idleT = 0, lastTip = "";
  function pose(name, ms) {
    if (!fig) return;
    fig.className = "teacher-fig t-" + name;
    clearTimeout(poseT);
    if (ms) poseT = setTimeout(() => fig && (fig.className = "teacher-fig t-idle"), ms);
  }
  function say(text, mood, ms) {
    if (!root) return;
    bubble.textContent = text;
    bubble.classList.add("on");
    pose(mood === "ok" ? "nod" : mood === "no" ? "shake" : "tip", 2600);
    clearTimeout(hideT);
    hideT = setTimeout(() => bubble.classList.remove("on"), ms || 6500);
    idleLater();
  }
  function topicTip() {
    const t = document.getElementById("tname");
    const list = TIPPS[(t && t.textContent) || ""] || TIPPS._;
    let tip; do { tip = pick(list); } while (list.length > 1 && tip === lastTip);
    lastTip = tip;
    return tip;
  }
  function idleLater() {
    clearTimeout(idleT);
    idleT = setTimeout(() => { if (root && document.body.contains(root) && !document.hidden) say(topicTip(), "tip"); }, 22000 + Math.random() * 10000);
  }
  window.Teacher = {
    mount(container) {
      this.unmount();
      root = document.createElement("div");
      root.className = "teacher";
      root.innerHTML = `<div class="teacher-say" role="status"></div><button class="teacher-btn" type="button" aria-label="Herr Mertz – Tipp anzeigen"><div class="teacher-fig t-idle">${svg()}</div><span class="teacher-name">Herr Mertz</span></button>`;
      container.appendChild(root);
      bubble = root.querySelector(".teacher-say");
      fig = root.querySelector(".teacher-fig");
      root.querySelector(".teacher-btn").onclick = () => say(topicTip(), "tip");
      setTimeout(() => say("Hallo! Wenn du nicht weiterweißt: Tipp mich an.", "tip", 4500), 700);
    },
    unmount() { clearTimeout(hideT); clearTimeout(poseT); clearTimeout(idleT); if (root) root.remove(); root = bubble = fig = null; },
    react(ok, hint) { say(ok ? pick(LOB) : "Nicht ganz. " + (hint || topicTip()), ok ? "ok" : "no", ok ? 3500 : 8000); },
    say,
    svg
  };
})();
