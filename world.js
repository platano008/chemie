// Chemie-Dorf im Stil der Website: passt immer ganz auf den Bildschirm, Stationen 1 → 2 → 3 der Reihe nach.
// Quer: links → rechts (1600 × 900). Hochkant: oben → unten (900 × 1600, Koordinaten gespiegelt).
(function () {
  const INK = "#29201b";
  const st = (w) => `stroke="${INK}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round"`;
  const rnd = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  const shadow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(41,32,27,.12)"/>`;

  // ---------- Bausteine (alle aufrecht gezeichnet, x/y = Fußpunkt) ----------
  function tree(x, y, r, kind, atoms) {
    const pal = { blossom: ["#eeb6b7", "#f6d3d3"], taupe: ["#c29d9a", "#dcc2bf"], slate: ["#7d8ca5", "#a3b0c6"] }[kind || "blossom"];
    let fruits = "";
    if (atoms) {
      const R = rnd(Math.round(x * 3 + y * 7));
      for (let i = 0; i < 4; i++) {
        const fx = x + (R() - 0.5) * r * 1.2, fy = y - r * 1.3 + (R() - 0.5) * r * 0.8;
        fruits += `<g class="fruit"><circle cx="${fx}" cy="${fy}" r="${r * 0.12}" fill="#f8f4f2" ${st(2.4)}/><ellipse cx="${fx}" cy="${fy}" rx="${r * 0.22}" ry="${r * 0.07}" fill="none" stroke="${INK}" stroke-width="1.8" transform="rotate(-25 ${fx} ${fy})"/></g>`;
      }
    }
    return `<g class="tree${atoms ? " act" : ""}" ${atoms ? 'data-act="tree"' : ""}>
      ${shadow(x, y + 3, r * 0.9, r * 0.28)}
      <path d="M${x - r * 0.13} ${y} v${-r * 0.75} h${r * 0.26} v${r * 0.75}z" fill="#836763" ${st(2.6)}/>
      <g class="canopy" style="transform-origin:${x}px ${y - r * 0.6}px">
        <path d="M${x - r * 1.05} ${y - r * 0.85} c0 ${-r * 0.5} ${r * 0.4} ${-r * 0.75} ${r * 0.7} ${-r * 0.65} c${r * 0.1} ${-r * 0.55} ${r * 0.65} ${-r * 0.75} ${r * 1.0} ${-r * 0.45} c${r * 0.4} ${-r * 0.2} ${r * 0.9} ${r * 0.15} ${r * 0.75} ${r * 0.6} c${r * 0.35} ${r * 0.3} ${r * 0.1} ${r * 0.8} ${-r * 0.35} ${r * 0.75} h${-r * 1.4} c${-r * 0.45} 0 ${-r * 0.7} ${-r * 0.4} ${-r * 0.7} ${-r * 0.25}z" fill="${pal[0]}" ${st(3)}/>
        <circle cx="${x - r * 0.25}" cy="${y - r * 1.5}" r="${r * 0.28}" fill="${pal[1]}"/>
        ${fruits}</g></g>`;
  }
  function pine(x, y, s) {
    return `<g>${shadow(x, y + 3, s * 0.55, s * 0.18)}<rect x="${x - s * 0.08}" y="${y - s * 0.3}" width="${s * 0.16}" height="${s * 0.3}" fill="#836763" ${st(2.4)}/>
      <path d="M${x} ${y - s * 1.55} L${x + s * 0.62} ${y - s * 0.3} H${x - s * 0.62}Z" fill="#55647c" ${st(3)}/>
      <path d="M${x - s * 0.12} ${y - s * 1.2} l${-s * 0.18} ${s * 0.36}" stroke="#a3b0c6" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  function bush(x, y, s, flower) {
    const f = flower ? [[-0.35, -0.45], [0.25, -0.6], [0.5, -0.3]].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s * 0.1}" fill="${flower}" ${st(1.6)}/>`).join("") : "";
    return `<g>${shadow(x, y + 2, s * 0.75, s * 0.2)}<path d="M${x - s * 0.75} ${y} q${-s * 0.15} ${-s * 0.7} ${s * 0.4} ${-s * 0.75} q${s * 0.4} ${-s * 0.45} ${s * 0.75} 0 q${s * 0.55} ${s * 0.1} ${s * 0.35} ${s * 0.75}z" fill="#c29d9a" ${st(2.6)}/>${f}</g>`;
  }
  function flowers(x, y, seed) {
    const R = rnd(seed); let s = "";
    for (let i = 0; i < 7; i++) { const fx = x + (R() - 0.5) * 70, fy = y + (R() - 0.5) * 26; s += `<circle cx="${fx}" cy="${fy}" r="4" fill="${R() < 0.5 ? "#f8f4f2" : "#eeb6b7"}" ${st(1.4)}/>`; }
    return `<g>${s}</g>`;
  }
  function lantern(x, y) {
    return `<g class="lantern act on" data-act="lantern">
      <circle class="glow" cx="${x}" cy="${y - 52}" r="30" fill="url(#lglow)"/>
      ${shadow(x, y + 2, 9, 3)}<rect x="${x - 3}" y="${y - 44}" width="6" height="44" fill="${INK}"/>
      <path d="M${x - 10} ${y - 44} h20 l-3 -17 h-14z" fill="#f6d3d3" class="lamp" ${st(2.4)}/>
      <path d="M${x - 12} ${y - 61} h24 l-5 -7 h-14z" fill="${INK}"/>
      <path class="flame" d="M${x - 4} ${y - 50} q4 -7 0 -10 q7 3 4 10z" fill="#e0607e"/></g>`;
  }
  function house(x, y, o) {
    const w = 170, h = 86, rh = 70;
    return `<g class="house">${shadow(x, y + 6, w * 0.62, 16)}
      <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#f8f4f2" ${st()}/>
      <path d="M${x - w / 2 - 14} ${y - h + 4} L${x - w / 2 + 20} ${y - h - rh} H${x + w / 2 - 20} L${x + w / 2 + 14} ${y - h + 4}Z" fill="${o.roof}" ${st()}/>
      <path d="M${x - w / 2 + 4} ${y - h - rh * 0.45} H${x + w / 2 - 4}" stroke="rgba(41,32,27,.18)" stroke-width="3"/>
      <g class="chimney act" data-act="chimney"><path d="M${x + 38} ${y - h - rh * 0.55} v-22 h-6 v-8 h24 v8 h-6 v22 l11 20 h-34z" fill="#f8f4f2" ${st(2.6)}/>
        <path d="M${x + 34} ${y - h - rh * 0.55 + 9} h26 l5 10 h-36z" fill="${o.liquid}"/>
        <g class="bubbles"><circle cx="${x + 44}" cy="${y - h - rh * 0.55 - 38}" r="5" fill="${o.liquid}" ${st(2)}/><circle cx="${x + 52}" cy="${y - h - rh * 0.55 - 52}" r="3.6" fill="${o.liquid}" ${st(1.8)}/><circle cx="${x + 41}" cy="${y - h - rh * 0.55 - 63}" r="2.8" fill="${o.liquid}" ${st(1.6)}/></g></g>
      ${[-1, 1].map((d) => `<rect x="${x + d * 52 - 18}" y="${y - h + 18}" width="36" height="30" rx="6" fill="#eeb6b7" ${st(2.6)}/><path d="M${x + d * 52} ${y - h + 18} v30" ${st(2)}/>`).join("")}
      <path d="M${x - 19} ${y} v-34 q0 -19 19 -19 q19 0 19 19 v34z" fill="#836763" ${st(2.8)}/>
      ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return `<circle cx="${x + Math.cos(a) * 7}" cy="${y - 34 + Math.sin(a) * 7}" r="2.6" fill="#f6d3d3"/>`; }).join("")}
    </g>`;
  }
  function tower(x, y) {
    return `<g class="house">${shadow(x, y + 8, 120, 20)}
      <rect x="${x - 76}" y="${y - 140}" width="152" height="140" fill="#f8f4f2" ${st()}/>
      <path d="M${x - 90} ${y - 140} L${x} ${y - 260} L${x + 90} ${y - 140}Z" fill="${INK}" ${st()}/>
      <path d="M${x - 40} ${y - 196} L${x} ${y - 260} L${x - 14} ${y - 170}z" fill="rgba(255,255,255,.12)"/>
      <path d="M${x} ${y - 260} v-46" ${st(3.4)}/><path class="flag" d="M${x} ${y - 306} q20 -7 38 2 q-18 7 -38 16z" fill="#eeb6b7" ${st(2.6)}/>
      <circle cx="${x}" cy="${y - 190}" r="20" fill="#eeb6b7" ${st(2.8)}/><path d="M${x - 9} ${y - 198} h18 v5 q0 9 -9 9 q-9 0 -9 -9z M${x - 3} ${y - 184} v5 h6 v-5" fill="#f8f4f2" ${st(1.8)}/>
      <rect x="${x - 56}" y="${y - 128}" width="112" height="28" rx="8" fill="${INK}"/>
      <text x="${x}" y="${y - 107}" text-anchor="middle" font-family="Archivo Black, Inter Tight, sans-serif" font-size="19" fill="#eeb6b7" letter-spacing="3">QUIZ</text>
      ${[-1, 1].map((d) => `<rect x="${x + d * 48 - 13}" y="${y - 86}" width="26" height="36" rx="13" fill="#eeb6b7" ${st(2.6)}/>`).join("")}
      <path d="M${x - 24} ${y} v-46 q0 -24 24 -24 q24 0 24 24 v46z" fill="#55647c" ${st(2.8)}/></g>`;
  }
  function pond(x, y) {
    return `<g>${shadow(x, y + 8, 168, 34)}<ellipse cx="${x}" cy="${y}" rx="160" ry="58" fill="url(#water)" ${st()}/>
      <path class="ripple" d="M${x - 100} ${y - 8} q20 -8 40 0 M${x + 30} ${y + 14} q20 -8 40 0 M${x - 30} ${y + 30} q16 -6 32 0" stroke="#dfe6f0" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <g class="fish act" data-act="fish"><path d="M${x + 50} ${y - 10} q16 -12 32 0 q-16 12 -32 0z" fill="#eeb6b7" ${st(2.4)}/><path d="M${x + 50} ${y - 10} l-10 -7 v14z" fill="#eeb6b7" ${st(2.4)}/><circle cx="${x + 74}" cy="${y - 12}" r="2" fill="${INK}"/></g></g>`;
  }
  function bed(x, y) {
    return `<g class="act bed" data-act="bed">${shadow(x, y + 8, 60, 14)}
      <path d="M${x} ${y - 30} l52 15 v30 l-52 15 l-52 -15 v-30z" fill="#c29d9a" ${st(2.8)}/>
      ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2, fx = x + Math.cos(a) * 34, fy = y + Math.sin(a) * 18; return `<circle cx="${fx}" cy="${fy}" r="8" fill="${i % 2 ? "#f8f4f2" : "#eeb6b7"}" ${st(2)}/>`; }).join("")}
      <circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#f8f4f2" stroke-width="3.4"/></g>`;
  }
  function board(x, y) {
    return `<g class="act" data-act="board">${shadow(x, y + 2, 52, 8)}<path d="M${x - 32} ${y} v-28 M${x + 32} ${y} v-28" ${st(5)}/>
      <rect x="${x - 60}" y="${y - 100}" width="120" height="74" rx="8" fill="${INK}"/>
      ${Array.from({ length: 18 }, (_, i) => { const c = i % 9, r = Math.floor(i / 9); return `<rect x="${x - 50 + c * 11.4}" y="${y - 90 + r * 13}" width="9" height="10" rx="2" fill="${["#eeb6b7", "#7d8ca5", "#f8f4f2", "#c29d9a"][(i * 7) % 4]}"/>`; }).join("")}
      <text x="${x}" y="${y - 40}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#eeb6b7">PSE</text></g>`;
  }
  function mailbox(x, y) {
    return `<g class="act" data-act="mail">${shadow(x, y + 2, 14, 4)}<rect x="${x - 3}" y="${y - 30}" width="6" height="30" fill="${INK}"/>
      <path d="M${x - 17} ${y - 48} h34 v20 h-34z M${x - 17} ${y - 48} q17 -16 34 0" fill="#55647c" ${st(2.6)}/><rect class="mflag" x="${x + 17}" y="${y - 54}" width="5" height="16" fill="#eeb6b7" ${st(1.6)}/></g>`;
  }
  function bench(x, y) {
    return `<g class="act" data-act="bench">${shadow(x, y + 4, 40, 6)}<rect x="${x - 34}" y="${y - 18}" width="68" height="12" rx="5" fill="#c29d9a" ${st(2.6)}/>
      <rect x="${x - 34}" y="${y - 36}" width="68" height="13" rx="5" fill="#a8817c" ${st(2.6)}/><path d="M${x - 26} ${y - 6} v9 M${x + 26} ${y - 6} v9" ${st(3.4)}/>
      <circle cx="${x + 2}" cy="${y - 46}" r="8" fill="#f8f4f2" ${st(2.2)}/></g>`;
  }
  function mush(x, y, s) {
    return `<g class="act" data-act="mush">${shadow(x, y + 2, 13 * s, 4 * s)}<rect x="${x - 4.5 * s}" y="${y - 15 * s}" width="${9 * s}" height="${15 * s}" rx="${3.5 * s}" fill="#f8f4f2" ${st(2.2)}/>
      <path d="M${x - 15 * s} ${y - 13 * s} q${15 * s} ${-24 * s} ${30 * s} 0z" fill="#eeb6b7" ${st(2.4)}/><circle cx="${x - 4 * s}" cy="${y - 21 * s}" r="${2.6 * s}" fill="#f8f4f2"/><circle cx="${x + 6 * s}" cy="${y - 17 * s}" r="${2 * s}" fill="#f8f4f2"/></g>`;
  }

  // ---------- Szene (quer gedacht, hochkant gespiegelt) ----------
  const PATH = [[-30, 760], [150, 720], [330, 640], [540, 640], [680, 520], [800, 480], [960, 540], [1120, 620], [1300, 580], [1480, 600], [1640, 640]];
  const STATIONS = { u1: [330, 600], u2: [800, 440], quiz: [1300, 540] };
  const OBJ = [
    ["tree", 110, 500, 62, "blossom", 1], ["pine", 220, 300, 90], ["tree", 470, 360, 54, "taupe"], ["pine", 560, 230, 70], ["tree", 640, 330, 46, "blossom", 1],
    ["tree", 1000, 330, 58, "slate"], ["pine", 1120, 250, 80], ["tree", 1500, 360, 56, "blossom", 1], ["pine", 1560, 820, 76], ["tree", 1000, 830, 52, "taupe", 1],
    ["tree", 210, 880, 50, "slate"], ["pine", 60, 230, 70], ["tree", 1420, 860, 44, "blossom"],
    ["bush", 520, 520, 34, "#f8f4f2"], ["bush", 1180, 440, 30, "#eeb6b7"], ["bush", 420, 800, 30], ["bush", 1560, 520, 28, "#f8f4f2"], ["bush", 860, 300, 28],
    ["flowers", 190, 600, 3], ["flowers", 940, 680, 5], ["flowers", 1420, 690, 9], ["flowers", 620, 760, 11],
    ["lantern", 230, 700], ["lantern", 460, 620], ["lantern", 700, 590], ["lantern", 930, 500], ["lantern", 1150, 690], ["lantern", 1440, 560],
    ["pond", 700, 800], ["bed", 1020, 640], ["board", 120, 690], ["mail", 440, 560], ["bench", 1200, 530], ["mush", 900, 850, 1], ["mush", 930, 862, 0.7], ["mush", 330, 330, 0.9]
  ];

  function catmull(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }

  function scene(land, houses) {
    const T = (x, y) => (land ? [x, y] : [y, x]);
    const W = land ? 1600 : 900, H = land ? 900 : 1600;
    const pts = PATH.map(([x, y]) => T(x, y)), pd = catmull(pts);
    const items = OBJ.map((o) => { const [x, y] = T(o[1], o[2]); return { o, x, y }; });
    Object.entries(STATIONS).forEach(([k, [x, y]]) => { const [a, b] = T(x, y); items.push({ o: [k], x: a, y: b }); });
    items.sort((a, b) => a.y - b.y);
    const draw = ({ o, x, y }) => {
      switch (o[0]) {
        case "tree": return tree(x, y, o[3], o[4], o[5]);
        case "pine": return pine(x, y, o[3]);
        case "bush": return bush(x, y, o[3], o[4]);
        case "flowers": return flowers(x, y, o[3]);
        case "lantern": return lantern(x, y);
        case "bed": return bed(x, y);
        case "board": return board(x, y);
        case "mail": return mailbox(x, y);
        case "bench": return bench(x, y);
        case "mush": return mush(x, y, o[3]);
        case "u1": return house(x, y, houses.u1);
        case "u2": return house(x, y, houses.u2);
        case "quiz": return tower(x, y);
      }
      return "";
    };
    const pondItem = items.find((i) => i.o[0] === "pond");
    return `<svg class="world-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="rgba(41,32,27,.09)"/></pattern>
        <radialGradient id="lglow"><stop offset="0" stop-color="#eeb6b7" stop-opacity=".8"/><stop offset="1" stop-color="#eeb6b7" stop-opacity="0"/></radialGradient>
        <linearGradient id="water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d8ca5"/><stop offset="1" stop-color="#55647c"/></linearGradient>
      </defs>
      <rect width="${W}" height="${H}" rx="36" fill="#f3ede9"/><rect width="${W}" height="${H}" rx="36" fill="url(#dots)"/>
      ${pond(pondItem.x, pondItem.y)}
      <path d="${pd}" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${pd}" fill="none" stroke="#eeb6b7" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${pd}" fill="none" stroke="#f6d3d3" stroke-width="8" stroke-dasharray="2 34" stroke-linecap="round"/>
      ${items.map(draw).join("")}
    </svg>`;
  }

  // ---------- Fakten zum Anklicken ----------
  const FACTS = {
    tree: ["Atom-Früchte! Ein Atom ist so klein, dass 10 Millionen nebeneinander nur 1 mm ergeben.", "Kohlenstoff ist das Element des Lebens – jedes Blatt besteht zum Großteil daraus."],
    lantern: ["Laterne an/aus 💡 Früher brannte in Laternen Gas – Methan, das einfachste Alkan.", "Eine Flamme ist eine Oxidation: Brennstoff + O₂ → CO₂ + H₂O + Energie."],
    chimney: ["Blubb! Im Kolben-Schornstein reagiert gerade etwas.", "Zimtaldehyd gibt Zimt seinen Duft.", "Aceton (Propanon) steckt in Nagellackentferner."],
    fish: ["Plitsch! Wasser ist polar – deshalb bildet es Wasserstoffbrücken.", "Fische atmen gelösten Sauerstoff aus dem Wasser."],
    bed: ["Ein Benzol-Beet: sechs C-Atome im Ring, die Elektronen sind delokalisiert.", "Viele Blütendüfte sind Aldehyde."],
    bench: ["Koffein ist ein Molekül mit 4 Stickstoffatomen. ☕", "Kurze Pause? Chemie wartet auf dich."],
    board: ["Aktuell sind 118 Elemente bekannt.", "Nach rechts und oben steigt die Elektronegativität – Fluor ist Spitzenreiter."],
    mail: ["Tipp: Aldehyd = C=O am Kettenende (-al), Keton = C=O in der Kette (-on).", "Tipp: primärer Alkohol → Aldehyd, sekundärer Alkohol → Keton."],
    mush: ["Nicht essen! 🍄 Manche Pilze enthalten giftige Stoffe."],
    pet: ["Hallo! Hast du heute schon geübt? 😊", "Ich mag Aldehyde – die riechen so gut!", "Ketone lassen sich nicht einfach weiter oxidieren.", "Fehling-Probe positiv = ziegelrot!", "Im Quiz-Turm gibt's Punkte! 🏆"]
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  window.renderWorld = function (root, opts) {
    const land = root.clientWidth >= root.clientHeight;
    const W = land ? 1600 : 900, H = land ? 900 : 1600;
    const T = (x, y) => (land ? [x, y] : [y, x]);
    root.innerHTML = `<div class="world">${scene(land, { u1: { roof: "#eeb6b7", liquid: "#eeb6b7" }, u2: { roof: "#55647c", liquid: "#7d8ca5" } })}<div class="world-ui"></div></div>`;
    const world = root.querySelector(".world"), ui = root.querySelector(".world-ui");
    const fit = () => { const cs = getComputedStyle(root); const r = { width: root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), height: root.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) }; const s = Math.min(r.width / W, r.height / H); world.style.width = W * s + "px"; world.style.height = H * s + "px"; world.style.setProperty("--u", s + "px"); };
    fit();
    const pos = (x, y) => `left:${(x / W) * 100}%;top:${(y / H) * 100}%`;

    ui.innerHTML = opts.nodes.map((n, i) => { const [x, y] = T(...STATIONS[n.k]); return `<button class="station ${n.st}" data-k="${n.k}" style="${pos(x, y + 26)}">
        <span class="num">${n.st === "done" ? "✓" : n.st === "lock" ? "🔒" : i + 1}</span><span class="txt">${esc(n.t)}<small>${esc(n.res || n.sub)}</small></span></button>`; }).join("");
    const cur = opts.nodes.find((n) => n.st === "cur");
    if (cur) { const [x, y] = T(...STATIONS[cur.k]); ui.insertAdjacentHTML("beforeend", `<span class="wbubble" style="${pos(x, y - (cur.k === "quiz" ? 320 : 190))}">${cur.k === "quiz" ? "Quiz starten!" : "Hier geht's los!"}</span>`); }
    ui.querySelectorAll(".station").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); opts.onNode(b.dataset.k); }));

    let tip = null;
    const say = (text, x, y) => {
      if (tip) tip.remove();
      tip = document.createElement("div"); tip.className = "wtip pop"; tip.textContent = text; tip.style.cssText = pos(x, y);
      ui.appendChild(tip); clearTimeout(say.t); say.t = setTimeout(() => tip && tip.remove(), 4200);
    };
    const toWorld = (ev) => { const r = world.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H]; };
    world.querySelector("svg").addEventListener("click", (ev) => {
      const el = ev.target.closest("[data-act]"); if (!el) return;
      const act = el.dataset.act, [x, y] = toWorld(ev);
      el.classList.remove("poke"); void el.getBBox(); el.classList.add("poke"); setTimeout(() => el.classList.remove("poke"), 1200);
      if (act === "lantern") el.classList.toggle("on");
      if (act === "tree") { const f = el.querySelector(".fruit:not(.fell)"); if (f) { f.classList.add("fell"); setTimeout(() => f.classList.remove("fell"), 6000); } }
      say(pick(FACTS[act] || FACTS.pet), x, y - 30);
    });

    // Begleiter laufen auf dem Weg hin und her
    const P = PATH.slice(1, -1).map(([x, y]) => T(x, y + 10));
    const own = opts.profile && opts.profile.pet && opts.profile.pet !== "keins" ? opts.profile.pet : null;
    const crew = PETS.map((p) => p.id).filter((id) => id !== "keins" && id !== own).slice(0, 3);
    const curIdx = cur ? { u1: 1, u2: 4, quiz: 7 }[cur.k] : 4;
    const list = crew.map((id, k) => ({ id, i: [0, 4, 8][k] })).concat(own ? [{ id: own, i: Math.min(P.length - 1, curIdx + 1), own: true }] : []);
    list.forEach((m, k) => {
      const w = document.createElement("div");
      w.className = "walker" + (m.own ? " own" : "");
      const [x, y] = P[m.i];
      w.style.cssText = pos(x, y);
      w.innerHTML = petEl(m.id, m.own ? "wave" : "idle") + (m.own ? `<span class="me-tag">${esc(opts.profile.name)}</span>` : "");
      ui.appendChild(w);
      const pe = w.querySelector(".pet"); pe.dataset.rest = "idle";
      const o = { w, pe, i: m.i, dir: k % 2 ? -1 : 1, x, y, busy: false, own: m.own };
      pe.onclick = (e) => {
        e.stopPropagation(); o.busy = true; clearTimeout(o.t);
        const r = w.getBoundingClientRect(), wr = world.getBoundingClientRect();
        o.x = ((r.left + r.width / 2 - wr.left) / wr.width) * W; o.y = ((r.bottom - wr.top) / wr.height) * H;
        w.style.transition = "none"; w.style.cssText = pos(o.x, o.y);
        pe.classList.remove("flip"); petPlay(pe, "wave"); say(pick(FACTS.pet), o.x, o.y - (land ? 110 : 150));
        o.t = setTimeout(() => { petPlay(pe, "idle"); o.busy = false; o.t = setTimeout(() => step(o), 1500); }, 2200);
      };
      if (m.own) setTimeout(() => petPlay(pe, "idle"), 2600);
      if (!m.own) o.t = setTimeout(() => step(o), 800 + k * 1100);
    });
    function step(o) {
      if (!document.body.contains(o.w) || o.busy) return;
      let n = o.i + o.dir;
      if (n < 0 || n >= P.length) { o.dir *= -1; n = o.i + o.dir; }
      const [nx, ny] = P[n], d = Math.hypot(nx - o.x, ny - o.y), dur = d / 70;
      petPlay(o.pe, "walk"); o.pe.classList.toggle("flip", nx < o.x - 1 || (Math.abs(nx - o.x) < 1 && o.dir < 0));
      o.w.style.transition = `left ${dur}s linear, top ${dur}s linear`;
      o.w.style.left = (nx / W) * 100 + "%"; o.w.style.top = (ny / H) * 100 + "%";
      o.x = nx; o.y = ny; o.i = n;
      o.t = setTimeout(() => {
        if (Math.random() < 0.35) { o.pe.classList.remove("flip"); petPlay(o.pe, Math.random() < 0.5 ? "idle" : "side"); o.t = setTimeout(() => step(o), 1500 + Math.random() * 3000); }
        else step(o);
      }, dur * 1000);
    }

    // bei Drehung/Größenänderung anpassen
    let lastLand = land;
    const ro = new ResizeObserver(() => {
      if (!document.body.contains(root)) return ro.disconnect();
      const nowLand = root.clientWidth >= root.clientHeight;
      if (nowLand !== lastLand) { ro.disconnect(); window.renderWorld(root, opts); } else fit();
    });
    ro.observe(root);
  };
})();
