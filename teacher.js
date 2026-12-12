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
      <ellipse cx="70" cy="194" rx="40" ry="4.5" fill="#000" opacity=".1"/>
      <!-- Jeans -->
      <path d="M43 146 h26 v38 q0 4 -4 4 h-18 q-4 0 -4 -4z" fill="${JEANS}" ${S}/>
      <path d="M71 146 h26 v38 q0 4 -4 4 h-18 q-4 0 -4 -4z" fill="${JEANS}" ${S}/>
      <path d="M56 152 v30 M84 152 v30 M44 178 h24 M72 178 h24" stroke="${JEANS_D}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M40 186 q0 -4 5 -4 h21 q4 0 4 4 v3 q0 4 -4 4 h-22 q-4 0 -4 -4z" fill="${SHOE}" ${S}/>
      <path d="M70 186 q0 -4 4 -4 h21 q5 0 5 4 v3 q0 4 -4 4 h-22 q-4 0 -4 -4z" fill="${SHOE}" ${S}/>
      <!-- rechter Arm (Bildseite rechts) hängt gerade -->
      <path d="M104 112 q0 -9 9 -9 h4 q9 0 9 9 v28 q0 4 -4 4 h-14 q-4 0 -4 -4z" fill="${PULLI}" ${S}/>
      <path d="M115 114 v24" stroke="${SH}" stroke-width="1.3" stroke-linecap="round"/>
      <rect x="104" y="139" width="22" height="7" rx="2.4" fill="${PULLI_D}" ${S}/>
      <circle cx="115" cy="152.4" r="7.6" fill="${SKIN}" ${S}/>
      <!-- linker Oberarm (hinter dem Körper) -->
      <path d="M14 112 q0 -9 9 -9 h4 q9 0 9 9 v22 q0 6 -6 6 h-10 q-6 0 -6 -6z" fill="${PULLI}" ${S}/>
      <!-- Oberteil: breit und kräftig -->
      <path d="M24 122 q0 -25 23 -29 q23 -4 46 0 q23 4 23 29 v22 q0 8 -8 8 h-76 q-8 0 -8 -8z" fill="${PULLI}" ${S}/>
      <path d="M24 141 h92 v3 q0 8 -8 8 h-76 q-8 0 -8 -8z" fill="${PULLI_D}" ${S}/>
      ${[36, 48, 60, 72, 84, 96, 108].map((x) => `<path d="M${x} 143 v6" stroke="${SH}" stroke-width="1.2" stroke-linecap="round"/>`).join("")}
      <path d="M56 94 q14 9 28 0" fill="none" stroke="${PULLI_D}" stroke-width="7" stroke-linecap="round"/>
      <path d="M52.6 92.6 q17.4 12 34.8 0" fill="none" stroke="${L}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M78 114 q10 3 20 0" fill="none" stroke="${SH}" stroke-width="1.3" stroke-linecap="round"/>
      <!-- linker Unterarm vor dem Körper: Daumen hoch -->
      <g transform="translate(25 135) rotate(-48)"><rect x="-6" y="-9.5" width="36" height="19" rx="8.5" fill="${PULLI}" ${S}/><rect x="24" y="-9.5" width="7" height="19" rx="2.4" fill="${PULLI_D}" ${S}/></g>
      <!-- Faust mit Daumen hoch -->
      <path d="M36.6 104.6 q0 -5 5 -5 h11 q5 0 5 5 v8 q0 5 -5 5 h-11 q-5 0 -5 -5z" fill="${SKIN}" ${S}/>
      <path d="M38.4 100.6 q-1.6 -8.6 1.4 -10.6 q3.6 -2.2 6 1.4 q1.4 2.6 .6 9.2" fill="${SKIN}" ${S}/>
      <path d="M50.4 103.6 q4.6 0 4.6 3.4 M50.4 108 q4.6 0 4.6 3.4 M50.4 112.4 q4 0 4 2.8" stroke="${SKIN_D}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M46 101 q2 4 4.4 3" stroke="${SKIN_D}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <!-- Kopf: breit, rund -->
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
      <path d="M49 56 q7 -4 13 -1.4 M78 54.6 q6 -2.6 13 1.4" stroke="${HAIR}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="56" cy="65" rx="3.8" ry="4.4" fill="#2c3e5c"/><circle cx="57.2" cy="63.4" r="1.3" fill="#fff"/>
      <ellipse cx="84" cy="65" rx="3.8" ry="4.4" fill="#2c3e5c"/><circle cx="85.2" cy="63.4" r="1.3" fill="#fff"/>
      <ellipse cx="45" cy="74" rx="5.4" ry="3" fill="#e59a8a" opacity=".3"/><ellipse cx="95" cy="74" rx="5.4" ry="3" fill="#e59a8a" opacity=".3"/>
      <path d="M68 68 q-1.4 5 2 6.2 q2 .2 3 -1" stroke="${SKIN_D}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M61 77.4 q9 -3 18 0" stroke="${BEARD}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
      <path d="M61 82 q10 4.6 19 -.8" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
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
