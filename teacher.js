// Herr Mertz: steht unten am Lernzettel und gibt Tipps.
// Pulli, blaue Jeans, kräftige Statur, ganz kurze Haare (1 mm).
(function () {
  const L = "#1f2937";
  const S = `stroke="${L}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const SKIN = "#e8c3a6", SKIN_D = "#d4a98a", PULLI = "#3f4b5b", PULLI_D = "#323c49", JEANS = "#3d5f93", JEANS_D = "#2f4c78", SHOE = "#2b2522";
  const g = (cls, ox, oy, inner) => `<g class="${cls}" style="transform-origin:${ox}px ${oy}px">${inner}</g>`;
  const hand = (x, y) => `<path d="M${x - 6} ${y - 2} q0 9 6 9 q6 0 6 -9 q0 -4 -6 -4 q-6 0 -6 4z" fill="${SKIN}" ${S}/>`;

  function svg() {
    // Süßer Stil: großer runder Kopf, kleiner kräftiger Körper. Statisch, ohne Animation.
    const SH = "#2f3a48";
    return `<svg viewBox="0 0 140 200" aria-hidden="true">
      <ellipse cx="70" cy="194" rx="38" ry="4.5" fill="#000" opacity=".1"/>
      <!-- Beine: Jeans -->
      <path d="M44 146 h25 v38 q0 4 -4 4 h-17 q-4 0 -4 -4z" fill="${JEANS}" ${S}/>
      <path d="M71 146 h25 v38 q0 4 -4 4 h-17 q-4 0 -4 -4z" fill="${JEANS}" ${S}/>
      <path d="M56 152 v30 M84 152 v30" stroke="${JEANS_D}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M45 178 h23 M72 178 h23" stroke="${JEANS_D}" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Schuhe -->
      <path d="M41 186 q0 -4 5 -4 h20 q4 0 4 4 v3 q0 4 -4 4 h-21 q-4 0 -4 -4z" fill="${SHOE}" ${S}/>
      <path d="M70 186 q0 -4 4 -4 h20 q5 0 5 4 v3 q0 4 -4 4 h-21 q-4 0 -4 -4z" fill="${SHOE}" ${S}/>
      <!-- Arme (hinter dem Pulli-Körper) -->
      <path d="M30 108 q-10 6 -11 24 q0 8 3 14" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/>
      <path d="M30 108 q-10 6 -11 24 q0 8 3 14" fill="none" stroke="${PULLI}" stroke-width="13.4" stroke-linecap="round"/>
      <path d="M110 108 q10 6 11 24 q0 8 -3 14" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/>
      <path d="M110 108 q10 6 11 24 q0 8 -3 14" fill="none" stroke="${PULLI}" stroke-width="13.4" stroke-linecap="round"/>
      <!-- Pulli: breite Schultern, kräftig -->
      <path d="M26 122 q0 -24 22 -28 q22 -4 44 0 q22 4 22 28 v22 q0 8 -8 8 h-72 q-8 0 -8 -8z" fill="${PULLI}" ${S}/>
      <path d="M26 141 h88 v3 q0 8 -8 8 h-72 q-8 0 -8 -8z" fill="${PULLI_D}" ${S}/>
      ${[38, 50, 62, 74, 86, 98].map((x) => `<path d="M${x} 143 v6" stroke="${SH}" stroke-width="1.2" stroke-linecap="round"/>`).join("")}
      <path d="M57 94 q13 9 26 0" fill="none" stroke="${PULLI_D}" stroke-width="7" stroke-linecap="round"/>
      <path d="M53.6 92.6 q16.4 12 32.8 0" fill="none" stroke="${L}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M58 116 q12 4 24 0" fill="none" stroke="${SH}" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>
      <!-- Ärmelbündchen + Hände -->
      <rect x="13" y="140" width="17" height="6" rx="2.4" fill="${PULLI_D}" ${S}/>
      <rect x="110" y="140" width="17" height="6" rx="2.4" fill="${PULLI_D}" ${S}/>
      <circle cx="21.6" cy="152" r="7" fill="${SKIN}" ${S}/>
      <circle cx="118.4" cy="152" r="7" fill="${SKIN}" ${S}/>
      <!-- Kopf (groß und rund) -->
      <ellipse cx="31" cy="64" rx="6.5" ry="9" fill="${SKIN}" ${S}/><path d="M30 60 q3 4 0 8" stroke="${SKIN_D}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="109" cy="64" rx="6.5" ry="9" fill="${SKIN}" ${S}/><path d="M110 60 q-3 4 0 8" stroke="${SKIN_D}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M34 54 q0 -36 36 -36 q36 0 36 36 v10 q0 30 -36 30 q-36 0 -36 -30z" fill="${SKIN}" ${S}/>
      <!-- Bartschatten (leicht) -->
      <path d="M40 72 q2 20 30 21 q28 -1 30 -21 q-3 14 -30 15 q-27 -1 -30 -15z" fill="#8a7564" opacity=".18"/>
      <!-- 1-mm-Haare: Kappe mit Geheimratsecken, etwas grau meliert -->
      <path d="M35 50 q1 -31 35 -31 q34 0 35 31 q-3 -10 -8 -14 q-4 -3 -7 0 q-8 -3 -20 -3 q-12 0 -20 3 q-3 -3 -7 0 q-5 4 -8 14z" fill="#7d6f66" opacity=".5"/>
      ${Array.from({ length: 44 }, (_, i) => { const a = Math.PI * (1.12 + (i / 43) * 0.76), r = 26 + (i % 4) * 2.2; return `<circle cx="${(70 + Math.cos(a) * r * 1.15).toFixed(1)}" cy="${(52 + Math.sin(a) * r).toFixed(1)}" r=".7" fill="${i % 3 ? "#4f3e32" : "#b9b3ad"}" opacity=".6"/>`; }).join("")}
      <!-- Stirnfalten -->
      <path d="M58 41 q12 -3 24 0 M61 46 q9 -2 18 0" stroke="${SKIN_D}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <!-- Gesicht -->
      <path d="M49 59 q7 -4.4 13 -1.4 M78 57.6 q6 -3 13 1.4" stroke="#4f3e32" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M52 58.4 l3 -1.4 M84 56.8 l3 1.2" stroke="#b9b3ad" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="56" cy="68" rx="3.6" ry="4.2" fill="${L}"/><circle cx="57.2" cy="66.6" r="1.2" fill="#fff"/>
      <ellipse cx="84" cy="68" rx="3.6" ry="4.2" fill="${L}"/><circle cx="85.2" cy="66.6" r="1.2" fill="#fff"/>
      <path d="M51 74 q5 2.6 10 0 M79 74 q5 2.6 10 0" stroke="${SKIN_D}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M44 66 l-3 -1.6 M44 69.6 l-3.4 .6 M96 66 l3 -1.6 M96 69.6 l3.4 .6" stroke="${SKIN_D}" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="46" cy="79" rx="5.4" ry="3" fill="#e59a8a" opacity=".2"/><ellipse cx="94" cy="79" rx="5.4" ry="3" fill="#e59a8a" opacity=".2"/>
      <path d="M68 72 q-1 5 2 6 q2 0 3 -1" stroke="${SKIN_D}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M58 79 q-2 4 0 7 M82 79 q2 4 0 7" stroke="${SKIN_D}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M62 83 q8 5.4 16 0" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`;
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
  function pose() {}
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
      root.innerHTML = `<div class="teacher-say" role="status"></div><button class="teacher-btn" type="button" aria-label="Herr Mertz – Tipp anzeigen"><div class="teacher-fig">${svg()}</div><span class="teacher-name">Herr Mertz</span></button>`;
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
