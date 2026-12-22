// Black Market und Easter Eggs.
// Überall im Spiel sind Easter Eggs versteckt (viel antippen, besondere Kontostände, Uhrzeit, Tastenfolgen …).
// Jedes gefundene Ei gibt ein seltenes Item mit Eigenschaften: Seltenheit, Zustand, Seriennummer, manchmal schimmernd oder signiert.
// Im Black Market (App erscheint nach dem ersten Ei) verkauft man die Items an einen zwielichtigen Händler.
// Seine Preise ändern sich alle 20 Minuten, ein Item ist immer besonders gefragt. Feilschen kann den Preis hochtreiben – oder ihn verärgern.
// Ein Ei kann man alle 12 Stunden wieder finden. Gespeichert in localStorage „mertzlab-schwarz“.
window.Schwarz = (function () {
  const KEY = "mertzlab-schwarz", STD = 3600000, NEU_NACH = 12 * STD, TAKT = 20 * 60000;
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1).replace(".", ",") + " Mrd" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Mio" : n >= 1e4 ? Math.round(n / 1e3) + "k" : fmt(n));
  const ITEMS = [
    { id: "ente", n: "Goldene Gummiente", e: "🦆", w: 800 }, { id: "tasse", n: "Herr Mertz' Kaffeetasse", e: "☕", w: 1200 },
    { id: "muenze", n: "Uralte Münze", e: "🪙", w: 1500 }, { id: "klee", n: "Vierblättriges Kleeblatt", e: "🍀", w: 2000 },
    { id: "wuerfel", n: "Diamant-Würfel", e: "🎲", w: 3500 }, { id: "puppe", n: "Verfluchte Puppe", e: "🪆", w: 5000 },
    { id: "uhr", n: "Uhr des Zeitreisenden", e: "⌚", w: 7000 }, { id: "karte", n: "Schwarze Karte", e: "🃏", w: 9000 },
    { id: "meteor", n: "Meteoritensplitter", e: "☄️", w: 12000 }, { id: "rubin", n: "Blutroter Rubin", e: "💎", w: 15000 },
    { id: "schaedel", n: "Kristallschädel", e: "💀", w: 20000 }, { id: "alien", n: "Alien-Ei", e: "👽", w: 30000 },
    { id: "schuppe", n: "Drachenschuppe", e: "🐉", w: 45000 }, { id: "einhorn", n: "Einhorn-Haar", e: "🦄", w: 60000 },
    { id: "krone", n: "Krone des Mertz-Königs", e: "👑", w: 100000 }, { id: "stein", n: "Stein der Weisen", e: "🔮", w: 250000 }
  ];
  const IT = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const STUFEN = [
    { n: "Gewöhnlich", f: "#9ca3af", x: 1, c: 50 }, { n: "Selten", f: "#3b82f6", x: 3, c: 28 }, { n: "Episch", f: "#a855f7", x: 10, c: 15 },
    { n: "Legendär", f: "#f59e0b", x: 40, c: 6 }, { n: "Mythisch", f: "#ef4444", x: 200, c: 1 }
  ];
  // Die Easter Eggs mit Rätsel-Hinweis
  const EIER = [
    { id: "uhr", n: "Zeitreisender", h: "Wer siebenmal schnell auf die Uhr des Handys tippt, dreht an der Zeit." },
    { id: "mertz", n: "Kitzel-Mertz", h: "Herr Mertz ist kitzelig. Zehnmal schnell antippen!" },
    { id: "schnaps", n: "Schnapszahl", h: "Ein Kontostand aus lauter gleichen Ziffern (mindestens drei) bringt Glück." },
    { id: "leet", n: "1337", h: "Echte Hacker haben genau 1337 auf dem Konto." },
    { id: "nacht", n: "Nachteule", h: "Zwischen Mitternacht und vier Uhr ist der Handel am geheimsten. Öffne dann das Handy." },
    { id: "konami", n: "Geheimcode", h: "↑ ↑ ↓ ↓ ← → ← → B A – auf der Tastatur." },
    { id: "logo", n: "Bauherr", h: "Tipp fünfmal auf den Namen von Mertz-Immo." },
    { id: "chart", n: "Börsenhai", h: "Fünfmal auf den Namen der Aktien-App tippen, wenn du auf der Startseite der Börse bist." },
    { id: "mine", n: "Goldader", h: "Klopf zwanzigmal gegen die Wand deiner Mining-Farm." },
    { id: "insel", n: "Schatzinsel", h: "Auf der Weltkarte liegt eine Insel ohne Land drumherum. Tipp sie fünfmal an." },
    { id: "ich", n: "Spiegelbild", h: "Tipp auf der Weltkarte fünfmal auf dich selbst." },
    { id: "zeit", n: "Ausdauer", h: "Bleib 30 Minuten am Stück auf der Seite." },
    { id: "pleite", n: "Pleitegeier", h: "Wer alles verliert, findet manchmal etwas. Konto auf 0 – nachdem du mal 1.000 hattest." },
    { id: "dealer", n: "Stammkunde", h: "Verkauf dem Händler fünf Items." }
  ];
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || !Array.isArray(D.inv)) D = { inv: [], gef: {}, oft: {}, hinw: [], verk: 0, wut: 0, feil: {}, maxE: 0, sum: 0 };
    D.gef = D.gef || {}; D.oft = D.oft || {}; D.hinw = D.hinw || []; D.feil = D.feil || {};
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("schwarz")); };
  load();
  addEventListener("storage", (e) => { if (e.key === KEY) load(); });
  const zufall = (a) => { let r = Math.random() * a.reduce((s, x) => s + x.c, 0); for (let i = 0; i < a.length; i++) { r -= a[i].c; if (r <= 0) return i; } return 0; };
  // Ein neues Item würfeln (erstes Finden eines Eis: mindestens selten)
  function wuerfeln(mindestens) {
    let s = zufall(STUFEN); if (mindestens) s = Math.max(1, s);
    const pool = ITEMS.filter((_, i) => i < 6 + s * 3), it = pool[Math.floor(Math.random() * pool.length)];
    const nr = Math.random() < 0.08 ? [7, 42, 69, 100, 777, 1337][Math.floor(Math.random() * 6)] : 1 + Math.floor(Math.random() * 9999);
    return { u: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), id: it.id, s, z: Math.max(5, Math.min(100, Math.round(100 - Math.random() ** 1.6 * 95))), g: Math.random() < 0.04, sig: Math.random() < 0.05, fl: it.id === "puppe" || Math.random() < 0.06, nr, t: Date.now() };
  }
  const SONDER = [7, 42, 69, 100, 777, 1337];
  function wert(x) {
    const it = IT[x.id]; if (!it) return 0;
    let w = it.w * STUFEN[x.s].x * (0.35 + 0.65 * x.z / 100);
    if (x.g) w *= 5; if (x.sig) w *= 2; if (x.nr < 100) w *= 1.8; if (SONDER.includes(x.nr)) w *= 2.5; if (x.fl) w *= 0.7;
    return Math.round(w);
  }
  const eigenschaften = (x) => [`${STUFEN[x.s].n}`, `Zustand ${x.z} %`, `Nr. #${String(x.nr).padStart(4, "0")}`].concat(x.g ? ["✨ Schimmernd"] : [], x.sig ? ["✍️ Signiert von Herr Mertz"] : [], x.fl ? ["☠️ Verflucht"] : []);
  // Händler-Laune: wechselt alle 20 Minuten, gleich auf allen Geräten
  const periode = () => Math.floor(Date.now() / TAKT);
  const hz = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  const gesucht = () => ITEMS[Math.floor(hz("g" + periode()) * ITEMS.length)].id;
  const laune = () => 0.7 + hz("l" + periode()) * 0.6;
  function angebot(x) { let a = wert(x) * laune() * (x.id === gesucht() ? 1.6 : 1); if (D.feil[x.u] && D.feil[x.u].p === periode()) a *= D.feil[x.u].f; return Math.max(1, Math.round(a)); }

  // ---------- Easter Eggs finden ----------
  let toastT = null;
  function ei(id) {
    const E = EIER.find((x) => x.id === id); if (!E) return false;
    const jetzt = Date.now(), letzt = D.gef[id] || 0;
    if (jetzt - letzt < NEU_NACH) return false;
    const erstes = !letzt, x = wuerfeln(erstes);
    D.gef[id] = jetzt; D.oft[id] = (D.oft[id] || 0) + 1; D.inv.push(x); save();
    zeigen(E, x, erstes);
    return true;
  }
  function zeigen(E, x, erstes) {
    const it = IT[x.id], st = STUFEN[x.s];
    let el = document.querySelector(".sw-toast"); if (el) el.remove();
    el = document.createElement("div"); el.className = "sw-toast"; el.setAttribute("role", "status"); el.style.setProperty("--f", st.f);
    el.innerHTML = `<div class="sw-ei">🥚</div><div><small>${erstes ? "Easter Egg entdeckt!" : "Easter Egg wieder gefunden!"} · ${E.n}</small><b>${it.e} ${it.n}</b><span>${st.n}${x.g ? " · ✨ Schimmernd" : ""} · Wert ca. ${kurz(wert(x))} e⁻</span></div><button aria-label="Schließen">✕</button>`;
    document.body.appendChild(el);
    el.querySelector("button").onclick = () => el.remove();
    try { window.AtomSlot && AtomSlot.Ton && AtomSlot.Ton.gewinn(x.s >= 3 ? 3 : 2); } catch (e) {}
    clearTimeout(toastT); toastT = setTimeout(() => { el.classList.add("weg"); setTimeout(() => el.remove(), 400); }, 6500);
  }
  // Viele schnelle Tipps auf ein Ziel
  const TIPPS = [
    { id: "uhr", sel: ".hy-status span", n: 7, ms: 3000 },
    { id: "mertz", sel: ".teacher-fig, .lw-koerper", n: 10, ms: 5000 },
    { id: "logo", sel: ".im-kopf > b", n: 5, ms: 3000 },
    { id: "chart", sel: ".cs-kopf b", n: 5, ms: 3000 },
    { id: "mine", sel: ".mn-raum", n: 20, ms: 8000 },
    { id: "insel", sel: "[data-ei='insel']", n: 5, ms: 4000 },
    { id: "ich", sel: ".wk-fig.du", n: 5, ms: 4000 }
  ];
  const zaehler = {};
  document.addEventListener("pointerdown", (e) => {
    const t = e.target; if (!t || !t.closest) return;
    TIPPS.forEach((r) => {
      if (!t.closest(r.sel)) return;
      const z = (zaehler[r.id] = (zaehler[r.id] || []).filter((x) => Date.now() - x < r.ms)); z.push(Date.now());
      if (z.length >= r.n) { zaehler[r.id] = []; ei(r.id); }
    });
  }, true);
  // Kontostand-Eier
  function konto() {
    if (!window.Wallet) return;
    const e = Math.round(Wallet.e());
    if (e > D.maxE) { D.maxE = e; }
    if (e === 1337) ei("leet");
    if (e >= 111 && /^(\d)\1+$/.test(String(e))) ei("schnaps");
    if (e === 0 && D.maxE >= 1000) ei("pleite");
  }
  addEventListener("elektronen", konto);
  // Nachteule
  const nachtCheck = () => { const h = new Date().getHours(); const hy = document.querySelector(".hy"); if (h < 4 && hy && !hy.hidden) ei("nacht"); };
  setInterval(nachtCheck, 30000);
  // Geheimcode
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let kp = 0;
  addEventListener("keydown", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; kp = k === KONAMI[kp] ? kp + 1 : k === KONAMI[0] ? 1 : 0; if (kp === KONAMI.length) { kp = 0; ei("konami"); } });
  // Ausdauer: 30 Minuten sichtbar auf der Seite
  let sichtbarMs = 0, zuletzt = Date.now();
  setInterval(() => { const j = Date.now(); if (!document.hidden) sichtbarMs += Math.min(j - zuletzt, 20000); zuletzt = j; if (sichtbarMs >= 30 * 60000) { sichtbarMs = 0; ei("zeit"); } }, 15000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) sichtbarMs = 0; zuletzt = Date.now(); });

  // ---------- Black-Market-App ----------
  const SPRUECHE = ["Psst… hast du was für mich?", "Keine Fragen. Keine Quittung.", "Ich kaufe alles. Fast alles.", "Zeig mal, was du da hast.", "Die Polizei? Nie gehört.", "Schnell, bevor jemand kommt."];
  function start(root) {
    const ich = String(Math.random()); root.dataset.schwarz = ich;
    let tab = "koffer", sicher = null, sichT = 0, spruch = SPRUECHE[Math.floor(Math.random() * SPRUECHE.length)], sortNach = "wert";
    function zeichnen() {
      if (root.dataset.schwarz !== ich) return;
      const sc = root.querySelector(".sw-body") ? root.querySelector(".sw-body").scrollTop : 0, wuetend = Date.now() < D.wut, g = IT[gesucht()];
      const gefunden = EIER.filter((x) => D.gef[x.id]).length, inv = D.inv.slice().sort((a, b) => (sortNach === "wert" ? angebot(b) - angebot(a) : b.t - a.t));
      const naechste = Math.ceil((TAKT - (Date.now() % TAKT)) / 60000);
      let inhalt;
      if (tab === "koffer") {
        inhalt = `<section class="sw-gesucht"><span>🔥</span><div><small>Heute gesucht · Preise neu in ${naechste} Min</small><b>${g.e} ${g.n}</b><em>zahlt 60 % mehr</em></div><i>Laune ${Math.round(laune() * 100)} %</i></section>
          ${inv.length ? `<div class="sw-sort"><button data-sort="wert" class="${sortNach === "wert" ? "an" : ""}">Wertvollste</button><button data-sort="neu" class="${sortNach === "neu" ? "an" : ""}">Neueste</button></div>
          <div class="sw-items">${inv.map((x) => { const it = IT[x.id], st = STUFEN[x.s], a = angebot(x), vs = sicher === x.u && Date.now() < sichT, gefeilscht = D.feil[x.u] && D.feil[x.u].p === periode();
            return `<article class="sw-item ${x.g ? "glanz" : ""}" style="--f:${st.f}"><div class="sw-bild"><span>${it.e}</span><small>${st.n}</small></div>
              <div class="sw-info"><b>${it.n}</b><ul>${eigenschaften(x).slice(1).map((t) => `<li>${t}</li>`).join("")}</ul></div>
              <div class="sw-kn"><button class="sw-verk ${vs ? "sicher" : ""}" data-verk="${x.u}" ${wuetend ? "disabled" : ""}><b>${vs ? "Wirklich?" : kurz(a) + " e⁻"}</b><small>${vs ? "nochmal tippen" : "verkaufen"}</small></button><button class="sw-feil" data-feil="${x.u}" ${wuetend || gefeilscht ? "disabled" : ""}>${gefeilscht ? "✓ gefeilscht" : "🤝 Feilschen"}</button></div></article>`; }).join("")}</div>`
          : `<p class="sw-leer">Dein Koffer ist leer. Such nach Easter Eggs – sie sind überall im Spiel versteckt! Unter „Gerüchte“ gibt es Hinweise.</p>`}`;
      } else {
        inhalt = `<section class="sw-zaehler"><b>${gefunden} / ${EIER.length}</b><small>Easter Eggs entdeckt · jedes kannst du alle 12 Stunden wieder finden</small></section>
          <div class="sw-eier">${EIER.map((E) => { const gef = D.gef[E.id], bereit = !gef || Date.now() - gef >= NEU_NACH, kennt = D.hinw.includes(E.id) || gef;
            return `<div class="sw-eierz ${gef ? "gef" : ""}"><span>${gef ? "🥚" : "❓"}</span><div><b>${gef ? E.n : "???"}</b><small>${kennt ? E.h : "Unbekanntes Gerücht"}</small>${gef ? `<em>${bereit ? "✅ wieder bereit" : `⏳ wieder in ${Math.ceil((NEU_NACH - (Date.now() - gef)) / STD)} Std`} · ${D.oft[E.id]}× gefunden</em>` : ""}</div>
              ${!kennt ? `<button data-hinweis="${E.id}" ${Wallet.e() < 300 ? "disabled" : ""}>Hinweis<br><small>300 e⁻</small></button>` : ""}</div>`; }).join("")}</div>`;
      }
      root.innerHTML = `<div class="sw"><header class="sw-kopf"><div class="sw-neon">BLACK<br>MARKET</div><div class="sw-dealer ${wuetend ? "wut" : ""}"><div class="sw-typ"><i></i><i></i></div><p>${wuetend ? `Verschwinde! Komm in ${Math.ceil((D.wut - Date.now()) / 1000)} s wieder.` : spruch}</p></div></header>
        <div class="sw-body">${inhalt}</div>
        <nav class="sw-nav"><button data-tab="koffer" class="${tab === "koffer" ? "an" : ""}"><span>💼</span>Koffer (${D.inv.length})</button><button data-tab="eier" class="${tab === "eier" ? "an" : ""}"><span>🗝️</span>Gerüchte</button></nav></div>`;
      root.querySelector(".sw-body").scrollTop = sc;
      root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; zeichnen(); root.querySelector(".sw-body").scrollTop = 0; }));
      root.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => { sortNach = b.dataset.sort; zeichnen(); }));
      root.querySelectorAll("[data-verk]").forEach((b) => (b.onclick = () => {
        const u = b.dataset.verk;
        if (sicher !== u || Date.now() >= sichT) { sicher = u; sichT = Date.now() + 3000; zeichnen(); return; }
        const x = D.inv.find((y) => y.u === u); if (!x) return;
        const p = angebot(x); D.inv = D.inv.filter((y) => y.u !== u); D.verk++; D.sum += p; delete D.feil[u]; save();
        Wallet.add(p, `Black Market: ${IT[x.id].n} verkauft`); sicher = null;
        spruch = ["Gutes Geschäft. Für mich.", "Erzähl niemandem davon.", "Hehe… danke.", "Mehr davon!"][Math.floor(Math.random() * 4)];
        try { AtomSlot.Ton.gewinn(2); } catch (e) {}
        if (D.verk >= 5) ei("dealer");
        zeichnen();
      }));
      root.querySelectorAll("[data-feil]").forEach((b) => (b.onclick = () => {
        const u = b.dataset.feil;
        if (Math.random() < 0.55) { D.feil[u] = { p: periode(), f: 1.2 + Math.random() * 0.25 }; spruch = "Na gut… weil du's bist."; }
        else { D.feil[u] = { p: periode(), f: 1 }; D.wut = Date.now() + 90000; spruch = ""; }
        save(); zeichnen();
      }));
      root.querySelectorAll("[data-hinweis]").forEach((b) => (b.onclick = () => { if (!Wallet.sub(300, "Black Market: Gerücht gekauft")) return; D.hinw.push(b.dataset.hinweis); save(); zeichnen(); }));
    }
    const neu = () => { if (root.dataset.schwarz !== ich || !root.querySelector(".sw")) return removeEventListener("schwarz", neu); zeichnen(); };
    addEventListener("schwarz", neu);
    const wutT = setInterval(() => { if (root.dataset.schwarz !== ich || !root.querySelector(".sw")) return clearInterval(wutT); if (D.wut && Date.now() < D.wut + 1500) zeichnen(); }, 1000);
    zeichnen();
  }
  return { start, ei, sichtbar: () => D.inv.length > 0 || Object.keys(D.gef).length > 0, anzahlEier: () => EIER.filter((x) => D.gef[x.id]).length, EIER, wert: () => D.inv.reduce((a, x) => a + wert(x), 0), _D: () => D };
})();
