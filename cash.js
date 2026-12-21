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
  const EIMER = 10, LANG_MAX = 1600;
  function langPlus(s, p) {
    D.lang = D.lang || {}; D.cur = D.cur || {};
    const c = D.cur[s] || (D.cur[s] = { o: p, h: p, l: p, c: p, n: 0, t: Date.now() });
    c.h = Math.max(c.h, p); c.l = Math.min(c.l, p); c.c = p; c.n++;
    if (c.n >= EIMER) {
      const L = D.lang[s] || (D.lang[s] = []); L.push([+c.o.toFixed(4), +c.h.toFixed(4), +c.l.toFixed(4), +c.c.toFixed(4), c.t]);
      if (L.length > LANG_MAX) { const neu = []; for (let i = 0; i + 1 < L.length; i += 2) { const x = L[i], y = L[i + 1]; neu.push([x[0], Math.max(x[1], y[1]), Math.min(x[2], y[2]), y[3], x[4]]); } if (L.length % 2) neu.push(L[L.length - 1]); D.lang[s] = neu; }
      D.cur[s] = { o: p, h: p, l: p, c: p, n: 0, t: Date.now() };
    }
  }
  function step(still) {
    AKTIEN.forEach((a) => {
      D.b = D.b || {}; D.b[a.s] = (D.b[a.s] || a.p) * Math.exp(a.mu); // der Grundpreis steigt jeden Schritt ein kleines Stück
      const L = D.k[a.s], p = L[L.length - 1], zurueck = 0.02 * Math.log(D.b[a.s] / p); // Kurs pendelt um den Grundpreis
      L.push(Math.max(0.5, p * Math.exp(a.mu + zurueck + a.sig * gauss()))); if (L.length > N) L.shift();
      langPlus(a.s, L[L.length - 1]);
    });
    if (Math.random() < 0.025) { let [s, f, text] = NEWS[Math.floor(Math.random() * NEWS.length)]; schub(s, f, true); D.news.unshift({ s, f, text, t: Date.now() }); D.news.length = Math.min(D.news.length, 15); }
    D.t = Date.now(); D.z = (D.z || 0) + 1; // Zähler für feste Kerzen/Volumen (wechselt nicht beim Neuzeichnen)
    if (!still) { save(); dispatchEvent(new Event("boerse")); }
  }
  function schub(s, f, still) { const L = D.k[s]; if (!L) return; L[L.length - 1] *= 1 + f; if (!still) { save(); dispatchEvent(new Event("boerse")); } }
  load();
  // ältere Spielstände: Langzeit-Verlauf aus den letzten Kursen anlegen
  if (!D.lang) { D.lang = {}; AKTIEN.forEach((a) => { const L = D.k[a.s], arr = []; for (let i = 0; i + EIMER <= L.length; i += EIMER) { const sg = L.slice(i, i + EIMER); arr.push([sg[0], Math.max(...sg), Math.min(...sg), sg[sg.length - 1], Date.now() - (L.length - i) * TAKT]); } D.lang[a.s] = arr; }); }
  save();
  setInterval(() => { if (!document.hidden) step(); }, TAKT);
  const kurs = (s) => { const L = D.k[s]; return L[L.length - 1]; };
  return {
    AKTIEN, TAKT, kurs, zaehler: () => D.z || 0,
    // ganzer Verlauf seit Beginn: [offen, hoch, tief, schluss, zeit] pro 10 Kurs-Schritte, dazu der laufende Eimer
    lang(s) { const L = (D.lang && D.lang[s]) || [], c = D.cur && D.cur[s]; return c && c.n ? L.concat([[c.o, c.h, c.l, c.c, c.t]]) : L.slice(); }, verlauf: (s) => D.k[s].slice(), news: () => D.news.slice(), depot: () => D.depot,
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


// MertzCash / e⁻Cash: Startseite mit Portfolio und allen Aktien, dazu ein Trading-Terminal pro Aktie
// (dunkel, Kerzen, Volumen, Durchschnitte; darunter Kaufen/Verkaufen). Konto und Buchungen sind in der Bank-App.
window.ECash = (function () {
  const f2 = (x) => (Math.abs(x) >= 1000 ? Math.round(x).toLocaleString("de-DE") : x.toFixed(2).replace(".", ","));
  const pz = (x) => `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(2).replace(".", ",")}%`;
  const kurz = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2).replace(".", ",") + "M" : x >= 1e3 ? (x / 1e3).toFixed(1).replace(".", ",") + "K" : Math.round(x) + "");
  // [id, Text, Schritte, Schritte pro Kerze]; „Alles“ nimmt den ganzen Verlauf seit Beginn
  const RAUM = [["1m", "1m", 60, 1], ["5m", "5m", 160, 4], ["alles", "Alles", 0, 0]];
  const PERF = [["1W", 10], ["1M", 30], ["3M", 60], ["6M", 120], ["YTD", 180], ["1J", 239]];
  const UP = "#26a69a", DN = "#ef5350";
  const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
  const sKey = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
  const AK = (s) => Boerse.AKTIEN.find((a) => a.s === s);
  // Kerzen aus den letzten Kursen; Hoch/Tief/Volumen hängen am festen Zähler, damit nichts flackert
  function kerzenKurz(sym, schritte, g) {
    const L = Boerse.verlauf(sym), z = Boerse.zaehler(), a = AK(sym), k = sKey(sym), absI = (j) => z - (L.length - 1 - j);
    const vol = (j) => { const r = j > 0 ? Math.abs(L[j] / L[j - 1] - 1) : 0; return (40000 + 160000 * hash(absI(j), k)) * (1 + 30 * r) * (a.p < 20 ? 6 : 1); };
    let j0 = Math.max(1, L.length - schritte); while (absI(j0) % g !== 0 && j0 < L.length) j0++;
    const out = [];
    for (let j = j0; j < L.length; j += g) {
      const bis = Math.min(L.length - 1, j + g - 1), seg = L.slice(j, bis + 1), o = L[j - 1], c = L[bis];
      let v = 0; for (let q = j; q <= bis; q++) v += vol(q);
      out.push({ o, c, h: Math.max(o, ...seg) * (1 + a.sig * 0.35 * hash(absI(j) + 7, k)), l: Math.min(o, ...seg) * (1 - a.sig * 0.35 * hash(absI(j) + 13, k)), v, t: Date.now() - (L.length - 1 - bis) * Boerse.TAKT });
    }
    return out;
  }
  // Kerzen über den ganzen Verlauf: so zusammengefasst, dass etwa 70 Kerzen entstehen
  function kerzenLang(sym) {
    const L = Boerse.lang(sym), a = AK(sym), k = sKey(sym);
    if (L.length < 3) return kerzenKurz(sym, 240, 5);
    const gg = Math.max(1, Math.ceil(L.length / 70)), out = [];
    for (let i = 0; i < L.length; i += gg) {
      const seg = L.slice(i, i + gg), o = seg[0][0], c = seg[seg.length - 1][3], h = Math.max(...seg.map((x) => x[1])), l = Math.min(...seg.map((x) => x[2]));
      out.push({ o, c, h, l, v: (60000 + 200000 * hash(i, k)) * gg * 10 * (1 + 8 * ((h - l) / c)) * (a.p < 20 ? 6 : 1), t: seg[seg.length - 1][4] });
    }
    return out;
  }
  const kerzen = (sym, raum) => { const R = RAUM.find((x) => x[0] === raum); return raum === "alles" ? kerzenLang(sym) : kerzenKurz(sym, R[2], R[3]); };
  const ma = (C, n) => C.map((_, i) => (i + 1 < n ? null : C.slice(i + 1 - n, i + 1).reduce((a, b) => a + b, 0) / n));
  const zeitTxt = (t, raum, spanne) => { const d = new Date(t); return raum === "1m" ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : spanne > 86400000 ? d.toLocaleDateString("de-DE", { day: "numeric", month: "short" }) : d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); };
  // Chart: Kerzen + Volumen + gleitende Durchschnitte + Preisachse + Zeitachse
  function zeichnen(cv, sym, raum, ein) {
    const box = cv.parentNode, W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const K = kerzen(sym, raum), C = K.map((x) => x.c), m9 = ma(C, 9), m21 = ma(C, 21), n = K.length;
    const S = document.body.classList.contains("ipad") ? 1.4 : 1, AX = Math.round(58 * S), TX = Math.round(18 * S), cw = W - AX, hMain = H - TX;
    g.fillStyle = "#131722"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#1e222d"; g.lineWidth = 1;
    for (let i = 1; i < 6; i++) { const x = Math.round((cw * i) / 6) + 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, hMain); g.stroke(); }
    if (!n) return;
    const werte = K.flatMap((x) => [x.h, x.l]).concat(ein ? [ein] : []);
    let lo = Math.min(...werte), hi = Math.max(...werte); const sp = (hi - lo) || 1; lo -= sp * 0.1; hi += sp * 0.08;
    const y = (v) => 10 + (1 - (v - lo) / (hi - lo)) * (hMain * 0.8 - 14);
    g.font = `${Math.round(10 * S)}px ui-monospace,monospace`;
    for (let i = 0; i <= 5; i++) { const v = lo + ((hi - lo) * i) / 5, yy = Math.round(y(v)) + 0.5; g.strokeStyle = "#1e222d"; g.beginPath(); g.moveTo(0, yy); g.lineTo(cw, yy); g.stroke(); g.fillStyle = "#787b86"; g.textAlign = "left"; g.fillText(f2(v), cw + 6, yy + 3 * S); }
    const bw = cw / Math.max(n, 1), x = (i) => i * bw + bw / 2;
    if (ein) { // Positions-Box: grün über dem Einstieg, rot darunter
      const x0 = cw * 0.62, ye = y(ein), last = K[n - 1].c, oben = y(Math.max(last, ein) + sp * 0.25), unten = y(Math.min(last, ein) - sp * 0.18);
      g.fillStyle = "rgba(38,166,154,.2)"; g.fillRect(x0, oben, cw - x0, ye - oben);
      g.fillStyle = "rgba(239,83,80,.2)"; g.fillRect(x0, ye, cw - x0, unten - ye);
    }
    const vMax = Math.max(...K.map((k) => k.v)) || 1, vH = hMain * 0.2;
    K.forEach((k, i) => { const h = (k.v / vMax) * vH; g.fillStyle = k.c >= k.o ? "rgba(38,166,154,.42)" : "rgba(239,83,80,.42)"; g.fillRect(x(i) - bw * 0.35, hMain - h, Math.max(1, bw * 0.7), h); });
    K.forEach((k, i) => {
      const col = k.c >= k.o ? UP : DN, xx = Math.round(x(i)) + 0.5;
      g.strokeStyle = col; g.beginPath(); g.moveTo(xx, y(k.h)); g.lineTo(xx, y(k.l)); g.stroke();
      const top = y(Math.max(k.o, k.c)), bot = y(Math.min(k.o, k.c)); g.fillStyle = col; g.fillRect(xx - Math.max(1, bw * 0.32), top, Math.max(2, bw * 0.64), Math.max(1, bot - top));
    });
    const linie = (A, farbe) => { g.strokeStyle = farbe; g.lineWidth = 1.4; g.beginPath(); let an = false; A.forEach((v, i) => { if (v == null) return; if (!an) { g.moveTo(x(i), y(v)); an = true; } else g.lineTo(x(i), y(v)); }); g.stroke(); g.lineWidth = 1; };
    linie(m9, "#f7f7f7"); linie(m21, "#ff9800");
    const schild = (v, farbe, text, dunkel) => { const yy = Math.round(y(v)) + 0.5; g.setLineDash([4, 3]); g.strokeStyle = farbe; g.beginPath(); g.moveTo(0, yy); g.lineTo(cw, yy); g.stroke(); g.setLineDash([]); g.fillStyle = farbe; g.fillRect(cw, yy - 8 * S, AX, 16 * S); g.fillStyle = dunkel ? "#131722" : "#fff"; g.font = `bold ${Math.round(10 * S)}px ui-monospace,monospace`; g.fillText(text, cw + 5, yy + 3.5 * S); };
    if (ein) schild(ein, "#ffd54a", f2(ein), true);
    const last = K[n - 1]; schild(last.c, last.c >= last.o ? UP : DN, f2(last.c));
    g.fillStyle = "#131722"; g.fillRect(0, hMain, W, TX); g.strokeStyle = "#2a2e39"; g.beginPath(); g.moveTo(0, hMain + 0.5); g.lineTo(W, hMain + 0.5); g.stroke();
    g.fillStyle = "#787b86"; g.font = `${Math.round(9 * S)}px ui-monospace,monospace`; g.textAlign = "center";
    const spanne = K[n - 1].t - K[0].t;
    for (let i = 0; i < n; i += Math.max(1, Math.round(n / 6))) g.fillText(zeitTxt(K[i].t, raum, spanne), x(i), H - 5 * S);
    g.textAlign = "left";
  }
  // kleine Kurslinie für die Startseite
  function mini(s) {
    const L = Boerse.verlauf(s).slice(-60), lo = Math.min(...L), hi = Math.max(...L), sp = hi - lo || 1, up = L[L.length - 1] >= L[0];
    return `<svg viewBox="0 0 80 26" preserveAspectRatio="none" class="cs-mini" aria-hidden="true"><polyline points="${L.map((v, i) => `${((i / (L.length - 1)) * 80).toFixed(1)},${(24 - ((v - lo) / sp) * 22).toFixed(1)}`).join(" ")}" stroke="${up ? UP : DN}"/></svg>`;
  }

  function start(root) {
    let sicht = "start", sym = Boerse.AKTIEN[0].s, raum = "5m", menge = 1, sicher = 0, sort = "name";
    const ich = String(Math.random()); root.dataset.ecash = ich;
    const $ = (q) => root.querySelector(q);
    let cv = null, ro = null;
    // ---------- Startseite ----------
    function startseite() {
      const dep = Boerse.depot(), pos = Object.entries(dep), wert = Boerse.wert(), einsatz = Boerse.einsatz(), gv = wert - einsatz, e = Wallet.e();
      let liste = Boerse.AKTIEN.slice();
      if (sort === "auf") liste.sort((a, b) => Boerse.aenderung(b.s, 40) - Boerse.aenderung(a.s, 40));
      if (sort === "ab") liste.sort((a, b) => Boerse.aenderung(a.s, 40) - Boerse.aenderung(b.s, 40));
      const top = Boerse.AKTIEN.slice().sort((a, b) => Boerse.aenderung(b.s, 40) - Boerse.aenderung(a.s, 40));
      const sc = $(".cs") ? $(".cs").scrollTop : 0;
      root.innerHTML = `<div class="cs">
        <header class="cs-kopf"><b>e⁻Cash</b><small>MertzExchange · <i class="cs-live"></i>live</small></header>
        <section class="cs-port"><small>Mein Portfolio</small><b>${f2(wert)} <i>e⁻</i></b>
          <span class="${gv >= 0 ? "up" : "dn"}">${einsatz ? `${gv >= 0 ? "+" : "−"}${f2(Math.abs(gv))} e⁻ (${pz(einsatz ? gv / einsatz : 0)}) seit Kauf` : "Noch keine Aktien – such dir unten eine aus!"}</span>
          <div class="cs-zeile2"><div><small>Frei</small><b>${f2(e)}</b></div><div><small>Gesamt</small><b>${f2(e + wert)}</b></div><div><small>Positionen</small><b>${pos.length}</b></div></div>
          ${pos.length ? `<div class="cs-anteil" aria-hidden="true">${pos.map(([s, d]) => `<i style="flex:${Boerse.kurs(s) * d.n};background:${AK(s).f}"></i>`).join("")}</div>` : ""}</section>
        ${pos.length ? `<section class="cs-karte"><h3>Meine Aktien</h3>${pos.map(([s, d]) => { const a = AK(s), k = Boerse.kurs(s), g = k * d.n - d.k; return `<button class="cs-pos" data-s="${s}"><i class="tv-logo" style="--f:${a.f}">${s.slice(0, 2)}</i><span><b>${s}</b><small>${d.n} Stück · Einstieg ${f2(d.k / d.n)}</small></span><span class="r"><b>${f2(k * d.n)}</b><small class="${g >= 0 ? "up" : "dn"}">${g >= 0 ? "+" : "−"}${f2(Math.abs(g))} (${pz(d.k ? g / d.k : 0)})</small></span></button>`; }).join("")}
          <button class="tv-alles ${Date.now() < sicher ? "sicher" : ""}" data-alles>${Date.now() < sicher ? "Wirklich? Nochmal tippen" : "Ganzes Depot verkaufen"}<small>${f2(wert)} e⁻</small></button></section>` : ""}
        <section class="cs-movers"><div class="cs-mv"><small>Top heute</small>${top.slice(0, 3).map((a) => `<button data-s="${a.s}" class="up"><b>${a.s}</b>${pz(Boerse.aenderung(a.s, 40))}</button>`).join("")}</div>
          <div class="cs-mv"><small>Flop heute</small>${top.slice(-3).reverse().map((a) => `<button data-s="${a.s}" class="dn"><b>${a.s}</b>${pz(Boerse.aenderung(a.s, 40))}</button>`).join("")}</div></section>
        <section class="cs-karte"><div class="cs-h"><h3>Alle Aktien</h3><div class="cs-sort" role="group" aria-label="Sortieren">${[["name", "A–Z"], ["auf", "▲ Gewinner"], ["ab", "▼ Verlierer"]].map(([id, txt]) => `<button data-sort="${id}" class="${sort === id ? "an" : ""}">${txt}</button>`).join("")}</div></div>
          ${liste.map((a) => { const k = Boerse.kurs(a.s), ch = Boerse.aenderung(a.s, 40), d = dep[a.s]; return `<button class="cs-akt" data-s="${a.s}"><i class="tv-logo" style="--f:${a.f}">${a.s.slice(0, 2)}</i><span><b>${a.s}${d ? ` <sup>${d.n}</sup>` : ""}</b><small>${a.n}</small></span>${mini(a.s)}<span class="r"><b>${f2(k)}</b><small class="cs-ch ${ch >= 0 ? "up" : "dn"}">${pz(ch)}</small></span></button>`; }).join("")}</section>
        ${Boerse.news().length ? `<section class="cs-karte"><h3>News</h3>${Boerse.news().slice(0, 5).map((x) => `<button class="cs-news" data-s="${x.s}"><b class="${x.f >= 0 ? "up" : "dn"}">${x.s} ${x.f >= 0 ? "▲" : "▼"}</b><span>${String(x.text).replace(/[<>&]/g, "")}</span></button>`).join("")}</section>` : ""}
      </div>`;
      $(".cs").scrollTop = sc;
      root.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { sym = b.dataset.s; menge = 1; sicht = "chart"; aufbauen(); }));
      root.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => { sort = b.dataset.sort; startseite(); }));
      const ab = $("[data-alles]"); if (ab) ab.onclick = () => {
        if (Date.now() >= sicher) { sicher = Date.now() + 3000; startseite(); setTimeout(() => { if (sicht === "start" && $("[data-alles].sicher")) startseite(); }, 3050); return; }
        sicher = 0; Boerse.alleVerkaufen(); if (window.AtomSlot && AtomSlot.Ton) AtomSlot.Ton.gewinn(1); startseite();
      };
    }
    // ---------- Terminal einer Aktie ----------
    function terminal() {
      root.innerHTML = `<div class="tv">
        <header class="tv-top"><button class="tv-zur" aria-label="Zur Übersicht">‹</button><div class="tv-sym" aria-live="polite"></div>
          <div class="tv-raum" role="group" aria-label="Zeitraum">${RAUM.map(([id, txt]) => `<button data-raum="${id}">${txt}</button>`).join("")}</div>
          <span class="tv-depot"></span></header>
        <div class="tv-haupt">
          <div class="tv-links"><div class="tv-chart"><canvas class="tv-cv" aria-label="Kurs-Chart"></canvas><div class="tv-legende"></div></div><section class="tv-trade"></section></div>
          <aside class="tv-seite"><section class="tv-watch"><div class="tv-wkopf"><span>Symbol</span><span>Kurs</span><span>%</span><span>Vol</span></div><div class="tv-wliste" role="listbox" aria-label="Watchlist"></div></section><section class="tv-detail"></section></aside>
        </div></div>`;
      cv = $(".tv-cv");
      $(".tv-zur").onclick = () => { sicht = "start"; aufbauen(); };
      root.querySelectorAll("[data-raum]").forEach((b) => (b.onclick = () => { raum = b.dataset.raum; oben(); chart(); }));
      const breite = () => { const tv = $(".tv"); if (tv) tv.classList.toggle("breit", tv.clientWidth >= 700); };
      if (ro) ro.disconnect();
      ro = window.ResizeObserver ? new ResizeObserver(() => { breite(); chart(); }) : null; if (ro) { ro.observe($(".tv-chart")); ro.observe($(".tv")); }
      breite(); terminalFuellen();
    }
    function oben() {
      const a = AK(sym), k = Boerse.kurs(sym), ch = Boerse.aenderung(sym, 40);
      $(".tv-sym").innerHTML = `<i class="tv-logo" style="--f:${a.f}">${a.s.slice(0, 2)}</i><b>${a.s}</b><small>${a.n}</small><strong class="${ch >= 0 ? "up" : "dn"}">${f2(k)}</strong><em class="${ch >= 0 ? "up" : "dn"}">${pz(ch)}</em>`;
      root.querySelectorAll("[data-raum]").forEach((b) => b.classList.toggle("an", b.dataset.raum === raum));
      const w = Boerse.wert(), gv = w - Boerse.einsatz();
      $(".tv-depot").innerHTML = Object.keys(Boerse.depot()).length ? `Depot <b>${f2(w)} e⁻</b> <span class="${gv >= 0 ? "up" : "dn"}">${gv >= 0 ? "+" : "−"}${f2(Math.abs(gv))}</span>` : `Frei <b>${f2(Wallet.e())} e⁻</b>`;
      const K = kerzen(sym, raum), C = K.map((x) => x.c), m9 = ma(C, 9), m21 = ma(C, 21), L = Boerse.lang(sym);
      const seit = raum === "alles" && L.length ? ` · seit ${new Date(L[0][4]).toLocaleDateString("de-DE", { day: "numeric", month: "short" })}` : "";
      $(".tv-legende").innerHTML = `<span>${a.s} · ${RAUM.find((x) => x[0] === raum)[1]}${seit} · MertzExchange</span><span><i style="color:#f7f7f7">MA 9 ${m9[m9.length - 1] != null ? f2(m9[m9.length - 1]) : "–"}</i> <i style="color:#ff9800">MA 21 ${m21[m21.length - 1] != null ? f2(m21[m21.length - 1]) : "–"}</i></span>`;
    }
    function watch() {
      $(".tv-wliste").innerHTML = Boerse.AKTIEN.map((a) => {
        const k = Boerse.kurs(a.s), ch = Boerse.aenderung(a.s, 40), v = kerzenKurz(a.s, 40, 1).reduce((x, c) => x + c.v, 0), d = Boerse.depot()[a.s];
        return `<button class="tv-w ${a.s === sym ? "an" : ""}" data-s="${a.s}" role="option" aria-selected="${a.s === sym}"><span><i class="tv-mk ${ch >= 0 ? "up" : "dn"}"></i><b>${a.s}</b>${d ? `<sup>${d.n}</sup>` : ""}</span><span>${f2(k)}</span><span class="${ch >= 0 ? "up" : "dn"}">${pz(ch)}</span><span>${kurz(v)}</span></button>`;
      }).join("");
      root.querySelectorAll(".tv-w").forEach((b) => (b.onclick = () => { sym = b.dataset.s; menge = 1; terminalFuellen(); }));
    }
    function detail() {
      const a = AK(sym), k = Boerse.kurs(sym), L = Boerse.verlauf(sym), ch = Boerse.aenderung(sym, 40), abs = k - L[Math.max(0, L.length - 40)];
      const news = Boerse.news().find((x) => x.s === sym), K = kerzenKurz(sym, 240, 1), v = K.slice(-40).reduce((x, c) => x + c.v, 0), vAvg = (K.reduce((x, c) => x + c.v, 0) / Math.max(1, K.length)) * 40;
      const LL = Boerse.lang(sym), gesamt = LL.length ? k / LL[0][0] - 1 : 0;
      $(".tv-detail").innerHTML = `<div class="tv-dkopf"><i class="tv-logo" style="--f:${a.f}">${a.s.slice(0, 2)}</i><div><b>${a.s} / e⁻</b><small>${a.n} · MertzExchange</small></div></div>
        <div class="tv-gross"><b>${f2(k)}</b><small>e⁻</small><span class="${ch >= 0 ? "up" : "dn"}">${abs >= 0 ? "+" : "−"}${f2(Math.abs(abs))} ${pz(ch)}</span></div>
        <p class="tv-offen"><i></i>Markt offen</p>
        ${news ? `<p class="tv-news"><small>${Math.max(1, Math.round((Date.now() - news.t) / 60000))} Min · ${a.s}</small>${String(news.text).replace(/[<>&]/g, "")}</p>` : ""}
        <h4>Kennzahlen</h4><div class="tv-kv"><span>Volumen</span><b>${kurz(v)}</b><span>Ø Volumen</span><b>${kurz(vAvg)}</b><span>Tageshoch</span><b>${f2(Math.max(...L.slice(-40)))}</b><span>Tagestief</span><b>${f2(Math.min(...L.slice(-40)))}</b><span>Allzeithoch</span><b>${f2(Math.max(k, ...LL.map((x) => x[1])))}</b></div>
        <h4>Performance</h4><div class="tv-perf">${PERF.map(([lbl, n]) => { const p = Boerse.aenderung(sym, n); return `<div class="${p >= 0 ? "up" : "dn"}"><b>${pz(p)}</b><small>${lbl}</small></div>`; }).join("")}<div class="${gesamt >= 0 ? "up" : "dn"} ges"><b>${pz(gesamt)}</b><small>Alles</small></div></div>`;
    }
    function trade() {
      const k = Boerse.kurs(sym), d = Boerse.depot()[sym], e = Wallet.e(), ein = Boerse.einstieg(sym), max = Math.max(1, Math.floor(e / k)), g = d ? k * d.n - d.k : 0;
      menge = Math.max(1, menge);
      $(".tv-trade").innerHTML = `${d ? `<div class="tv-pos"><div><small>Position</small><b>${d.n} × ${sym}</b></div><div><small>Einstieg</small><b>${f2(ein)}</b></div><div><small>Wert</small><b>${f2(k * d.n)}</b></div><div><small>G/V</small><b class="${g >= 0 ? "up" : "dn"}">${g >= 0 ? "+" : "−"}${f2(Math.abs(g))}</b></div></div>` : `<div class="tv-pos leer">Keine Position in ${sym} · frei ${f2(e)} e⁻</div>`}
        <div class="tv-menge" role="group" aria-label="Anzahl">${[1, 5, 10, 50].map((x) => `<button data-m="${x}" class="${menge === x ? "an" : ""}">${x}</button>`).join("")}<button data-m="max" class="${menge === max && max > 50 ? "an" : ""}">Max</button>${d ? `<button data-m="alle" class="alle ${menge === d.n ? "an" : ""}">Alle ${d.n}</button>` : ""}<button data-eigen class="eigen ${![1, 5, 10, 50, max, d ? d.n : -1].includes(menge) ? "an" : ""}" aria-label="Eigene Anzahl eingeben">✎ ${![1, 5, 10, 50, max, d ? d.n : -1].includes(menge) ? menge : "Eigene"}</button></div>
        <div class="tv-kv2"><button class="tv-kauf" ${Math.ceil(k * menge) > e ? "disabled" : ""}><b>KAUFEN</b><small>${menge} × ${f2(k)} = ${f2(Math.ceil(k * menge))}</small></button><button class="tv-verk" ${!d || d.n < menge ? "disabled" : ""}><b>VERKAUFEN</b><small>${f2(Math.floor(k * menge))} e⁻</small></button></div>`;
      root.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { const dd = Boerse.depot()[sym]; menge = b.dataset.m === "max" ? max : b.dataset.m === "alle" ? (dd ? dd.n : 1) : +b.dataset.m; trade(); }));
      $("[data-eigen]").onclick = () => {
        if (!window.AtomSlot || !AtomSlot.eingabe) return;
        const dd = Boerse.depot()[sym], kk = Boerse.kurs(sym), bis = Math.max(max, dd ? dd.n : 0);
        AtomSlot.eingabe({ titel: `Wie viele ${sym}?`, info: `Kaufen bis ${max} Stück${dd ? ` · du hast ${dd.n} Stück` : ""}`, label: "Anzahl Aktien", einheit: "Stück", wert: menge, max: bis,
          vorschau: (n) => `${n} × ${f2(kk)} = ${f2(n * kk)} e⁻`, ok: (n) => { menge = n; trade(); } }, root);
      };
      $(".tv-kauf").onclick = () => { if (Boerse.kaufen(sym, menge)) blink("up"); };
      $(".tv-verk").onclick = () => { if (Boerse.verkaufen(sym, menge)) blink("dn"); };
    }
    function blink(art) { const t = $(".tv-trade"); if (!t) return; t.classList.remove("ok-up", "ok-dn"); void t.offsetWidth; t.classList.add("ok-" + art); try { navigator.vibrate && navigator.vibrate(30); } catch (x) {} }
    function chart() { if (cv && cv.isConnected) zeichnen(cv, sym, raum, Boerse.einstieg(sym)); }
    function terminalFuellen() { oben(); watch(); detail(); trade(); chart(); }
    function aufbauen() { if (sicht === "start") { if (ro) { ro.disconnect(); ro = null; } cv = null; startseite(); } else terminal(); }
    // Neuzeichnen bei jedem Kurs-Tick; solange ein Finger drauf ist, warten (sonst geht der Tipp verloren)
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    const neu = () => {
      if (root.dataset.ecash !== ich || !root.querySelector(".tv, .cs")) return aus();
      if (druck) { spaeter = true; if (sicht === "chart") chart(); return; }
      if (root.querySelector(".ein-box")) return;
      if (sicht === "start") startseite(); else terminalFuellen();
    };
    function aus() { removeEventListener("boerse", neu); removeEventListener("elektronen", neu); if (ro) ro.disconnect(); }
    addEventListener("boerse", neu); addEventListener("elektronen", neu);
    aufbauen();
    return { zeige: (s) => { sym = s; sicht = "chart"; aufbauen(); } };
  }
  return { start };
})();
// Belohnung: 100.000 e⁻ in Aktien → Skin „Björn Hubertus“ für Herr Mertz
(function () {
  const ZIEL = 100000;
  function pruefen() {
    if (!window.Skins || !window.Boerse || !window.Teacher || Skins.hat("bjoern") || Boerse.wert() < ZIEL) return;
    if (!Skins.geben("bjoern")) return;
    try { window.AtomSlot && AtomSlot.Ton && AtomSlot.Ton.gewinn(3); } catch (e) {}
    const el = document.createElement("div");
    el.className = "bj-toast"; el.setAttribute("role", "status");
    el.innerHTML = `<div class="bj-fig teacher-fig t-nod">${Teacher.svg("bjoern")}</div><div><small>100.000 e⁻ im Depot!</small><b>Neuer Skin: Björn Hubertus</b><span>Jetzt im Mertz-Store anziehen</span></div>
      <button class="bj-an">Anziehen</button><button class="bj-zu" aria-label="Schließen">✕</button>`;
    document.body.appendChild(el);
    const zu = () => { el.classList.add("weg"); setTimeout(() => el.remove(), 400); };
    el.querySelector(".bj-an").onclick = () => { Skins.anziehen("bjoern"); zu(); };
    el.querySelector(".bj-zu").onclick = zu;
    setTimeout(zu, 9000);
  }
  addEventListener("boerse", pruefen); addEventListener("elektronen", pruefen);
  setTimeout(pruefen, 1500);
})();
