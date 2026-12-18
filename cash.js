// e⁻Cash: Konto für die Elektronen (wallet.js) und eine erfundene Börse.
// Boerse: Kurse laufen alle 4 Sekunden weiter, solange die Seite offen ist, und holen beim Öffnen ein Stück nach.
// Alles Spielgeld. Die Firmen sind ausgedacht.
window.Boerse = (function () {
  const KEY = "mertzlab-boerse", N = 90;
  const AKTIEN = [
    { s: "MRZ", n: "Mertz AG", p: 100, mu: 0.0012, sig: 0.008 },
    { s: "CUO", n: "Kupferoxid Corp", p: 40, mu: 0.0004, sig: 0.013 },
    { s: "ETL", n: "Ethanal Energy", p: 60, mu: 0.0006, sig: 0.017 },
    { s: "ACE", n: "Aceton Inc", p: 25, mu: 0.0002, sig: 0.025 },
    { s: "DACH", n: "Grundschul-Dachdecker", p: 12, mu: -0.0004, sig: 0.035 }
  ];
  const NEWS = [
    ["MRZ", 0.07, "Herr Mertz kauft neuen Bunsenbrenner"], ["MRZ", -0.05, "Herr Mertz vergisst die Schutzbrille"],
    ["CUO", 0.09, "Kupferblech-Rekord: alle Bleche wieder rot"], ["CUO", -0.08, "Tertiäre Alkohole streiken"],
    ["ETL", 0.1, "Ethanal riecht jetzt angeblich nach Zimt"], ["ETL", -0.09, "Kunden beschweren sich: stechender Geruch"],
    ["ACE", 0.14, "Nagellack-Saison startet"], ["ACE", -0.12, "Aceton verdampft aus dem Lager"],
    ["DACH", 0.18, "Kürbisse im Anflug!"], ["DACH", -0.1, "Halloween vorbei, keine Kürbisse"]
  ];
  const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random());
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || !D.k) { D = { k: {}, depot: {}, news: [], t: Date.now() }; AKTIEN.forEach((a) => { D.k[a.s] = [a.p]; }); for (let i = 0; i < 40; i++) step(true); }
    AKTIEN.forEach((a) => { if (!D.k[a.s]) D.k[a.s] = [a.p]; });
    const nach = Math.min(120, Math.floor((Date.now() - D.t) / 60000)); // offline: ein Schritt pro Minute
    for (let i = 0; i < nach; i++) step(true);
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  function step(still) {
    AKTIEN.forEach((a) => { const L = D.k[a.s], p = L[L.length - 1]; L.push(Math.max(0.5, p * Math.exp(a.mu + a.sig * gauss()))); if (L.length > N) L.shift(); });
    if (Math.random() < 0.04) { const [s, f, text] = NEWS[Math.floor(Math.random() * NEWS.length)]; schub(s, f, true); D.news.unshift({ s, f, text, t: Date.now() }); D.news.length = Math.min(D.news.length, 12); }
    D.t = Date.now();
    if (!still) { save(); dispatchEvent(new Event("boerse")); }
  }
  function schub(s, f, still) { const L = D.k[s]; if (!L) return; L[L.length - 1] *= 1 + f; if (!still) { save(); dispatchEvent(new Event("boerse")); } }
  load(); save();
  setInterval(() => { if (!document.hidden) step(); }, 4000);
  const kurs = (s) => { const L = D.k[s]; return L[L.length - 1]; };
  return {
    AKTIEN, kurs, verlauf: (s) => D.k[s].slice(), news: () => D.news.slice(), depot: () => D.depot,
    aenderung(s) { const L = D.k[s], a = L[Math.max(0, L.length - 30)]; return kurs(s) / a - 1; },
    kaufen(s, n) { const preis = Math.ceil(kurs(s) * n); if (n < 1 || !Wallet.sub(preis, `Aktie ${s} gekauft (${n}×)`)) return false; const d = D.depot[s] || (D.depot[s] = { n: 0, k: 0 }); d.n += n; d.k += preis; save(); dispatchEvent(new Event("boerse")); return true; },
    verkaufen(s, n) { const d = D.depot[s]; if (!d || n < 1 || n > d.n) return false; const erl = Math.floor(kurs(s) * n); d.k = d.n === n ? 0 : d.k * (1 - n / d.n); d.n -= n; if (!d.n) delete D.depot[s]; Wallet.add(erl, `Aktie ${s} verkauft (${n}×)`); save(); dispatchEvent(new Event("boerse")); return true; },
    wert() { return Object.entries(D.depot).reduce((x, [s, d]) => x + kurs(s) * d.n, 0); },
    schub: (s, f) => schub(s, f, false)
  };
})();

