// Mertz Bank: Handy-App (handy.js öffnet sie mit Bank.start(root)).
// Sparbuch: Geld vom Konto (wallet.js) parken, alle 10 Minuten 0,5 % Zinsen (beim Öffnen nachgerechnet, höchstens 12 Stunden).
// Kredite: Geld sofort aufs Konto, zurück mit Zinsen bis zur Frist. Welche Kredite man bekommt, hängt vom Kredit-Score ab.
// Frist verpasst: Mahnung (+10 % und Score −20, 30 Minuten Nachfrist). Wieder verpasst: Inkasso holt sich das Geld vom Konto und Sparbuch.
// Pünktlich ganz zurückgezahlt: Score +10. Gespeichert in localStorage „mertzlab-bank“.
window.Bank = (function () {
  const KEY = "mertzlab-bank", MIN = 60000, SPAR_TAKT = 10 * MIN, SPAR_ZINS = 0.005, SPAR_MAX = 72, MAX_KREDITE = 3;
  const ANGEBOTE = [
    { id: "mini", n: "Mini-Kredit", b: 100, z: 0.1, d: 30, s: 0, f: "#4fb3ff" },
    { id: "std", n: "Standard-Kredit", b: 500, z: 0.15, d: 60, s: 40, f: "#2fbf6b" },
    { id: "gross", n: "Großkredit", b: 2000, z: 0.2, d: 180, s: 60, f: "#ffb12b" },
    { id: "mega", n: "Mega-Kredit", b: 10000, z: 0.3, d: 360, s: 80, f: "#a259ff" }
  ];
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || typeof D.spar !== "number") D = { spar: 0, sparT: Date.now(), kredite: [], score: 50, log: [], nr: 1 };
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("bank")); };
  const merk = (n, g) => { D.log.unshift({ n: Math.round(n), g, t: Date.now() }); D.log.length = Math.min(D.log.length, 40); };
  const score = (d) => { D.score = Math.max(0, Math.min(100, D.score + d)); };
  load();
  addEventListener("storage", (e) => { if (e.key === KEY) { load(); dispatchEvent(new Event("bank")); } });

  // Zinsen und Fristen nachrechnen (läuft alle paar Sekunden, auch wenn die App zu ist)
  let imTick = false; // Wallet-Buchungen lösen Ereignisse aus, die wieder tick() rufen: nie doppelt rechnen
  function tick() {
    if (imTick) return; imTick = true;
    try { tickInnen(); } finally { imTick = false; }
  }
  function tickInnen() {
    const jetzt = Date.now(); let neu = false;
    const p = Math.floor((jetzt - D.sparT) / SPAR_TAKT);
    if (p > 0) {
      const n = Math.min(p, SPAR_MAX), vorher = D.spar;
      if (D.spar > 0) { D.spar = Math.round(D.spar * Math.pow(1 + SPAR_ZINS, n) * 100) / 100; if (Math.floor(D.spar) > Math.floor(vorher)) merk(D.spar - vorher, "Sparzinsen"); }
      D.sparT += p * SPAR_TAKT; neu = true;
    }
    for (const k of D.kredite) {
      if (k.offen <= 0 || jetzt < k.faellig) continue;
      if (!k.gemahnt) {
        const geb = Math.ceil(k.offen * 0.1); k.offen += geb; k.gemahnt = 1; k.faellig = jetzt + 30 * MIN; score(-20);
        merk(-geb, `Mahngebühr: ${k.n}`); meldung(`Mahnung! ${k.n} ist überfällig: +${fmt(geb)} e⁻ Gebühr. Du hast 30 Minuten.`, "rot");
      } else {
        // Inkasso: erst Konto, dann Sparbuch
        let hol = Math.min(Wallet.e(), Math.ceil(k.offen));
        if (hol > 0) { k.offen -= hol; Wallet.sub(hol, `Inkasso: ${k.n}`); }
        const ausSpar = Math.min(Math.floor(D.spar), Math.ceil(Math.max(0, k.offen)));
        if (ausSpar > 0) { D.spar -= ausSpar; k.offen -= ausSpar; hol += ausSpar; }
        merk(-hol, `Inkasso: ${k.n}`); score(-10);
        if (k.offen > 0.5) { k.faellig = jetzt + 30 * MIN; meldung(`Inkasso hat ${fmt(hol)} e⁻ geholt. Es fehlen noch ${fmt(k.offen)} e⁻!`, "rot"); }
        else { k.offen = 0; meldung(`Inkasso hat ${fmt(hol)} e⁻ geholt. ${k.n} ist jetzt bezahlt.`, "rot"); }
      }
      neu = true;
    }
    const vorher = D.kredite.length; D.kredite = D.kredite.filter((k) => k.offen > 0.5);
    if (neu || vorher !== D.kredite.length) save();
  }
  // Hinweis unten am Bildschirm (auch außerhalb der App)
  function meldung(text, art) {
    if (!document.body) return;
    const m = document.createElement("div"); m.className = "bk-meldung " + (art || ""); m.setAttribute("role", "status"); m.textContent = text;
    (document.querySelector(".hy:not([hidden]) .hy-phone") || document.body).appendChild(m);
    setTimeout(() => m.remove(), 5200);
  }

  const schulden = () => D.kredite.reduce((a, k) => a + k.offen, 0);
  const ueberfaellig = () => D.kredite.some((k) => k.gemahnt);
  const darf = (a) => D.score >= a.s && D.kredite.length < MAX_KREDITE;
  function aufnehmen(id) {
    tick();
    const a = ANGEBOTE.find((x) => x.id === id); if (!a || !darf(a)) return null;
    const k = { nr: D.nr++, id: a.id, n: a.n, b: a.b, z: a.z, offen: Math.round(a.b * (1 + a.z)), start: Date.now(), faellig: Date.now() + a.d * MIN, gemahnt: 0 };
    D.kredite.push(k); merk(a.b, `${a.n} aufgenommen`); save(); Wallet.add(a.b, `Bank: ${a.n}`);
    return k;
  }
  function zahlen(nr, betrag) {
    tick();
    const k = D.kredite.find((x) => x.nr === nr); if (!k) return 0;
    const n = Math.min(Math.ceil(k.offen), Math.floor(betrag)); if (n <= 0 || !Wallet.sub(n, `Bank: ${k.n} zurückgezahlt`)) return 0;
    k.offen -= n; merk(-n, `${k.n}: Rückzahlung`);
    if (k.offen <= 0.5) { k.offen = 0; if (!k.gemahnt) score(10); merk(0, `${k.n} komplett bezahlt${k.gemahnt ? "" : " – pünktlich!"}`); }
    D.kredite = D.kredite.filter((x) => x.offen > 0.5); save();
    return n;
  }
  function einzahlen(n) { tick(); n = Math.floor(n); if (n <= 0 || !Wallet.sub(n, "Bank: aufs Sparbuch")) return 0; D.spar += n; merk(n, "Einzahlung Sparbuch"); save(); return n; }
  function abheben(n) { tick(); n = Math.min(Math.floor(n), Math.floor(D.spar)); if (n <= 0) return 0; D.spar -= n; merk(-n, "Abhebung Sparbuch"); save(); Wallet.add(n, "Bank: vom Sparbuch"); return n; }
  setInterval(tick, 5000); tick();

  const scoreText = (s) => (s >= 80 ? ["Top", "#2fbf6b"] : s >= 60 ? ["Gut", "#8bd450"] : s >= 40 ? ["Okay", "#ffc43d"] : s >= 20 ? ["Schwach", "#ff8a3c"] : ["Schlecht", "#e5383b"]);
  const rest = (ms) => { if (ms <= 0) return "überfällig"; const m = Math.floor(ms / MIN), s = Math.floor((ms % MIN) / 1000), h = Math.floor(m / 60); return h ? `${h} Std ${m % 60} Min` : `${m}:${String(s).padStart(2, "0")} Min`; };
  const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 L35 13 H5Z" fill="#fff"/><rect x="8" y="15" width="4" height="13" rx="1" fill="#fff"/><rect x="18" y="15" width="4" height="13" rx="1" fill="#fff"/><rect x="28" y="15" width="4" height="13" rx="1" fill="#fff"/><rect x="5" y="30" width="30" height="4" rx="1" fill="#fff"/></svg>`;

  function start(root) {
    tick();
    let tab = "start";
    const ich = String(Math.random());
    root.dataset.bank = ich;
    function bild() {
      tick();
      const e = Wallet.e(), sch = schulden(), [st, sf] = scoreText(D.score), depot = window.Boerse ? Boerse.wert() : 0, immo = window.Immo ? Immo.wert() + Immo.kasse() : 0, krypto = window.Mining ? Mining.wert() : 0, netto = e + D.spar + depot + immo + krypto - sch;
      const umsatz = (l) => `<div class="bk-log"><span class="bk-uic ${l.n < 0 ? "minus" : "plus"}">${l.n < 0 ? "↑" : "↓"}</span><span>${String(l.g).replace(/[<>&]/g, "")}<small>${new Date(l.t).toLocaleString("de-DE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></span><b class="${l.n < 0 ? "minus" : "plus"}">${l.n > 0 ? "+" : l.n < 0 ? "−" : ""}${fmt(Math.abs(l.n))} e⁻</b></div>`;
      let inhalt = "";
      if (tab === "start") {
        inhalt = `<section class="bk-karte bk-girokarte"><div class="bk-gk-kopf"><span class="bk-chip"></span><small>Girokonto · Mertz Bank</small></div>
            <small>Kontostand</small><b>${fmt(e)} <i>e⁻</i></b><span class="bk-iban">DE42 MRTZ 0000 ${String(4200 + (e % 97)).padStart(4, "0")} 13</span></section>
          <div class="bk-schnell vier"><button data-tab="kredit"><span>💸</span>Kredit</button><button data-tab="sparen"><span>🐷</span>Sparen</button><button data-depot><span>📈</span>Depot</button><button data-tab="verlauf"><span>🧾</span>Umsätze</button></div>
          <section class="bk-karte"><div class="bk-kopf"><b>Vermögen</b><span class="${netto < 0 ? "minus" : "plus"}">${fmt(netto)} e⁻</span></div>
            <div class="bk-vz"><span>Girokonto</span><b>${fmt(e)} e⁻</b></div><div class="bk-vz"><span>Sparbuch</span><b>${fmt(D.spar)} e⁻</b></div>
            <div class="bk-vz"><span>Aktien-Depot</span><b>${fmt(depot)} e⁻</b></div>${immo ? `<div class="bk-vz"><span>Immobilien</span><b>${fmt(immo)} e⁻</b></div>` : ""}${krypto >= 1 ? `<div class="bk-vz"><span>MertzCoin</span><b>${fmt(krypto)} e⁻</b></div>` : ""}<div class="bk-vz"><span>Kredite</span><b class="${sch ? "minus" : ""}">${sch ? "−" + fmt(sch) : 0} e⁻</b></div></section>
          ${ueberfaellig() ? `<section class="bk-warn" role="alert"><b>Mahnung!</b> Ein Kredit ist überfällig. Zahl schnell zurück, sonst holt sich das Inkasso dein Geld.</section>` : ""}
          <section class="bk-karte"><div class="bk-kopf"><b>Letzte Umsätze</b><button class="bk-mehr" data-tab="verlauf">Alle ›</button></div>${Wallet.log().slice(0, 6).map(umsatz).join("")}</section>
          <section class="bk-karte"><div class="bk-kopf"><b>Kredit-Score</b><span style="color:${sf}">${st} · ${D.score}</span></div>
            <div class="bk-score"><i style="width:${D.score}%;background:${sf}"></i></div>
            <p class="bk-klein">Pünktlich zurückzahlen: +10. Mahnung: −20. Ab 40, 60 und 80 bekommst du größere Kredite.</p></section>`;
      } else if (tab === "kredit") {
        inhalt = `<section class="bk-karte"><div class="bk-kopf"><b>Deine Kredite</b><span>${D.kredite.length}/${MAX_KREDITE}</span></div>
            ${D.kredite.length ? D.kredite.map((k) => `<div class="bk-kredit ${k.gemahnt ? "mahn" : ""}"><div><b>${k.n}</b><small>noch <span data-rest="${k.nr}">${rest(k.faellig - Date.now())}</span>${k.gemahnt ? " · <em>Mahnung</em>" : ""}</small></div>
              <strong>${fmt(k.offen)} e⁻</strong><div class="bk-k2"><button data-teil="${k.nr}">Teilweise</button><button class="voll" data-voll="${k.nr}" ${e < Math.ceil(k.offen) ? "disabled" : ""}>Alles zahlen</button></div></div>`).join("") : `<p class="bk-leer">Keine Schulden. Sauber!</p>`}</section>
          <h3 class="bk-h">Kredit aufnehmen</h3>
          <div class="bk-angebote">${ANGEBOTE.map((a) => { const ok = darf(a), grund = D.score < a.s ? `ab Score ${a.s}` : `max. ${MAX_KREDITE} Kredite`; return `<div class="bk-angebot ${ok ? "" : "zu"}" style="--f:${a.f}"><small>${a.n}</small><b>${fmt(a.b)} e⁻</b>
              <span>${Math.round(a.z * 100)} % Zinsen · ${a.d >= 60 ? a.d / 60 + " Std" : a.d + " Min"}</span><span>zurück: ${fmt(a.b * (1 + a.z))} e⁻</span>
              <button data-nimm="${a.id}" ${ok ? "" : "disabled"}>${ok ? "Aufnehmen" : "🔒 " + grund}</button></div>`; }).join("")}</div>
          <p class="bk-klein">Verpasst du die Frist: Mahnung mit 10 % Gebühr und 30 Minuten Nachfrist. Danach holt sich das Inkasso das Geld von Konto und Sparbuch.</p>`;
      } else if (tab === "sparen") {
        const naechst = D.sparT + SPAR_TAKT - Date.now();
        inhalt = `<section class="bk-karte bk-spar"><span class="bk-schwein">🐷</span><small>Sparbuch</small><b>${fmt(D.spar)} <i>e⁻</i></b>
            <p>0,5 % Zinsen alle 10 Minuten${D.spar >= 1 ? ` · nächste in <span data-spar>${rest(naechst)}</span> (+${fmt(D.spar * SPAR_ZINS) || "<1"} e⁻)` : ""}</p></section>
          <div class="bk-k2 gross"><button data-ein ${e < 1 ? "disabled" : ""}>Einzahlen</button><button data-ab ${D.spar < 1 ? "disabled" : ""}>Abheben</button></div>
          <p class="bk-klein">Geld auf dem Sparbuch kannst du nicht verzocken. Zinsen gibt es auch, wenn das Handy zu ist (bis zu 12 Stunden auf einmal).</p>`;
      } else {
        inhalt = `<section class="bk-karte"><div class="bk-kopf"><b>Umsätze Girokonto</b><span>${Wallet.log().length}</span></div>${Wallet.log().map(umsatz).join("") || `<p class="bk-leer">Noch keine Umsätze.</p>`}</section>
          ${D.log.length ? `<section class="bk-karte"><div class="bk-kopf"><b>Sparbuch & Kredite</b></div>${D.log.slice(0, 20).map(umsatz).join("")}</section>` : ""}`;
      }
      root.innerHTML = `<div class="bk"><header class="bk-top"><span class="bk-logo">${LOGO}</span><b>Mertz Bank</b>${tab !== "start" ? `<button class="bk-zur" data-tab="start" aria-label="Zurück zum Konto">‹ Konto</button>` : ""}</header>
        <div class="bk-body">${inhalt}</div>
        <nav class="bk-nav">${[["start", "🏦", "Konto"], ["kredit", "💸", "Kredit"], ["sparen", "🐷", "Sparen"], ["verlauf", "🧾", "Umsätze"]].map(([t, i, n]) => `<button data-tab="${t}" class="${tab === t ? "an" : ""}" ${tab === t ? 'aria-current="page"' : ""}><span>${i}</span>${n}</button>`).join("")}</nav></div>`;
      root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; bild(); const bd = root.querySelector(".bk-body"); if (bd) bd.scrollTop = 0; }));
      const dp = root.querySelector("[data-depot]"); if (dp) dp.onclick = () => { if (window.Handy && Handy.app) Handy.app("cash"); };
      root.querySelectorAll("[data-nimm]").forEach((b) => (b.onclick = () => {
        const k = aufnehmen(b.dataset.nimm); if (!k) return;
        const T = window.AtomSlot && AtomSlot.Ton; if (T) T.gewinn(1);
        meldung(`+${fmt(k.b)} e⁻ aufs Konto. Zurückzahlen: ${fmt(k.offen)} e⁻ bis ${new Date(k.faellig).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr.`, "gruen"); bild();
      }));
      root.querySelectorAll("[data-voll]").forEach((b) => (b.onclick = () => { const k = D.kredite.find((x) => x.nr === +b.dataset.voll); if (!k) return; const n = zahlen(k.nr, Math.ceil(k.offen)); if (n) meldung(`${fmt(n)} e⁻ zurückgezahlt. ${k.n} ist erledigt!`, "gruen"); bild(); }));
      root.querySelectorAll("[data-teil]").forEach((b) => (b.onclick = () => {
        const k = D.kredite.find((x) => x.nr === +b.dataset.teil); if (!k || !window.AtomSlot) return;
        AtomSlot.eingabe({ titel: "Teilweise zurückzahlen", wert: Math.min(Wallet.e(), Math.ceil(k.offen / 2)), max: Math.min(Wallet.e(), Math.ceil(k.offen)), ok: (n) => { zahlen(k.nr, n); bild(); } }, root.querySelector(".bk"));
      }));
      const ein = root.querySelector("[data-ein]"), ab = root.querySelector("[data-ab]");
      if (ein) ein.onclick = () => AtomSlot.eingabe({ titel: "Aufs Sparbuch", wert: Math.floor(Wallet.e() / 2), max: Wallet.e(), ok: (n) => { einzahlen(n); bild(); } }, root.querySelector(".bk"));
      if (ab) ab.onclick = () => AtomSlot.eingabe({ titel: "Vom Sparbuch abheben", wert: Math.floor(D.spar), max: Math.floor(D.spar), ok: (n) => { abheben(n); bild(); } }, root.querySelector(".bk"));
    }
    // Countdown jede Sekunde, ohne die Seite neu aufzubauen (sonst gehen Tipps verloren)
    const uhr = setInterval(() => {
      if (root.dataset.bank !== ich || !root.querySelector(".bk")) return clearInterval(uhr);
      root.querySelectorAll("[data-rest]").forEach((s) => { const k = D.kredite.find((x) => x.nr === +s.dataset.rest); if (k) s.textContent = rest(k.faellig - Date.now()); });
      const sp = root.querySelector("[data-spar]"); if (sp) sp.textContent = rest(D.sparT + SPAR_TAKT - Date.now());
    }, 1000);
    const neu = () => { if (root.dataset.bank !== ich || !root.querySelector(".bk")) { removeEventListener("bank", neu); removeEventListener("elektronen", neu); return; } if (!root.querySelector(".ein-box")) bild(); };
    addEventListener("bank", neu); addEventListener("elektronen", neu);
    bild();
    return { tab: (t) => { tab = t; bild(); } };
  }
  return { start, tick, aufnehmen, zahlen, einzahlen, abheben, ueberfaellig, schulden, ANGEBOTE, get D() { return D; } };
})();
