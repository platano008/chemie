// e⁻Cash: Konto für die Elektronen (wallet.js) und eine erfundene Börse – im Stil moderner Banking-Apps.
// Boerse: Kurse springen alle 1,5 Sekunden (kräftige Ausschläge). Der Grundpreis jeder Aktie steigt langsam (Trend),
// die Kurse pendeln um ihn herum – wer länger hält, gewinnt also im Schnitt.
// Alles Spielgeld. Die Firmen sind ausgedacht.
window.Boerse = (function () {
  const KEY = "mertzlab-boerse", N = 240, TAKT = 1500;
  const AKTIEN = [
    { s: "MRZ", n: "Mertz AG", p: 100, mu: 0.0004, sig: 0.022, f: "#e07a2b" },
    { s: "CUO", n: "Kupferoxid Corp", p: 40, mu: 0.0005, sig: 0.032, f: "#b8622c" },
    { s: "ETL", n: "Ethanal Energy", p: 60, mu: 0.0006, sig: 0.04, f: "#2fbf6b" },
    { s: "ACE", n: "Aceton Inc", p: 25, mu: 0.0007, sig: 0.055, f: "#9b6bff" },
    { s: "DACH", n: "Grundschul-Dachdecker", p: 12, mu: 0.0009, sig: 0.075, f: "#c0392b" },
    { s: "LAB", n: "Laborbedarf GmbH", p: 85, mu: 0.0004, sig: 0.02, f: "#3d8bff" },
    { s: "H2O", n: "Wasserwerk H₂O", p: 30, mu: 0.0003, sig: 0.015, f: "#25c6f4" },
    { s: "BNZ", n: "Benzol Motors", p: 140, mu: 0.0005, sig: 0.03, f: "#5b6575" },
    { s: "FLM", n: "Bunsen Flammen AG", p: 18, mu: 0.0008, sig: 0.05, f: "#ff7a1a" },
    { s: "KTN", n: "Keton Kosmetik", p: 55, mu: 0.0006, sig: 0.035, f: "#ff4fa3" },
    { s: "ION", n: "Ionen Batterien", p: 210, mu: 0.0006, sig: 0.028, f: "#8bd450" },
    { s: "PIX", n: "Pixelwerk Games", p: 9, mu: 0.001, sig: 0.07, f: "#a259ff" },
    { s: "SKY", n: "SkyRocket Space", p: 320, mu: 0.0007, sig: 0.045, f: "#111827" },
    { s: "MRC", n: "MertzCoin", p: 3, mu: 0.0012, sig: 0.1, f: "#ffb12b" },
    { s: "PSE", n: "Periodensystem Verlag", p: 66, mu: 0.0003, sig: 0.018, f: "#2fbf6b" }
  ];
  const NEWS = [
    ["MRZ", 0.12, "Herr Mertz kauft neuen Bunsenbrenner"], ["MRZ", -0.1, "Herr Mertz vergisst die Schutzbrille"],
    ["CUO", 0.15, "Kupferblech-Rekord: alle Bleche wieder rot"], ["CUO", -0.14, "Tertiäre Alkohole streiken"],
    ["ETL", 0.18, "Ethanal riecht jetzt angeblich nach Zimt"], ["ETL", -0.16, "Kunden beschweren sich: stechender Geruch"],
    ["ACE", 0.25, "Nagellack-Saison startet"], ["ACE", -0.22, "Aceton verdampft aus dem Lager"],
    ["DACH", 0.35, "Kürbisse im Anflug!"], ["DACH", -0.2, "Halloween vorbei, keine Kürbisse"],
    ["LAB", 0.1, "Neue Reagenzgläser ausverkauft"], ["BNZ", -0.12, "Rückruf: Motoren riechen nach Benzol"], ["FLM", 0.2, "Bunsenbrenner jetzt mit Turbo"],
    ["KTN", 0.16, "Nagellackentferner wird Trend"], ["ION", 0.14, "Akku hält jetzt eine Woche"], ["PIX", 0.3, "Pixelwerk-Spiel geht viral"],
    ["SKY", 0.22, "Rakete landet auf dem Schuldach"], ["SKY", -0.25, "Rakete im Chemieraum explodiert"], ["MRC", 0.6, "MertzCoin: Herr Mertz twittert 🚀"],
    ["MRC", -0.45, "MertzCoin: Wallet verloren"], ["PSE", 0.08, "Neues Element entdeckt!"], ["H2O", 0.05, "Hitzewelle: alle wollen Wasser"]
  ];
  // Mertz-Handy ohne Chemie: gleiche Kürzel, normale Firmen und Nachrichten
  if (window.NUR_HANDY) {
    const N = { MRZ: "Mertz AG", CUO: "Cuore Pizza", ETL: "Eteltech", ACE: "Ace Gaming", DACH: "Dachdecker Müller", LAB: "LabX Robotics", H2O: "Aqua Drinks",
      BNZ: "Bonzo Cars", FLM: "Flame Burger", KTN: "Kitten Café", ION: "Ion Mobility", PIX: "Pixelwerk Games", SKY: "SkyRocket Space", MRC: "MertzCoin", PSE: "Pommes-Express" };
    AKTIEN.forEach((a) => (a.n = N[a.s] || a.n));
    NEWS.splice(0, NEWS.length,
      ["MRZ", 0.12, "Herr Mertz eröffnet eigenes Café"], ["MRZ", -0.1, "Herr Mertz vergisst seinen Schlüssel"],
      ["CUO", 0.15, "Neue Pizza mit extra Käse wird zum Hit"], ["CUO", -0.14, "Pizzaofen kaputt – alle Filialen zu"],
      ["ETL", 0.18, "Eteltech bringt faltbares Handy"], ["ETL", -0.16, "Akku-Probleme: Rückruf gestartet"],
      ["ACE", 0.25, "Neues Spiel von Ace Gaming bricht Rekorde"], ["ACE", -0.22, "Server-Ausfall: Spieler wütend"],
      ["DACH", 0.35, "Sturm angekündigt – alle wollen neue Dächer"], ["DACH", -0.2, "Sonne pur, keiner braucht ein Dach"],
      ["LAB", 0.12, "LabX-Roboter putzt jetzt Klassenzimmer"], ["H2O", 0.06, "Hitzewelle: alle wollen Aqua"], ["BNZ", -0.12, "Bonzo Cars: Räder fallen ab"],
      ["FLM", 0.2, "Flame Burger: Doppel-Käse für 1 $"], ["KTN", 0.16, "Kitten Café eröffnet 100. Filiale"], ["ION", 0.14, "E-Roller fährt jetzt 200 km"],
      ["PIX", 0.3, "Pixelwerk-Spiel geht viral"], ["SKY", 0.22, "Rakete landet auf dem Mond"], ["SKY", -0.25, "Startrampe brennt"],
      ["MRC", 0.6, "MertzCoin: Herr Mertz postet 🚀"], ["MRC", -0.45, "MertzCoin: Börse gehackt"], ["PSE", 0.1, "Pommes-Express liefert jetzt per Drohne"]);
  }
  const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random());
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || !D.k) { D = { k: {}, depot: {}, news: [], t: Date.now() }; AKTIEN.forEach((a) => { D.k[a.s] = [a.p]; }); for (let i = 0; i < 240; i++) step(true); }
    AKTIEN.forEach((a) => { if (!D.k[a.s]) D.k[a.s] = [a.p]; });
    D.b = D.b || {}; AKTIEN.forEach((a) => { if (!D.b[a.s]) D.b[a.s] = Math.max(a.p, D.k[a.s][D.k[a.s].length - 1]); }); // Grundpreis (Trend)
    const nach = Math.min(200, Math.floor((Date.now() - D.t) / 30000)); // offline: ein Schritt pro halber Minute
    for (let i = 0; i < nach; i++) step(true);
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  function step(still) {
    AKTIEN.forEach((a) => {
      D.b = D.b || {}; D.b[a.s] = (D.b[a.s] || a.p) * Math.exp(a.mu); // der Grundpreis steigt jeden Schritt ein kleines Stück
      const L = D.k[a.s], p = L[L.length - 1], zurueck = 0.02 * Math.log(D.b[a.s] / p); // Kurs pendelt um den Grundpreis
      L.push(Math.max(0.5, p * Math.exp(a.mu + zurueck + a.sig * gauss()))); if (L.length > N) L.shift();
    });
    if (Math.random() < 0.025) { let [s, f, text] = NEWS[Math.floor(Math.random() * NEWS.length)]; schub(s, f, true); D.news.unshift({ s, f, text, t: Date.now() }); D.news.length = Math.min(D.news.length, 15); }
    D.t = Date.now(); D.z = (D.z || 0) + 1; // Zähler für feste Kerzen/Volumen (wechselt nicht beim Neuzeichnen)
    if (!still) { save(); dispatchEvent(new Event("boerse")); }
  }
  function schub(s, f, still) { const L = D.k[s]; if (!L) return; L[L.length - 1] *= 1 + f; if (!still) { save(); dispatchEvent(new Event("boerse")); } }
  load(); save();
  setInterval(() => { if (!document.hidden) step(); }, TAKT);
  const kurs = (s) => { const L = D.k[s]; return L[L.length - 1]; };
  return {
    AKTIEN, TAKT, kurs, zaehler: () => D.z || 0, verlauf: (s) => D.k[s].slice(), news: () => D.news.slice(), depot: () => D.depot,
    aenderung(s, n) { const L = D.k[s], a = L[Math.max(0, L.length - (n || 40))]; return kurs(s) / a - 1; },
    einstieg(s) { const d = D.depot[s]; return d && d.n ? d.k / d.n : null; },
    kaufen(s, n) { const preis = Math.ceil(kurs(s) * n); if (n < 1 || !Wallet.sub(preis, `Aktie ${s} gekauft (${n}×)`)) return false; const d = D.depot[s] || (D.depot[s] = { n: 0, k: 0 }); d.n += n; d.k += preis; save(); dispatchEvent(new Event("boerse")); return true; },
    verkaufen(s, n) { const d = D.depot[s]; if (!d || n < 1 || n > d.n) return false; const erl = Math.floor(kurs(s) * n); d.k = d.n === n ? 0 : d.k * (1 - n / d.n); d.n -= n; if (!d.n) delete D.depot[s]; Wallet.add(erl, `Aktie ${s} verkauft (${n}×)`); save(); dispatchEvent(new Event("boerse")); return true; },
    // ganzes Depot auf einmal verkaufen: eine Buchung, gibt den Erlös zurück
    alleVerkaufen() {
      const pos = Object.entries(D.depot); if (!pos.length) return 0;
      const erl = pos.reduce((x, [s, d]) => x + Math.floor(kurs(s) * d.n), 0), stueck = pos.reduce((x, [, d]) => x + d.n, 0);
      D.depot = {}; Wallet.add(erl, `Alle Aktien verkauft (${stueck} Stück)`); save(); dispatchEvent(new Event("boerse")); return erl;
    },
    wert() { return Object.entries(D.depot).reduce((x, [s, d]) => x + kurs(s) * d.n, 0); },
    einsatz() { return Object.values(D.depot).reduce((x, d) => x + d.k, 0); },
    schub: (s, f) => schub(s, f, false)
  };
})();


