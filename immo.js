// Mertz-Immo: Handy-App (handy.js öffnet sie mit Immo.start(root)). Eine eigene Stadt wie in SimCity.
// Ansicht isometrisch in 3D (die Ecke jedes Hauses zeigt zu dir) oder von oben (jedes Grundstück gut antippbar).
// Auf freie Grundstücke baut man selbst: Häuser, Läden, Wohnblöcke, Hochhäuser, Wolkenkratzer, Parks;
// am Strand Bars, Villen und Hotels, auf den Inseln im Meer Inselvillen. Je höher, desto teurer, desto mehr Miete.
// Ein Park macht die Häuser drumherum 15 % wertvoller (höchstens drei Parks zählen). Ausbauen bis Stufe 3 macht ein Haus höher.
// Mit „Land kaufen“ wächst die Stadt um drei Reihen (mit Strand, Meer und neuen Inseln).
// Miete läuft in die Kasse jedes Hauses (höchstens 60 Minuten, auch wenn das Spiel zu ist). Ab und zu: Boom mit dreifacher Miete.
// Gespeichert in localStorage „mertzlab-immo“. Code für andere Spieler: Immo.code() (siehe online.js), anzeigen mit Immo.ansicht().
window.Immo = (function () {
  const KEY = "mertzlab-immo", MIN = 60000, KASSE_MIN = 60, MAX_STUFE = 3, BW = 14, START_REIHEN = 12, MAX_REIHEN = 30;
  const TW = 64, TH = 32, FH = 8; // Kachelgröße und Stockwerkshöhe in Pixeln (3D)
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (n >= 1e12 ? (n / 1e12).toFixed(1).replace(".", ",") + " Bio" : n >= 1e9 ? (n / 1e9).toFixed(1).replace(".", ",") + " Mrd" : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",") + " Mio" : n >= 1e4 ? Math.round(n / 1e3) + "k" : fmt(n));
  const nett = (n) => { const s = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1)); return Math.round(n / s) * s; };

  // ---------- Was man bauen kann ----------
  // z = wo (land, strand, insel), st = Stockwerke von..bis, p = Preis, m = Miete pro Minute
  const BAUTEN = [
    { id: "park", n: "Park", e: "🌳", z: "land", p: 400, m: 0, st: [0, 0], t: "Bäume und Wege. Häuser rundherum bringen 15 % mehr Miete." },
    { id: "haus", n: "Einfamilienhaus", e: "🏠", z: "land", p: 1000, m: 16, st: [1, 2], t: "Klein, gemütlich, mit Garten." },
    { id: "laden", n: "Laden", e: "🛍️", z: "land", p: 1800, m: 30, st: [1, 1], t: "Ein Geschäft mit Markise." },
    { id: "block", n: "Wohnblock", e: "🏢", z: "land", p: 22000, m: 340, st: [4, 7], t: "Viele Wohnungen, viele Mieter." },
    { id: "hoch", n: "Hochhaus", e: "🏬", z: "land", p: 200000, m: 3200, st: [10, 16], t: "Büros bis in den Himmel." },
    { id: "turm", n: "Wolkenkratzer", e: "🏙️", z: "land", p: 1600000, m: 26000, st: [20, 32], t: "Das Wahrzeichen deiner Stadt." },
    { id: "bar", n: "Strandbar", e: "🍹", z: "strand", p: 3000, m: 60, st: [1, 1], t: "Cocktails mit Meerblick." },
    { id: "villa", n: "Strandvilla", e: "🏖️", z: "strand", p: 70000, m: 1400, st: [2, 2], t: "Mit Pool, direkt am Wasser." },
    { id: "hotel", n: "Strandhotel", e: "🏨", z: "strand", p: 280000, m: 5600, st: [5, 9], t: "Vier Sterne, immer ausgebucht." },
    { id: "insel", n: "Inselvilla", e: "🏝️", z: "insel", p: 3000000, m: 62000, st: [2, 2], t: "Deine eigene Insel mitten im Meer." }
  ];
  const BAU = Object.fromEntries(BAUTEN.map((b) => [b.id, b]));
  const PALETTE = { turm: ["#4361ee", "#3a86ff", "#5e60ce", "#2ec4b6"], villa: ["#ffffff", "#fdf0d5"], insel: ["#ffffff", "#fdf0d5"], hotel: ["#ff8fab", "#ffafcc", "#cdb4db"], laden: ["#ffd166", "#ef476f", "#06d6a0", "#118ab2"], bar: ["#ffb703"],
    std: ["#f6e7c8", "#f2c9a0", "#a8dadc", "#cdb4db", "#ffcad4", "#8ecae6", "#bde0fe", "#90be6d", "#e9c46a", "#f4a261"] };
  const farbe = (b) => { const p = PALETTE[b.typ] || PALETTE.std; return p[(b.f || 0) % p.length]; };

  // ---------- Die Karte ----------
  const INSELNAMEN = ["Palmeninsel", "Kokosinsel", "Mertz-Insel", "Möweninsel", "Schatzinsel", "Sonneninsel", "Muschelinsel", "Delfininsel"];
  const STR_X = ["Lindenweg", "Hauptstraße", "Parkstraße"], STR_Y = ["Rosenweg", "Am Markt", "Bahnhofstraße", "Schillerstraße", "Goethestraße", "Birkenallee", "Mühlenweg", "Seestraße", "Kirchplatz", "Gartenweg"];
  const istInsel = (x, y) => y % 4 === 2 && x === 11 + (Math.floor(y / 4) % 3);
  function art(x, y) {
    if (istInsel(x, y)) return "insel";
    if (x >= 10) return "wasser";
    if (x === 9) return "strand";
    if (x === 8) return "promenade";
    return x % 3 === 2 || y % 3 === 2 ? "strasse" : "gras";
  }
  const bebaubar = (x, y) => { const a = art(x, y); return a === "gras" ? "land" : a === "strand" || a === "insel" ? a : null; };
  const name = (x, y) => (art(x, y) === "insel" ? INSELNAMEN[Math.floor(y / 4) % INSELNAMEN.length] : art(x, y) === "strand" ? `Strandpromenade ${y + 1}` : `${x % 3 === 0 ? STR_X[Math.floor(x / 3)] : STR_Y[Math.floor(y / 3) % STR_Y.length]} ${y * 3 + x + 1}`);

  // ---------- Spielstand ----------
  let D;
  // die alte feste Stadt (jedes Haus vorgegeben) – nur, um alte Spielstände zu übernehmen
  function alteStadt() {
    function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const R = rng(1337), INS = { "11,2": 1, "13,5": 1, "12,8": 1, "11,11": 1 }, out = {};
    for (let y = 0; y < 12; y++) for (let x = 0; x < 14; x++) {
      const id = x + "," + y; let a;
      if (INS[id]) a = "insel"; else if (x >= 10) a = "wasser"; else if (x === 9) a = "strand"; else if (x === 8) a = "promenade"; else a = x % 3 === 2 || y % 3 === 2 ? "strasse" : "gras";
      if (a === "strasse" || a === "wasser" || a === "promenade") continue;
      const d = Math.hypot(x - 3.5, y - 5), r = R(); let typ, st;
      if (a === "insel") { typ = "insel"; st = 2; }
      else if (a === "strand") { typ = r < 0.3 ? "bar" : r < 0.72 ? "villa" : "hotel"; st = typ === "bar" ? 1 : typ === "villa" ? 2 : 5 + Math.floor(R() * 5); }
      else if (d < 2.3) { typ = "turm"; st = 18 + Math.floor(R() * 14); }
      else if (d < 3.9) { typ = "hoch"; st = 9 + Math.floor(R() * 8); }
      else if (d < 5.6) { typ = r < 0.16 ? "laden" : "block"; st = typ === "laden" ? 1 : 3 + Math.floor(R() * 5); }
      else { typ = r < 0.2 ? "laden" : "haus"; st = typ === "laden" ? 1 : 1 + Math.floor(R() * 2); }
      if (typ === "laden" || typ === "insel") R(); // gleiche Zufallsfolge wie früher (Preis, Miete, Farbe, Baum)
      R(); R(); R(); if (typ === "haus") R();
      out[id] = { typ, st, x, y };
    }
    return out;
  }
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || typeof D !== "object") D = {};
    if (!D.bau || typeof D.bau !== "object") {
      D.bau = {};
      // ältere Version (feste Stadt, Häuser gekauft): gekaufte Häuser bleiben als eigene Häuser stehen
      if (D.hab && typeof D.hab === "object") {
        const alt = alteStadt(); let rest = 0;
        Object.keys(D.hab).forEach((k) => { const h = D.hab[k] || {}, a = alt[k]; if (a) D.bau[k] = { typ: a.typ, st: a.st, s: Math.max(1, Math.min(3, h.s || 1)), k: h.k || 0, t: Date.now(), inv: h.inv || BAU[a.typ].p, f: (a.x * 7 + a.y * 3) % 10 }; else rest += (h.inv || 0) + (h.k || 0); });
        if (rest > 0) setTimeout(() => { try { Wallet.add(Math.round(rest), "Immo: alte Häuser umgetauscht"); } catch (e) {} }, 500);
      }
      delete D.hab;
    }
    D.reihen = Math.max(START_REIHEN, Math.min(MAX_REIHEN, D.reihen || START_REIHEN));
    if (typeof D.idx !== "number") { D.idx = 1; D.idxT = Date.now(); D.verlauf = [1]; }
    if (!Array.isArray(D.verlauf)) D.verlauf = [D.idx];
    if (!D.idxT) D.idxT = Date.now();
    if (!D.boomT) D.boomT = Date.now() + 5 * MIN;
    D.summe = D.summe || 0;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("immo")); };
  load(); save();
  addEventListener("storage", (e) => { if (e.key === KEY) { load(); dispatchEvent(new Event("immo")); } });
  const faktor = (s) => 1 + 0.5 * (s - 1);
  const boomAn = (id) => D.boom && D.boom.id === id && Date.now() < D.boom.bis;
  function parks(bau, id) { const [x, y] = id.split(",").map(Number); let n = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const b = bau[x + dx + "," + (y + dy)]; if (b && b.typ === "park") n++; } return Math.min(3, n); }
  const grundMiete = (bau, id) => { const b = bau[id]; return b ? BAU[b.typ].m * faktor(b.s) * (1 + 0.15 * parks(bau, id)) : 0; };
  const miete = (id) => grundMiete(D.bau, id) * (boomAn(id) ? 3 : 1);
  const mieteSumme = () => Object.keys(D.bau).reduce((a, id) => a + miete(id), 0);
  const kasseMax = (id) => Math.max(1, grundMiete(D.bau, id) * KASSE_MIN);
  const baupreis = (typ) => nett(BAU[typ].p * D.idx);
  const ausbauPreis = (id) => nett(BAU[D.bau[id].typ].p * 0.5 * D.bau[id].s * D.idx);
  const abrissWert = (id) => Math.round(D.bau[id].inv * 0.5 * D.idx);
  const wert = () => Object.keys(D.bau).reduce((a, id) => a + Math.round(D.bau[id].inv * 0.75 * D.idx), 0);
  const kasse = () => Object.keys(D.bau).reduce((a, id) => a + Math.floor(D.bau[id].k), 0);
  const anzahl = () => Object.values(D.bau).filter((b) => b.typ !== "park").length;
  const landPreis = () => nett(25000 * Math.pow(4, (D.reihen - START_REIHEN) / 3));
  const stockwerke = (b) => b.st + (b.s - 1) * ({ turm: 4, hoch: 3, block: 2, hotel: 2, haus: 1, villa: 1, insel: 1 }[b.typ] || 0);

  function tick() {
    const jetzt = Date.now();
    Object.keys(D.bau).forEach((id) => {
      const x = D.bau[id], dt = Math.min(jetzt - x.t, 12 * 60 * MIN) / MIN;
      if (dt <= 0) return;
      x.k = Math.min(kasseMax(id) * (boomAn(id) ? 3 : 1), x.k + miete(id) * dt); x.t = jetzt;
    });
    let n = Math.min(60, Math.floor((jetzt - D.idxT) / MIN));
    if (n > 0) {
      while (n--) { D.idx = Math.max(0.7, Math.min(1.45, D.idx + (1 - D.idx) * 0.08 + (Math.random() - 0.5) * 0.06)); D.verlauf.push(Math.round(D.idx * 1000) / 1000); }
      D.verlauf = D.verlauf.slice(-60); D.idxT = jetzt - ((jetzt - D.idxT) % MIN);
    }
    const ids = Object.keys(D.bau).filter((id) => D.bau[id].typ !== "park");
    if (ids.length && jetzt > D.boomT) { D.boom = { id: ids[Math.floor(Math.random() * ids.length)], bis: jetzt + 3 * MIN }; D.boomT = jetzt + (6 + Math.random() * 8) * MIN; }
    save();
  }
  setInterval(tick, 2000); setTimeout(tick, 300);

  function bauen(id, typ) {
    const [x, y] = id.split(",").map(Number), b = BAU[typ];
    if (D.bau[id] || !b || y >= D.reihen || bebaubar(x, y) !== b.z) return false;
    const p = baupreis(typ);
    if (!Wallet.sub(p, `Immo: ${b.n} gebaut`)) return false;
    D.bau[id] = { typ, st: b.st[0] + Math.floor(Math.random() * (b.st[1] - b.st[0] + 1)), s: 1, k: 0, t: Date.now(), inv: p, f: Math.floor(Math.random() * 10) };
    save(); return true;
  }
  function ausbauen(id) { const x = D.bau[id]; if (!x || x.typ === "park" || x.s >= MAX_STUFE) return false; const p = ausbauPreis(id); if (!Wallet.sub(p, `Immo: ${BAU[x.typ].n} ausgebaut`)) return false; x.s++; x.inv += p; save(); return true; }
  function abreissen(id) { const x = D.bau[id]; if (!x) return 0; const p = abrissWert(id) + Math.floor(x.k); delete D.bau[id]; if (D.boom && D.boom.id === id) D.boom = null; save(); Wallet.add(p, `Immo: ${BAU[x.typ].n} abgerissen`); return p; }
  function landKaufen() { if (D.reihen >= MAX_REIHEN) return false; const p = landPreis(); if (!Wallet.sub(p, "Immo: neues Land")) return false; D.reihen += 3; save(); return true; }
  function einsammeln(id) {
    let s = 0; (id ? [id] : Object.keys(D.bau)).forEach((i) => { const x = D.bau[i]; if (!x) return; const n = Math.floor(x.k); x.k -= n; s += n; });
    if (s > 0) { D.summe += s; save(); Wallet.add(s, "Immo: Miete eingesammelt"); }
    return s;
  }

  // ---------- Code für andere Spieler: je Haus 6 Zeichen (x, y, Art, Stufe, Stockwerke, Farbe), dahinter ~Reihen ----------
  const ARTEN = BAUTEN.map((b) => b.id), BUCH = "abcdefghij", Z36 = (n) => n.toString(36);
  const code = () => Object.keys(D.bau).map((id) => { const [x, y] = id.split(",").map(Number), b = D.bau[id]; return Z36(x) + Z36(y) + BUCH[ARTEN.indexOf(b.typ)] + b.s + Z36(Math.max(0, Math.min(35, b.st))) + ((b.f || 0) % 10); }).join("") + (D.reihen > START_REIHEN ? "~" + Z36(D.reihen) : "");
  function ausCode(s) {
    const bau = {}; let reihen = START_REIHEN;
    const [teil, r] = String(s || "").split("~"); if (r) reihen = Math.max(START_REIHEN, Math.min(MAX_REIHEN, parseInt(r, 36) || START_REIHEN));
    for (let i = 0; i + 6 <= (teil || "").length; i += 6) {
      const c = teil.slice(i, i + 6), x = parseInt(c[0], 36), y = parseInt(c[1], 36), typ = ARTEN[BUCH.indexOf(c[2])];
      if (!typ || isNaN(x) || isNaN(y) || y >= MAX_REIHEN || bebaubar(x, y) !== BAU[typ].z) continue;
      bau[x + "," + y] = { typ, s: Math.max(1, Math.min(3, +c[3] || 1)), st: parseInt(c[4], 36) || 0, f: +c[5] || 0, k: 0, t: 0, inv: BAU[typ].p };
      reihen = Math.max(reihen, Math.min(MAX_REIHEN, Math.ceil((y + 1) / 3) * 3));
    }
    return { bau, reihen };
  }

  // ---------- Isometrisch zeichnen (3D) ----------
  const P = (pts) => pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  function hell(hex, f) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; const m = (c) => Math.round(f > 1 ? c + (255 - c) * (f - 1) : c * f); return `rgb(${m(r)},${m(g)},${m(b)})`; }
  const masse = (reihen) => { const OX = reihen * TW / 2 + 40, OY = 330; return { OX, OY, W: (BW + reihen) * TW / 2 + 80, H: OY + (BW + reihen) * TH / 2 + 40 }; };
  let M = masse(START_REIHEN); // Maße der Karte, die gerade gezeichnet wird
  const sx = (x, y) => M.OX + (x - y) * TW / 2, sy = (x, y) => M.OY + (x + y) * TH / 2;
  const fuss = (x, y, f) => { const cx = sx(x, y), cy = sy(x, y) + TH / 2, a = f * TW / 2, b = f * TH / 2; return { cx, cy, T: [cx, cy - b], Rt: [cx + a, cy], B: [cx, cy + b], L: [cx - a, cy] }; };
  const hoch = (p, h) => [p[0], p[1] - h];
  const raute = (F) => P([F.T, F.Rt, F.B, F.L]);
  function quader(F, h, fa, o) {
    o = o || {};
    const { L, B, Rt, T } = F, L2 = hoch(L, h), B2 = hoch(B, h), R2 = hoch(Rt, h), T2 = hoch(T, h);
    let s = `<polygon points="${P([L, B, B2, L2])}" fill="${hell(fa, 0.78)}"/>${o.fenster ? `<polygon points="${P([L, B, B2, L2])}" fill="url(#im-fl${o.fenster})"/>` : ""}
      <polygon points="${P([B, Rt, R2, B2])}" fill="${hell(fa, 0.92)}"/>${o.fenster ? `<polygon points="${P([B, Rt, R2, B2])}" fill="url(#im-fr${o.fenster})"/>` : ""}`;
    if (!o.ohneDach) s += `<polygon points="${P([T2, R2, B2, L2])}" fill="${hell(fa, 1.12)}"/>`;
    return s + `<polyline points="${P([L2, L, B, Rt, R2])}" class="im-kante"/><polyline points="${P([L2, T2, R2, B2, L2])}" class="im-kante"/><path d="M${B2[0]} ${B2[1]} V${B[1]}" class="im-kante"/>`;
  }
  function palme(px, py, z) {
    z = z || 1;
    return `<g><path d="M${px} ${py} q${3 * z} ${-10 * z} ${z} ${-22 * z}" stroke="#8b5a2b" stroke-width="${2.6 * z}" fill="none" stroke-linecap="round"/>${[[-12, -2], [12, -3], [-8, 6], [9, 6], [0, -9]].map(([dx, dy]) => `<path d="M${px + z} ${py - 22 * z} q${dx * z * 0.5} ${(dy - 6) * z} ${dx * z} ${dy * z}" stroke="#2e9e4f" stroke-width="${3.2 * z}" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  }
  const baum = (px, py, r) => `<g><path d="M${px} ${py} v-7" stroke="#7a4e2d" stroke-width="2"/><circle cx="${px}" cy="${py - 12}" r="${r || 7}" fill="#3fa34d" stroke="#2a6e33" stroke-width="1"/><circle cx="${px - 3}" cy="${py - 14}" r="2.5" fill="#6cc36f"/></g>`;
  function gebaeude(b, x, y) {
    const n = stockwerke(b), fa = farbe(b); let s = "", top = 0;
    if (b.typ === "park") {
      const F = fuss(x, y, 0.86);
      s = `<polygon points="${raute(F)}" fill="#6cc36f" stroke="#2a6e33" stroke-width="1"/><path d="M${F.L[0] + 8} ${F.L[1]} L${F.Rt[0] - 8} ${F.Rt[1]}" stroke="#e7d7b4" stroke-width="3" stroke-linecap="round"/>` +
        baum(F.cx - 10, F.cy - 2) + baum(F.cx + 12, F.cy - 4, 6) + baum(F.cx, F.cy + 7, 6) + `<circle cx="${F.cx - 4}" cy="${F.cy + 1}" r="3" fill="#ffd54a"/>`;
      top = 20;
    } else if (b.typ === "haus") {
      const F = fuss(x, y, 0.62), h = n * FH + 4; s += quader(F, h, fa, { fenster: "k", ohneDach: true });
      const ap = [F.cx, F.cy - h - 15], L2 = hoch(F.L, h), B2 = hoch(F.B, h), R2 = hoch(F.Rt, h);
      s += `<polygon points="${P([L2, B2, ap])}" fill="#c8553d"/><polygon points="${P([B2, R2, ap])}" fill="#e07a5f"/><polyline points="${P([L2, ap, R2])}" class="im-kante"/><path d="M${B2[0]} ${B2[1]} L${ap[0]} ${ap[1]}" class="im-kante"/>`;
      s += `<polygon points="${P([[F.B[0] + 5, F.B[1] - 2.5], [F.B[0] + 11, F.B[1] - 5.5], [F.B[0] + 11, F.B[1] - 15.5], [F.B[0] + 5, F.B[1] - 12.5]])}" fill="#7a4e2d"/>`;
      if (b.f % 2) s = baum(F.L[0] - 4, F.L[1] + 8) + s;
      top = h + 15;
    } else if (b.typ === "laden") {
      const F = fuss(x, y, 0.72), h = 18; s += quader(F, h, "#f8f9fa", { fenster: "g" });
      const st = (p, q) => `<polygon points="${P([hoch(p, h - 2), hoch(q, h - 2), hoch(q, h - 8), hoch(p, h - 8)])}" fill="${fa}"/>`;
      s += st(F.L, F.B) + st(F.B, F.Rt); top = h;
    } else if (b.typ === "turm") {
      const F = fuss(x, y, 0.6), h = n * FH; s += quader(F, h, fa, { fenster: "b" });
      const F2 = fuss(x, y, 0.36), G = { L: hoch(F2.L, h), B: hoch(F2.B, h), Rt: hoch(F2.Rt, h), T: hoch(F2.T, h) };
      s += quader(G, 12, fa, { fenster: "b" }) + `<path d="M${F.cx} ${F.cy - h - 12} v-24" stroke="#334155" stroke-width="2"/><circle cx="${F.cx}" cy="${F.cy - h - 37}" r="2.6" fill="#ff4d6d" class="im-blink"/>`;
      top = h + 38;
    } else if (b.typ === "hoch" || b.typ === "block" || b.typ === "hotel") {
      const F = fuss(x, y, b.typ === "block" ? 0.74 : 0.66), h = n * FH + 2; s += quader(F, h, fa, { fenster: b.typ === "block" ? "k" : "b" });
      if (b.typ === "hoch") { const G = fuss(x, y, 0.28); s += quader({ L: hoch(G.L, h), B: hoch(G.B, h), Rt: hoch(G.Rt, h), T: hoch(G.T, h) }, 7, "#94a3b8"); }
      if (b.typ === "hotel") s += `<text x="${F.cx}" y="${F.cy - h - 4}" text-anchor="middle" font-size="9" font-weight="900" fill="#ffd54a" stroke="#1f2937" stroke-width=".6">★★★★</text>` + palme(F.L[0] - 4, F.L[1] + 10, 0.8);
      top = h + 10;
    } else {
      const F = fuss(x, y, b.typ === "bar" ? 0.5 : 0.6), h = b.typ === "bar" ? 12 : n * FH + 3; s += quader(F, h, fa, { fenster: "g" });
      if (b.typ === "bar") s += `<polygon points="${P([hoch(F.L, h + 2), hoch(F.B, h + 2), [F.cx, F.cy - h - 16]])}" fill="#e9c46a"/><polygon points="${P([hoch(F.B, h + 2), hoch(F.Rt, h + 2), [F.cx, F.cy - h - 16]])}" fill="#f4d58d"/>`;
      else { const G = fuss(x, y, 0.32); s += `<polygon points="${raute({ T: hoch(G.T, h), Rt: hoch(G.Rt, h), B: hoch(G.B, h), L: hoch(G.L, h) })}" fill="#4cc9f0" class="im-pool"/>`; }
      s += palme(F.Rt[0] + 2, F.Rt[1] + 6, 0.9) + (b.typ === "insel" ? palme(F.L[0] - 2, F.L[1] + 4, 1.1) : "");
      top = h + 18;
    }
    return { s, top };
  }
  const BODEN = { gras: "#8fd16a", strasse: "#5a6170", promenade: "#e7d7b4", strand: "#f4d58d", insel: "#f4d58d", wasser: "#3aa6f0" };
  function boden(x, y) {
    const a = art(x, y), F = fuss(x, y, 1);
    let s = `<polygon points="${raute(F)}" fill="${BODEN[a]}"/>`;
    if (a === "strasse") {
      const hor = y % 3 === 2, ver = x % 3 === 2;
      if (hor && !ver) s += `<path d="M${(F.L[0] + F.T[0]) / 2} ${(F.L[1] + F.T[1]) / 2} L${(F.B[0] + F.Rt[0]) / 2} ${(F.B[1] + F.Rt[1]) / 2}" stroke="#f1f5f9" stroke-width="1.2" stroke-dasharray="5 5"/>`;
      if (ver && !hor) s += `<path d="M${(F.T[0] + F.Rt[0]) / 2} ${(F.T[1] + F.Rt[1]) / 2} L${(F.L[0] + F.B[0]) / 2} ${(F.L[1] + F.B[1]) / 2}" stroke="#f1f5f9" stroke-width="1.2" stroke-dasharray="5 5"/>`;
    }
    if (a === "insel") s = `<polygon points="${raute(fuss(x, y, 1.3))}" fill="#7fd0ff"/>` + s;
    if (a === "wasser" && (x * 7 + y * 3) % 5 === 0) s += `<path d="M${F.cx - 10} ${F.cy} q5 -3 10 0 q5 3 10 0" stroke="#bfe6ff" stroke-width="1.4" fill="none" class="im-welle"/>`;
    return s;
  }
  const nacht = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };
  const reihenfolge = (reihen) => { const l = []; for (let y = 0; y < reihen; y++) for (let x = 0; x < BW; x++) if (bebaubar(x, y)) l.push([x, y]); return l.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0]); };
  function karte3d(bau, reihen, eigen) {
    M = masse(reihen);
    let w = "", g = "";
    for (let y = 0; y < reihen; y++) for (let x = 0; x < BW; x++) { if (art(x, y) === "wasser") w += boden(x, y); else g += boden(x, y); }
    const a = fuss(0, 0, 1), b = fuss(0, reihen - 1, 1), c = fuss(9, reihen - 1, 1), T = 16, a9 = fuss(9, 0, 1), b9 = fuss(9, reihen - 1, 1);
    const sockel = `<polygon points="${P([a.L, b.L, hoch(b.L, -T), hoch(a.L, -T)])}" fill="#7a5a40"/><polygon points="${P([b.L, b.B, c.B, hoch(c.B, -T), hoch(b.B, -T), hoch(b.L, -T)])}" fill="#946f50"/>`;
    const lots = reihenfolge(reihen).map(([x, y]) => {
      const id = x + "," + y, B = bau[id], F = fuss(x, y, 1);
      if (!B) return `<g class="im-lot frei" data-lot="${id}"><polygon points="${raute(F)}" class="im-treffer"/>${eigen ? `<polygon points="${raute(fuss(x, y, 0.42))}" class="im-frei"/>` : ""}</g>`;
      return `<g class="im-lot" data-lot="${id}"><polygon points="${raute(F)}" class="im-treffer"/>${gebaeude(B, x, y).s}</g>`;
    }).join("");
    return `<svg class="im-map ${nacht() ? "nacht" : ""}" viewBox="0 0 ${M.W} ${M.H}" width="${M.W}" height="${M.H}" role="img" aria-label="Stadtkarte" data-w="${M.W}" data-h="${M.H}" data-oben="0">
      <defs>${["k", "b", "g"].map((t) => { const wd = t === "b" ? 6 : 9, hh = t === "b" ? 8 : 9, r = `<rect x="${wd * 0.25}" y="${hh * 0.28}" width="${wd * 0.5}" height="${hh * 0.45}" class="im-fen"/>`; return `<pattern id="im-fl${t}" width="${wd}" height="${hh}" patternUnits="userSpaceOnUse" patternTransform="skewY(26.565)">${r}</pattern><pattern id="im-fr${t}" width="${wd}" height="${hh}" patternUnits="userSpaceOnUse" patternTransform="skewY(-26.565)">${r}</pattern>`; }).join("")}</defs>
      <g>${w}</g>${sockel}<g>${g}</g><path d="M${a9.Rt[0]} ${a9.Rt[1]} L${b9.Rt[0]} ${b9.Rt[1]}" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round" class="im-gischt"/>
      <g class="im-gebaeude">${lots}</g><g class="im-blasen"></g></svg>`;
  }
  // ---------- Von oben (2D): jedes Grundstück ein Feld ----------
  const K = 44;
  function karte2d(bau, reihen, eigen) {
    const W = BW * K, H = reihen * K;
    let s = "";
    for (let y = 0; y < reihen; y++) for (let x = 0; x < BW; x++) {
      const a = art(x, y), id = x + "," + y, b = bau[id], X = x * K, Y = y * K;
      if (a === "insel") s += `<rect x="${X}" y="${Y}" width="${K}" height="${K}" fill="${BODEN.wasser}"/><circle cx="${X + K / 2}" cy="${Y + K / 2}" r="${K * 0.48}" fill="${BODEN.insel}"/>`;
      else s += `<rect x="${X}" y="${Y}" width="${K}" height="${K}" fill="${BODEN[a]}"/>`;
      if (a === "strasse" && !(x % 3 === 2 && y % 3 === 2)) s += x % 3 === 2 ? `<path d="M${X + K / 2} ${Y + 4} v${K - 8}" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="5 5"/>` : `<path d="M${X + 4} ${Y + K / 2} h${K - 8}" stroke="#f1f5f9" stroke-width="1.5" stroke-dasharray="5 5"/>`;
      if (!bebaubar(x, y)) continue;
      if (b) {
        const B = BAU[b.typ], hoehe = stockwerke(b);
        s += `<g class="im-lot" data-lot="${id}"><rect x="${X + 3}" y="${Y + 3}" width="${K - 6}" height="${K - 6}" rx="7" fill="${b.typ === "park" ? "#5bb85f" : farbe(b)}" class="im-o"/>
          <text x="${X + K / 2}" y="${Y + K / 2 + 7}" text-anchor="middle" font-size="19">${B.e}</text>${hoehe > 1 ? `<text x="${X + K - 5}" y="${Y + K - 5}" text-anchor="end" class="im-o-zahl">${hoehe}</text>` : ""}${b.s > 1 ? `<text x="${X + 5}" y="${Y + 12}" class="im-o-stern">${"★".repeat(b.s - 1)}</text>` : ""}</g>`;
      } else s += `<g class="im-lot frei" data-lot="${id}"><rect x="${X + 3}" y="${Y + 3}" width="${K - 6}" height="${K - 6}" rx="7" class="im-o leer"/>${eigen ? `<text x="${X + K / 2}" y="${Y + K / 2 + 6}" text-anchor="middle" class="im-o-plus">+</text>` : ""}</g>`;
    }
    return `<svg class="im-map oben" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Stadtplan von oben" data-w="${W}" data-h="${H}" data-oben="1">${s}<g class="im-blasen"></g></svg>`;
  }
  // Geld über den Häusern
  function blasen(oben) {
    return Object.keys(D.bau).map((id) => {
      const b = D.bau[id], k = Math.floor(b.k), boom = boomAn(id);
      if ((k < 1 && !boom) || b.typ === "park") return "";
      const [x, y] = id.split(",").map(Number), t = (boom ? "🔥 " : "") + kurz(k), w = 12 + t.length * 6.4;
      let px, py;
      if (oben) { px = x * K + K / 2; py = y * K + 3; } else { const F = fuss(x, y, 1); px = F.cx; py = F.cy - gebaeude(b, x, y).top - 18; }
      return `<g class="im-blase ${boom ? "boom" : ""}" data-lot="${id}" transform="translate(${px} ${py})"><rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="9"/><text y="4.2" text-anchor="middle">${t}</text></g>`;
    }).join("");
  }

  // ---------- Fläche mit Zoomen und Verschieben (eigene und fremde Stadt) ----------
  function kartenFlaeche(sc) {
    let zoom = 1;
    const svg = () => sc.querySelector(".im-map"), mw = () => +svg().dataset.w, mh = () => +svg().dataset.h;
    function setZoom(z, mx, my) {
      const s = svg(); if (!s) return;
      const alt = zoom, nz = Math.max(Math.max(0.3, (sc.clientWidth / mw()) * 0.98), Math.min(2.6, z));
      const ax = mx ?? sc.clientWidth / 2, ay = my ?? sc.clientHeight / 2, wx = (sc.scrollLeft + ax) / alt, wy = (sc.scrollTop + ay) / alt;
      zoom = nz; s.setAttribute("width", mw() * nz); s.setAttribute("height", mh() * nz);
      sc.scrollLeft = wx * nz - ax; sc.scrollTop = wy * nz - ay;
    }
    let pinch = null, zieh = null, gezogen = false;
    sc.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { const [a, b] = e.touches, r = sc.getBoundingClientRect(); pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom, mx: (a.clientX + b.clientX) / 2 - r.left, my: (a.clientY + b.clientY) / 2 - r.top }; } }, { passive: true });
    sc.addEventListener("touchmove", (e) => { if (pinch && e.touches.length === 2) { e.preventDefault(); const [a, b] = e.touches; setZoom(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, pinch.mx, pinch.my); } }, { passive: false });
    sc.addEventListener("touchend", (e) => { if (e.touches.length < 2) pinch = null; });
    sc.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = sc.getBoundingClientRect(); setZoom(zoom * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    sc.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; zieh = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop }; gezogen = false; });
    const mv = (e) => { if (!zieh) return; const dx = e.clientX - zieh.x, dy = e.clientY - zieh.y; if (Math.abs(dx) + Math.abs(dy) > 6) gezogen = true; if (gezogen) { sc.scrollLeft = zieh.l - dx; sc.scrollTop = zieh.t - dy; } };
    const up = () => { zieh = null; };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
    sc.addEventListener("click", (e) => { if (gezogen) { gezogen = false; e.stopPropagation(); } }, true);
    return {
      get zoom() { return zoom; }, setZoom,
      zoomHalten() { const s = svg(); if (s) { s.setAttribute("width", mw() * zoom); s.setAttribute("height", mh() * zoom); } },
      hin(x, y, glatt) {
        const s = svg(); if (!s) return; let px, py;
        if (s.dataset.oben === "1") { px = x * K + K / 2; py = y * K + K / 2; } else { const F = fuss(x, y, 1); px = F.cx; py = F.cy - 60; }
        sc.scrollTo({ left: px * zoom - sc.clientWidth / 2, top: py * zoom - sc.clientHeight * 0.38, behavior: glatt ? "smooth" : "auto" });
      },
      anfang() { const s = svg(); if (!s) return; const ob = s.dataset.oben === "1"; zoom = 1; setZoom(ob ? Math.max((sc.clientWidth / mw()) * 1.05, 0.9) : Math.min(1.35, Math.max((sc.clientWidth / mw()) * 1.5, 0.75))); this.hin(4, 5); },
      aus() { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }
    };
  }

  // ---------- App ----------
  function start(root) {
    const ich = String(Math.random()); root.dataset.immo = ich;
    let sel = null, sheet = null, sicher = null, sichT = 0, oben = localStorage.getItem("mertzlab-immo-oben") === "1";
    root.innerHTML = `<div class="im"><header class="im-kopf"><b>Mertz<span>Immo</span><small class="im-ortname"></small></b><span class="im-geld"></span></header>
      <div class="im-welt"><div class="im-scroll"></div>
        <div class="im-hud"><button class="im-kasse-k"><small>Mietkasse</small><b></b><span></span></button><div class="im-hud-r"><button class="im-idx-k" aria-label="Immo-Index"></button><button class="im-liste-k" aria-label="Meine Stadt">📋</button></div></div>
        <div class="im-zoom"><button class="im-ansicht-k" aria-label="Ansicht wechseln"></button><button data-z="1.25" aria-label="Hineinzoomen">＋</button><button data-z="0.8" aria-label="Herauszoomen">－</button></div>
        <div class="im-boom" hidden></div>
        <section class="im-sheet" hidden aria-live="polite"></section></div></div>`;
    const $ = (q) => root.querySelector(q), sc = $(".im-scroll"), blatt = $(".im-sheet"), flaeche = kartenFlaeche(sc);
    const svg = () => sc.querySelector(".im-map");
    function karteNeu(anfang) {
      const l = sc.scrollLeft, t = sc.scrollTop;
      sc.innerHTML = oben ? karte2d(D.bau, D.reihen, true) : karte3d(D.bau, D.reihen, true);
      $(".im-ansicht-k").innerHTML = oben ? "🏙️<small>3D</small>" : "🗺️<small>Oben</small>";
      if (anfang) requestAnimationFrame(() => { flaeche.anfang(); if (sel) flaeche.hin(...sel.split(",").map(Number)); });
      else { flaeche.zoomHalten(); sc.scrollLeft = l; sc.scrollTop = t; }
      markieren(); hud();
    }
    root.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => flaeche.setZoom(flaeche.zoom * +b.dataset.z)));
    $(".im-ansicht-k").onclick = () => { oben = !oben; try { localStorage.setItem("mertzlab-immo-oben", oben ? "1" : "0"); } catch (e) {} karteNeu(true); };
    sc.addEventListener("click", (e) => {
      const g = e.target.closest("[data-lot]");
      if (!g) { if (sheet) { sel = null; sheet = null; markieren(); panel(); } return; }
      waehle(g.dataset.lot);
    });
    function waehle(id, hin) { sel = id; sheet = "lot"; markieren(); panel(); if (hin) flaeche.hin(...id.split(",").map(Number), true); }
    function markieren() { const s = svg(); if (!s) return; s.querySelectorAll(".im-lot.sel").forEach((g) => g.classList.remove("sel")); if (sel) { const g = s.querySelector(`.im-lot[data-lot="${sel}"]`); if (g) g.classList.add("sel"); } }
    const knall = () => { const g = svg().querySelector(`.im-lot[data-lot="${sel}"]`); if (g) g.classList.add("neu"); };
    function hud() {
      $(".im-geld").textContent = kurz(Wallet.e()) + " e⁻";
      const ok = $(".im-ortname"); if (ok && window.Lobby && window.Online) { const o = Online.ort(); ok.textContent = o ? Lobby.ortFlagge(o) + " " + Lobby.ortName(o) : ""; }
      const k = kasse(), ms = mieteSumme(), hat = anzahl();
      $(".im-kasse-k b").textContent = fmt(k) + " e⁻"; $(".im-kasse-k span").textContent = hat ? `+${fmt(ms)}/min · ${k >= 1 ? "Einsammeln" : "sammelt…"}` : "Tipp auf ein freies Feld zum Bauen";
      $(".im-kasse-k").classList.toggle("voll", k >= 1);
      $(".im-idx-k").innerHTML = `<small>Markt</small><b class="${D.idx >= 1 ? "plus" : "minus"}">${Math.round(D.idx * 100)}</b>`;
      const bl = svg() && svg().querySelector(".im-blasen"); if (bl) { if (!oben) M = masse(D.reihen); bl.innerHTML = blasen(oben); }
      const b = D.boom && Date.now() < D.boom.bis && D.bau[D.boom.id] ? D.boom : null, bo = $(".im-boom");
      bo.hidden = !b; if (b) bo.innerHTML = `🔥 <b>BOOM!</b> ${name(...b.id.split(",").map(Number))}: dreifache Miete · ${Math.ceil((b.bis - Date.now()) / 1000)} s`;
    }
    function panel() {
      if (!sheet) { blatt.hidden = true; blatt.innerHTML = ""; return; }
      blatt.hidden = false; const e = Wallet.e(), alt = blatt.querySelector(".im-liste,.im-bauliste"), sct = alt ? alt.scrollTop : 0;
      if (sheet === "liste") {
        const ids = Object.keys(D.bau).filter((id) => D.bau[id].typ !== "park").sort((a, b) => miete(b) - miete(a)), lp = landPreis();
        blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button><h3>Meine Stadt <small>${ids.length} Häuser · ${Object.values(D.bau).filter((b) => b.typ === "park").length} Parks · Wert ${kurz(wert())} e⁻</small></h3>
          ${D.reihen < MAX_REIHEN ? `<button class="im-land" data-land ${e < lp ? "disabled" : ""}><b>🧱 Land kaufen · ${kurz(lp)} e⁻</b><small>${e < lp ? `Dir fehlen ${kurz(lp - e)} e⁻` : "Die Stadt wächst um 3 Reihen, mit Strand, Meer und neuer Insel"}</small></button>` : `<p class="im-max">🌍 Deine Stadt ist so groß, wie es geht!</p>`}
          ${ids.length ? `<div class="im-liste">${ids.map((id) => { const b = D.bau[id], B = BAU[b.typ], pk = parks(D.bau, id); return `<button class="im-zeile" data-geh="${id}"><span class="im-ic">${B.e}</span><span><b>${name(...id.split(",").map(Number))}</b><small>${B.n} · Stufe ${b.s} · ${fmt(miete(id))} e⁻/min${pk ? ` · 🌳+${pk * 15}%` : ""}${boomAn(id) ? " 🔥" : ""}</small><i class="im-bar"><i style="width:${Math.min(100, (b.k / kasseMax(id)) * 100)}%"></i></i></span><b class="im-r">${fmt(Math.floor(b.k))}</b></button>`; }).join("")}</div>` : `<p class="im-hinweis">Noch nichts gebaut. Tipp in der Stadt auf ein freies Feld. Am Strand und auf den Inseln stehen die teuersten Häuser!</p>`}
          <section class="im-index"><div><small>Immo-Index</small><b class="${D.idx >= 1 ? "plus" : "minus"}">${Math.round(D.idx * 100)}</b><span>${D.idx > 1.08 ? "Teuer – gut zum Abreißen" : D.idx < 0.92 ? "Billig – gut zum Bauen" : "Normaler Markt"}</span></div>${idxChart()}</section>`;
      } else {
        const [x, y] = sel.split(",").map(Number), b = D.bau[sel], z = bebaubar(x, y), zone = z === "insel" ? "🏝️ Insel" : z === "strand" ? "🏖️ Strand" : "🏙️ Stadt";
        if (!b) {
          const pk = parks(D.bau, sel);
          blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button><div class="im-skopf"><span class="im-ic gross">🚧</span><div><small class="im-zone ${z}">${zone} · freies Grundstück</small><h2>${name(x, y)}</h2><p>Was willst du hier bauen?</p></div></div>
            <div class="im-bauliste">${BAUTEN.filter((B) => B.z === z).map((B) => { const p = baupreis(B.id); return `<button class="im-bau" data-bau="${B.id}" ${e < p ? "disabled" : ""}><span class="im-ic">${B.e}</span><span><b>${B.n}</b><small>${B.t}</small><em>${B.m ? `${fmt(B.m * (1 + 0.15 * pk))} e⁻/min${pk ? ` (🌳+${pk * 15}%)` : ""}` : "bringt keine Miete"}</em></span><span class="im-preis ${e < p ? "arm" : ""}">${kurz(p)}</span></button>`; }).join("")}</div>`;
        } else {
          const B = BAU[b.typ], sw = stockwerke(b), k = Math.floor(b.k), vs = sicher === sel && Date.now() < sichT, pk = parks(D.bau, sel), park = b.typ === "park";
          const ap = !park && b.s < MAX_STUFE ? ausbauPreis(sel) : 0;
          blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button>
            <div class="im-skopf"><span class="im-ic gross">${B.e}</span><div><small class="im-zone ${z}">${zone}</small><h2>${name(x, y)}</h2><p>${B.n}${park ? "" : ` · ${sw} ${sw === 1 ? "Stockwerk" : "Stockwerke"} · Stufe ${b.s}/${MAX_STUFE}`}</p></div></div>
            ${park ? `<p class="im-hinweis">🌳 Häuser auf den 8 Feldern rundherum bringen 15 % mehr Miete (höchstens 3 Parks zählen).</p>` : `<div class="im-kv"><div><small>Miete</small><b>${fmt(miete(sel))}/min</b></div><div><small>${pk ? `Parks +${pk * 15}%` : "Investiert"}</small><b>${pk ? "🌳".repeat(pk) : kurz(b.inv)}</b></div><div><small>Pro Stunde</small><b>${kurz(miete(sel) * 60)}</b></div></div>
            <button class="im-ein" data-ein ${k < 1 ? "disabled" : ""}><b>💰 ${fmt(k)} e⁻ einsammeln</b><small>Kasse ${fmt(k)} / ${fmt(kasseMax(sel))}</small></button>`}
            <div class="im-dk ${park ? "eins" : ""}">${park ? "" : b.s < MAX_STUFE ? `<button class="im-aus" data-aus ${e < ap ? "disabled" : ""}><b>⬆ Ausbauen</b><small>${kurz(ap)} e⁻ → ${fmt(B.m * faktor(b.s + 1) * (1 + 0.15 * pk))}/min</small></button>` : `<p class="im-max">⭐ Voll ausgebaut</p>`}
              <button class="im-ver ${vs ? "sicher" : ""}" data-ab><b>${vs ? "Wirklich abreißen?" : "🏚️ Abreißen"}</b><small>+${kurz(abrissWert(sel) + k)} e⁻ zurück</small></button></div>`;
        }
      }
      const li = blatt.querySelector(".im-liste,.im-bauliste"); if (li) li.scrollTop = sct;
      binden();
    }
    function idxChart() {
      const V = D.verlauf.length > 1 ? D.verlauf : [D.idx, D.idx], lo = Math.min(...V, 0.95), hi = Math.max(...V, 1.05);
      const pts = V.map((v, i) => `${((i / (V.length - 1)) * 160).toFixed(1)},${(44 - ((v - lo) / (hi - lo)) * 40).toFixed(1)}`).join(" "), y1 = (44 - ((1 - lo) / (hi - lo)) * 40).toFixed(1);
      return `<svg viewBox="0 0 160 48" class="im-chart" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${y1} H160" stroke="#94a3b8" stroke-dasharray="3 3" stroke-width="1" vector-effect="non-scaling-stroke"/><polyline points="${pts}" fill="none" stroke="${D.idx >= 1 ? "#2fbf6b" : "#ef5350"}" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>`;
    }
    function fliegen(n) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box = root.getBoundingClientRect(), r = $(".im-kasse-k").getBoundingClientRect();
      for (let i = 0; i < Math.min(14, 4 + Math.floor(Math.log10(n + 1) * 2)); i++) {
        const m = document.createElement("i"); m.className = "im-fly"; m.textContent = "💰";
        m.style.left = r.left - box.left + r.width / 2 + "px"; m.style.top = r.top - box.top + r.height / 2 + "px";
        m.style.setProperty("--dx", (Math.random() - 0.5) * 200 + "px"); m.style.setProperty("--dy", 40 + Math.random() * 140 + "px"); m.style.animationDelay = i * 35 + "ms";
        root.appendChild(m); setTimeout(() => m.remove(), 1300);
      }
      const p = document.createElement("b"); p.className = "im-plus"; p.textContent = "+" + fmt(n) + " e⁻";
      p.style.left = r.left - box.left + r.width / 2 + "px"; p.style.top = r.bottom - box.top + 6 + "px"; root.appendChild(p); setTimeout(() => p.remove(), 1500);
    }
    const ton = (n) => { try { AtomSlot.Ton.gewinn(n); } catch (e) {} };
    function binden() {
      const q = (s) => blatt.querySelector(s);
      if (q(".im-x")) q(".im-x").onclick = () => { sel = null; sheet = null; markieren(); panel(); };
      blatt.querySelectorAll("[data-geh]").forEach((b) => (b.onclick = () => waehle(b.dataset.geh, true)));
      blatt.querySelectorAll("[data-bau]").forEach((b) => (b.onclick = () => { if (bauen(sel, b.dataset.bau)) { ton(2); karteNeu(); knall(); panel(); } }));
      if (q("[data-aus]")) q("[data-aus]").onclick = () => { if (ausbauen(sel)) { ton(1); karteNeu(); knall(); panel(); } };
      if (q("[data-ein]")) q("[data-ein]").onclick = () => { const n = einsammeln(sel); if (n) { ton(1); hud(); panel(); fliegen(n); } };
      if (q("[data-ab]")) q("[data-ab]").onclick = () => {
        if (sicher !== sel || Date.now() >= sichT) { sicher = sel; sichT = Date.now() + 3000; panel(); return; }
        sicher = null; const n = abreissen(sel); karteNeu(); panel(); fliegen(n);
      };
      if (q("[data-land]")) q("[data-land]").onclick = () => { if (landKaufen()) { ton(3); karteNeu(); panel(); flaeche.hin(4, D.reihen - 2, true); } };
    }
    $(".im-kasse-k").onclick = () => { const n = einsammeln(); if (n) { ton(1); hud(); if (sheet) panel(); fliegen(n); } };
    $(".im-liste-k").onclick = () => { sel = null; markieren(); sheet = sheet === "liste" ? null : "liste"; panel(); };
    $(".im-idx-k").onclick = () => { sel = null; markieren(); sheet = "liste"; panel(); const i = blatt.querySelector(".im-index"); if (i) i.scrollIntoView({ block: "nearest" }); };
    karteNeu(true);
    let druck = false, spaeter = false, letzt = 0;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    function neu() {
      if (root.dataset.immo !== ich || !root.querySelector(".im")) return aus();
      if (Date.now() - letzt < 900) return; letzt = Date.now();
      hud();
      if (druck) { spaeter = true; return; }
      if (sheet) panel();
    }
    function aus() { removeEventListener("immo", neu); removeEventListener("elektronen", neu); flaeche.aus(); }
    addEventListener("immo", neu); addEventListener("elektronen", neu);
  }

  // ---------- Fremde Stadt nur ansehen (Online-App) ----------
  function ansicht(root, codeText, titel, zurueck) {
    const { bau, reihen } = ausCode(codeText);
    let oben = false;
    const zahl = Object.values(bau).filter((b) => b.typ !== "park").length, wertF = Object.values(bau).reduce((a, b) => a + BAU[b.typ].p * (1 + 0.5 * (b.s - 1)), 0);
    root.innerHTML = `<div class="im ansicht"><header class="im-kopf"><button class="im-zur" aria-label="Zurück">‹</button><b></b><span class="im-geld">${zahl} 🏠 · ${kurz(wertF)} e⁻</span></header>
      <div class="im-welt"><div class="im-scroll"></div><div class="im-zoom"><button class="im-ansicht-k" aria-label="Ansicht wechseln"></button><button data-z="1.25" aria-label="Hineinzoomen">＋</button><button data-z="0.8" aria-label="Herauszoomen">－</button></div><section class="im-sheet" hidden></section></div></div>`;
    root.querySelector(".im-kopf b").textContent = titel;
    const sc = root.querySelector(".im-scroll"), blatt = root.querySelector(".im-sheet"), flaeche = kartenFlaeche(sc);
    const zeichnen = () => { sc.innerHTML = oben ? karte2d(bau, reihen, false) : karte3d(bau, reihen, false); root.querySelector(".im-ansicht-k").innerHTML = oben ? "🏙️<small>3D</small>" : "🗺️<small>Oben</small>"; requestAnimationFrame(() => flaeche.anfang()); };
    zeichnen();
    root.querySelector(".im-ansicht-k").onclick = () => { oben = !oben; blatt.hidden = true; zeichnen(); };
    root.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => flaeche.setZoom(flaeche.zoom * +b.dataset.z)));
    sc.addEventListener("click", (e) => {
      const g = e.target.closest("[data-lot]"), s = sc.querySelector(".im-map"); s.querySelectorAll(".im-lot.sel").forEach((x) => x.classList.remove("sel"));
      if (!g) { blatt.hidden = true; return; }
      const id = g.dataset.lot, [x, y] = id.split(",").map(Number), b = bau[id]; g.classList.add("sel"); blatt.hidden = false;
      const B = b && BAU[b.typ], m = b ? grundMiete(bau, id) : 0;
      blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button><div class="im-skopf"><span class="im-ic gross">${B ? B.e : "🌱"}</span><div><small class="im-zone">${B ? "gebaut" : "freies Grundstück"}</small><h2></h2><p>${B ? B.n + (b.typ === "park" ? "" : ` · ${stockwerke(b)} Stockwerke · Stufe ${b.s}/${MAX_STUFE}`) : "Hier steht noch nichts."}</p></div></div>
        ${B && b.typ !== "park" ? `<div class="im-kv"><div><small>Miete</small><b>${fmt(m)}/min</b></div><div><small>Wert</small><b>${kurz(B.p * (1 + 0.5 * (b.s - 1)))}</b></div><div><small>Pro Stunde</small><b>${kurz(m * 60)}</b></div></div>` : ""}`;
      blatt.querySelector("h2").textContent = name(x, y);
      blatt.querySelector(".im-x").onclick = () => { blatt.hidden = true; g.classList.remove("sel"); };
    });
    root.querySelector(".im-zur").onclick = () => { flaeche.aus(); zurueck(); };
  }
  return { start, ansicht, code, wert, kasse, mieteSumme, anzahl, BAUTEN, _D: () => D };
})();
