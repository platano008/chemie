// Chemie-Dorf: gemütliche Welt im Abendlicht mit den drei Stationen, anklickbaren Details und herumlaufenden Begleitern.
// Welt-Koordinaten: 1000 × 1000 (oben-schräge Draufsicht).
(function () {
  const LN = "#4a3427";
  const st = (w) => `stroke="${LN}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round"`;
  const rnd = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

  // ---------- Bausteine ----------
  const shadow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(40,30,20,.22)"/>`;
  function tree(x, y, r, opts) {
    const o = opts || {};
    const leaf = o.leaf || "#5f8f45", hi = o.hi || "#7eaa5c";
    let fruits = "";
    if (o.atoms) {
      const R = rnd(Math.round(x * 7 + y));
      for (let i = 0; i < 4; i++) {
        const fx = x + (R() - 0.5) * r * 1.3, fy = y - r * 1.25 + (R() - 0.5) * r * 0.9;
        fruits += `<g class="fruit"><circle cx="${fx}" cy="${fy}" r="${r * 0.13}" fill="${o.atoms}" ${st(2)}/><ellipse cx="${fx}" cy="${fy}" rx="${r * 0.24}" ry="${r * 0.08}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8" transform="rotate(-25 ${fx} ${fy})"/></g>`;
      }
    }
    return `<g class="tree${o.atoms ? " act" : ""}" ${o.atoms ? `data-act="tree"` : ""} style="transform-origin:${x}px ${y}px">
      ${shadow(x, y + 4, r * 0.95, r * 0.36)}
      <path d="M${x - r * 0.14} ${y} q${r * 0.06} ${-r * 0.4} 0 ${-r * 0.75} h${r * 0.28} q${-r * 0.06} ${r * 0.35} 0 ${r * 0.75}z" fill="#8a5a3b" ${st(2.4)}/>
      <g class="canopy" style="transform-origin:${x}px ${y - r * 0.6}px">
        <circle cx="${x - r * 0.55}" cy="${y - r * 0.95}" r="${r * 0.62}" fill="${leaf}" ${st(2.6)}/>
        <circle cx="${x + r * 0.55}" cy="${y - r * 0.95}" r="${r * 0.62}" fill="${leaf}" ${st(2.6)}/>
        <circle cx="${x}" cy="${y - r * 1.3}" r="${r * 0.8}" fill="${leaf}" ${st(2.6)}/>
        <circle cx="${x - r * 0.55}" cy="${y - r * 0.98}" r="${r * 0.58}" fill="${leaf}"/><circle cx="${x + r * 0.55}" cy="${y - r * 0.98}" r="${r * 0.58}" fill="${leaf}"/>
        <circle cx="${x - r * 0.25}" cy="${y - r * 1.55}" r="${r * 0.36}" fill="${hi}"/><circle cx="${x + r * 0.45}" cy="${y - r * 1.1}" r="${r * 0.22}" fill="${hi}"/>
        ${fruits}
      </g></g>`;
  }
  function pine(x, y, s) {
    return `<g>${shadow(x, y + 3, s * 0.6, s * 0.22)}<rect x="${x - s * 0.08}" y="${y - s * 0.3}" width="${s * 0.16}" height="${s * 0.32}" fill="#7a4f34" ${st(2)}/>
      <path d="M${x} ${y - s * 1.6} l${s * 0.42} ${s * 0.55} h${-s * 0.14} l${s * 0.5} ${s * 0.55} h${-s * 0.16} l${s * 0.56} ${s * 0.52} h${-s * 2.32} l${s * 0.56} ${-s * 0.52} h${-s * 0.16} l${s * 0.5} ${-s * 0.55} h${-s * 0.14}z" fill="#3f6b4b" ${st(2.4)}/>
      <path d="M${x} ${y - s * 1.5} l${s * 0.2} ${s * 0.3}" stroke="#5d8c62" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  function bush(x, y, s, flower) {
    const f = flower ? [[-0.4, -0.5], [0.3, -0.7], [0.1, -0.3], [0.55, -0.35]].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s * 0.09}" fill="${flower}"/>`).join("") : "";
    return `<g>${shadow(x, y + 2, s * 0.8, s * 0.25)}<path d="M${x - s * 0.8} ${y} q${-s * 0.2} ${-s * 0.7} ${s * 0.4} ${-s * 0.8} q${s * 0.4} ${-s * 0.5} ${s * 0.8} 0 q${s * 0.6} ${s * 0.1} ${s * 0.4} ${s * 0.8}z" fill="#6b9a4c" ${st(2.4)}/>${f}</g>`;
  }
  function flowers(x, y, n, seed, colors) {
    const R = rnd(seed); let s = "";
    for (let i = 0; i < n; i++) {
      const fx = x + (R() - 0.5) * 60, fy = y + (R() - 0.5) * 26, c = colors[Math.floor(R() * colors.length)];
      s += `<g><circle cx="${fx}" cy="${fy}" r="3.4" fill="${c}"/><circle cx="${fx}" cy="${fy}" r="1.3" fill="#f2c94c"/></g>`;
    }
    return s;
  }
  function lantern(x, y, id) {
    return `<g class="lantern act on" data-act="lantern" data-id="${id}">
      <circle class="glow" cx="${x}" cy="${y - 52}" r="30" fill="url(#lglow)"/>
      ${shadow(x, y + 2, 9, 3.5)}<rect x="${x - 2.5}" y="${y - 44}" width="5" height="44" fill="#4f3b2f"/>
      <path d="M${x - 9} ${y - 44} h18 l-3 -16 h-12z" fill="#ffe3a1" class="lamp" ${st(2.2)}/>
      <path d="M${x - 11} ${y - 60} h22 l-4 -6 h-14z" fill="#4f3b2f" ${st(2)}/>
      <path d="M${x - 4} ${y - 52} q4 -6 0 -9 q6 3 4 9z" fill="#f48a5a" class="flame"/></g>`;
  }
  function house(x, y, o) {
    // x,y = Mitte unten (Tür)
    const w = o.w || 150, h = w * 0.5, rh = w * 0.42;
    const glow = o.lit ? "#ffd98a" : "#c9d6e6";
    return `<g class="house">
      ${shadow(x, y + 6, w * 0.62, w * 0.12)}
      <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${o.wall}" ${st()}/>
      <path d="M${x - w / 2 - 12} ${y - h + 4} L${x - w / 2 + 18} ${y - h - rh} H${x + w / 2 - 18} L${x + w / 2 + 12} ${y - h + 4}Z" fill="${o.roof}" ${st()}/>
      ${[0.3, 0.6].map((k) => `<path d="M${x - w / 2 - 12 + 30 * k} ${y - h + 4 - rh * k} H${x + w / 2 + 12 - 30 * k}" stroke="rgba(0,0,0,.18)" stroke-width="3"/>`).join("")}
      <g class="chimney act" data-act="chimney"><path d="M${x + w * 0.22} ${y - h - rh * 0.6} v-20 h-6 v-8 h22 v8 h-6 v20 l10 18 h-30z" fill="#f4f4f4" ${st(2.4)}/>
        <path d="M${x + w * 0.22 - 3} ${y - h - rh * 0.6 + 8} h24 l5 9 h-34z" fill="${o.liquid}"/>
        <g class="bubbles"><circle cx="${x + w * 0.22 + 5}" cy="${y - h - rh * 0.6 - 34}" r="4" fill="${o.liquid}" ${st(1.6)}/><circle cx="${x + w * 0.22 + 12}" cy="${y - h - rh * 0.6 - 46}" r="3" fill="${o.liquid}" ${st(1.4)}/><circle cx="${x + w * 0.22 + 2}" cy="${y - h - rh * 0.6 - 56}" r="2.4" fill="${o.liquid}" ${st(1.2)}/></g></g>
      <rect x="${x - w * 0.38}" y="${y - h * 0.72}" width="${w * 0.2}" height="${h * 0.34}" rx="4" fill="${glow}" ${st(2.4)}/><path d="M${x - w * 0.28} ${y - h * 0.72} v${h * 0.34} M${x - w * 0.38} ${y - h * 0.55} h${w * 0.2}" stroke="${LN}" stroke-width="2"/>
      <rect x="${x + w * 0.18}" y="${y - h * 0.72}" width="${w * 0.2}" height="${h * 0.34}" rx="4" fill="${glow}" ${st(2.4)}/><path d="M${x + w * 0.28} ${y - h * 0.72} v${h * 0.34} M${x + w * 0.18} ${y - h * 0.55} h${w * 0.2}" stroke="${LN}" stroke-width="2"/>
      <path d="M${x - w * 0.11} ${y} v${-h * 0.5} q0 ${-w * 0.11} ${w * 0.11} ${-w * 0.11} q${w * 0.11} 0 ${w * 0.11} ${w * 0.11} v${h * 0.5}z" fill="${o.door}" ${st(2.6)}/>
      ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return `<circle cx="${x + Math.cos(a) * 7}" cy="${y - h * 0.62 + Math.sin(a) * 7}" r="2.6" fill="#7eaa5c"/>`; }).join("")}
      <rect x="${x - w * 0.16}" y="${y}" width="${w * 0.32}" height="8" rx="3" fill="#bfae98" ${st(2)}/>
    </g>`;
  }
  function tower(x, y) {
    return `<g class="house">
      ${shadow(x, y + 8, 110, 20)}
      <rect x="${x - 70}" y="${y - 120}" width="140" height="120" fill="#efe3d3" ${st()}/>
      <ellipse cx="${x}" cy="${y - 120}" rx="70" ry="14" fill="#e3d3c0" ${st()}/>
      <path d="M${x - 82} ${y - 122} L${x} ${y - 230} L${x + 82} ${y - 122}Z" fill="#55647c" ${st()}/>
      <path d="M${x - 40} ${y - 170} L${x} ${y - 230} L${x - 10} ${y - 150}z" fill="rgba(255,255,255,.15)"/>
      <path d="M${x} ${y - 230} v-40" ${st(3)}/><path class="flag" d="M${x} ${y - 270} q18 -6 34 2 q-16 6 -34 14z" fill="#eeb6b7" ${st(2.4)}/>
      <circle cx="${x}" cy="${y - 175}" r="16" fill="#ffd98a" ${st(2.6)}/><path d="M${x - 7} ${y - 181} h14 v4 q0 7 -7 7 q-7 0 -7 -7z M${x - 2} ${y - 170} v4 h4 v-4" fill="#d4a94a" ${st(1.6)}/>
      ${[-46, 46].map((d) => `<rect x="${x + d - 12}" y="${y - 92}" width="24" height="34" rx="12" fill="#ffd98a" ${st(2.4)}/>`).join("")}
      <path d="M${x - 22} ${y} v-46 q0 -22 22 -22 q22 0 22 22 v46z" fill="#836763" ${st(2.6)}/>
      <rect x="${x - 50}" y="${y - 138}" width="100" height="22" rx="6" fill="#29201b" ${st(2)}/>
      <text x="${x}" y="${y - 122}" text-anchor="middle" font-family="Archivo Black, Inter Tight, sans-serif" font-size="15" fill="#eeb6b7" letter-spacing="2">QUIZ</text>
    </g>`;
  }
  function fence(x1, y1, x2, n) {
    let s = `<path d="M${x1} ${y1 - 14} H${x2} M${x1} ${y1 - 24} H${x2}" stroke="#9a6b47" stroke-width="5" stroke-linecap="round"/>`;
    for (let i = 0; i <= n; i++) { const x = x1 + ((x2 - x1) * i) / n; s += `<rect x="${x - 5}" y="${y1 - 32}" width="10" height="32" rx="4" fill="#b07a50" ${st(2.2)}/>`; }
    return `<g>${s}</g>`;
  }

  function scene() {
    const PATH = "#d9b98d", EDGE = "#c39a6e";
    const path = (d, w) => `<path d="${d}" fill="none" stroke="${EDGE}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PATH}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const R = rnd(7);
    let grass = "";
    for (let i = 0; i < 160; i++) { const x = R() * 1000, y = R() * 1000; grass += `<path d="M${x} ${y} l2 -6 l2 6" stroke="#6f9a4e" stroke-width="2" fill="none" opacity=".55"/>`; }
    return `<svg class="world-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="lglow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
        <linearGradient id="dusk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb46b" stop-opacity=".28"/><stop offset=".55" stop-color="#ff9a6b" stop-opacity=".06"/><stop offset="1" stop-color="#4b3d7a" stop-opacity=".26"/></linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6d2"/><stop offset="1" stop-color="#5a8fb3"/></linearGradient>
      </defs>
      <rect width="1000" height="1000" fill="#8db567"/>
      <path d="M0 0 H1000 V90 Q700 120 500 80 Q250 40 0 110Z" fill="#7aa75a"/>
      ${grass}
      <!-- Fluss -->
      <path d="M-20 640 C150 600 300 700 500 660 C700 620 820 700 1020 650 L1020 740 C820 790 700 710 500 750 C300 790 150 690 -20 730Z" fill="url(#water)" stroke="#b88f63" stroke-width="10"/>
      <path class="ripple" d="M60 690 q30 -8 60 0 M260 708 q30 -8 60 0 M640 680 q30 -8 60 0 M840 700 q30 -8 60 0" stroke="#d8eef8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="fish act" data-act="fish"><path d="M700 708 q14 -10 28 0 q-14 10 -28 0z" fill="#eeb6b7" ${st(2)}/><path d="M700 708 l-8 -6 v12z" fill="#eeb6b7" ${st(2)}/><circle cx="722" cy="706" r="1.8" fill="${LN}"/></g>
      <!-- Wege -->
      ${path("M500 1010 L500 470", 46)}
      ${path("M500 900 C430 905 360 935 290 935", 38)}
      ${path("M500 440 C600 440 690 450 740 420", 38)}
      ${path("M500 470 L500 275", 46)}
      <ellipse cx="500" cy="455" rx="112" ry="62" fill="${EDGE}"/><ellipse cx="500" cy="455" rx="104" ry="56" fill="${PATH}"/>
      <!-- Brücke -->
      <g>${shadow(500, 760, 50, 8)}<rect x="462" y="610" width="76" height="160" rx="6" fill="#a8774f" ${st()}/>
        ${Array.from({ length: 9 }, (_, i) => `<path d="M464 ${626 + i * 17} H536" stroke="#7d5636" stroke-width="2.4"/>`).join("")}
        <rect x="452" y="604" width="12" height="172" rx="5" fill="#8a5f3e" ${st(2.4)}/><rect x="536" y="604" width="12" height="172" rx="5" fill="#8a5f3e" ${st(2.4)}/>
        ${[604, 690, 764].map((y) => `<rect x="448" y="${y - 6}" width="20" height="16" rx="5" fill="#b07a50" ${st(2)}/><rect x="532" y="${y - 6}" width="20" height="16" rx="5" fill="#b07a50" ${st(2)}/>`).join("")}</g>
      <!-- Blumenbeet als Benzolring -->
      <g class="act bed" data-act="bed">${shadow(500, 470, 52, 16)}
        <path d="M500 420 l42 24 v36 l-42 24 l-42 -24 v-36z" fill="#7a5a3c" ${st(2.6)} transform="translate(0 0) scale(1 .7)" style="transform-origin:500px 462px"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2, fx = 500 + Math.cos(a) * 30, fy = 462 + Math.sin(a) * 18; return `<circle cx="${fx}" cy="${fy}" r="7" fill="${["#f6c2cc", "#fff3c4", "#c7d4ea"][i % 3]}" ${st(1.6)}/><circle cx="${fx}" cy="${fy}" r="2.4" fill="#f2c94c"/>`; }).join("")}
        <circle cx="500" cy="462" r="12" fill="none" stroke="#fff3c4" stroke-width="3"/></g>
      <!-- Bank -->
      <g class="act" data-act="bench"><rect x="590" y="472" width="62" height="10" rx="4" fill="#b07a50" ${st(2.2)}/><rect x="590" y="456" width="62" height="12" rx="4" fill="#c98f5f" ${st(2.2)}/>
        <path d="M596 482 v10 M646 482 v10" ${st(3)}/><circle cx="620" cy="446" r="7" fill="#fff" ${st(2)}/><path d="M616 444 h8" stroke="#c7a27a" stroke-width="2"/></g>
      <!-- Stationen -->
      ${house(270, 930, { w: 150, wall: "#f4e7d6", roof: "#c2665a", door: "#7aa38a", liquid: "#f6c2cc", lit: true })}
      ${house(745, 410, { w: 160, wall: "#efe1cf", roof: "#55647c", door: "#c98f5f", liquid: "#bfe59a", lit: true })}
      ${tower(500, 268)}
      <!-- Periodensystem-Tafel -->
      <g class="act" data-act="board">${shadow(660, 900, 46, 8)}<path d="M630 900 v-26 M690 900 v-26" ${st(4)}/>
        <rect x="606" y="814" width="108" height="64" rx="6" fill="#3a3230" ${st(2.6)}/>
        ${Array.from({ length: 18 }, (_, i) => { const col = i % 9, row = Math.floor(i / 9); return `<rect x="${614 + col * 11}" y="${824 + row * 12}" width="9" height="9" rx="1.6" fill="${["#eeb6b7", "#c7d4ea", "#fff3c4", "#bfe59a"][(i * 7) % 4]}"/>`; }).join("")}
        <rect x="614" y="852" width="92" height="18" rx="3" fill="#55647c"/><text x="660" y="865" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#fff">PSE</text></g>
      <!-- Briefkasten -->
      <g class="act" data-act="mail" transform="translate(-20 -95)">${shadow(408, 926, 14, 4)}<rect x="404" y="896" width="6" height="30" fill="#7a4f34"/>
        <path d="M392 878 h30 v18 h-30z M392 878 q15 -14 30 0" fill="#c2665a" ${st(2.4)}/><rect class="mflag" x="422" y="872" width="4" height="14" fill="#f2c94c" ${st(1.4)}/></g>
      <!-- Pilze -->
      <g class="act" data-act="mush">${[[150, 560, 1], [172, 572, 0.7], [840, 820, 0.9]].map(([x, y, s]) => `<g>${shadow(x, y + 2, 12 * s, 4 * s)}<rect x="${x - 4 * s}" y="${y - 14 * s}" width="${8 * s}" height="${14 * s}" rx="${3 * s}" fill="#fff6ea" ${st(2)}/><path d="M${x - 14 * s} ${y - 12 * s} q${14 * s} ${-22 * s} ${28 * s} 0z" fill="#d9534f" ${st(2)}/><circle cx="${x - 4 * s}" cy="${y - 19 * s}" r="${2.4 * s}" fill="#fff"/><circle cx="${x + 5 * s}" cy="${y - 16 * s}" r="${1.8 * s}" fill="#fff"/></g>`).join("")}</g>
      <!-- Zäune -->
      ${fence(570, 330, 690, 4)}${fence(310, 330, 430, 4)}
      <!-- Lichterkette -->
      <path d="M430 560 Q500 590 570 560" stroke="#4f3b2f" stroke-width="2" fill="none"/>
      ${[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => { const x = 430 + 140 * t, y = 560 + 30 * 4 * t * (1 - t) * 0.83; return `<circle class="bulb" cx="${x}" cy="${y + 4}" r="4.6" fill="#ffd98a"/>`; }).join("")}
      <!-- Laternen -->
      ${lantern(430, 560, 1)}${lantern(570, 560, 2)}${lantern(560, 880, 3)}${lantern(440, 350, 4)}${lantern(560, 350, 5)}${lantern(395, 885, 6)}${lantern(660, 440, 7)}
      <!-- Bäume & Büsche -->
      ${pine(60, 160, 70)}${pine(150, 120, 60)}${pine(900, 140, 72)}${pine(960, 240, 60)}${pine(40, 980, 70)}${pine(960, 1000, 64)}
      ${tree(250, 200, 52, {})}${tree(780, 230, 50, { atoms: "#eeb6b7" })}${tree(110, 420, 46, { atoms: "#c7d4ea" })}${tree(880, 560, 48, {})}
      ${tree(170, 640, 40, {})}${tree(880, 880, 52, { atoms: "#fff3c4" })}${tree(330, 520, 40, { atoms: "#bfe59a" })}${tree(650, 600, 34, {})}
      ${bush(560, 940, 34, "#f6c2cc")}${bush(240, 470, 30, "#fff3c4")}${bush(820, 330, 30, "#f6c2cc")}${bush(380, 960, 26)}${bush(170, 270, 28, "#c7d4ea")}${bush(640, 180, 26)}
      ${flowers(400, 600, 9, 3, ["#fff", "#f6c2cc"])}${flowers(620, 960, 8, 5, ["#fff3c4", "#fff"])}${flowers(130, 760, 9, 9, ["#fff", "#c7d4ea"])}${flowers(860, 460, 7, 11, ["#f6c2cc", "#fff"])}${flowers(300, 380, 8, 13, ["#fff3c4", "#fff"])}
      <!-- Steine -->
      <path d="M60 600 q8 -18 26 -10 q12 8 4 18 q-18 6 -30 -8z" fill="#a9a39b" ${st(2.4)}/><path d="M930 430 q6 -14 20 -8 q10 6 2 14 q-14 4 -22 -6z" fill="#a9a39b" ${st(2.4)}/>
      <!-- Abendlicht -->
      <rect width="1000" height="1000" fill="url(#dusk)" pointer-events="none"/>
    </svg>`;
  }

  // ---------- Fakten zum Anklicken ----------
  const FACTS = {
    tree: ["Atom-Früchte! 🍎 Ein Atom ist so klein, dass 10 Millionen nebeneinander nur 1 mm ergeben.", "Kohlenstoff ist das Element des Lebens – jedes Blatt hier besteht zum Großteil daraus.", "Bäume machen Photosynthese: aus CO₂ und H₂O wird Glucose und O₂."],
    lantern: ["Laterne an/aus 💡 Früher brannte in Laternen Gas – Methan, das einfachste Alkan.", "Eine Flamme ist eine Oxidation: Brennstoff + Sauerstoff → CO₂ + H₂O + Energie."],
    chimney: ["Blubb! 🫧 Im Kolben-Schornstein reagiert gerade etwas.", "Aldehyde riechen oft stark – Zimtaldehyd gibt Zimt seinen Duft.", "Aceton (Propanon) steckt in Nagellackentferner."],
    fish: ["Plitsch! 🐟 Wasser (H₂O) ist polar – deshalb bildet es Wasserstoffbrücken.", "Fische atmen gelösten Sauerstoff aus dem Wasser."],
    bed: ["Ein Benzol-Beet! 🌼 Sechs C-Atome im Ring, die Elektronen sind delokalisiert (Mesomerie).", "Die Blumen duften – viele Blütendüfte sind Aldehyde und Ester."],
    bench: ["Eine Teetasse ☕ Koffein ist ein Molekül mit 4 Stickstoffatomen.", "Kurze Pause? Chemie wartet auf dich. 😄"],
    board: ["Das Periodensystem 📋 Aktuell sind 118 Elemente bekannt.", "Nach rechts und oben steigt die Elektronegativität. Fluor ist der Spitzenreiter."],
    mail: ["Post für dich ✉️ Tipp: Aldehyd = C=O am Kettenende (-al), Keton = C=O in der Kette (-on).", "Post für dich ✉️ Tipp: Primäre Alkohole → Aldehyde, sekundäre Alkohole → Ketone."],
    mush: ["Achtung, nicht essen! 🍄 Fliegenpilze enthalten giftige Stoffe.", "Pilze bauen Zellulose ab – Chemie im Waldboden."],
    pet: ["Hallo! Hast du heute schon geübt? 😊", "Ich mag Aldehyde – die riechen so gut!", "Wusstest du? Ketone können nicht einfach weiter oxidiert werden.", "Fehling-Probe positiv = ziegelrot! 🧱", "Ich hab gehört, im Quiz-Turm gibt's Punkte! 🏆"]
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Wege für Begleiter (Welt-Koordinaten) ----------
  const NODES = { a: [500, 975], b: [500, 905], c: [345, 932], d: [500, 790], e: [500, 520], f: [430, 455], g: [580, 470], h: [635, 462], i: [500, 340], j: [380, 470] };
  const EDGES = [["a", "b"], ["b", "c"], ["b", "d"], ["d", "e"], ["e", "f"], ["e", "g"], ["g", "h"], ["f", "j"], ["e", "i"], ["f", "i"], ["g", "i"]];
  const nb = (n) => EDGES.filter((e) => e.includes(n)).map((e) => (e[0] === n ? e[1] : e[0]));

  window.renderWorld = function (root, opts) {
    root.innerHTML = `<div class="world-scroll"><div class="world">${scene()}<div class="world-ui"></div></div></div>`;
    const scroll = root.querySelector(".world-scroll"), world = root.querySelector(".world"), ui = root.querySelector(".world-ui");
    const pos = (x, y) => `left:${x / 10}%;top:${y / 10}%`;

    // Stationen
    ui.innerHTML = opts.nodes.map((n) => `<button class="station ${n.st}" data-k="${n.k}" style="${pos(n.x, n.y)}">
        <span class="sign">${n.st === "done" ? "✓ " : n.st === "lock" ? "🔒 " : ""}${esc(n.t)}<small>${esc(n.res || n.sub)}</small></span></button>`).join("")
      + (opts.nodes.find((n) => n.st === "cur") ? (() => { const c = opts.nodes.find((n) => n.st === "cur"); return `<span class="wbubble" style="${pos(c.x, c.y - 150)}">${c.k === "quiz" ? "Quiz starten!" : "Hier geht's los!"}</span>`; })() : "");
    ui.querySelectorAll(".station").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); opts.onNode(b.dataset.k); }));

    // Klicks auf Details
    let tip = null;
    const say = (text, x, y) => {
      if (tip) tip.remove();
      tip = document.createElement("div");
      tip.className = "wtip pop";
      tip.textContent = text;
      tip.style.cssText = pos(x, y);
      ui.appendChild(tip);
      clearTimeout(say.t); say.t = setTimeout(() => tip && tip.remove(), 4200);
    };
    const toWorld = (ev) => { const r = world.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * 1000, ((ev.clientY - r.top) / r.height) * 1000]; };
    world.querySelector("svg").addEventListener("click", (ev) => {
      const el = ev.target.closest("[data-act]");
      if (!el) return;
      const act = el.dataset.act, [x, y] = toWorld(ev);
      el.classList.remove("poke"); void el.getBBox(); el.classList.add("poke");
      setTimeout(() => el.classList.remove("poke"), 1200);
      if (act === "lantern") el.classList.toggle("on");
      if (act === "tree") { const f = el.querySelector(".fruit:not(.fell)"); if (f) { f.classList.add("fell"); setTimeout(() => f.classList.remove("fell"), 6000); } }
      say(pick(FACTS[act] || FACTS.pet), x, y - 30);
    });

    // Begleiter, die herumlaufen
    const own = opts.profile && opts.profile.pet && opts.profile.pet !== "keins" ? opts.profile.pet : null;
    const crew = PETS.map((p) => p.id).filter((id) => id !== "keins" && id !== own);
    const walkers = [];
    const start = ["a", "e", "h", "i", "c"];
    crew.slice(0, 4).concat(own ? [own] : []).forEach((id, k) => {
      const isOwn = id === own;
      const w = document.createElement("div");
      w.className = "walker" + (isOwn ? " own" : "");
      const at = isOwn ? (opts.nodes.find((n) => n.st === "cur") ? (opts.nodes.find((n) => n.st === "cur").k === "u1" ? "c" : opts.nodes.find((n) => n.st === "cur").k === "u2" ? "h" : "i") : "e") : start[k % start.length];
      const [x, y] = NODES[at];
      w.style.cssText = pos(x, y);
      w.innerHTML = petEl(id, isOwn ? "wave" : "idle") + (isOwn ? `<span class="me-tag">${esc(opts.profile.name)}</span>` : "");
      ui.appendChild(w);
      const pe = w.querySelector(".pet"); pe.dataset.rest = "idle";
      const obj = { w, pe, at, x, y, isOwn, busy: false };
      walkers.push(obj);
      pe.onclick = (e) => {
        e.stopPropagation();
        obj.busy = true; clearTimeout(obj.t);
        obj.w.style.transition = "none"; const r = obj.w.getBoundingClientRect(), wr = world.getBoundingClientRect();
        obj.x = ((r.left + r.width / 2 - wr.left) / wr.width) * 1000; obj.y = ((r.bottom - wr.top) / wr.height) * 1000; obj.w.style.cssText = pos(obj.x, obj.y);
        pe.classList.remove("flip");
        petPlay(pe, "wave");
        say(pick(FACTS.pet), obj.x, obj.y - 120);
        obj.t = setTimeout(() => { petPlay(pe, "idle"); obj.busy = false; plan(obj, 1500); }, 2200);
      };
      if (isOwn) setTimeout(() => petPlay(pe, "idle"), 2600);
      plan(obj, isOwn ? 6000 : 800 + k * 900);
    });
    function plan(o, wait) {
      clearTimeout(o.t);
      o.t = setTimeout(() => step(o), wait);
    }
    function step(o) {
      if (!document.body.contains(o.w) || o.busy) return;
      const opts2 = nb(o.at);
      const next = opts2[Math.floor(Math.random() * opts2.length)];
      const [nx, ny] = NODES[next];
      const d = Math.hypot(nx - o.x, ny - o.y), dur = d / 55;
      petPlay(o.pe, "walk");
      o.pe.classList.toggle("flip", nx < o.x);
      o.w.style.transition = `left ${dur}s linear, top ${dur}s linear`;
      o.w.style.left = nx / 10 + "%"; o.w.style.top = ny / 10 + "%";
      o.x = nx; o.y = ny; o.at = next;
      o.t = setTimeout(() => {
        o.pe.classList.remove("flip");
        petPlay(o.pe, Math.random() < 0.3 ? "side" : "idle");
        plan(o, 1500 + Math.random() * 4000);
      }, dur * 1000);
    }

    // zur aktuellen Station scrollen
    const cur = opts.nodes.find((n) => n.st === "cur") || opts.nodes[opts.nodes.length - 1];
    requestAnimationFrame(() => {
      scroll.scrollLeft = (cur.x / 1000) * world.offsetWidth - scroll.clientWidth / 2;
      scroll.scrollTop = (cur.y / 1000) * world.offsetHeight - scroll.clientHeight * 0.6;
    });
    // Ziehen zum Verschieben (Maus)
    let drag = null;
    scroll.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; drag = [e.clientX, e.clientY, scroll.scrollLeft, scroll.scrollTop, false]; });
    window.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (Math.abs(dx) + Math.abs(dy) > 4) drag[4] = true; scroll.scrollLeft = drag[2] - dx; scroll.scrollTop = drag[3] - dy; });
    window.addEventListener("pointerup", () => { if (drag && drag[4]) { const stop = (e) => { e.stopPropagation(); e.preventDefault(); }; scroll.addEventListener("click", stop, { capture: true, once: true }); } drag = null; });
  };
})();
