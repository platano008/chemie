// Vollständige Strukturformeln: jedes H-Atom, jedes freie Elektronenpaar. Alle Moleküle im Quiz werden hier gezeichnet.
//   STRUKTUR.svg("Propanon")            Zeichnung eines Moleküls oder einer Gruppe (siehe MOL und GRUPPE)
//   STRUKTUR.bild(["Ethanol", "→", …])  Reihe mit Namen darunter; "?Ethanal" = ohne Namen (für „Wie heißt …?“)
//   STRUKTUR.html("Wie heißt CH₃–CHO?") ersetzt Kurzformeln im Text durch die gezeichnete Strukturformel
window.STRUKTUR = (function () {
  const T = (x, y, s, c) => `<text x="${x}" y="${y}" class="${c || ""}">${s}</text>`;
  const B = (x1, y1, x2, y2, c, g) => { const d = Math.hypot(x2 - x1, y2 - y1), k = (g || 15) / d, dx = (x2 - x1) * k, dy = (y2 - y1) * k; return `<line x1="${x1 + dx}" y1="${y1 + dy}" x2="${x2 - dx}" y2="${y2 - dy}" class="${c || ""}"/>`; };
  // freies Elektronenpaar in Richtung deg
  const E = (x, y, deg, c) => { const a = (deg * Math.PI) / 180, px = x + Math.cos(a) * 19, py = y + Math.sin(a) * 19, qx = -Math.sin(a) * 8, qy = Math.cos(a) * 8; return `<line x1="${px - qx}" y1="${py - qy}" x2="${px + qx}" y2="${py + qy}" class="lp ${c || ""}"/>`; };
  const doppel = (x1, y1, x2, y2, c) => { const d = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / d) * 4.5, ny = ((x2 - x1) / d) * 4.5; return `<g transform="translate(${-nx} ${-ny})">${B(x1, y1, x2, y2)}</g><g class="${c || ""}" transform="translate(${nx} ${ny})">${B(x1, y1, x2, y2)}</g>`; };
  // Aldehydgruppe an einem C: =O und H im 120°-Winkel; s = -1: O oben, 1: O unten
  function carbonyl(x, y, s, c, t) {
    const ox = x + 33, oy = y + s * 57, hx = x + 31, hy = y - s * 54, L = t || ((a, b, e) => T(a, b, e));
    return L(ox, oy, "O", "cO") + doppel(x, y, ox, oy, c) + E(ox, oy, 0) + E(ox, oy, s * 120) + L(hx, hy, "H", "cH") + B(x, y, hx, hy);
  }
  // Kette: n C-Atome; al = Aldehydgruppe am Ende, on = Index der C=O, r = OH am Ende, oh = Index der OH, me = Index mit CH₃-Zweig
  function kette({ n, al, on, r, oh, me }, loch) {
    const S = 60, V = 46, up = me !== undefined ? 136 : on !== undefined ? 60 : al ? 57 : V, dn = oh !== undefined ? 104 : al ? 54 : V;
    const x0 = 66, y = up + 18, x = (i) => x0 + i * S, end = x(n - 1), pos = {};
    const L = (a, b, e, k) => { if (k && loch && loch.includes(k)) { pos[k] = [a, b, e]; return ""; } return T(a, b, e); };
    let s = T(x0 - 48, y, "H") + B(x0 - 48, y, x0, y), w;
    for (let i = 0; i < n; i++) {
      const X = x(i), last = i === n - 1;
      s += L(X, y, "C", i === on || (al && last) ? "cC" : "") + (i ? B(x(i - 1), y, X, y) : "");
      if (al && last) { s += carbonyl(X, y, -1, "", L); continue; }
      if (i === on) { s += L(X, y - 58, "O", "cO") + doppel(X, y, X, y - 58) + E(X, y - 58, -30) + E(X, y - 58, 210); continue; }
      if (i === me) { const by = y - 88; s += T(X, by, "C") + B(X, y, X, by) + T(X - 44, by, "H") + B(X, by, X - 44, by) + T(X + 44, by, "H") + B(X, by, X + 44, by) + T(X, by - V, "H") + B(X, by, X, by - V); }
      else s += T(X, y - V, "H") + B(X, y, X, y - V);
      if (i === oh) s += T(X, y + 55, "O") + B(X, y, X, y + 55) + E(X, y + 55, 0) + E(X, y + 55, 180) + T(X, y + 104, "H") + B(X, y + 55, X, y + 104);
      else s += T(X, y + V, "H") + B(X, y, X, y + V);
    }
    if (al) w = end + 66;
    else if (r) { s += T(end + 58, y, "O") + B(end, y, end + 58, y) + E(end + 58, y, 90) + E(end + 58, y, -90) + T(end + 110, y, "H") + B(end + 58, y, end + 110, y); w = end + 128; }
    else { s += T(end + 48, y, "H") + B(end, y, end + 48, y); w = end + 66; }
    return { s, w, h: up + dn + 36, pos };
  }
  const MOL = {
    "Propan": { n: 3 },
    "Methanol": { n: 1, r: 1 }, "Ethanol": { n: 2, r: 1 }, "Propan-1-ol": { n: 3, r: 1 }, "Propan-2-ol": { n: 3, oh: 1 }, "Butan-1-ol": { n: 4, r: 1 }, "Butan-2-ol": { n: 4, oh: 1 }, "Pentan-3-ol": { n: 5, oh: 2 }, "2-Methylpropan-2-ol": { n: 3, oh: 1, me: 1 },
    "Methanal": { n: 1, al: 1 }, "Ethanal": { n: 2, al: 1 }, "Propanal": { n: 3, al: 1 }, "Butanal": { n: 4, al: 1 }, "Pentanal": { n: 5, al: 1 }, "Decanal": { n: 10, al: 1 },
    "Propanon": { n: 3, on: 1 }, "Butanon": { n: 4, on: 1 }, "Pentan-2-on": { n: 5, on: 1 }, "Pentan-3-on": { n: 5, on: 2 }, "Decan-2-on": { n: 10, on: 1 }
  };
  const g = (x, y, s) => T(x, y, s, "grau");
  const co = (unten) => ({ w: 150, h: 124, s: g(26, 18, "R") + B(26, 18, 60, 62) + T(60, 62, "C") + (unten === "H" ? T(26, 106, "H") : g(28, 106, unten)) + B(26, 106, 60, 62) + T(120, 62, "O") + doppel(60, 62, 120, 62) + E(120, 62, -60) + E(120, 62, 60) });
  // Alkohol am C mit zwei weiteren Partnern oben und unten
  const alk = (o, u) => ({ w: 206, h: 128, s: g(18, 64, "R") + B(18, 64, 70, 64) + T(70, 64, "C") + [[o, 18], [u, 110]].map(([p, y]) => (p === "H" ? T(70, y, "H") : g(72, y, p)) + B(70, 64, 70, y)).join("") + T(130, 64, "O") + B(70, 64, 130, 64) + E(130, 64, 90) + E(130, 64, -90) + T(184, 64, "H") + B(130, 64, 184, 64) });
  const GRUPPE = {
    "Aldehydgruppe": co("H"), "Ketogruppe": co("R′"),
    "Hydroxygruppe": { w: 152, h: 64, s: g(18, 32, "R") + B(18, 32, 74, 32) + T(74, 32, "O") + E(74, 32, 90) + E(74, 32, -90) + T(130, 32, "H") + B(74, 32, 130, 32) },
    "Carboxygruppe": { w: 206, h: 124, s: g(18, 62, "R") + B(18, 62, 72, 62) + T(72, 62, "C") + T(104, 18, "O") + doppel(72, 62, 104, 18) + E(104, 18, 5) + E(104, 18, -115) + T(106, 106, "O") + B(72, 62, 106, 106) + E(106, 106, 55) + E(106, 106, 130) + T(160, 92, "H") + B(106, 106, 160, 92) },
    "Doppelbindung": { w: 186, h: 124, s: T(62, 62, "C") + T(122, 62, "C") + doppel(62, 62, 122, 62) + g(28, 18, "R") + B(28, 18, 62, 62) + T(28, 106, "H") + B(28, 106, 62, 62) + g(156, 18, "R′") + B(156, 18, 122, 62) + T(156, 106, "H") + B(156, 106, 122, 62) },
    "Dreifachbindung": { w: 216, h: 48, s: g(18, 24, "R") + B(18, 24, 74, 24) + T(74, 24, "C") + T(138, 24, "C") + [-8, 0, 8].map((d) => B(74, 24 + d, 138, 24 + d)).join("") + B(138, 24, 194, 24) + g(196, 24, "R′") },
    "primärer Alkohol": alk("H", "H"), "sekundärer Alkohol": alk("H", "R′"), "tertiärer Alkohol": alk("R′", "R″"),
    "Alkan": { w: 144, h: 128, s: g(18, 64, "R") + B(18, 64, 70, 64) + T(70, 64, "C") + T(70, 18, "H") + B(70, 64, 70, 18) + T(70, 110, "H") + B(70, 64, 70, 110) + T(124, 64, "H") + B(70, 64, 124, 64) },
    "Kupferoxid": { w: 168, h: 96, s: T(26, 52, "Cu") + T(53, 38, "2+", "kl") + T(112, 52, "O") + [0, 90, 180, 270].map((d) => E(112, 52, d)).join("") + `<path d="M87 18 h-8 v68 h8 M137 18 h8 v68 h-8"/>` + T(157, 16, "2−", "kl") },
    "Kupfer": { w: 60, h: 60, s: T(30, 30, "Cu") },
    "Wasser": { w: 120, h: 92, s: T(60, 34, "O") + E(60, 34, -55) + E(60, 34, -125) + T(20, 68, "H") + T(100, 68, "H") + B(60, 34, 20, 68) + B(60, 34, 100, 68) }
  };
  const form = (id, loch) => (MOL[id] ? kette(MOL[id], loch) : GRUPPE[id]);
  function svg(id, o) {
    const f = form(id, o && o.loch);
    return f ? `<svg class="l-mol" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="Strukturformel${o && o.still ? "" : " " + id}">${f.s}</svg>` : "";
  }
  // Lücken: Zeichnung mit Ablageflächen genau auf den fehlenden Atomen
  function luecken(id, loch) {
    const f = form(id, loch);
    return `<div class="st-luecken offen" style="--r:${f.w / f.h};aspect-ratio:${f.w}/${f.h};max-width:${f.w / 9}rem">${svg(id, { loch })}${loch.map((k) => `<span class="st-loch" style="left:${(f.pos[k][0] / f.w) * 100}%;top:${(f.pos[k][1] / f.h) * 100}%"><span class="g-slot" data-drop data-want="${f.pos[k][2]}"></span></span>`).join("")}</div>`;
  }
  const bild = (list) => `<div class="st-row">${list.map((n) => { if (/^[→+<]$/.test(n)) return `<b>${n}</b>`; const still = n[0] === "?", id = still ? n.slice(1) : n, f = form(id); return `<figure style="flex:${f.w} 1 0;max-width:${f.w / 10}rem">${svg(id, { still })}${still ? "" : `<figcaption>${id}</figcaption>`}</figure>`; }).join("")}</div>`;

  // Kurzformeln erkennen (auch in den verschlüsselten Quizfragen)
  const KURZ = { HCHO: "Methanal", CH3CHO: "Ethanal", CH3CH2CHO: "Propanal", C2H5CHO: "Propanal", CH3CH2CH2CHO: "Butanal", C3H7CHO: "Butanal", "CH3(CH2)8CHO": "Decanal", C9H19CHO: "Decanal",
    CH3COCH3: "Propanon", CH3COCH2CH3: "Butanon", CH3COC2H5: "Butanon", CH3CH2COCH3: "Butanon", C2H5COCH3: "Butanon", CH3COCH2CH2CH3: "Pentan-2-on", CH3COC3H7: "Pentan-2-on", CH3CH2COCH2CH3: "Pentan-3-on", C2H5COC2H5: "Pentan-3-on",
    CH3OH: "Methanol", CH3CH2OH: "Ethanol", C2H5OH: "Ethanol", CH3CH2CH2OH: "Propan-1-ol", C3H7OH: "Propan-1-ol", CH3CHOHCH3: "Propan-2-ol", "CH3CH(OH)CH3": "Propan-2-ol", "(CH3)3COH": "2-Methylpropan-2-ol", CH3CH2CH3: "Propan",
    RCHO: "Aldehydgruppe", CHO: "Aldehydgruppe", RCOR: "Ketogruppe", "RCOR'": "Ketogruppe", COOH: "Carboxygruppe", RCOOH: "Carboxygruppe", ROH: "Hydroxygruppe", H2O: "Wasser", CuO: "Kupferoxid" };
  function html(text) {
    const bilder = [];
    const roh = String(text).split(/([CHOR₀-₉0-9()′'–-]*[CHOR][CHOR₀-₉0-9()′'–-]+|CuO)/).map((p, i) => {
      if (i % 2 === 0) return p;
      const m = p.match(/^([^]*?)([–-]?)$/), key = m[1].replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/′/g, "'").replace(/[–-]/g, ""), id = KURZ[key] || (/^[–-]OH$/.test(m[1]) ? "Hydroxygruppe" : "");
      return id ? `\u0001${bilder.push(svg(id, { still: 1 })) - 1}\u0001${m[2]}` : p;
    }).join("");
    return esc(roh).replace(/(^|[\s„(])((?:C[–=≡][CHO]|O–H|OH|H|C)-[A-ZÄÖÜ][a-zäöü]+)/g, '$1<span class="st-nb">$2</span>').replace(/\u0001(\d+)\u0001/g, (_, n) => `<span class="st-in">${bilder[n]}</span>`);
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  return { T, B, E, carbonyl, svg, bild, html, luecken };
})();
