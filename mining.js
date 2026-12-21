// Krypto-Mining: Handy-App (handy.js öffnet sie mit Mining.start(root)).
// Rechner kaufen, die MertzCoin (MRC) schürfen. Die Coins verkauft man zum aktuellen Börsenkurs von MRC (cash.js / Boerse).
// Strom kostet jede Minute Geld vom Konto. Kein Geld: Strom aus, nichts wird geschürft.
// Übertakten: fast doppelt so viele Coins, aber doppelter Strom und es wird heiß. Ab 100 °C brennt ein Rechner durch.
// Kühlung senkt die Temperatur. Läuft weiter, solange die Seite offen ist; war sie zu, wird bis zu 2 Stunden ohne Übertakten nachgerechnet.
// Gespeichert in localStorage „mertzlab-mining“.
window.Mining = (function () {
  const KEY = "mertzlab-mining", MIN = 60000, TAKT = 1000;
  // p = Preis, c = MRC pro Minute, w = Strom e⁻ pro Minute, hz = Hitze
  const RIGS = [
    { id: "toaster", n: "Toaster-PC", t: "Uralt, laut, aber er schürft.", p: 300, c: 1.6, w: 1, hz: 1, f: "#9aa5b1" },
    { id: "gtx", n: "Gaming-PC", t: "RGB macht schneller. Angeblich.", p: 1500, c: 8.5, w: 4, hz: 2, f: "#2fbf6b" },
    { id: "rtx", n: "RTX-Monster", t: "Drei Lüfter, eine Mission.", p: 6000, c: 37, w: 15, hz: 3.5, f: "#4f8cff" },
    { id: "rig", n: "Mining-Rig", t: "Sechs Grafikkarten im offenen Rahmen.", p: 25000, c: 165, w: 60, hz: 6, f: "#a259ff" },
    { id: "asic", n: "ASIC-Miner", t: "Kann nur eins: MertzCoin.", p: 100000, c: 720, w: 230, hz: 9, f: "#ff8a3d" },
    { id: "quant", n: "Quanten-Miner", t: "Schürft in mehreren Universen gleichzeitig.", p: 500000, c: 4000, w: 1100, hz: 14, f: "#ff4dd2" }
  ];
  // Kühlung: k = Grad weniger
  const KUEHL = [
    { n: "Keine Kühlung", p: 0, k: 0, e: "🌡️" },
    { n: "Tischventilator", p: 800, k: 10, e: "🌀" },
    { n: "Wasserkühlung", p: 6000, k: 22, e: "💧" },
    { n: "Klimaanlage", p: 40000, k: 36, e: "❄️" },
    { n: "Eisbad", p: 250000, k: 55, e: "🧊" }
  ];
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const f2 = (n) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const kurs = () => (window.Boerse ? Boerse.kurs("MRC") : 4);
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || typeof D.rigs !== "object") D = { rigs: {}, coins: 0, an: true, oc: false, temp: 25, kuehl: 0, t: Date.now(), strom: 0, total: 0, kaputt: 0 };
  }
  // Strom, der noch nicht abgebucht ist, zählt im Gewinn mit
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("mining")); };
  load();
  addEventListener("storage", (e) => { if (e.key === KEY) load(); });
  const anzahl = () => Object.values(D.rigs).reduce((a, n) => a + n, 0);
  const rate = (oc) => RIGS.reduce((a, r) => a + (D.rigs[r.id] || 0) * r.c, 0) * ((oc ?? D.oc) ? 1.8 : 1);
  const stromProMin = (oc) => RIGS.reduce((a, r) => a + (D.rigs[r.id] || 0) * r.w, 0) * ((oc ?? D.oc) ? 2 : 1);
  const hitze = () => RIGS.reduce((a, r) => a + (D.rigs[r.id] || 0) * r.hz, 0);
  // Zieltemperatur: Raum 24 °C + Abwärme (übertaktet viel mehr) − Kühlung
  const ziel = () => { const h = hitze(); if (!D.an || !h) return 22; return Math.max(26, 24 + Math.sqrt(h) * (D.oc ? 21 : 7.5) - KUEHL[D.kuehl].k); };
  const preis = (r) => Math.round(r.p * Math.pow(1.15, D.rigs[r.id] || 0)); // jeder weitere wird teurer
  const wert = () => D.coins * kurs();
  let warnung = null, letzteTick = Date.now();

  function laufen(ms, oc) {
    const min = ms / MIN, s = stromProMin(oc) * min;
    D.strom += s;
    D.coins += rate(oc) * min; D.total += rate(oc) * min;
  }
  // Strom einmal pro voller Einheit abbuchen; kein Geld mehr → Strom aus
  function stromZahlen() {
    // nur alle ~5 Minuten eine Buchung, damit die Umsätze nicht voll Strom stehen
    const n = Math.floor(D.strom);
    if (n < 1 || D.strom < stromProMin(false) * 5) return;
    if (Wallet.e() >= n) { Wallet.sub(n, "Mining: Strom"); D.strom -= n; }
    else { D.an = false; D.strom = 0; warnung = { t: "⚡ Strom abgestellt! Nicht genug Geld auf dem Konto.", bis: Date.now() + 6000 }; }
  }
  function tick() {
    const jetzt = Date.now(), dt = Math.min(jetzt - D.t, 2 * 60 * MIN);
    if (D.an && anzahl() && dt > 0) {
      if (jetzt - letzteTick > 5000 || dt > 5000) laufen(dt, false); // Seite war zu oder im Hintergrund: ohne Übertakten nachrechnen
      else {
        laufen(dt, D.oc);
        D.temp += (ziel() - D.temp) * 0.06;
        if (D.temp >= 100) durchbrennen();
      }
      stromZahlen();
    } else D.temp += (22 - D.temp) * 0.08;
    D.t = jetzt; letzteTick = jetzt;
    save();
  }
  function durchbrennen() {
    const teure = RIGS.filter((r) => D.rigs[r.id]).sort((a, b) => b.p - a.p)[0];
    if (!teure) return;
    // der teuerste brennt durch
    D.rigs[teure.id]--; if (!D.rigs[teure.id]) delete D.rigs[teure.id];
    D.kaputt++; D.oc = false; D.temp = 72;
    warnung = { t: `🔥 ${teure.n} ist durchgebrannt! Übertakten wurde ausgeschaltet.`, bis: Date.now() + 7000, feuer: 1 };
    try { navigator.vibrate && navigator.vibrate([80, 60, 120]); } catch (e) {}
  }
  setInterval(tick, TAKT);

  function kaufen(id) { const r = RIGS.find((x) => x.id === id), p = preis(r); if (!Wallet.sub(p, "Mining: " + r.n)) return false; D.rigs[id] = (D.rigs[id] || 0) + 1; save(); return true; }
  function kuehlKaufen() { const k = KUEHL[D.kuehl + 1]; if (!k || !Wallet.sub(k.p, "Mining: " + k.n)) return false; D.kuehl++; save(); return true; }
  function verkaufen(anteil) { const c = D.coins * anteil, n = Math.floor(c * kurs()); if (n < 1) return 0; D.coins -= c; save(); Wallet.add(n, `Mining: ${f2(c)} MRC verkauft`); return n; }

  // ---------- Zeichnen ----------
  function rigSvg(r, i, heiss, aktiv) {
    const L = "#0b0b14", f = r.f, an = aktiv ? "an" : "";
    const luefter = (x, y, rr) => `<g class="mn-fan ${an}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${rr}" fill="#14141f" stroke="${f}" stroke-width="1.4"/>${[0, 120, 240].map((a) => `<path d="M${x} ${y} q${rr * 0.9} ${-rr * 0.2} ${rr * 0.7} ${-rr * 0.8}z" fill="${f}" opacity=".8" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>`;
    let k;
    if (r.id === "toaster") k = `<rect x="6" y="8" width="38" height="44" rx="3" fill="#cfd6de" stroke="${L}" stroke-width="1.6"/><rect x="11" y="13" width="28" height="4" rx="1" fill="#6b7280"/><rect x="11" y="20" width="28" height="4" rx="1" fill="#6b7280"/>${luefter(25, 38, 8)}`;
    else if (r.id === "gtx") k = `<rect x="6" y="4" width="38" height="50" rx="3" fill="#1a1a26" stroke="${L}" stroke-width="1.6"/><rect x="8" y="6" width="34" height="46" rx="2" fill="none" stroke="${f}" stroke-width="1.2" class="mn-rgb"/>${luefter(25, 20, 8)}${luefter(25, 40, 8)}`;
    else if (r.id === "rtx") k = `<rect x="2" y="18" width="46" height="22" rx="3" fill="#20202c" stroke="${L}" stroke-width="1.6"/>${luefter(11, 29, 7)}${luefter(25, 29, 7)}${luefter(39, 29, 7)}<rect x="2" y="40" width="46" height="3" fill="${f}"/>`;
    else if (r.id === "rig") k = `<path d="M3 10 v42 M47 10 v42 M3 12 h44" stroke="#6b7280" stroke-width="2"/>${[0, 1, 2].map((j) => `<rect x="${6 + j * 14}" y="14" width="11" height="34" rx="2" fill="#20202c" stroke="${f}" stroke-width="1.2"/>${luefter(11.5 + j * 14, 24, 4.4)}${luefter(11.5 + j * 14, 38, 4.4)}`).join("")}`;
    else if (r.id === "asic") k = `<rect x="4" y="12" width="42" height="34" rx="3" fill="#8a8f99" stroke="${L}" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5].map((j) => `<path d="M${9 + j * 6.4} 16 v26" stroke="#5b6170" stroke-width="2.6"/>`).join("")}${luefter(44, 29, 9)}<circle cx="9" cy="42" r="1.6" fill="#2fbf6b" class="mn-led ${an}"/>`;
    else k = `<rect x="7" y="6" width="36" height="46" rx="10" fill="#120a24" stroke="${f}" stroke-width="1.8"/><circle cx="25" cy="29" r="11" fill="none" stroke="${f}" stroke-width="1.4" class="mn-ring ${an}"/><circle cx="25" cy="29" r="5" fill="${f}" class="mn-kern ${an}"/><ellipse cx="25" cy="29" rx="16" ry="5" fill="none" stroke="#7cf" stroke-width="1" class="mn-ring b ${an}"/>`;
    return `<svg viewBox="0 0 50 56" class="mn-rig ${heiss ? "heiss" : ""}" style="--d:${(i % 5) * 0.13}s" aria-hidden="true">${k}</svg>`;
  }
  function start(root) {
    const ich = String(Math.random()); root.dataset.mining = ich;
    let tab = "farm", sicher = 0;
    const $ = (q) => root.querySelector(q);
    function zeichnen() {
      if (root.dataset.mining !== ich) return;
      const k = kurs(), r = D.an ? rate() : 0, sp = D.an ? stromProMin() : 0, gewinn = r * k - sp, T = D.temp, sc = $(".mn-body") ? $(".mn-body").scrollTop : 0;
      const heiss = T >= 85, warm = T >= 65, aktiv = D.an && anzahl() > 0;
      const liste = RIGS.flatMap((x) => Array.from({ length: Math.min(D.rigs[x.id] || 0, 12) }, () => x));
      const ch = window.Boerse ? Boerse.aenderung("MRC", 40) : 0;
      let inhalt;
      if (tab === "farm") {
        inhalt = `<div class="mn-links"><section class="mn-raum ${aktiv ? "laeuft" : ""} ${D.oc && aktiv ? "oc" : ""} ${heiss ? "heiss" : ""}">
            <div class="mn-regal">${liste.length ? liste.map((x, i) => rigSvg(x, i, heiss, aktiv)).join("") : `<p class="mn-leer">Noch keine Rechner. Kauf unten deinen ersten Toaster-PC!</p>`}</div>
            ${aktiv ? `<div class="mn-coins" aria-hidden="true">${Array.from({ length: D.oc ? 7 : 4 }, (_, i) => `<i style="--i:${i}">M</i>`).join("")}</div>` : ""}
            ${warnung && Date.now() < warnung.bis ? `<div class="mn-warn ${warnung.feuer ? "feuer" : ""}" role="alert">${warnung.t}</div>` : ""}</section>
          <section class="mn-wallet"><small>Geschürft</small><b class="mn-zahl">${D.coins.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} <i>MRC</i></b>
            <span><i class="mn-eq">≈ ${f2(D.coins * k)} e⁻</i> · 1 MRC = ${f2(k)} e⁻ <em class="${ch >= 0 ? "plus" : "minus"}">${ch >= 0 ? "▲" : "▼"} ${Math.abs(ch * 100).toFixed(1).replace(".", ",")}%</em></span>
            <div class="mn-vk"><button data-vk=".5" ${D.coins * k < 1 ? "disabled" : ""}>Hälfte verkaufen</button><button data-vk="1" class="alle ${Date.now() < sicher ? "sicher" : ""}" ${D.coins * k < 1 ? "disabled" : ""}>${Date.now() < sicher ? "Wirklich alles?" : `Alles verkaufen · ${fmt(D.coins * k)} e⁻`}</button></div></section>
          </div><div class="mn-rechts"><section class="mn-stats">
            <div><small>Hashrate</small><b>${f2(r)}</b><span>MRC/min</span></div>
            <div><small>Strom</small><b class="minus">−${fmt(sp)}</b><span>e⁻/min</span></div>
            <div><small>Gewinn</small><b class="${gewinn >= 0 ? "plus" : "minus"}">${gewinn >= 0 ? "+" : "−"}${fmt(Math.abs(gewinn))}</b><span>e⁻/min</span></div></section>
          <section class="mn-temp ${heiss ? "heiss" : warm ? "warm" : ""}"><div class="mn-tk"><b>${Math.round(T)} °C</b><small>${heiss ? "GEFAHR! Gleich brennt was durch" : warm ? "Wird warm…" : "Alles cool"}</small></div>
            <i class="mn-tbar"><i style="width:${Math.min(100, T)}%"></i><em style="left:85%"></em></i>
            <div class="mn-schalter"><button data-an class="${D.an ? "an" : ""}" aria-pressed="${D.an}">${D.an ? "⏻ Läuft" : "⏻ Aus"}</button><button data-oc class="oc ${D.oc ? "an" : ""}" aria-pressed="${D.oc}" ${anzahl() ? "" : "disabled"}>⚡ Übertakten ${D.oc ? "AN" : "aus"}</button></div>
            <p class="mn-klein">Übertakten: ×1,8 Coins, doppelter Strom, viel mehr Hitze. Ab 100 °C brennt dein teuerster Rechner durch.</p></section></div>`;
      } else {
        const kk = KUEHL[D.kuehl + 1];
        inhalt = `<div class="mn-links"><section class="mn-karte"><h3>Rechner kaufen</h3>${RIGS.map((x) => { const p = preis(x), n = D.rigs[x.id] || 0; return `<div class="mn-ang" style="--f:${x.f}"><span class="mn-ab">${rigSvg(x, 0, false, true)}</span><span><b>${x.n}${n ? ` <sup>×${n}</sup>` : ""}</b><small>${x.t}</small><em>${f2(x.c)} MRC/min · Strom ${fmt(x.w)} e⁻/min</em></span><button class="mn-kauf" data-kauf="${x.id}" ${Wallet.e() < p ? "disabled" : ""}><b>${fmt(p)}</b><small>e⁻</small></button></div>`; }).join("")}<p class="mn-klein">Jeder weitere Rechner der gleichen Sorte kostet 15 % mehr.</p></section></div>
          <div class="mn-rechts"><section class="mn-karte"><h3>Kühlung <small>${KUEHL[D.kuehl].e} ${KUEHL[D.kuehl].n} · −${KUEHL[D.kuehl].k} °C</small></h3>
            ${kk ? `<div class="mn-ang"><span class="mn-ab mn-emoji">${kk.e}</span><span><b>${kk.n}</b><small>Senkt die Temperatur um ${kk.k} °C.</small></span><button class="mn-kauf" data-kuehl ${Wallet.e() < kk.p ? "disabled" : ""}><b>${fmt(kk.p)}</b><small>e⁻</small></button></div>` : `<p class="mn-klein">🧊 Beste Kühlung schon gekauft.</p>`}</section>
          <section class="mn-karte"><h3>Statistik</h3><div class="mn-kv"><span>Rechner</span><b>${anzahl()}</b><span>Insgesamt geschürft</span><b>${f2(D.total)} MRC</b><span>Durchgebrannt</span><b>${D.kaputt}</b></div></section></div>`;
      }
      root.innerHTML = `<div class="mn ${D.oc && aktiv ? "oc" : ""}"><header class="mn-kopf"><b>Mertz<span>Mining</span></b><span class="mn-geld">${fmt(Wallet.e())} e⁻</span></header>
        <div class="mn-body">${inhalt}</div>
        <nav class="mn-nav"><button data-tab="farm" class="${tab === "farm" ? "an" : ""}"><span>⛏️</span>Farm</button><button data-tab="shop" class="${tab === "shop" ? "an" : ""}"><span>🛒</span>Hardware</button></nav></div>`;
      $(".mn-body").scrollTop = sc;
      binden();
    }
    function binden() {
      root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; zeichnen(); $(".mn-body").scrollTop = 0; }));
      const an = $("[data-an]"); if (an) an.onclick = () => { D.an = !D.an; D.t = Date.now(); save(); zeichnen(); };
      const oc = $("[data-oc]"); if (oc) oc.onclick = () => { D.oc = !D.oc; save(); zeichnen(); };
      root.querySelectorAll("[data-vk]").forEach((b) => (b.onclick = () => {
        const a = +b.dataset.vk;
        if (a === 1 && Date.now() >= sicher) { sicher = Date.now() + 3000; zeichnen(); return; }
        sicher = 0; const n = verkaufen(a); if (n) { try { AtomSlot.Ton.gewinn(1); } catch (e) {} } zeichnen();
      }));
      root.querySelectorAll("[data-kauf]").forEach((b) => (b.onclick = () => { if (kaufen(b.dataset.kauf)) { try { AtomSlot.Ton.gewinn(1); } catch (e) {} if (!D.an) { D.an = true; D.t = Date.now(); } zeichnen(); } }));
      const kb = $("[data-kuehl]"); if (kb) kb.onclick = () => { if (kuehlKaufen()) zeichnen(); };
    }
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    function neu() {
      if (root.dataset.mining !== ich || !root.querySelector(".mn")) return aus();
      if (druck) { spaeter = true; return; }
      // nur die Zahlen auffrischen, die Animationen laufen weiter
      if (tab === "farm" && $(".mn-raum")) { teile(); return; }
      zeichnen();
    }
    let zuletztRigs = "";
    function teile() {
      const sig = JSON.stringify([D.rigs, D.an, D.oc, D.temp >= 85, D.temp >= 65, warnung && Date.now() < warnung.bis, Date.now() < sicher, D.coins * kurs() >= 1]);
      if (sig !== zuletztRigs) { zuletztRigs = sig; zeichnen(); return; }
      const z = $(".mn-zahl"); if (z) z.innerHTML = `${D.coins.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} <i>MRC</i>`;
      const eq = $(".mn-eq"); if (eq) eq.textContent = `≈ ${f2(D.coins * kurs())} e⁻`;
      const t = $(".mn-tk b"); if (t) t.textContent = Math.round(D.temp) + " °C";
      const tb = $(".mn-tbar>i"); if (tb) tb.style.width = Math.min(100, D.temp) + "%";
      const g = $(".mn-geld"); if (g) g.textContent = fmt(Wallet.e()) + " e⁻";
      const vk = $("[data-vk='1']"); if (vk && Date.now() >= sicher) vk.textContent = `Alles verkaufen · ${fmt(D.coins * kurs())} e⁻`;
    }
    function aus() { removeEventListener("mining", neu); }
    addEventListener("mining", neu);
    zeichnen();
  }
  return { start, wert, _D: () => D };
})();
