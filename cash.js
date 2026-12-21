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
    { s: "DACH", n: "Grundschul-Dachdecker", p: 12, mu: 0.0009, sig: 0.075, f: "#c0392b" }
  ];
  const NEWS = [
    ["MRZ", 0.12, "Herr Mertz kauft neuen Bunsenbrenner"], ["MRZ", -0.1, "Herr Mertz vergisst die Schutzbrille"],
    ["CUO", 0.15, "Kupferblech-Rekord: alle Bleche wieder rot"], ["CUO", -0.14, "Tertiäre Alkohole streiken"],
    ["ETL", 0.18, "Ethanal riecht jetzt angeblich nach Zimt"], ["ETL", -0.16, "Kunden beschweren sich: stechender Geruch"],
    ["ACE", 0.25, "Nagellack-Saison startet"], ["ACE", -0.22, "Aceton verdampft aus dem Lager"],
    ["DACH", 0.35, "Kürbisse im Anflug!"], ["DACH", -0.2, "Halloween vorbei, keine Kürbisse"]
  ];
  // Mertz-Handy ohne Chemie: gleiche Kürzel, normale Firmen und Nachrichten
  if (window.NUR_HANDY) {
    const N = { MRZ: "Mertz AG", CUO: "Cuore Pizza", ETL: "Eteltech", ACE: "Ace Gaming", DACH: "Dachdecker Müller" };
    AKTIEN.forEach((a) => (a.n = N[a.s] || a.n));
    NEWS.splice(0, NEWS.length,
      ["MRZ", 0.12, "Herr Mertz eröffnet eigenes Café"], ["MRZ", -0.1, "Herr Mertz vergisst seinen Schlüssel"],
      ["CUO", 0.15, "Neue Pizza mit extra Käse wird zum Hit"], ["CUO", -0.14, "Pizzaofen kaputt – alle Filialen zu"],
      ["ETL", 0.18, "Eteltech bringt faltbares Handy"], ["ETL", -0.16, "Akku-Probleme: Rückruf gestartet"],
      ["ACE", 0.25, "Neues Spiel von Ace Gaming bricht Rekorde"], ["ACE", -0.22, "Server-Ausfall: Spieler wütend"],
      ["DACH", 0.35, "Sturm angekündigt – alle wollen neue Dächer"], ["DACH", -0.2, "Sonne pur, keiner braucht ein Dach"]);
  }
  const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random());
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || !D.k) { D = { k: {}, depot: {}, news: [], t: Date.now() }; AKTIEN.forEach((a) => { D.k[a.s] = [a.p]; }); for (let i = 0; i < 80; i++) step(true); }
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
    D.t = Date.now();
    if (!still) { save(); dispatchEvent(new Event("boerse")); }
  }
  function schub(s, f, still) { const L = D.k[s]; if (!L) return; L[L.length - 1] *= 1 + f; if (!still) { save(); dispatchEvent(new Event("boerse")); } }
  load(); save();
  setInterval(() => { if (!document.hidden) step(); }, TAKT);
  const kurs = (s) => { const L = D.k[s]; return L[L.length - 1]; };
  return {
    AKTIEN, TAKT, kurs, verlauf: (s) => D.k[s].slice(), news: () => D.news.slice(), depot: () => D.depot,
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

window.ECash = (function () {
  const f1 = (x) => (Math.abs(x) >= 100 ? Math.round(x).toLocaleString("de-DE") : x.toFixed(2).replace(".", ","));
  const pz = (x) => `${x >= 0 ? "▲" : "▼"} ${Math.abs(x * 100).toFixed(2).replace(".", ",")} %`;
  const zeit = (t) => new Date(t).toLocaleString("de-DE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const logo = (a) => `<span class="rv-logo" style="--f:${a.f}">${a.s.slice(0, 2)}</span>`;
  const RAUM = [["live", "Live", 40], ["5m", "5 Min", 200], ["alles", "Alles", 9999]];
  // Linien-Chart als SVG; ein: Einstiegskurs als waagerechte Linie
  function chart(L, w, h, o) {
    o = o || {};
    const werte = o.ein ? L.concat([o.ein]) : L, lo = Math.min(...werte), hi = Math.max(...werte), sp = hi - lo || 1, pad = o.pad || 4;
    const y = (v) => (h - pad - ((v - lo) / sp) * (h - pad * 2)).toFixed(1);
    const pts = L.map((v, i) => `${((i / Math.max(1, L.length - 1)) * w).toFixed(1)},${y(v)}`).join(" ");
    const up = L[L.length - 1] >= L[0], gid = "rvg" + Math.random().toString(36).slice(2, 7);
    let s = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="rv-chart ${up ? "up" : "down"}" aria-hidden="true">`;
    if (o.voll) s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g1"/><stop offset="1" class="g2"/></linearGradient></defs><polygon points="0,${h} ${pts} ${w},${h}" fill="url(#${gid})"/>`;
    if (o.ein) s += `<line x1="0" x2="${w}" y1="${y(o.ein)}" y2="${y(o.ein)}" class="rv-ein"/>`;
    s += `<polyline points="${pts}"/>`;
    if (o.voll) { const last = L[L.length - 1]; s += `<circle cx="${w}" cy="${y(last)}" r="4" class="rv-punkt"/>`; }
    return s + `</svg>`;
  }
  function start(root) {
    let tab = "konto", sym = null, menge = 1, raum = "live", sicher = 0, meldung = "";
    // „Alles verkaufen“: erst tippen, dann innerhalb von 3 s nochmal tippen zum Bestätigen
    const allesKnopf = (wert) => Object.keys(Boerse.depot()).length ? `<button class="rv-alles${Date.now() < sicher ? " sicher" : ""}" data-alles>${Date.now() < sicher ? `Wirklich? Nochmal tippen` : `Alles verkaufen`}<small>${f1(wert)} e⁻</small></button>` : "";
    const ich = String(Math.random()); root.dataset.ecash = ich;
    function bild() {
      const e = Wallet.e(), wert = Boerse.wert(), einsatz = Boerse.einsatz(), gv = wert - einsatz;
      let inhalt = "";
      if (tab === "konto") {
        inhalt = `<section class="rv-top"><small>Hauptkonto · e⁻</small><b>${e.toLocaleString("de-DE")}<i>e⁻</i></b>
            <span class="rv-pill">Gesamt ${f1(e + wert)} e⁻</span>
            <div class="rv-aktionen"><button data-t="aktien"><i>📈</i>Investieren</button><button data-t="news"><i>📰</i>News</button><button data-t="verlauf"><i>🧾</i>Verlauf</button></div></section>
          <div class="rv-karte"><div class="rv-kopf"><b>Depot</b><span class="${gv >= 0 ? "p" : "m"}">${einsatz ? (gv >= 0 ? "+" : "−") + f1(Math.abs(gv)) + " e⁻" : ""}</span></div>
            ${Object.keys(Boerse.depot()).length ? Object.entries(Boerse.depot()).map(([s, d]) => { const a = Boerse.AKTIEN.find((x) => x.s === s), k = Boerse.kurs(s), g = k * d.n - d.k; return `<button class="rv-zeile" data-s="${s}">${logo(a)}<span class="rv-n"><b>${a.n}</b><small>${d.n} Stück</small></span><span class="rv-k"><b>${f1(k * d.n)} e⁻</b><small class="${g >= 0 ? "p" : "m"}">${g >= 0 ? "+" : "−"}${f1(Math.abs(g))}</small></span></button>`; }).join("") : `<p class="rv-leer">Noch keine Aktien. Tippe auf „Investieren“.</p>`}${allesKnopf(wert)}</div>
          <div class="rv-karte"><div class="rv-kopf"><b>Letzte Buchungen</b></div>${Wallet.log().slice(0, 4).map(zeileLog).join("")}</div>`;
      } else if (tab === "verlauf") {
        inhalt = `<div class="rv-titel"><button class="rv-zur" data-t="konto" aria-label="Zurück">‹</button><b>Verlauf</b></div><div class="rv-karte">${Wallet.log().slice(0, 40).map(zeileLog).join("")}</div>`;
      } else if (tab === "aktien" && !sym) {
        inhalt = `<div class="rv-titel"><button class="rv-zur" data-t="konto" aria-label="Zurück">‹</button><b>Investieren</b></div>
          <div class="rv-karte rv-mini"><small>Depotwert</small><b>${f1(wert)} e⁻</b><span class="${gv >= 0 ? "p" : "m"}">${einsatz ? `${gv >= 0 ? "+" : "−"}${f1(Math.abs(gv))} e⁻ seit Kauf` : "Frei: " + e + " e⁻"}</span>${allesKnopf(wert)}</div>
          <div class="rv-karte">${Boerse.AKTIEN.map((a) => { const ch = Boerse.aenderung(a.s), d = Boerse.depot()[a.s]; return `<button class="rv-zeile" data-s="${a.s}">${logo(a)}<span class="rv-n"><b>${a.n}</b><small>${a.s}${d ? ` · ${d.n} Stück` : ""}</small></span>${chart(Boerse.verlauf(a.s).slice(-40), 56, 24, { ein: Boerse.einstieg(a.s) })}<span class="rv-k"><b>${f1(Boerse.kurs(a.s))}</b><small class="rv-ch ${ch >= 0 ? "p" : "m"}">${pz(ch)}</small></span></button>`; }).join("")}</div>`;
      } else if (tab === "aktien") {
        const a = Boerse.AKTIEN.find((x) => x.s === sym), k = Boerse.kurs(sym), d = Boerse.depot()[sym], n = RAUM.find((x) => x[0] === raum)[2], L = Boerse.verlauf(sym).slice(-n), ch = L[L.length - 1] / L[0] - 1, ein = Boerse.einstieg(sym), max = Math.floor(e / k);
        const g = d ? k * d.n - d.k : 0;
        menge = Math.max(1, menge);
        inhalt = `<div class="rv-titel"><button class="rv-zur" data-zur aria-label="Zurück">‹</button>${logo(a)}<b>${a.n}</b></div>
          <div class="rv-kurs"><b>${f1(k)} e⁻</b><span class="${ch >= 0 ? "p" : "m"}">${pz(ch)}</span></div>
          <div class="rv-gross">${chart(L, 320, 150, { voll: 1, ein, pad: 10 })}${ein ? `<span class="rv-ein-lbl" style="--y:${(() => { const lo = Math.min(...L, ein), hi = Math.max(...L, ein); return ((hi - ein) / (hi - lo || 1)) * 100; })()}%">Dein Einstieg ${f1(ein)}</span>` : ""}</div>
          <div class="rv-raum" role="group" aria-label="Zeitraum">${RAUM.map(([id, t]) => `<button data-raum="${id}" class="${raum === id ? "an" : ""}">${t}</button>`).join("")}</div>
          ${d ? `<div class="rv-karte rv-pos"><div><small>Deine Position</small><b>${d.n} Stück · ${f1(k * d.n)} e⁻</b></div><div><small>Gewinn/Verlust</small><b class="${g >= 0 ? "p" : "m"}">${g >= 0 ? "+" : "−"}${f1(Math.abs(g))} e⁻</b></div></div>` : ""}
          <div class="rv-menge" role="group" aria-label="Anzahl">${[1, 5, 10].map((x) => `<button data-m="${x}" class="${menge === x ? "an" : ""}">${x}</button>`).join("")}<button data-m="max" class="${menge === max && max > 10 ? "an" : ""}">Max</button>${d ? `<button data-m="alle" class="rv-m-alle ${menge === d.n ? "an" : ""}">Alle ${d.n}</button>` : ""}</div>
          <div class="rv-kv"><button class="rv-kauf" ${Math.ceil(k * menge) > e ? "disabled" : ""}>Kaufen<small>${Math.ceil(k * menge)} e⁻</small></button><button class="rv-verk" ${!d || d.n < menge ? "disabled" : ""}>Verkaufen<small>${Math.floor(k * menge)} e⁻</small></button></div>`;
      } else {
        inhalt = `<div class="rv-titel"><button class="rv-zur" data-t="konto" aria-label="Zurück">‹</button><b>Börsen-News</b></div><div class="rv-karte">${Boerse.news().length ? Boerse.news().map((x) => { const a = Boerse.AKTIEN.find((y) => y.s === x.s); return `<div class="rv-news">${logo(a)}<span><b>${x.text}</b><small>${zeit(x.t)} · <span class="${x.f >= 0 ? "p" : "m"}">${pz(x.f)}</span></small></span></div>`; }).join("") : `<p class="rv-leer">Noch keine News. Schau später nochmal rein.</p>`}</div>`;
      }
      const sc = root.querySelector(".rv-body") ? root.querySelector(".rv-body").scrollTop : 0;
      root.innerHTML = `<div class="rv"><div class="rv-body">${inhalt}</div>${meldung ? `<div class="rv-toast" role="status">${meldung}</div>` : ""}
        <nav>${[["konto", "🏠", "Start"], ["aktien", "📈", "Aktien"], ["news", "📰", "News"]].map(([t, ic, n]) => `<button data-t="${t}" class="${tab === t || (t === "konto" && tab === "verlauf") ? "an" : ""}"><i>${ic}</i>${n}</button>`).join("")}</nav></div>`;
      root.querySelector(".rv-body").scrollTop = sc;
      root.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; sym = null; bild(); root.querySelector(".rv-body").scrollTop = 0; }));
      root.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { tab = "aktien"; sym = b.dataset.s; menge = 1; bild(); root.querySelector(".rv-body").scrollTop = 0; }));
      const z = root.querySelector("[data-zur]"); if (z) z.onclick = () => { sym = null; bild(); };
      root.querySelectorAll("[data-raum]").forEach((b) => (b.onclick = () => { raum = b.dataset.raum; bild(); }));
      root.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { const d = Boerse.depot()[sym]; menge = b.dataset.m === "max" ? Math.max(1, Math.floor(Wallet.e() / Boerse.kurs(sym))) : b.dataset.m === "alle" ? (d ? d.n : 1) : +b.dataset.m; bild(); }));
      const ab = root.querySelector("[data-alles]");
      if (ab) ab.onclick = () => {
        if (Date.now() >= sicher) { sicher = Date.now() + 3000; bild(); setTimeout(() => { if (root.querySelector("[data-alles].sicher")) bild(); }, 3050); return; }
        sicher = 0; const erl = Boerse.alleVerkaufen(); meldung = `+${erl.toLocaleString("de-DE")} e⁻ – alles verkauft`;
        try { navigator.vibrate && navigator.vibrate(40); } catch (x) {}
        if (window.AtomSlot && AtomSlot.Ton) AtomSlot.Ton.gewinn(1);
        bild(); setTimeout(() => { meldung = ""; if (root.querySelector(".rv-toast")) bild(); }, 2200);
      };
      const kb = root.querySelector(".rv-kauf"); if (kb) kb.onclick = () => Boerse.kaufen(sym, menge);
      const vb = root.querySelector(".rv-verk"); if (vb) vb.onclick = () => Boerse.verkaufen(sym, menge);
    }
    const zeileLog = (l) => `<div class="rv-log"><span class="rv-ic ${l.n >= 0 ? "p" : "m"}">${l.n >= 0 ? "↓" : "↑"}</span><span class="rv-n"><b>${String(l.g).replace(/[<>&]/g, "")}</b><small>${zeit(l.t)}</small></span><em class="${l.n >= 0 ? "p" : "m"}">${l.n >= 0 ? "+" : "−"}${Math.abs(l.n)} e⁻</em></div>`;
    // Kurse ticken alle 1,5 s: solange ein Finger auf dem Bildschirm ist, nicht neu zeichnen, sonst geht der Tipp verloren
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    const neu = () => { if (!root.querySelector(".rv") || root.dataset.ecash !== ich) return aus(); if (druck) { spaeter = true; return; } bild(); };
    function aus() { removeEventListener("boerse", neu); removeEventListener("elektronen", neu); }
    addEventListener("boerse", neu); addEventListener("elektronen", neu);
    bild();
  }
  return { start };
})();