// MertzCash / e⁻Cash: Trading-Terminal im Stil großer Chart-Programme (dunkel, Kerzen, Indikatoren, Watchlist).
// Konto und Buchungen sind jetzt in der Bank-App; hier wird nur gehandelt.
window.ECash = (function () {
  const f2 = (x) => (Math.abs(x) >= 1000 ? Math.round(x).toLocaleString("de-DE") : x.toFixed(2).replace(".", ","));
  const pz = (x) => `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(2).replace(".", ",")}%`;
  const kurz = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2).replace(".", ",") + "M" : x >= 1e3 ? (x / 1e3).toFixed(1).replace(".", ",") + "K" : Math.round(x) + "");
  const RAUM = [["1m", "1m", 60, 1], ["5m", "5m", 160, 4], ["alles", "Alles", 240, 5]]; // [id, Text, Schritte, Schritte pro Kerze]
  const PERF = [["1W", 10], ["1M", 30], ["3M", 60], ["6M", 120], ["YTD", 180], ["1J", 239]];
  const UP = "#26a69a", DN = "#ef5350";
  const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
  const sKey = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
  // Kerzen aus der Kursreihe; Hoch/Tief/Volumen hängen am festen Zähler, damit nichts flackert
  function kerzen(sym, schritte, g) {
    const L = Boerse.verlauf(sym), z = Boerse.zaehler(), a = Boerse.AKTIEN.find((x) => x.s === sym), k = sKey(sym);
    const absI = (j) => z - (L.length - 1 - j);
    const vol = (j) => { const r = j > 0 ? Math.abs(L[j] / L[j - 1] - 1) : 0; return (40000 + 160000 * hash(absI(j), k)) * (1 + 30 * r) * (a.p < 20 ? 6 : 1); };
    const start = Math.max(1, L.length - schritte), out = [];
    // Gruppen fest am Zähler ausrichten
    let j0 = start; while (absI(j0) % g !== 0 && j0 < L.length) j0++;
    for (let j = j0; j < L.length; j += g) {
      const bis = Math.min(L.length - 1, j + g - 1), seg = L.slice(j, bis + 1), o = L[j - 1], c = L[bis];
      const hi = Math.max(o, ...seg) * (1 + a.sig * 0.35 * hash(absI(j) + 7, k)), lo = Math.min(o, ...seg) * (1 - a.sig * 0.35 * hash(absI(j) + 13, k));
      let v = 0; for (let q = j; q <= bis; q++) v += vol(q);
      out.push({ o, c, h: hi, l: lo, v, t: Date.now() - (L.length - 1 - bis) * Boerse.TAKT });
    }
    return out;
  }
  const ma = (C, n) => C.map((_, i) => (i + 1 < n ? null : C.slice(i + 1 - n, i + 1).reduce((a, b) => a + b, 0) / n));
  function rsi(C, n) {
    const out = C.map(() => null); let g = 0, l = 0;
    for (let i = 1; i < C.length; i++) { const d = C[i] - C[i - 1]; if (i <= n) { g += Math.max(0, d); l += Math.max(0, -d); if (i === n) out[i] = 100 - 100 / (1 + g / (l || 1e-9)); } else { g = (g * (n - 1) + Math.max(0, d)) / n; l = (l * (n - 1) + Math.max(0, -d)) / n; out[i] = 100 - 100 / (1 + g / (l || 1e-9)); } }
    return out;
  }
  function stoch(K, n) { // K: Kerzen
    const k = K.map((_, i) => { if (i + 1 < n) return null; const s = K.slice(i + 1 - n, i + 1), hi = Math.max(...s.map((x) => x.h)), lo = Math.min(...s.map((x) => x.l)); return ((K[i].c - lo) / (hi - lo || 1)) * 100; });
    const d = k.map((_, i) => (i < 2 || k[i - 2] == null ? null : (k[i] + k[i - 1] + k[i - 2]) / 3));
    return [k, d];
  }
  // Ganzes Chart auf eine Leinwand: Kerzen + Volumen + MAs + Preisachse, darunter RSI und Stochastik
  function zeichnen(cv, sym, raum, ein) {
    const box = cv.parentNode, W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const [, , schritte, gr] = RAUM.find((x) => x[0] === raum);
    const alleK = kerzen(sym, 240, gr), K = alleK.slice(-Math.ceil(schritte / gr)), C = alleK.map((x) => x.c), off = alleK.length - K.length;
    const m9 = ma(C, 9).slice(off), m21 = ma(C, 21).slice(off), R = rsi(C, 14).slice(off), [sk, sd] = stoch(alleK, 14).map((a) => a.slice(off));
    const AX = 58, TX = 18, cw = W - AX, hMain = (H - TX) * 0.62, hR = (H - TX) * 0.19, hS = (H - TX) * 0.19, yR0 = hMain, yS0 = hMain + hR;
    g.fillStyle = "#131722"; g.fillRect(0, 0, W, H);
    // Rasterlinien
    g.strokeStyle = "#1e222d"; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { const x = Math.round((cw * i) / 6) + 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H - TX); g.stroke(); }
    const werte = K.flatMap((x) => [x.h, x.l]).concat(ein ? [ein] : []);
    let lo = Math.min(...werte), hi = Math.max(...werte); const sp = (hi - lo) || 1; lo -= sp * 0.08; hi += sp * 0.08;
    const y = (v) => 8 + (1 - (v - lo) / (hi - lo)) * (hMain - 16);
    for (let i = 0; i <= 5; i++) { const v = lo + ((hi - lo) * i) / 5, yy = Math.round(y(v)) + 0.5; g.strokeStyle = "#1e222d"; g.beginPath(); g.moveTo(0, yy); g.lineTo(cw, yy); g.stroke(); g.fillStyle = "#787b86"; g.font = "10px ui-monospace,monospace"; g.textAlign = "left"; g.fillText(f2(v), cw + 6, yy + 3); }
    const n = K.length, bw = cw / Math.max(n, 1), x = (i) => i * bw + bw / 2;
    // Positions-Box wie beim Long-Werkzeug: grün über dem Einstieg, rot darunter
    if (ein) {
      const x0 = cw * 0.62, ye = y(ein), last = K[n - 1].c;
      g.fillStyle = "rgba(38,166,154,.22)"; g.fillRect(x0, Math.min(ye, y(Math.max(last, ein) + sp * 0.25)), cw - x0, Math.abs(ye - y(Math.max(last, ein) + sp * 0.25)));
      g.fillStyle = "rgba(239,83,80,.22)"; g.fillRect(x0, ye, cw - x0, Math.abs(y(Math.min(last, ein) - sp * 0.18) - ye));
    }
    // Volumen unten im Hauptfenster
    const vMax = Math.max(...K.map((k) => k.v)) || 1;
    K.forEach((k, i) => { const h = (k.v / vMax) * hMain * 0.18; g.fillStyle = k.c >= k.o ? "rgba(38,166,154,.45)" : "rgba(239,83,80,.45)"; g.fillRect(x(i) - bw * 0.35, hMain - h, Math.max(1, bw * 0.7), h); });
    // Kerzen
    K.forEach((k, i) => {
      const up = k.c >= k.o, col = up ? UP : DN, xx = Math.round(x(i)) + 0.5;
      g.strokeStyle = col; g.beginPath(); g.moveTo(xx, y(k.h)); g.lineTo(xx, y(k.l)); g.stroke();
      const top = y(Math.max(k.o, k.c)), bot = y(Math.min(k.o, k.c)); g.fillStyle = col; g.fillRect(xx - Math.max(1, bw * 0.32), top, Math.max(2, bw * 0.64), Math.max(1, bot - top));
    });
    // Gleitende Durchschnitte
    const linie = (A, farbe, yf, breite) => { g.strokeStyle = farbe; g.lineWidth = breite || 1.3; g.beginPath(); let an = false; A.forEach((v, i) => { if (v == null) return; const yy = yf(v); if (!an) { g.moveTo(x(i), yy); an = true; } else g.lineTo(x(i), yy); }); g.stroke(); g.lineWidth = 1; };
    linie(m9, "#f7f7f7", y); linie(m21, "#ff9800", y);
    // Einstieg und aktueller Kurs als waagerechte Linien mit Preisschild
    const schild = (v, farbe, text, dunkel) => { const yy = Math.round(y(v)) + 0.5; g.setLineDash([4, 3]); g.strokeStyle = farbe; g.beginPath(); g.moveTo(0, yy); g.lineTo(cw, yy); g.stroke(); g.setLineDash([]); g.fillStyle = farbe; g.fillRect(cw, yy - 8, AX, 16); g.fillStyle = dunkel ? "#131722" : "#fff"; g.font = "bold 10px ui-monospace,monospace"; g.fillText(text, cw + 5, yy + 3.5); };
    if (ein) schild(ein, "#ffd54a", f2(ein), true);
    const last = K[n - 1]; schild(last.c, last.c >= last.o ? UP : DN, f2(last.c));
    // RSI
    g.fillStyle = "#131722"; g.strokeStyle = "#2a2e39"; g.beginPath(); g.moveTo(0, yR0 + 0.5); g.lineTo(W, yR0 + 0.5); g.stroke();
    const yr = (v) => yR0 + 4 + (1 - v / 100) * (hR - 8);
    g.fillStyle = "rgba(126,87,194,.12)"; g.fillRect(0, yr(70), cw, yr(30) - yr(70));
    g.setLineDash([3, 3]); g.strokeStyle = "#787b86"; [70, 30].forEach((v) => { g.beginPath(); g.moveTo(0, yr(v)); g.lineTo(cw, yr(v)); g.stroke(); }); g.setLineDash([]);
    linie(R, "#7e57c2", yr, 1.5);
    g.fillStyle = "#787b86"; g.font = "9px ui-monospace,monospace"; g.fillText("RSI 14", 6, yR0 + 12); g.fillText("70", cw + 6, yr(70) + 3); g.fillText("30", cw + 6, yr(30) + 3);
    const rl = R[R.length - 1]; if (rl != null) { g.fillStyle = "#7e57c2"; g.fillRect(cw, yr(rl) - 7, AX, 14); g.fillStyle = "#fff"; g.fillText(rl.toFixed(1), cw + 5, yr(rl) + 3); }
    // Stochastik
    g.strokeStyle = "#2a2e39"; g.beginPath(); g.moveTo(0, yS0 + 0.5); g.lineTo(W, yS0 + 0.5); g.stroke();
    const ys = (v) => yS0 + 4 + (1 - v / 100) * (hS - 8);
    g.fillStyle = "rgba(33,150,243,.1)"; g.fillRect(0, ys(80), cw, ys(20) - ys(80));
    linie(sk, "#2962ff", ys, 1.4); linie(sd, "#ff6d00", ys, 1.2);
    g.fillStyle = "#787b86"; g.fillText("Stoch 14 3", 6, yS0 + 12);
    // Zeitachse
    g.fillStyle = "#131722"; g.fillRect(0, H - TX, W, TX); g.strokeStyle = "#2a2e39"; g.beginPath(); g.moveTo(0, H - TX + 0.5); g.lineTo(W, H - TX + 0.5); g.stroke();
    g.fillStyle = "#787b86"; g.font = "9px ui-monospace,monospace"; g.textAlign = "center";
    for (let i = 0; i < n; i += Math.max(1, Math.round(n / 6))) g.fillText(new Date(K[i].t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: raum === "1m" ? "2-digit" : undefined }), x(i), H - 5);
    g.textAlign = "left";
  }

  function start(root) {
    let sym = (Boerse.AKTIEN.find((a) => Boerse.depot()[a.s]) || Boerse.AKTIEN[0]).s, raum = "5m", menge = 1, sicher = 0;
    const ich = String(Math.random()); root.dataset.ecash = ich;
    root.innerHTML = `<div class="tv">
      <header class="tv-top"><div class="tv-sym" aria-live="polite"></div>
        <div class="tv-raum" role="group" aria-label="Zeitraum">${RAUM.map(([id, txt]) => `<button data-raum="${id}">${txt}</button>`).join("")}</div>
        <span class="tv-ind">ƒx Indikatoren</span><span class="tv-depot"></span></header>
      <div class="tv-haupt">
        <div class="tv-chart"><canvas class="tv-cv" aria-label="Kurs-Chart"></canvas><div class="tv-legende"></div></div>
        <aside class="tv-seite">
          <section class="tv-trade"></section>
          <section class="tv-watch"><div class="tv-wkopf"><span>Symbol</span><span>Kurs</span><span>%</span><span>Vol</span></div><div class="tv-wliste" role="listbox" aria-label="Watchlist"></div></section>
          <section class="tv-detail"></section>
        </aside>
      </div></div>`;
    const $ = (q) => root.querySelector(q), cv = $(".tv-cv");
    const A = () => Boerse.AKTIEN.find((a) => a.s === sym);
    function oben() {
      const a = A(), k = Boerse.kurs(sym), ch = Boerse.aenderung(sym, 40);
      $(".tv-sym").innerHTML = `<i class="tv-logo" style="--f:${a.f}">${a.s.slice(0, 2)}</i><b>${a.s}</b><small>${a.n}</small><strong class="${ch >= 0 ? "up" : "dn"}">${f2(k)}</strong><em class="${ch >= 0 ? "up" : "dn"}">${pz(ch)}</em>`;
      root.querySelectorAll("[data-raum]").forEach((b) => b.classList.toggle("an", b.dataset.raum === raum));
      const w = Boerse.wert(), gv = w - Boerse.einsatz();
      $(".tv-depot").innerHTML = Object.keys(Boerse.depot()).length ? `Depot <b>${f2(w)} e⁻</b> <span class="${gv >= 0 ? "up" : "dn"}">${gv >= 0 ? "+" : "−"}${f2(Math.abs(gv))}</span>` : `Frei <b>${f2(Wallet.e())} e⁻</b>`;
      const L = Boerse.verlauf(sym), C = kerzen(sym, 240, RAUM.find((x) => x[0] === raum)[3]).map((x) => x.c), m9 = ma(C, 9), m21 = ma(C, 21);
      $(".tv-legende").innerHTML = `<span>${a.s} · ${RAUM.find((x) => x[0] === raum)[1]} · MertzExchange</span><span><i style="color:#f7f7f7">MA 9 ${f2(m9[m9.length - 1] || L[L.length - 1])}</i> <i style="color:#ff9800">MA 21 ${f2(m21[m21.length - 1] || L[L.length - 1])}</i></span>`;
    }
    function watch() {
      $(".tv-wliste").innerHTML = Boerse.AKTIEN.map((a) => {
        const k = Boerse.kurs(a.s), ch = Boerse.aenderung(a.s, 40), v = kerzen(a.s, 40, 1).reduce((x, c) => x + c.v, 0), d = Boerse.depot()[a.s];
        return `<button class="tv-w ${a.s === sym ? "an" : ""}" data-s="${a.s}" role="option" aria-selected="${a.s === sym}"><span><i class="tv-mk ${ch >= 0 ? "up" : "dn"}"></i><b>${a.s}</b>${d ? `<sup>${d.n}</sup>` : ""}</span><span>${f2(k)}</span><span class="${ch >= 0 ? "up" : "dn"}">${pz(ch)}</span><span>${kurz(v)}</span></button>`;
      }).join("");
      root.querySelectorAll(".tv-w").forEach((b) => (b.onclick = () => { sym = b.dataset.s; menge = 1; alles(); }));
    }
    function detail() {
      const a = A(), k = Boerse.kurs(sym), L = Boerse.verlauf(sym), ch = Boerse.aenderung(sym, 40), abs = k - L[Math.max(0, L.length - 40)];
      const news = Boerse.news().find((x) => x.s === sym), K = kerzen(sym, 240, 1), v = K.slice(-40).reduce((x, c) => x + c.v, 0), vAvg = K.reduce((x, c) => x + c.v, 0) / Math.max(1, K.length) * 40;
      $(".tv-detail").innerHTML = `<div class="tv-dkopf"><i class="tv-logo" style="--f:${a.f}">${a.s.slice(0, 2)}</i><div><b>${a.s} / e⁻</b><small>${a.n} · MertzExchange</small></div></div>
        <div class="tv-gross"><b>${f2(k)}</b><small>e⁻</small><span class="${ch >= 0 ? "up" : "dn"}">${abs >= 0 ? "+" : "−"}${f2(Math.abs(abs))} ${pz(ch)}</span></div>
        <p class="tv-offen"><i></i>Markt offen</p>
        ${news ? `<p class="tv-news"><small>${Math.max(1, Math.round((Date.now() - news.t) / 60000))} Min · ${a.s}</small>${String(news.text).replace(/[<>&]/g, "")}</p>` : ""}
        <h4>Kennzahlen</h4><div class="tv-kv"><span>Volumen</span><b>${kurz(v)}</b><span>Ø Volumen</span><b>${kurz(vAvg)}</b><span>Tageshoch</span><b>${f2(Math.max(...L.slice(-40)))}</b><span>Tagestief</span><b>${f2(Math.min(...L.slice(-40)))}</b></div>
        <h4>Performance</h4><div class="tv-perf">${PERF.map(([lbl, n]) => { const p = Boerse.aenderung(sym, n); return `<div class="${p >= 0 ? "up" : "dn"}"><b>${pz(p)}</b><small>${lbl}</small></div>`; }).join("")}</div>`;
    }
    function trade() {
      const k = Boerse.kurs(sym), d = Boerse.depot()[sym], e = Wallet.e(), ein = Boerse.einstieg(sym), max = Math.max(1, Math.floor(e / k));
      const g = d ? k * d.n - d.k : 0, alleWert = Boerse.wert();
      menge = Math.max(1, menge);
      $(".tv-trade").innerHTML = `${d ? `<div class="tv-pos"><div><small>Position</small><b>${d.n} × ${sym}</b></div><div><small>Einstieg</small><b>${f2(ein)}</b></div><div><small>G/V</small><b class="${g >= 0 ? "up" : "dn"}">${g >= 0 ? "+" : "−"}${f2(Math.abs(g))}</b></div></div>` : `<div class="tv-pos leer">Keine Position in ${sym} · frei ${f2(e)} e⁻</div>`}
        <div class="tv-menge" role="group" aria-label="Anzahl">${[1, 5, 10, 50].map((x) => `<button data-m="${x}" class="${menge === x ? "an" : ""}">${x}</button>`).join("")}<button data-m="max" class="${menge === max && max > 50 ? "an" : ""}">Max</button>${d ? `<button data-m="alle" class="alle ${menge === d.n ? "an" : ""}">Alle ${d.n}</button>` : ""}</div>
        <div class="tv-kv2"><button class="tv-kauf" ${Math.ceil(k * menge) > e ? "disabled" : ""}><b>KAUFEN</b><small>${menge} × ${f2(k)} = ${f2(Math.ceil(k * menge))}</small></button><button class="tv-verk" ${!d || d.n < menge ? "disabled" : ""}><b>VERKAUFEN</b><small>${f2(Math.floor(k * menge))} e⁻</small></button></div>
        ${Object.keys(Boerse.depot()).length ? `<button class="tv-alles ${Date.now() < sicher ? "sicher" : ""}" data-alles>${Date.now() < sicher ? "Wirklich? Nochmal tippen" : "Ganzes Depot verkaufen"}<small>${f2(alleWert)} e⁻</small></button>` : ""}`;
      root.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { const dd = Boerse.depot()[sym]; menge = b.dataset.m === "max" ? max : b.dataset.m === "alle" ? (dd ? dd.n : 1) : +b.dataset.m; trade(); }));
      const kb = $(".tv-kauf"), vb = $(".tv-verk"), ab = $("[data-alles]");
      kb.onclick = () => { if (Boerse.kaufen(sym, menge)) blink("up"); };
      vb.onclick = () => { if (Boerse.verkaufen(sym, menge)) blink("dn"); };
      if (ab) ab.onclick = () => {
        if (Date.now() >= sicher) { sicher = Date.now() + 3000; trade(); setTimeout(() => { if (root.querySelector("[data-alles].sicher")) trade(); }, 3050); return; }
        sicher = 0; Boerse.alleVerkaufen(); blink("dn"); if (window.AtomSlot && AtomSlot.Ton) AtomSlot.Ton.gewinn(1);
      };
    }
    function blink(art) { const t = $(".tv-trade"); t.classList.remove("ok-up", "ok-dn"); void t.offsetWidth; t.classList.add("ok-" + art); try { navigator.vibrate && navigator.vibrate(30); } catch (x) {} }
    function chart() { zeichnen(cv, sym, raum, Boerse.einstieg(sym)); }
    function alles() { oben(); watch(); detail(); trade(); chart(); }
    root.querySelectorAll("[data-raum]").forEach((b) => (b.onclick = () => { raum = b.dataset.raum; oben(); chart(); }));
    // Neuzeichnen bei jedem Kurs-Tick; solange ein Finger drauf ist, warten (sonst geht der Tipp verloren)
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    const neu = () => { if (!root.querySelector(".tv") || root.dataset.ecash !== ich) return aus(); if (druck) { spaeter = true; chart(); return; } if (!root.querySelector(".ein-box")) alles(); };
    const breite = () => { const tv = $(".tv"); if (tv) tv.classList.toggle("breit", tv.clientWidth >= 700); };
    const ro = window.ResizeObserver ? new ResizeObserver(() => { breite(); chart(); }) : null; if (ro) { ro.observe($(".tv-chart")); ro.observe($(".tv")); }
    breite();
    function aus() { removeEventListener("boerse", neu); removeEventListener("elektronen", neu); if (ro) ro.disconnect(); }
    addEventListener("boerse", neu); addEventListener("elektronen", neu);
    alles();
    return { sym: (s) => { sym = s; alles(); } };
  }
  return { start };
})();