window.ECash = (function () {
  const f1 = (x) => (x >= 100 ? Math.round(x) : x.toFixed(1)).toString().replace(".", ",");
  const pz = (x) => `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(1).replace(".", ",")} %`;
  const zeit = (t) => new Date(t).toLocaleString("de-DE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  function linie(L, w, h, voll) {
    const lo = Math.min(...L), hi = Math.max(...L), sp = hi - lo || 1, pts = L.map((v, i) => `${((i / (L.length - 1)) * w).toFixed(1)},${(h - 3 - ((v - lo) / sp) * (h - 6)).toFixed(1)}`).join(" ");
    const up = L[L.length - 1] >= L[0];
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="ec-line ${up ? "up" : "down"}" aria-hidden="true">${voll ? `<polygon points="0,${h} ${pts} ${w},${h}"/>` : ""}<polyline points="${pts}"/></svg>`;
  }
  function start(root) {
    let tab = "konto", sym = null, menge = 1;
    function bild() {
      const e = Wallet.e(), wert = Boerse.wert();
      let inhalt = "";
      if (tab === "konto") inhalt = `<div class="ec-hero"><small>Dein Kontostand</small><b>${e}<i>e⁻</i></b><span>Depot: ${f1(wert)} e⁻</span></div>
        <h3>Verlauf</h3><ul class="ec-log">${Wallet.log().slice(0, 25).map((l) => `<li><span><b>${esc(l.g)}</b><small>${zeit(l.t)}</small></span><em class="${l.n >= 0 ? "p" : "m"}">${l.n >= 0 ? "+" : "−"}${Math.abs(l.n)}</em></li>`).join("")}</ul>
        <p class="ec-fuss">Elektronen verdienst du in Übungen, im Quiz und in den Spielen. Nur Spielgeld.</p>`;
      else if (tab === "aktien" && !sym) inhalt = `<div class="ec-hero klein"><small>Depotwert</small><b>${f1(wert)}<i>e⁻</i></b><span>Frei: ${e} e⁻</span></div>
        <ul class="ec-akt">${Boerse.AKTIEN.map((a) => { const d = Boerse.depot()[a.s], ch = Boerse.aenderung(a.s); return `<li><button data-s="${a.s}"><span class="ec-sym">${a.s}</span><span class="ec-n"><b>${esc(a.n)}</b><small>${d ? `Du hast ${d.n}` : "&nbsp;"}</small></span>${linie(Boerse.verlauf(a.s).slice(-30), 60, 26)}<span class="ec-k"><b>${f1(Boerse.kurs(a.s))}</b><small class="${ch >= 0 ? "p" : "m"}">${pz(ch)}</small></span></button></li>`; }).join("")}</ul>`;
      else if (tab === "aktien") {
        const a = Boerse.AKTIEN.find((x) => x.s === sym), k = Boerse.kurs(sym), d = Boerse.depot()[sym], ch = Boerse.aenderung(sym), max = Math.floor(e / k);
        const gv = d ? k * d.n - d.k : 0;
        menge = Math.max(1, menge);
        inhalt = `<div class="ec-det"><button class="ec-zur" aria-label="Zurück zu allen Aktien">← Aktien</button><h2>${esc(a.n)}</h2><div class="ec-kurs"><b>${f1(k)} e⁻</b><span class="${ch >= 0 ? "p" : "m"}">${pz(ch)}</span></div>
          <div class="ec-chart">${linie(Boerse.verlauf(sym), 300, 120, true)}</div>
          <div class="ec-pos">${d ? `Du hast <b>${d.n}</b> Stück · Wert ${f1(k * d.n)} e⁻ · <span class="${gv >= 0 ? "p" : "m"}">${gv >= 0 ? "+" : "−"}${f1(Math.abs(gv))} e⁻</span>` : "Du hast noch keine."}</div>
          <div class="ec-menge" role="group" aria-label="Anzahl">${[1, 5, 10].map((n) => `<button data-m="${n}" class="${menge === n ? "an" : ""}">${n}</button>`).join("")}<button data-m="max" class="${menge === max && max > 10 ? "an" : ""}">Max</button></div>
          <div class="ec-kv"><button class="ec-kauf" ${Math.ceil(k * menge) > e ? "disabled" : ""}>Kaufen · ${Math.ceil(k * menge)} e⁻</button><button class="ec-verk" ${!d || d.n < menge ? "disabled" : ""}>Verkaufen · ${Math.floor(k * menge)} e⁻</button></div></div>`;
      } else inhalt = `<h3 class="ec-nh">Börsen-News</h3><ul class="ec-news">${Boerse.news().length ? Boerse.news().map((n) => `<li><b>${n.s} <span class="${n.f >= 0 ? "p" : "m"}">${pz(n.f)}</span></b>${esc(n.text)}<small>${zeit(n.t)}</small></li>`).join("") : "<li>Noch keine News. Schau später nochmal rein.</li>"}</ul>`;
      const fokus = document.activeElement && root.contains(document.activeElement) ? document.activeElement.className + "|" + (document.activeElement.dataset.s || document.activeElement.dataset.m || "") : null;
      const sc = root.querySelector(".ec-body") ? root.querySelector(".ec-body").scrollTop : 0;
      root.innerHTML = `<div class="ec"><header><b>e<sup>−</sup>Cash</b><span>${e} e⁻</span></header><div class="ec-body">${inhalt}</div>
        <nav>${[["konto", "Konto"], ["aktien", "Aktien"], ["news", "News"]].map(([t, n]) => `<button data-t="${t}" class="${tab === t ? "an" : ""}" aria-current="${tab === t ? "page" : "false"}">${n}</button>`).join("")}</nav></div>`;
      root.querySelector(".ec-body").scrollTop = sc;
      root.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; sym = null; bild(); }));
      root.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { sym = b.dataset.s; menge = 1; bild(); }));
      const z = root.querySelector(".ec-zur"); if (z) z.onclick = () => { sym = null; bild(); };
      root.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { menge = b.dataset.m === "max" ? Math.max(1, Math.floor(Wallet.e() / Boerse.kurs(sym))) : +b.dataset.m; bild(); }));
      const kb = root.querySelector(".ec-kauf"); if (kb) kb.onclick = () => Boerse.kaufen(sym, menge);
      const vb = root.querySelector(".ec-verk"); if (vb) vb.onclick = () => Boerse.verkaufen(sym, menge);
      if (fokus) { const [cl, x] = fokus.split("|"); const el = [...root.querySelectorAll("button")].find((b) => b.className === cl && (b.dataset.s || b.dataset.m || "") === x); if (el) el.focus({ preventScroll: true }); }
    }
    function aus() { removeEventListener("boerse", neu); removeEventListener("elektronen", neu); }
    const neu = () => { if (!root.querySelector(".ec")) return aus(); bild(); };
    addEventListener("boerse", neu); addEventListener("elektronen", neu);
    bild();
  }
  return { start };
})();
