// Mertz-Immo: Handy-App (handy.js öffnet sie mit Immo.start(root)).
// Eine ganze Stadt in isometrischer 3D-Ansicht (die Ecke jedes Hauses zeigt zu dir). Jedes Haus kann man kaufen:
// je höher, desto teurer; am Strand und auf den Inseln im Meer zahlt man extra, bekommt aber auch mehr Miete.
// Gekaufte Häuser spülen jede Minute Miete in ihre Kasse (höchstens 60 Minuten Miete, auch wenn das Spiel zu ist).
// Ausbauen bis Stufe 3 macht das Haus höher und die Miete größer. Der Immo-Index verändert alle Preise ein wenig.
// Ab und zu gibt es einen Boom: ein eigenes Haus bringt ein paar Minuten lang dreifache Miete.
// Gespeichert in localStorage „mertzlab-immo“.
window.Immo = (function () {
  const KEY = "mertzlab-immo", MIN = 60000, KASSE_MIN = 60, MAX_STUFE = 3;
  const BW = 14, BH = 12, TW = 64, TH = 32, FH = 8; // Kacheln in x und y, Kachelgröße, Stockwerkshöhe in Pixeln
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",") + " Mio" : n >= 1e4 ? Math.round(n / 1e3) + "k" : fmt(n));
  const nett = (n) => { const s = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / s) * s; };

  // ---------- Die Stadt (fest, für alle gleich) ----------
  function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const R = rng(1337);
  const INSELN = { "11,2": "Palmeninsel", "13,5": "Kokosinsel", "12,8": "Mertz-Insel", "11,11": "Möweninsel" };
  const STR_X = ["Lindenweg", "Hauptstraße", "Parkstraße"], STR_Y = ["Rosenweg", "Am Markt", "Bahnhofstraße", "Schillerstraße"];
  const TYP = {
    haus: { n: "Einfamilienhaus", e: "🏠" }, laden: { n: "Laden", e: "🛍️" }, block: { n: "Wohnblock", e: "🏢" }, hoch: { n: "Hochhaus", e: "🏬" },
    turm: { n: "Wolkenkratzer", e: "🏙️" }, bar: { n: "Strandbar", e: "🍹" }, villa: { n: "Strandvilla", e: "🏖️" }, hotel: { n: "Strandhotel", e: "🏨" }, insel: { n: "Inselvilla", e: "🏝️" }
  };
  const FARBEN = { haus: ["#f6e7c8", "#f2c9a0", "#e8f0f7", "#ffe1e1", "#dff3e4"], laden: ["#ffd166", "#ef476f", "#06d6a0", "#118ab2"], block: ["#e9c46a", "#f4a261", "#a8dadc", "#cdb4db", "#ffcad4"],
    hoch: ["#8ecae6", "#bde0fe", "#adb5bd", "#90be6d"], turm: ["#4361ee", "#3a86ff", "#5e60ce", "#2ec4b6"], bar: ["#ffb703"], villa: ["#ffffff", "#fdf0d5"], hotel: ["#ff8fab", "#ffafcc", "#cdb4db"], insel: ["#ffffff"] };
  const KACHEL = {}; // "x,y" -> art: wasser, strasse, promenade, gras, strand, insel
  const LOTS = [];
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
    const id = x + "," + y; let art;
    if (INSELN[id]) art = "insel"; else if (x >= 10) art = "wasser"; else if (x === 9) art = "strand"; else if (x === 8) art = "promenade";
    else art = x % 3 === 2 || y % 3 === 2 ? "strasse" : "gras";
    KACHEL[id] = art;
    if (art === "strasse" || art === "wasser" || art === "promenade") continue;
    const d = Math.hypot(x - 3.5, y - 5), r = R();
    let typ, st;
    if (art === "insel") { typ = "insel"; st = 2; }
    else if (art === "strand") { typ = r < 0.3 ? "bar" : r < 0.72 ? "villa" : "hotel"; st = typ === "bar" ? 1 : typ === "villa" ? 2 : 5 + Math.floor(R() * 5); }
    else if (d < 2.3) { typ = "turm"; st = 18 + Math.floor(R() * 14); }
    else if (d < 3.9) { typ = "hoch"; st = 9 + Math.floor(R() * 8); }
    else if (d < 5.6) { typ = r < 0.16 ? "laden" : "block"; st = typ === "laden" ? 1 : 3 + Math.floor(R() * 5); }
    else { typ = r < 0.2 ? "laden" : "haus"; st = typ === "laden" ? 1 : 1 + Math.floor(R() * 2); }
    const basis = { haus: 700 + st * 450, laden: 500 + R() * 900, block: st * 4200, hoch: st * 15000, turm: st * 62000, bar: 2500, villa: 60000, hotel: st * 32000, insel: 1500000 + R() * 3500000 }[typ];
    const p = nett(basis * (0.85 + R() * 0.3)), lux = art === "strand" || art === "insel";
    const m = Math.max(4, Math.round(p / (lux ? 48 + R() * 8 : 58 + R() * 14)));
    const name = art === "insel" ? INSELN[id] : art === "strand" ? `Strandpromenade ${y + 1}` : `${x % 3 === 0 ? STR_X[Math.floor(x / 3)] : STR_Y[Math.floor(y / 3)]} ${y * 3 + x + 1}`;
    LOTS.push({ id, x, y, typ, st, p, m, art, name, f: FARBEN[typ][Math.floor(R() * FARBEN[typ].length)], baum: typ === "haus" && R() < 0.6 });
  }
  const LOT = Object.fromEntries(LOTS.map((l) => [l.id, l]));

  // ---------- Spielstand ----------
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || typeof D.hab !== "object") D = { hab: {}, idx: 1, idxT: Date.now(), verlauf: [1], boom: null, boomT: Date.now() + 5 * MIN, summe: 0 };
    // alte Version (8 feste Häuser): jedes alte Haus wird zu einem Haus mit ähnlichem Preis in der neuen Stadt
    const alt = Object.keys(D.hab).filter((k) => !LOT[k]);
    if (alt.length) {
      const neu = {};
      Object.keys(D.hab).filter((k) => LOT[k]).forEach((k) => (neu[k] = D.hab[k]));
      alt.sort((a, b) => (D.hab[b].inv || 0) - (D.hab[a].inv || 0)).forEach((k) => {
        const o = D.hab[k], frei = LOTS.filter((l) => !neu[l.id]).sort((a, b) => Math.abs(a.p - o.inv) - Math.abs(b.p - o.inv))[0];
        if (frei) neu[frei.id] = { s: 1, k: o.k || 0, t: Date.now(), inv: Math.max(o.inv || 0, frei.p) };
      });
      D.hab = neu; D.boom = null;
    }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("immo")); };
  load();
  addEventListener("storage", (e) => { if (e.key === KEY) { load(); dispatchEvent(new Event("immo")); } });
  const faktor = (s) => 1 + 0.5 * (s - 1);
  const boomAn = (id) => D.boom && D.boom.id === id && Date.now() < D.boom.bis;
  const miete = (id) => { const x = D.hab[id]; return x ? LOT[id].m * faktor(x.s) * (boomAn(id) ? 3 : 1) : 0; };
  const mieteSumme = () => Object.keys(D.hab).reduce((a, id) => a + miete(id), 0);
  const kasseMax = (id) => LOT[id].m * faktor(D.hab[id].s) * KASSE_MIN;
  const kaufPreis = (id) => nett(LOT[id].p * D.idx);
  const ausbauPreis = (id) => nett(LOT[id].p * 0.5 * D.hab[id].s * D.idx);
  const verkaufPreis = (id) => { const x = D.hab[id]; return x ? Math.round(x.inv * 0.75 * D.idx) : 0; };
  const wert = () => Object.keys(D.hab).reduce((a, id) => a + verkaufPreis(id), 0);
  const kasse = () => Object.keys(D.hab).reduce((a, id) => a + Math.floor(D.hab[id].k), 0);
  const stockwerke = (l) => { const s = D.hab[l.id] ? D.hab[l.id].s : 1; return l.st + (s - 1) * ({ turm: 4, hoch: 3, block: 2, hotel: 2, haus: 1, villa: 1, insel: 1 }[l.typ] || 0); };

  function tick() {
    const jetzt = Date.now();
    Object.keys(D.hab).forEach((id) => {
      const x = D.hab[id], dt = Math.min(jetzt - x.t, 12 * 60 * MIN) / MIN;
      if (dt <= 0) return;
      x.k = Math.min(kasseMax(id) * (boomAn(id) ? 3 : 1), x.k + miete(id) * dt); x.t = jetzt;
    });
    let n = Math.min(60, Math.floor((jetzt - D.idxT) / MIN));
    if (n > 0) {
      while (n--) { D.idx = Math.max(0.7, Math.min(1.45, D.idx + (1 - D.idx) * 0.08 + (Math.random() - 0.5) * 0.06)); D.verlauf.push(Math.round(D.idx * 1000) / 1000); }
      D.verlauf = D.verlauf.slice(-60); D.idxT = jetzt - ((jetzt - D.idxT) % MIN);
    }
    const ids = Object.keys(D.hab);
    if (ids.length && jetzt > D.boomT) { D.boom = { id: ids[Math.floor(Math.random() * ids.length)], bis: jetzt + 3 * MIN }; D.boomT = jetzt + (6 + Math.random() * 8) * MIN; }
    save();
  }
  setInterval(tick, 2000); setTimeout(tick, 300);

  function kaufen(id) { if (D.hab[id] || !LOT[id]) return false; const p = kaufPreis(id); if (!Wallet.sub(p, "Immo: " + LOT[id].name)) return false; D.hab[id] = { s: 1, k: 0, t: Date.now(), inv: p }; save(); return true; }
  function ausbauen(id) { const x = D.hab[id]; if (!x || x.s >= MAX_STUFE) return false; const p = ausbauPreis(id); if (!Wallet.sub(p, `Immo: ${LOT[id].name} ausgebaut`)) return false; x.s++; x.inv += p; save(); return true; }
  function verkaufen(id) { const x = D.hab[id]; if (!x) return 0; const p = verkaufPreis(id) + Math.floor(x.k); delete D.hab[id]; save(); Wallet.add(p, "Immo: " + LOT[id].name + " verkauft"); return p; }
  function einsammeln(id) {
    let s = 0; (id ? [id] : Object.keys(D.hab)).forEach((i) => { const x = D.hab[i]; if (!x) return; const n = Math.floor(x.k); x.k -= n; s += n; });
    if (s > 0) { D.summe += s; save(); Wallet.add(s, "Immo: Miete eingesammelt"); }
    return s;
  }

  // ---------- Isometrisch zeichnen ----------
  const OX = BH * TW / 2 + 40, OY = 330, MAPW = (BW + BH) * TW / 2 + 80, MAPH = OY + (BW + BH) * TH / 2 + 40;
  const sx = (x, y) => OX + (x - y) * TW / 2, sy = (x, y) => OY + (x + y) * TH / 2;
  const P = (pts) => pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  function hell(hex, f) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; const m = (c) => Math.round(f > 1 ? c + (255 - c) * (f - 1) : c * f); return `rgb(${m(r)},${m(g)},${m(b)})`; }
  // Fußpunkte einer Kachel (f = Anteil der Kachel)
  const fuss = (x, y, f) => { const cx = sx(x, y), cy = sy(x, y) + TH / 2, a = f * TW / 2, b = f * TH / 2; return { cx, cy, T: [cx, cy - b], Rt: [cx + a, cy], B: [cx, cy + b], L: [cx - a, cy] }; };
  const hoch = (p, h) => [p[0], p[1] - h];
  // Quader mit Fenstern: Ecke B zeigt zum Betrachter
  function quader(F, h, farbe, o) {
    o = o || {};
    const { L, B, Rt, T } = F, L2 = hoch(L, h), B2 = hoch(B, h), R2 = hoch(Rt, h), T2 = hoch(T, h);
    let s = `<polygon points="${P([L, B, B2, L2])}" fill="${hell(farbe, 0.78)}"/>${o.fenster ? `<polygon points="${P([L, B, B2, L2])}" fill="url(#im-fl${o.fenster})"/>` : ""}
      <polygon points="${P([B, Rt, R2, B2])}" fill="${hell(farbe, 0.92)}"/>${o.fenster ? `<polygon points="${P([B, Rt, R2, B2])}" fill="url(#im-fr${o.fenster})"/>` : ""}`;
    if (!o.ohneDach) s += `<polygon points="${P([T2, R2, B2, L2])}" fill="${hell(farbe, 1.12)}"/>`;
    s += `<polyline points="${P([L2, L, B, Rt, R2])}" class="im-kante"/><polyline points="${P([L2, T2, R2, B2, L2])}" class="im-kante"/><path d="M${B2[0]} ${B2[1]} V${B[1]}" class="im-kante"/>`;
    return s;
  }
  function palme(px, py, z) {
    z = z || 1;
    return `<g class="im-palme"><path d="M${px} ${py} q${3 * z} ${-10 * z} ${1 * z} ${-22 * z}" stroke="#8b5a2b" stroke-width="${2.6 * z}" fill="none" stroke-linecap="round"/>
      ${[[-12, -2], [12, -3], [-8, 6], [9, 6], [0, -9]].map(([dx, dy]) => `<path d="M${px + z} ${py - 22 * z} q${dx * z * 0.5} ${(dy - 6) * z} ${dx * z} ${dy * z}" stroke="#2e9e4f" stroke-width="${3.2 * z}" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  }
  const baum = (px, py) => `<g><path d="M${px} ${py} v-7" stroke="#7a4e2d" stroke-width="2"/><circle cx="${px}" cy="${py - 12}" r="7" fill="#3fa34d" stroke="#2a6e33" stroke-width="1"/><circle cx="${px - 3}" cy="${py - 14}" r="2.5" fill="#6cc36f"/></g>`;
  function gebaeude(l) {
    const own = !!D.hab[l.id], n = stockwerke(l), x = l.x, y = l.y;
    let s = "", top = 0;
    if (l.typ === "haus") {
      const F = fuss(x, y, 0.62), h = n * FH + 4; s += quader(F, h, l.f, { fenster: "k", ohneDach: true });
      const ap = [F.cx, F.cy - h - 15], L2 = hoch(F.L, h), B2 = hoch(F.B, h), R2 = hoch(F.Rt, h);
      s += `<polygon points="${P([L2, B2, ap])}" fill="#c8553d"/><polygon points="${P([B2, R2, ap])}" fill="#e07a5f"/><polyline points="${P([L2, ap, R2])}" class="im-kante"/><path d="M${B2[0]} ${B2[1]} L${ap[0]} ${ap[1]}" class="im-kante"/>`;
      s += `<polygon points="${P([[F.B[0] + 5, F.B[1] - 2.5], [F.B[0] + 11, F.B[1] - 5.5], [F.B[0] + 11, F.B[1] - 15.5], [F.B[0] + 5, F.B[1] - 12.5]])}" fill="#7a4e2d"/>`;
      if (l.baum) s = baum(F.L[0] - 4, F.L[1] + 8) + s;
      top = h + 15;
    } else if (l.typ === "laden") {
      const F = fuss(x, y, 0.72), h = 18; s += quader(F, h, "#f8f9fa", { fenster: "g" });
      const st = (p, q) => `<polygon points="${P([hoch(p, h - 2), hoch(q, h - 2), hoch(q, h - 8), hoch(p, h - 8)])}" fill="${l.f}"/>`;
      s += st(F.L, F.B) + st(F.B, F.Rt); top = h;
    } else if (l.typ === "turm") {
      const F = fuss(x, y, 0.6), h = n * FH; s += quader(F, h, l.f, { fenster: "b" });
      const F2 = fuss(x, y, 0.36), G = { L: hoch(F2.L, h), B: hoch(F2.B, h), Rt: hoch(F2.Rt, h), T: hoch(F2.T, h) };
      s += quader(G, 12, l.f, { fenster: "b" }) + `<path d="M${F.cx} ${F.cy - h - 12} v-24" stroke="#334155" stroke-width="2"/><circle cx="${F.cx}" cy="${F.cy - h - 37}" r="2.6" fill="#ff4d6d" class="im-blink"/>`;
      top = h + 38;
    } else if (l.typ === "hoch" || l.typ === "block" || l.typ === "hotel") {
      const F = fuss(x, y, l.typ === "block" ? 0.74 : 0.66), h = n * FH + 2; s += quader(F, h, l.f, { fenster: l.typ === "block" ? "k" : "b" });
      if (l.typ === "hoch") { const G = fuss(x, y, 0.28); s += quader({ L: hoch(G.L, h), B: hoch(G.B, h), Rt: hoch(G.Rt, h), T: hoch(G.T, h) }, 7, "#94a3b8"); }
      if (l.typ === "hotel") s += `<text x="${F.cx}" y="${F.cy - h - 4}" text-anchor="middle" font-size="9" font-weight="900" fill="#ffd54a" stroke="#1f2937" stroke-width=".6">★★★★</text>` + palme(F.L[0] - 4, F.L[1] + 10, 0.8);
      top = h + 10;
    } else {
      const F = fuss(x, y, l.typ === "bar" ? 0.5 : 0.6), h = l.typ === "bar" ? 12 : n * FH + 3; s += quader(F, h, l.f, { fenster: "g" });
      if (l.typ === "bar") s += `<polygon points="${P([hoch(F.L, h + 2), hoch(F.B, h + 2), [F.cx, F.cy - h - 16]])}" fill="#e9c46a"/><polygon points="${P([hoch(F.B, h + 2), hoch(F.Rt, h + 2), [F.cx, F.cy - h - 16]])}" fill="#f4d58d"/>`;
      else { const G = fuss(x, y, 0.32); s += `<polygon points="${P([hoch(G.T, h), hoch(G.Rt, h), hoch(G.B, h), hoch(G.L, h)])}" fill="#4cc9f0" class="im-pool"/>`; }
      s += palme(F.Rt[0] + 2, F.Rt[1] + 6, 0.9) + (l.typ === "insel" ? palme(F.L[0] - 2, F.L[1] + 4, 1.1) : "");
      top = h + 18;
    }
    const F = fuss(x, y, 1);
    return { svg: `<g class="im-lot ${own ? "own" : ""}" data-lot="${l.id}"><polygon points="${P([F.T, F.Rt, F.B, F.L])}" class="im-treffer"/>${s}${own ? `<g class="im-flagge"><path d="M${F.cx} ${F.cy - top - 4} v-16" stroke="#1f2937" stroke-width="1.6"/><path d="M${F.cx} ${F.cy - top - 20} l12 4 l-12 4z" fill="#22c55e" stroke="#1f2937" stroke-width="1"/></g>` : ""}</g>`, top };
  }
  function boden(x, y, art) {
    const F = fuss(x, y, 1), pts = P([F.T, F.Rt, F.B, F.L]);
    const farbe = { gras: "#8fd16a", strasse: "#5a6170", promenade: "#e7d7b4", strand: "#f4d58d", insel: "#f4d58d", wasser: "#3aa6f0" }[art];
    let s = `<polygon points="${pts}" fill="${farbe}" class="im-k-${art}"/>`;
    if (art === "strasse") {
      const hor = y % 3 === 2, ver = x % 3 === 2;
      if (hor && !ver) s += `<path d="M${(F.L[0] + F.T[0]) / 2} ${(F.L[1] + F.T[1]) / 2} L${(F.B[0] + F.Rt[0]) / 2} ${(F.B[1] + F.Rt[1]) / 2}" stroke="#f1f5f9" stroke-width="1.2" stroke-dasharray="5 5"/>`;
      if (ver && !hor) s += `<path d="M${(F.T[0] + F.Rt[0]) / 2} ${(F.T[1] + F.Rt[1]) / 2} L${(F.L[0] + F.B[0]) / 2} ${(F.L[1] + F.B[1]) / 2}" stroke="#f1f5f9" stroke-width="1.2" stroke-dasharray="5 5"/>`;
    }
    if (art === "insel") { const G = fuss(x, y, 1.3); s = `<polygon points="${P([G.T, G.Rt, G.B, G.L])}" fill="#7fd0ff"/>` + s; }
    if (art === "wasser" && (x * 7 + y * 3) % 5 === 0) s += `<path d="M${F.cx - 10} ${F.cy} q5 -3 10 0 q5 3 10 0" stroke="#bfe6ff" stroke-width="1.4" fill="none" class="im-welle"/>`;
    return s;
  }
  const nacht = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };
  const reihe = () => LOTS.slice().sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);
  function karte() {
    let w = "", g = "";
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const art = KACHEL[x + "," + y]; if (art === "wasser") w += boden(x, y, art); else g += boden(x, y, art); }
    // Erdsockel an den vorderen Kanten des Festlands
    const a = fuss(0, 0, 1), b = fuss(0, BH - 1, 1), c = fuss(9, BH - 1, 1), T = 16;
    const sockel = `<polygon points="${P([a.L, b.L, hoch(b.L, -T), hoch(a.L, -T)])}" fill="#7a5a40"/><polygon points="${P([b.L, b.B, c.B, hoch(c.B, -T), hoch(b.B, -T), hoch(b.L, -T)])}" fill="#946f50"/>`;
    const a9 = fuss(9, 0, 1), b9 = fuss(9, BH - 1, 1);
    return `<svg class="im-map ${nacht() ? "nacht" : ""}" viewBox="0 0 ${MAPW} ${MAPH}" width="${MAPW}" height="${MAPH}" role="img" aria-label="Stadtkarte">
      <defs>${["k", "b", "g"].map((t) => { const wd = t === "b" ? 6 : 9, hh = t === "b" ? 8 : 9, r = `<rect x="${wd * 0.25}" y="${hh * 0.28}" width="${wd * 0.5}" height="${hh * 0.45}" class="im-fen"/>`; return `<pattern id="im-fl${t}" width="${wd}" height="${hh}" patternUnits="userSpaceOnUse" patternTransform="skewY(26.565)">${r}</pattern><pattern id="im-fr${t}" width="${wd}" height="${hh}" patternUnits="userSpaceOnUse" patternTransform="skewY(-26.565)">${r}</pattern>`; }).join("")}</defs>
      <g class="im-wasser">${w}</g>${sockel}<g class="im-boden">${g}</g><path d="M${a9.Rt[0]} ${a9.Rt[1]} L${b9.Rt[0]} ${b9.Rt[1]}" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round" class="im-gischt"/>
      <g class="im-gebaeude">${reihe().map((l) => gebaeude(l).svg).join("")}</g><g class="im-blasen"></g></svg>`;
  }
  function blasen() { // Geld über den eigenen Häusern
    return Object.keys(D.hab).map((id) => {
      const l = LOT[id], k = Math.floor(D.hab[id].k), { top } = gebaeude(l), F = fuss(l.x, l.y, 1), boom = boomAn(id);
      if (k < 1 && !boom) return "";
      const t = (boom ? "🔥 " : "") + kurz(k), w = 12 + t.length * 6.4;
      return `<g class="im-blase ${boom ? "boom" : ""}" data-lot="${id}" transform="translate(${F.cx} ${F.cy - top - 32})"><rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="9"/><text y="4.2" text-anchor="middle">${t}</text></g>`;
    }).join("");
  }

  // ---------- App ----------
  function start(root) {
    const ich = String(Math.random()); root.dataset.immo = ich;
    let sel = null, sheet = null, zoom = 1, sicher = null, sichT = 0;
    root.innerHTML = `<div class="im"><header class="im-kopf"><b>Mertz<span>Immo</span></b><span class="im-geld"></span></header>
      <div class="im-welt"><div class="im-scroll">${karte()}</div>
        <div class="im-hud"><button class="im-kasse-k"><small>Mietkasse</small><b></b><span></span></button><div class="im-hud-r"><button class="im-idx-k" aria-label="Immo-Index"></button><button class="im-liste-k" aria-label="Meine Häuser">📋</button></div></div>
        <div class="im-zoom"><button data-z="1.25" aria-label="Hineinzoomen">＋</button><button data-z="0.8" aria-label="Herauszoomen">－</button></div>
        <div class="im-boom" hidden></div>
        <section class="im-sheet" hidden aria-live="polite"></section></div></div>`;
    const $ = (q) => root.querySelector(q), sc = $(".im-scroll"), svg = $(".im-map"), blatt = $(".im-sheet");
    // ---------- Zoomen und Verschieben ----------
    const zMin = () => Math.max(0.3, (sc.clientWidth / MAPW) * 0.98);
    function setZoom(z, mx, my) {
      const alt = zoom, nz = Math.max(zMin(), Math.min(2.6, z));
      const ax = mx ?? sc.clientWidth / 2, ay = my ?? sc.clientHeight / 2, wx = (sc.scrollLeft + ax) / alt, wy = (sc.scrollTop + ay) / alt;
      zoom = nz; svg.setAttribute("width", MAPW * nz); svg.setAttribute("height", MAPH * nz);
      sc.scrollLeft = wx * nz - ax; sc.scrollTop = wy * nz - ay;
    }
    function zuKachel(x, y, glatt) { const F = fuss(x, y, 1); sc.scrollTo({ left: F.cx * zoom - sc.clientWidth / 2, top: (F.cy - 70) * zoom - sc.clientHeight * 0.38, behavior: glatt ? "smooth" : "auto" }); }
    requestAnimationFrame(() => { setZoom(Math.min(1.35, Math.max((sc.clientWidth / MAPW) * 1.5, 0.75))); zuKachel(5, 6); });
    root.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => setZoom(zoom * +b.dataset.z)));
    let pinch = null, frei = false;
    sc.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { const [a, b] = e.touches, r = sc.getBoundingClientRect(); pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom, mx: (a.clientX + b.clientX) / 2 - r.left, my: (a.clientY + b.clientY) / 2 - r.top }; } }, { passive: true });
    sc.addEventListener("touchmove", (e) => { if (pinch && e.touches.length === 2) { e.preventDefault(); const [a, b] = e.touches; setZoom(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, pinch.mx, pinch.my); } }, { passive: false });
    sc.addEventListener("touchend", (e) => { if (e.touches.length < 2) pinch = null; });
    sc.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = sc.getBoundingClientRect(); setZoom(zoom * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    // Maus: Karte mit gedrückter Taste ziehen
    let zieh = null, gezogen = false;
    sc.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; zieh = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop }; gezogen = false; });
    const zMove = (e) => { if (!zieh) return; const dx = e.clientX - zieh.x, dy = e.clientY - zieh.y; if (Math.abs(dx) + Math.abs(dy) > 6) gezogen = true; if (gezogen) { sc.scrollLeft = zieh.l - dx; sc.scrollTop = zieh.t - dy; } };
    const zUp = () => { zieh = null; };
    addEventListener("pointermove", zMove); addEventListener("pointerup", zUp);
    void frei;
    // ---------- Antippen ----------
    sc.addEventListener("click", (e) => {
      if (gezogen) { gezogen = false; return; }
      const g = e.target.closest("[data-lot]");
      if (!g) { if (sheet) { sel = null; sheet = null; markieren(); panel(); } return; }
      waehle(g.dataset.lot);
    });
    function waehle(id, hin) { sel = id; sheet = "lot"; markieren(); panel(); if (hin) zuKachel(LOT[id].x, LOT[id].y, true); }
    function markieren() { svg.querySelectorAll(".im-lot.sel").forEach((g) => g.classList.remove("sel")); if (sel) { const g = svg.querySelector(`.im-lot[data-lot="${sel}"]`); if (g) g.classList.add("sel"); } }
    function neuZeichnen() { svg.querySelector(".im-gebaeude").innerHTML = reihe().map((l) => gebaeude(l).svg).join(""); markieren(); hud(); }
    // ---------- Anzeige oben ----------
    function hud() {
      $(".im-geld").textContent = fmt(Wallet.e()) + " e⁻";
      const k = kasse(), ms = mieteSumme(), hat = Object.keys(D.hab).length;
      $(".im-kasse-k b").textContent = fmt(k) + " e⁻"; $(".im-kasse-k span").textContent = hat ? `+${fmt(ms)}/min · ${k >= 1 ? "Einsammeln" : "sammelt…"}` : "Tipp auf ein Haus zum Kaufen";
      $(".im-kasse-k").classList.toggle("voll", k >= 1);
      $(".im-idx-k").innerHTML = `<small>Markt</small><b class="${D.idx >= 1 ? "plus" : "minus"}">${Math.round(D.idx * 100)}</b>`;
      svg.querySelector(".im-blasen").innerHTML = blasen();
      const b = D.boom && Date.now() < D.boom.bis && D.hab[D.boom.id] ? D.boom : null, bo = $(".im-boom");
      bo.hidden = !b; if (b) bo.innerHTML = `🔥 <b>BOOM!</b> ${LOT[b.id].name}: dreifache Miete · ${Math.ceil((b.bis - Date.now()) / 1000)} s`;
    }
    // ---------- Blatt unten ----------
    function panel() {
      if (!sheet) { blatt.hidden = true; blatt.innerHTML = ""; return; }
      blatt.hidden = false; const e = Wallet.e(), alt = blatt.querySelector(".im-liste"), sct = alt ? alt.scrollTop : 0;
      if (sheet === "liste") {
        const ids = Object.keys(D.hab).sort((a, b) => miete(b) - miete(a));
        blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button><h3>Meine Häuser <small>${ids.length}/${LOTS.length} · Wert ${fmt(wert())} e⁻</small></h3>
          ${ids.length ? `<div class="im-liste">${ids.map((id) => { const l = LOT[id], x = D.hab[id]; return `<button class="im-zeile" data-geh="${id}"><span class="im-ic">${TYP[l.typ].e}</span><span><b>${l.name}</b><small>${TYP[l.typ].n} · Stufe ${x.s} · ${fmt(miete(id))} e⁻/min${boomAn(id) ? " 🔥" : ""}</small><i class="im-bar"><i style="width:${Math.min(100, (x.k / kasseMax(id)) * 100)}%"></i></i></span><b class="im-r">${fmt(Math.floor(x.k))}</b></button>`; }).join("")}</div>` : `<p class="im-hinweis">Du hast noch keine Häuser. Tipp in der Stadt auf ein Haus, um es zu kaufen. Am Strand und auf den Inseln gibt es die teuersten!</p>`}
          <section class="im-index"><div><small>Immo-Index</small><b class="${D.idx >= 1 ? "plus" : "minus"}">${Math.round(D.idx * 100)}</b><span>${D.idx > 1.08 ? "Teuer – gut zum Verkaufen" : D.idx < 0.92 ? "Billig – gut zum Kaufen" : "Normaler Markt"}</span></div>${idxChart()}</section>`;
        const li = blatt.querySelector(".im-liste"); if (li) li.scrollTop = sct;
      } else {
        const l = LOT[sel], x = D.hab[sel], T = TYP[l.typ], zone = l.art === "insel" ? "🏝️ Insel" : l.art === "strand" ? "🏖️ Strand" : "🏙️ Stadt", sw = stockwerke(l);
        let kn;
        if (!x) { const pr = kaufPreis(sel); kn = `<button class="im-kauf" data-kauf ${e < pr ? "disabled" : ""}><b>Kaufen · ${fmt(pr)} e⁻</b><small>${e < pr ? `Dir fehlen ${fmt(pr - e)} e⁻` : `zahlt sich nach ${Math.round(pr / l.m)} Minuten aus`}</small></button>`; }
        else {
          const ap = x.s < MAX_STUFE ? ausbauPreis(sel) : 0, k = Math.floor(x.k), vs = sicher === sel && Date.now() < sichT;
          kn = `<button class="im-ein" data-ein ${k < 1 ? "disabled" : ""}><b>💰 ${fmt(k)} e⁻ einsammeln</b><small>Kasse ${fmt(k)} / ${fmt(kasseMax(sel))}</small></button>
            <div class="im-dk">${x.s < MAX_STUFE ? `<button class="im-aus" data-aus ${e < ap ? "disabled" : ""}><b>⬆ Ausbauen</b><small>${fmt(ap)} e⁻ → ${fmt(l.m * faktor(x.s + 1))}/min</small></button>` : `<p class="im-max">⭐ Voll ausgebaut</p>`}
            <button class="im-ver ${vs ? "sicher" : ""}" data-ver><b>${vs ? "Wirklich?" : "Verkaufen"}</b><small>${fmt(verkaufPreis(sel) + Math.floor(x.k))} e⁻</small></button></div>`;
        }
        blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button>
          <div class="im-skopf"><span class="im-ic gross">${T.e}</span><div><small class="im-zone ${l.art}">${zone}${x ? " · gehört dir" : " · zu verkaufen"}</small><h2>${l.name}</h2><p>${T.n} · ${sw} ${sw === 1 ? "Stockwerk" : "Stockwerke"}${x ? ` · Stufe ${x.s}/${MAX_STUFE}` : ""}</p></div></div>
          <div class="im-kv"><div><small>Miete</small><b>${fmt(x ? miete(sel) : l.m)}/min</b></div><div><small>${x ? "Investiert" : "Preis"}</small><b>${kurz(x ? x.inv : kaufPreis(sel))}</b></div><div><small>Pro Stunde</small><b>${kurz((x ? miete(sel) : l.m) * 60)}</b></div></div>${kn}`;
      }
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
    const knall = () => { const g = svg.querySelector(`.im-lot[data-lot="${sel}"]`); if (g) g.classList.add("neu"); };
    function binden() {
      const q = (s) => blatt.querySelector(s);
      if (q(".im-x")) q(".im-x").onclick = () => { sel = null; sheet = null; markieren(); panel(); };
      blatt.querySelectorAll("[data-geh]").forEach((b) => (b.onclick = () => waehle(b.dataset.geh, true)));
      if (q("[data-kauf]")) q("[data-kauf]").onclick = () => { if (kaufen(sel)) { ton(2); neuZeichnen(); knall(); panel(); } };
      if (q("[data-aus]")) q("[data-aus]").onclick = () => { if (ausbauen(sel)) { ton(1); neuZeichnen(); knall(); panel(); } };
      if (q("[data-ein]")) q("[data-ein]").onclick = () => { const n = einsammeln(sel); if (n) { ton(1); hud(); panel(); fliegen(n); } };
      if (q("[data-ver]")) q("[data-ver]").onclick = () => {
        if (sicher !== sel || Date.now() >= sichT) { sicher = sel; sichT = Date.now() + 3000; panel(); return; }
        sicher = null; const n = verkaufen(sel); sheet = null; sel = null; neuZeichnen(); panel(); fliegen(n);
      };
    }
    $(".im-kasse-k").onclick = () => { const n = einsammeln(); if (n) { ton(1); hud(); if (sheet) panel(); fliegen(n); } else if (!Object.keys(D.hab).length) { sel = null; markieren(); sheet = "liste"; panel(); } };
    $(".im-liste-k").onclick = () => { sel = null; markieren(); sheet = sheet === "liste" ? null : "liste"; panel(); };
    $(".im-idx-k").onclick = () => { sel = null; markieren(); sheet = "liste"; panel(); const i = $(".im-index"); if (i) i.scrollIntoView({ block: "nearest" }); };
    hud();
    // ---------- Aktualisieren ----------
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
    function aus() { removeEventListener("immo", neu); removeEventListener("elektronen", neu); removeEventListener("pointermove", zMove); removeEventListener("pointerup", zUp); }
    addEventListener("immo", neu); addEventListener("elektronen", neu);
  }
  // Fremde Stadt nur ansehen (Online-App): st = "x,y:stufe;…", zurueck() schließt die Ansicht
  function ansicht(root, st, titel, zurueck) {
    const fremd = {};
    String(st || "").split(";").forEach((s) => { const m = /^(\d{1,2},\d{1,2}):([1-3])$/.exec(s); if (m && LOT[m[1]]) fremd[m[1]] = { s: +m[2], k: 0, t: 0, inv: LOT[m[1]].p }; });
    const altH = D.hab, altB = D.boom; let svgText, wertF = 0;
    D.hab = fremd; D.boom = null;
    try { svgText = karte(); wertF = Object.keys(fremd).reduce((a, id) => a + LOT[id].p, 0); } finally { D.hab = altH; D.boom = altB; }
    root.innerHTML = `<div class="im ansicht"><header class="im-kopf"><button class="im-zur" aria-label="Zurück">‹</button><b></b><span class="im-geld">${Object.keys(fremd).length} 🏠 · ${kurz(wertF)} e⁻</span></header>
      <div class="im-welt"><div class="im-scroll">${svgText}</div><div class="im-zoom"><button data-z="1.25" aria-label="Hineinzoomen">＋</button><button data-z="0.8" aria-label="Herauszoomen">－</button></div><section class="im-sheet" hidden></section></div></div>`;
    root.querySelector(".im-kopf b").textContent = titel;
    const sc = root.querySelector(".im-scroll"), svg = root.querySelector(".im-map"), blatt = root.querySelector(".im-sheet");
    let zoom = 1;
    const setZoom = (z, mx, my) => { const alt = zoom, nz = Math.max(Math.max(0.3, (sc.clientWidth / MAPW) * 0.98), Math.min(2.6, z)), ax = mx ?? sc.clientWidth / 2, ay = my ?? sc.clientHeight / 2, wx = (sc.scrollLeft + ax) / alt, wy = (sc.scrollTop + ay) / alt; zoom = nz; svg.setAttribute("width", MAPW * nz); svg.setAttribute("height", MAPH * nz); sc.scrollLeft = wx * nz - ax; sc.scrollTop = wy * nz - ay; };
    requestAnimationFrame(() => { setZoom(Math.min(1.35, Math.max((sc.clientWidth / MAPW) * 1.5, 0.75))); const F = fuss(5, 6, 1); sc.scrollLeft = F.cx * zoom - sc.clientWidth / 2; sc.scrollTop = (F.cy - 70) * zoom - sc.clientHeight * 0.38; });
    root.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => setZoom(zoom * +b.dataset.z)));
    let pinch = null;
    sc.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { const [a, b] = e.touches, r = sc.getBoundingClientRect(); pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom, mx: (a.clientX + b.clientX) / 2 - r.left, my: (a.clientY + b.clientY) / 2 - r.top }; } }, { passive: true });
    sc.addEventListener("touchmove", (e) => { if (pinch && e.touches.length === 2) { e.preventDefault(); const [a, b] = e.touches; setZoom(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, pinch.mx, pinch.my); } }, { passive: false });
    sc.addEventListener("touchend", (e) => { if (e.touches.length < 2) pinch = null; });
    sc.addEventListener("click", (e) => {
      const g = e.target.closest("[data-lot]"); svg.querySelectorAll(".im-lot.sel").forEach((x) => x.classList.remove("sel"));
      if (!g) { blatt.hidden = true; return; }
      const l = LOT[g.dataset.lot], x = fremd[l.id], T = TYP[l.typ]; g.classList.add("sel"); blatt.hidden = false;
      blatt.innerHTML = `<button class="im-x" aria-label="Schließen">✕</button><div class="im-skopf"><span class="im-ic gross">${T.e}</span><div><small class="im-zone ${l.art}">${x ? "gehört diesem Spieler" : "gehört niemandem"}</small><h2></h2><p>${T.n}${x ? ` · Stufe ${x.s}/${MAX_STUFE}` : ""}</p></div></div>
        <div class="im-kv"><div><small>Miete</small><b>${fmt(l.m * (x ? faktor(x.s) : 1))}/min</b></div><div><small>Preis</small><b>${kurz(l.p)}</b></div><div><small>Pro Stunde</small><b>${kurz(l.m * (x ? faktor(x.s) : 1) * 60)}</b></div></div>`;
      blatt.querySelector("h2").textContent = l.name;
      blatt.querySelector(".im-x").onclick = () => { blatt.hidden = true; g.classList.remove("sel"); };
    });
    root.querySelector(".im-zur").onclick = zurueck;
  }
  return { start, ansicht, wert, kasse, mieteSumme, LOTS, _D: () => D };
})();
