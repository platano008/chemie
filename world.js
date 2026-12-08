// Chemie-Dorf im Wimmelbild-Stil: flache Pastellfarben, dünne dunkelbraune Linien, bogige Baumkronen mit Innenlinien,
// hellblaues Wasser mit Wellenstrichen, türkisgraue Steine. Passt immer ganz auf den Bildschirm, Stationen 1 → 2 → 3.
// Quer: links → rechts (1600 × 900). Hochkant: oben → unten (900 × 1600, Koordinaten gespiegelt).
(function () {
  const INK = "#3a2a25";
  const C = {
    ground: "#cfdb7a", groundDark: "#bfcb6c", grass: "#9fb25a",
    leaf: "#869a5e", leafLight: "#9bae6e", leafLine: "#5f6e3e", leafBack: "#738650", olive: "#a7a85f",
    trunk: "#a16854", water: "#c3eef4", waterLine: "#ffffff", stone: "#7daaa9", stoneSide: "#5f8c8c", stoneTop: "#9cc6c4",
    red: "#d0544f", pink: "#f2a3a0", pumpkin: "#ff8e5a", cream: "#f6f0dc", sand: "#e8dc9c", wood: "#a16854", dark: "#5a342a"
  };
  const st = (w) => `stroke="${INK}" stroke-width="${w || 2.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const rnd = (seed) => { let s = Math.abs(Math.round(seed)) % 233280 || 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  const shadow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.groundDark}"/>`;
  const f1 = (n) => Math.round(n * 10) / 10;

  // bogige Kontur (Baumkrone/Busch): Kreis aus n nach außen gewölbten Bögen
  function scallop(cx, cy, rx, ry, n, seed) {
    const R = rnd(seed);
    const p = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3, k = 0.9 + R() * 0.16; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
    for (let i = 1; i <= n; i++) {
      const q = p[i % n], pr = p[i - 1], ch = Math.hypot(q[0] - pr[0], q[1] - pr[1]);
      d += ` A${f1(ch * 0.58)} ${f1(ch * 0.58)} 0 0 1 ${f1(q[0])} ${f1(q[1])}`;
    }
    return d + "Z";
  }
  // organische Fläche (Teich): geschlossene glatte Kurve
  function blob(cx, cy, rx, ry, seed, n) {
    const R = rnd(seed), N = n || 9, p = [];
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, k = 0.78 + R() * 0.32; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
    for (let i = 0; i < N; i++) {
      const p0 = p[(i - 1 + N) % N], p1 = p[i], p2 = p[(i + 1) % N], p3 = p[(i + 2) % N];
      d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d + "Z";
  }
  // kleine Innen-Bögen wie im Stil (Laubstruktur)
  function leafMarks(cx, cy, rx, ry, seed, n) {
    const R = rnd(seed + 3); let s = "";
    for (let i = 0; i < (n || 5); i++) {
      const x = cx + (R() - 0.5) * rx * 1.2, y = cy + (R() - 0.3) * ry * 1.1, w = 6 + R() * 8;
      s += `<path d="M${f1(x)} ${f1(y)} a${f1(w / 2)} ${f1(w / 2.4)} 0 0 0 ${f1(w)} 0" fill="none" stroke="${C.leafLine}" stroke-width="2" stroke-linecap="round"/>`;
    }
    return s;
  }

  // ---------- Bausteine (x/y = Fußpunkt) ----------
  function tree(x, y, r, opt) {
    const o = opt || {}, s = Math.round(x * 13 + y * 7);
    const back = scallop(x + r * 0.35, y - r * 1.45, r * 0.75, r * 0.62, 9, s + 1);
    const main = scallop(x - r * 0.1, y - r * 1.3, r * 0.95, r * 0.78, 11, s + 2);
    const top = scallop(x + r * 0.05, y - r * 1.85, r * 0.6, r * 0.5, 8, s + 3);
    let fruits = "";
    if (o.atoms) {
      const R = rnd(s + 9);
      for (let i = 0; i < 4; i++) {
        const fx = x + (R() - 0.5) * r * 1.3, fy = y - r * 1.4 + (R() - 0.5) * r * 0.8;
        fruits += `<g class="fruit"><circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(r * 0.12)}" fill="${o.atoms}" ${st(2)}/><ellipse cx="${f1(fx)}" cy="${f1(fy)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.07)}" fill="none" stroke="${INK}" stroke-width="1.5" transform="rotate(-25 ${f1(fx)} ${f1(fy)})"/></g>`;
      }
    }
    const leaf = o.olive ? C.olive : C.leaf;
    return `<g class="tree${o.atoms ? " act" : ""}" ${o.atoms ? 'data-act="tree"' : ""}>
      ${shadow(x + r * 0.15, y + 2, r * 0.95, r * 0.3)}
      <path d="M${x - r * 0.1} ${y} q${r * 0.06} ${-r * 0.5} ${-r * 0.02} ${-r * 0.95} l${r * 0.26} 0 q${-r * 0.06} ${r * 0.45} ${r * 0.02} ${r * 0.95}z" fill="${C.trunk}" ${st()}/>
      <path d="M${x} ${y - r * 0.55} q${r * 0.25} ${-r * 0.1} ${r * 0.4} ${-r * 0.4}" fill="none" ${st(2.2)}/>
      <g class="canopy" style="transform-origin:${f1(x)}px ${f1(y - r * 0.7)}px">
        <path d="${back}" fill="${C.leafBack}" ${st()}/>
        <path d="${main}" fill="${leaf}" ${st()}/>
        <path d="${top}" fill="${C.leafLight}" ${st()}/>
        ${leafMarks(x - r * 0.1, y - r * 1.25, r * 0.8, r * 0.5, s, 5)}
        ${fruits}</g></g>`;
  }
  function bush(x, y, r, flowers) {
    const s = Math.round(x * 5 + y * 11);
    let f = "";
    if (flowers) { const R = rnd(s); for (let i = 0; i < 4; i++) { const fx = x + (R() - 0.5) * r * 1.3, fy = y - r * 0.6 + (R() - 0.5) * r * 0.6; f += `<g><circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(r * 0.13)}" fill="${flowers}" ${st(1.6)}/><circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(r * 0.045)}" fill="${INK}"/></g>`; } }
    return `<g>${shadow(x, y + 2, r * 0.95, r * 0.26)}<path d="${scallop(x, y - r * 0.55, r, r * 0.62, 9, s)}" fill="${C.leaf}" ${st()}/>${leafMarks(x, y - r * 0.55, r * 0.6, r * 0.3, s, 3)}${f}</g>`;
  }
  function tuft(x, y) { return `<path d="M${x - 6} ${y} l2 -9 l3 6 l2 -10 l3 9 l2 -6 l2 10" fill="none" stroke="${C.leafLine}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`; }
  function flowers(x, y, seed) {
    const R = rnd(seed); let s = "";
    for (let i = 0; i < 5; i++) {
      const fx = x + (R() - 0.5) * 70, fy = y + (R() - 0.5) * 24;
      s += `<path d="M${f1(fx)} ${f1(fy)} v-12" ${st(1.8)}/><path d="M${f1(fx)} ${f1(fy - 5)} q-5 -2 -6 -6 q5 0 6 6" fill="${C.leaf}" ${st(1.4)}/><circle cx="${f1(fx)}" cy="${f1(fy - 14)}" r="5" fill="${R() < 0.6 ? C.red : C.pink}" ${st(1.6)}/>`;
    }
    return `<g>${s}</g>`;
  }
  function rocks(x, y, s, seed) {
    const R = rnd(seed); let out = "";
    for (let i = 0; i < 3; i++) {
      const rx = x + (i - 1) * s * 0.9 + (R() - 0.5) * 6, ry = y + (R() - 0.5) * 8, w = s * (0.6 + R() * 0.5), h = s * (0.5 + R() * 0.7);
      out += `${shadow(rx + 4, ry + 2, w * 0.7, w * 0.2)}<path d="M${f1(rx - w / 2)} ${f1(ry)} l${f1(w * 0.12)} ${f1(-h)} l${f1(w * 0.62)} ${f1(-h * 0.12)} l${f1(w * 0.26)} ${f1(h * 1.12)}z" fill="${C.stoneSide}" ${st()}/>
        <path d="M${f1(rx - w / 2 + w * 0.12)} ${f1(ry - h)} l${f1(w * 0.62)} ${f1(-h * 0.12)} l${f1(-w * 0.1)} ${f1(h * 0.35)} l${f1(-w * 0.5)} ${f1(h * 0.1)}z" fill="${C.stoneTop}" ${st(2)}/>`;
    }
    return `<g>${out}</g>`;
  }
  function pumpkin(x, y) {
    return `<g>${shadow(x, y + 2, 16, 4)}<ellipse cx="${x}" cy="${y - 10}" rx="16" ry="12" fill="${C.pumpkin}" ${st()}/><path d="M${x - 6} ${y - 21} q-3 10 0 21 M${x + 6} ${y - 21} q3 10 0 21" fill="none" ${st(1.8)}/><path d="M${x} ${y - 21} q1 -6 5 -7" fill="none" stroke="${C.leafLine}" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  function mush(x, y, sc) {
    const s = sc || 1;
    return `<g class="act" data-act="mush">${shadow(x, y + 2, 12 * s, 3 * s)}<rect x="${x - 4 * s}" y="${y - 13 * s}" width="${8 * s}" height="${13 * s}" rx="${3 * s}" fill="${C.cream}" ${st(2)}/>
      <path d="M${x - 13 * s} ${y - 11 * s} q${13 * s} ${-22 * s} ${26 * s} 0z" fill="${C.red}" ${st(2)}/><circle cx="${x - 3 * s}" cy="${y - 18 * s}" r="${2.2 * s}" fill="#fff"/><circle cx="${x + 5 * s}" cy="${y - 14 * s}" r="${1.7 * s}" fill="#fff"/></g>`;
  }
  function log(x, y) {
    return `<g>${shadow(x, y + 3, 44, 6)}<path d="M${x - 40} ${y - 16} h70 a8 10 0 0 1 0 20 h-70z" fill="${C.wood}" ${st()}/><ellipse cx="${x - 40}" cy="${y - 6}" rx="8" ry="10" fill="#d9a98a" ${st()}/><ellipse cx="${x - 40}" cy="${y - 6}" rx="3.5" ry="4.6" fill="none" ${st(1.4)}/><path d="M${x - 20} ${y - 12} h20 M${x + 4} ${y - 2} h16" ${st(1.6)}/></g>`;
  }
  function pond(x, y, rx, ry, seed) {
    const d = blob(x, y, rx, ry, seed, 10), R = rnd(seed + 5);
    let deco = "";
    for (let i = 0; i < 4; i++) { const wx = x + (R() - 0.5) * rx * 1.1, wy = y + (R() - 0.5) * ry * 0.9; deco += `<path class="wave" d="M${f1(wx)} ${f1(wy)} q6 -4 12 0 q6 4 12 0" fill="none" stroke="${C.waterLine}" stroke-width="2.6" stroke-linecap="round"/>`; }
    for (let i = 0; i < 3; i++) { const lx = x + (R() - 0.5) * rx * 1.2, ly = y + (R() - 0.5) * ry * 0.9; deco += `<path d="M${f1(lx)} ${f1(ly)} m-9 0 a9 6 0 1 0 9 -6 l0 6z" fill="${C.leafLight}" ${st(1.8)}/>`; }
    const reeds = [0, 1, 2].map((i) => { const a = -0.6 + i * 0.25, rxp = x + Math.cos(a) * rx * 0.92, ryp = y + Math.sin(a) * ry * 0.92; return `<path d="M${f1(rxp)} ${f1(ryp)} v-30" ${st(2)}/><rect x="${f1(rxp - 3.5)}" y="${f1(ryp - 38)}" width="7" height="14" rx="3.5" fill="${C.dark}" ${st(1.6)}/>`; }).join("");
    return `<g><path d="${d}" fill="${C.water}" ${st(2.6)}/>${deco}${reeds}
      <g class="fish act" data-act="fish"><path d="M${x + rx * 0.2} ${y} q14 -10 28 0 q-14 10 -28 0z" fill="${C.pink}" ${st(2)}/><path d="M${x + rx * 0.2} ${y} l-9 -6 v12z" fill="${C.pink}" ${st(2)}/><circle cx="${x + rx * 0.2 + 20}" cy="${y - 2}" r="1.8" fill="${INK}"/></g></g>`;
  }
  function lantern(x, y) {
    return `<g class="lantern act on" data-act="lantern">
      <circle class="glow" cx="${x}" cy="${y - 50}" r="28" fill="url(#lglow)"/>
      ${shadow(x, y + 2, 9, 3)}<rect x="${x - 2.5}" y="${y - 42}" width="5" height="42" fill="${C.dark}" ${st(1.6)}/>
      <path d="M${x - 9} ${y - 42} h18 l-3 -16 h-12z" fill="#fff2b8" class="lamp" ${st(2)}/>
      <path d="M${x - 11} ${y - 58} h22 l-4 -6 h-14z" fill="${C.dark}" ${st(1.8)}/>
      <path class="flame" d="M${x - 3.5} ${y - 48} q3.5 -6 0 -9 q6 3 3.5 9z" fill="${C.pumpkin}"/></g>`;
  }
  function house(x, y, o) {
    const w = 168, h = 84, rh = 66;
    return `<g class="house">${shadow(x + 8, y + 4, w * 0.62, 14)}
      <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${C.cream}" ${st(2.6)}/>
      ${[0.3, 0.62].map((k) => `<path d="M${x - w / 2} ${y - h * k} h${w * 0.18} M${x + w / 2 - w * 0.16} ${y - h * k + 10} h${w * 0.16}" stroke="#d9cfae" stroke-width="2"/>`).join("")}
      <path d="M${x - w / 2 - 12} ${y - h + 4} L${x - w / 2 + 20} ${y - h - rh} H${x + w / 2 - 20} L${x + w / 2 + 12} ${y - h + 4}Z" fill="${o.roof}" ${st(2.6)}/>
      ${[0.33, 0.66].map((k) => `<path d="M${x - w / 2 - 12 + 32 * k} ${y - h + 4 - rh * k} H${x + w / 2 + 12 - 32 * k}" stroke="${INK}" stroke-width="1.6" opacity=".45"/>`).join("")}
      <path d="M${x - w / 2 + 10} ${y - h - 2} q30 10 60 0" fill="none" stroke="${C.leafLight}" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      <g class="chimney act" data-act="chimney"><path d="M${x + 36} ${y - h - rh * 0.55} v-22 h-6 v-8 h24 v8 h-6 v22 l11 20 h-34z" fill="#fff" ${st()}/>
        <path d="M${x + 32} ${y - h - rh * 0.55 + 9} h26 l5 10 h-36z" fill="${o.liquid}"/>
        <g class="bubbles"><circle cx="${x + 42}" cy="${y - h - rh * 0.55 - 38}" r="5" fill="${o.liquid}" ${st(1.8)}/><circle cx="${x + 50}" cy="${y - h - rh * 0.55 - 52}" r="3.6" fill="${o.liquid}" ${st(1.6)}/><circle cx="${x + 39}" cy="${y - h - rh * 0.55 - 63}" r="2.8" fill="${o.liquid}" ${st(1.4)}/></g></g>
      ${[-1, 1].map((d) => `<rect x="${x + d * 50 - 17}" y="${y - h + 18}" width="34" height="28" rx="4" fill="#fff2b8" ${st(2.2)}/><path d="M${x + d * 50} ${y - h + 18} v28 M${x + d * 50 - 17} ${y - h + 32} h34" ${st(1.6)}/>`).join("")}
      <path d="M${x - 18} ${y} v-32 q0 -18 18 -18 q18 0 18 18 v32z" fill="${C.wood}" ${st(2.4)}/>
      ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return `<circle cx="${f1(x + Math.cos(a) * 6.5)}" cy="${f1(y - 32 + Math.sin(a) * 6.5)}" r="2.4" fill="${C.leaf}" ${st(1)}/>`; }).join("")}
      ${bush(x - w / 2 - 6, y + 4, 20, C.red)}${tuft(x + w / 2 + 10, y + 2)}</g>`;
  }
  function tower(x, y) {
    return `<g class="house">${shadow(x + 10, y + 6, 116, 18)}
      <rect x="${x - 74}" y="${y - 138}" width="148" height="138" fill="${C.cream}" ${st(2.6)}/>
      ${[0.25, 0.55, 0.8].map((k, i) => `<path d="M${x - 74 + (i % 2 ? 100 : 8)} ${y - 138 * k} h36" stroke="#d9cfae" stroke-width="2"/>`).join("")}
      <path d="M${x - 88} ${y - 138} L${x} ${y - 256} L${x + 88} ${y - 138}Z" fill="${C.stoneSide}" ${st(2.6)}/>
      <path d="M${x - 44} ${y - 192} L${x} ${y - 256} L${x - 16} ${y - 168}z" fill="${C.stoneTop}" opacity=".7"/>
      <path d="M${x} ${y - 256} v-44" ${st(3)}/><path class="flag" d="M${x} ${y - 300} q20 -7 38 2 q-18 7 -38 16z" fill="${C.pumpkin}" ${st(2.2)}/>
      <circle cx="${x}" cy="${y - 188}" r="19" fill="#fff2b8" ${st(2.4)}/><path d="M${x - 8} ${y - 196} h16 v5 q0 8 -8 8 q-8 0 -8 -8z M${x - 3} ${y - 183} v4 h6 v-4" fill="#e8b84a" ${st(1.6)}/>
      <rect x="${x - 54}" y="${y - 126}" width="108" height="26" rx="6" fill="${C.dark}" ${st(2)}/>
      <text x="${x}" y="${y - 107}" text-anchor="middle" font-family="Archivo Black, Inter Tight, sans-serif" font-size="18" fill="#fff2b8" letter-spacing="3">QUIZ</text>
      ${[-1, 1].map((d) => `<rect x="${x + d * 46 - 12}" y="${y - 84}" width="24" height="34" rx="12" fill="#fff2b8" ${st(2.2)}/>`).join("")}
      <path d="M${x - 22} ${y} v-44 q0 -22 22 -22 q22 0 22 22 v44z" fill="${C.wood}" ${st(2.4)}/>
      <path d="M${x - 70} ${y - 140} q20 18 4 34 q-8 8 -4 20" fill="none" stroke="${C.leaf}" stroke-width="6" stroke-linecap="round"/>
      ${bush(x + 86, y + 4, 22, C.pink)}</g>`;
  }
  function bed(x, y) {
    return `<g class="act bed" data-act="bed">${shadow(x, y + 6, 58, 12)}
      <path d="M${x} ${y - 28} l50 14 v28 l-50 14 l-50 -14 v-28z" fill="#8a6a4e" ${st(2.4)}/>
      ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2, fx = x + Math.cos(a) * 32, fy = y + Math.sin(a) * 17; return `<circle cx="${f1(fx)}" cy="${f1(fy)}" r="7.5" fill="${i % 2 ? C.pink : C.red}" ${st(1.8)}/><circle cx="${f1(fx)}" cy="${f1(fy)}" r="2.2" fill="#fff2b8"/>`; }).join("")}
      <circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fff2b8" stroke-width="3"/></g>`;
  }
  function board(x, y) {
    return `<g class="act" data-act="board">${shadow(x + 6, y + 2, 50, 7)}<path d="M${x - 30} ${y} v-26 M${x + 30} ${y} v-26" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/>
      <rect x="${x - 58}" y="${y - 96}" width="116" height="72" rx="6" fill="${C.wood}" ${st(2.4)}/><rect x="${x - 52}" y="${y - 90}" width="104" height="60" rx="4" fill="${C.cream}" ${st(1.8)}/>
      ${Array.from({ length: 18 }, (_, i) => { const c = i % 9, r = Math.floor(i / 9); return `<rect x="${x - 47 + c * 10.6}" y="${y - 84 + r * 12}" width="8.4" height="9.4" rx="1.6" fill="${[C.pink, C.stone, "#fff2b8", C.leafLight][(i * 7) % 4]}" ${st(1)}/>`; }).join("")}
      <text x="${x}" y="${y - 40}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="${INK}">PSE</text></g>`;
  }
  function mailbox(x, y) {
    return `<g class="act" data-act="mail">${shadow(x + 4, y + 2, 14, 4)}<rect x="${x - 2.5}" y="${y - 30}" width="5" height="30" fill="${C.wood}" ${st(1.6)}/>
      <path d="M${x - 16} ${y - 46} h32 v18 h-32z M${x - 16} ${y - 46} q16 -15 32 0" fill="${C.stone}" ${st(2.2)}/><rect class="mflag" x="${x + 16}" y="${y - 52}" width="5" height="15" fill="${C.red}" ${st(1.4)}/></g>`;
  }
  function bench(x, y) {
    return `<g class="act" data-act="bench">${shadow(x + 4, y + 4, 40, 6)}<rect x="${x - 32}" y="${y - 17}" width="64" height="11" rx="3" fill="${C.wood}" ${st(2.2)}/>
      <rect x="${x - 32}" y="${y - 34}" width="64" height="12" rx="3" fill="#b9806a" ${st(2.2)}/><path d="M${x - 24} ${y - 6} v8 M${x + 24} ${y - 6} v8" ${st(3)}/>
      <circle cx="${x + 2}" cy="${y - 44}" r="7" fill="#fff" ${st(1.8)}/></g>`;
  }

  // ---------- Szene (quer gedacht, hochkant gespiegelt) ----------
  const PATH = [[-30, 760], [150, 720], [330, 640], [540, 640], [680, 520], [800, 480], [960, 540], [1120, 620], [1300, 580], [1480, 600], [1640, 640]];
  const STATIONS = { u1: [330, 600], u2: [800, 440], quiz: [1300, 540] };
  const OBJ = [
    ["pond", 700, 805, 175, 62, 4], ["pond", 1480, 250, 120, 52, 9], ["pond", 120, 210, 105, 46, 2],
    ["tree", 110, 520, 58, { atoms: C.pink }], ["tree", 230, 330, 66, {}], ["tree", 470, 360, 52, { olive: 1 }], ["tree", 560, 250, 60, {}], ["tree", 640, 340, 44, { atoms: "#fff2b8" }],
    ["tree", 1000, 330, 58, {}], ["tree", 1130, 250, 66, { olive: 1 }], ["tree", 1540, 420, 54, { atoms: C.pink }], ["tree", 1550, 840, 62, {}], ["tree", 1010, 840, 52, { atoms: C.stone }],
    ["tree", 210, 880, 50, { olive: 1 }], ["tree", 360, 210, 46, {}], ["tree", 1420, 870, 44, {}], ["tree", 880, 220, 46, {}],
    ["bush", 520, 520, 30, C.red], ["bush", 1180, 440, 28, C.pink], ["bush", 420, 805, 28], ["bush", 1560, 560, 26, C.red], ["bush", 860, 300, 26], ["bush", 760, 660, 22, C.pink], ["bush", 60, 620, 26, C.red],
    ["flowers", 190, 600, 3], ["flowers", 940, 690, 5], ["flowers", 1410, 700, 9], ["flowers", 610, 760, 11], ["flowers", 1240, 330, 13],
    ["rocks", 960, 410, 30, 3], ["rocks", 1630, 720, 28, 6], ["rocks", 290, 470, 24, 8], ["rocks", 870, 900, 26, 10],
    ["pumpkin", 1080, 470], ["pumpkin", 1104, 478], ["log", 1250, 760], ["log", 520, 880],
    ["tuft", 260, 540], ["tuft", 620, 600], ["tuft", 900, 640], ["tuft", 1200, 690], ["tuft", 1380, 470], ["tuft", 160, 820], ["tuft", 740, 380], ["tuft", 1050, 760],
    ["lantern", 230, 700], ["lantern", 460, 620], ["lantern", 700, 590], ["lantern", 930, 500], ["lantern", 1150, 690], ["lantern", 1440, 560],
    ["bed", 1020, 640], ["board", 120, 700], ["mail", 440, 560], ["bench", 1200, 530], ["mush", 900, 850, 1], ["mush", 925, 862, 0.7], ["mush", 330, 330, 0.9], ["mush", 1350, 320, 0.8]
  ];

  function catmull(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }

  function scene(land) {
    const T = (x, y) => (land ? [x, y] : [y, x]);
    const W = land ? 1600 : 900, H = land ? 900 : 1600;
    const pd = catmull(PATH.map(([x, y]) => T(x, y)));
    const items = OBJ.map((o) => { const [x, y] = T(o[1], o[2]); return { o, x, y }; });
    Object.entries(STATIONS).forEach(([k, [x, y]]) => { const [a, b] = T(x, y); items.push({ o: [k], x: a, y: b }); });
    const flat = items.filter((i) => i.o[0] === "pond"), up = items.filter((i) => i.o[0] !== "pond").sort((a, b) => a.y - b.y);
    const draw = ({ o, x, y }) => {
      switch (o[0]) {
        case "pond": return pond(x, y, o[3], o[4], o[5]);
        case "tree": return tree(x, y, o[3], o[4]);
        case "bush": return bush(x, y, o[3], o[4]);
        case "flowers": return flowers(x, y, o[3]);
        case "rocks": return rocks(x, y, o[3], o[4]);
        case "pumpkin": return pumpkin(x, y);
        case "log": return log(x, y);
        case "tuft": return tuft(x, y);
        case "lantern": return lantern(x, y);
        case "bed": return bed(x, y);
        case "board": return board(x, y);
        case "mail": return mailbox(x, y);
        case "bench": return bench(x, y);
        case "mush": return mush(x, y, o[3]);
        case "u1": return house(x, y, { roof: "#d98b6b", liquid: C.pink });
        case "u2": return house(x, y, { roof: C.stone, liquid: C.leafLight });
        case "quiz": return tower(x, y);
      }
      return "";
    };
    return `<svg class="world-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs><radialGradient id="lglow"><stop offset="0" stop-color="#fff2b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="${C.ground}"/>
      ${flat.map(draw).join("")}
      <path d="${pd}" fill="none" stroke="${INK}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${pd}" fill="none" stroke="${C.sand}" stroke-width="51" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${pd}" fill="none" stroke="#d6c886" stroke-width="5" stroke-dasharray="1 30" stroke-linecap="round"/>
      ${up.map(draw).join("")}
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

  // opts: { nodes, onNode, profile, myId }  – Rückgabe: { setRoster(list) }
  window.renderWorld = function (root, opts) {
    const land = root.clientWidth >= root.clientHeight;
    const W = land ? 1600 : 900, H = land ? 900 : 1600;
    const T = (x, y) => (land ? [x, y] : [y, x]);
    root.innerHTML = `<div class="world">${scene(land)}<div class="world-ui"></div></div>`;
    const world = root.querySelector(".world"), ui = root.querySelector(".world-ui");
    const fit = () => { const cs = getComputedStyle(root); const r = { width: root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), height: root.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) }; const s = Math.min(r.width / W, r.height / H); world.style.width = W * s + "px"; world.style.height = H * s + "px"; world.style.setProperty("--u", s + "px"); };
    fit();
    const pos = (x, y) => `left:${(x / W) * 100}%;top:${(y / H) * 100}%`;

    ui.innerHTML = opts.nodes.map((n, i) => { const [x, y] = T(...STATIONS[n.k]); return `<button class="station ${n.st}" data-k="${n.k}" style="${pos(x, y + 26)}">
        <span class="num">${n.st === "done" ? "✓" : n.st === "lock" ? "🔒" : i + 1}</span><span class="txt">${esc(n.t)}<small>${esc(n.res || n.sub)}</small></span></button>`; }).join("");
    const cur = opts.nodes.find((n) => n.st === "cur");
    if (cur) { const [x, y] = T(...STATIONS[cur.k]); ui.insertAdjacentHTML("beforeend", `<span class="wbubble" style="${pos(x, y - (cur.k === "quiz" ? 316 : 186))}">${cur.k === "quiz" ? "Quiz starten!" : "Hier geht's los!"}</span>`); }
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

    // ---------- Begleiter aller Mitspieler laufen auf dem Weg ----------
    const P = PATH.slice(1, -1).map(([x, y]) => T(x, y + 8));
    const walkers = new Map();
    const curIdx = cur ? { u1: 1, u2: 4, quiz: 7 }[cur.k] : 4;
    function addWalker(m, isOwn) {
      if (!m.pet || !window.petSVG || !petSVG(m.pet)) return;
      const i = isOwn ? Math.min(P.length - 1, curIdx + 1) : Math.floor(Math.random() * P.length);
      const w = document.createElement("div");
      w.className = "walker" + (isOwn ? " own" : "");
      const [x, y] = P[i];
      w.style.cssText = pos(x, y);
      w.innerHTML = petEl(m.pet, isOwn ? "wave" : "idle") + `<span class="me-tag">${esc(m.name)}</span>`;
      ui.appendChild(w);
      const pe = w.querySelector(".pet"); pe.dataset.rest = "idle";
      const o = { id: m.id, pet: m.pet, name: m.name, w, pe, i, dir: Math.random() < 0.5 ? -1 : 1, x, y, busy: false };
      pe.onclick = (e) => {
        e.stopPropagation(); o.busy = true; clearTimeout(o.t);
        const r = w.getBoundingClientRect(), wr = world.getBoundingClientRect();
        o.x = ((r.left + r.width / 2 - wr.left) / wr.width) * W; o.y = ((r.bottom - wr.top) / wr.height) * H;
        w.style.transition = "none"; w.style.cssText = pos(o.x, o.y);
        pe.classList.remove("flip"); petPlay(pe, "wave");
        say(isOwn ? "Das bin ich – dein Begleiter! 👋" : `${m.name}s Begleiter: ${pick(FACTS.pet)}`, o.x, o.y - (land ? 120 : 160));
        o.t = setTimeout(() => { petPlay(pe, "idle"); o.busy = false; o.t = setTimeout(() => step(o), 1500); }, 2200);
      };
      if (isOwn) { setTimeout(() => petPlay(pe, "idle"), 2600); o.t = setTimeout(() => step(o), 7000); }
      else o.t = setTimeout(() => step(o), 600 + Math.random() * 2500);
      walkers.set(m.id, o);
    }
    function step(o) {
      if (!document.body.contains(o.w) || o.busy) return;
      let n = o.i + o.dir;
      if (n < 0 || n >= P.length) { o.dir *= -1; n = o.i + o.dir; }
      const [nx, ny] = P[n], d = Math.hypot(nx - o.x, ny - o.y), dur = d / 70;
      petPlay(o.pe, "walk"); o.pe.classList.toggle("flip", nx < o.x - 1);
      o.w.style.transition = `left ${dur}s linear, top ${dur}s linear`;
      o.w.style.left = (nx / W) * 100 + "%"; o.w.style.top = (ny / H) * 100 + "%";
      o.x = nx; o.y = ny; o.i = n;
      o.t = setTimeout(() => {
        if (Math.random() < 0.35) { o.pe.classList.remove("flip"); petPlay(o.pe, Math.random() < 0.5 ? "idle" : "side"); o.t = setTimeout(() => step(o), 1500 + Math.random() * 3000); }
        else step(o);
      }, dur * 1000);
    }
    if (opts.profile && opts.profile.pet) addWalker({ id: opts.myId || "me", name: opts.profile.name, pet: opts.profile.pet }, true);
    const api = {
      setRoster(list) {
        const ids = new Set();
        (list || []).slice(0, 24).forEach((m) => {
          if (!m || m.id === opts.myId) return;
          ids.add(m.id);
          const ex = walkers.get(m.id);
          if (ex && (ex.pet !== m.pet || ex.name !== m.name)) { clearTimeout(ex.t); ex.w.remove(); walkers.delete(m.id); }
          if (!walkers.has(m.id)) addWalker(m, false);
        });
        walkers.forEach((o, id) => { if (id !== (opts.myId || "me") && !ids.has(id)) { clearTimeout(o.t); o.w.remove(); walkers.delete(id); } });
      }
    };

    let lastLand = land;
    const ro = new ResizeObserver(() => {
      if (!document.body.contains(root)) return ro.disconnect();
      const nowLand = root.clientWidth >= root.clientHeight;
      if (nowLand !== lastLand) { ro.disconnect(); const a2 = window.renderWorld(root, opts); api.setRoster = a2.setRoster; if (api._last) a2.setRoster(api._last); } else fit();
    });
    ro.observe(root);
    const set = api.setRoster;
    api.setRoster = (l) => { api._last = l; set(l); };
    return api;
  };
})();
