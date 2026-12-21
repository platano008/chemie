// App Store fürs Handy (handy.js): Apps erst laden, dann erscheinen sie auf dem Startbildschirm.
// Kostenlose Apps (preis 0) sind immer da. Die anderen kauft man einmal mit Elektronen (wallet.js).
// Gespeichert in localStorage „mertzlab-apps“: { hab: [ids], neu: [ids, noch nicht geöffnet] }.
window.AppStore = (function () {
  const KEY = "mertzlab-apps";
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  let D;
  // Wer schon vor dem App Store gespielt hat, behält die Apps, in denen er etwas besitzt
  function vorher() {
    const j = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
    const hab = [], b = j("mertzlab-bank"), im = j("mertzlab-immo"), mn = j("mertzlab-mining"), bo = j("mertzlab-boerse"), de = j("mertzlab-deko"), sk = j("mertzlab-skins");
    if (b && (b.spar > 0 || (b.kredite && b.kredite.length))) hab.push("bank");
    if (im && ((im.hab && Object.keys(im.hab).length) || (im.bau && Object.keys(im.bau).length))) hab.push("immo");
    if (mn && mn.rigs && Object.keys(mn.rigs).length) hab.push("mining");
    if (bo && bo.depot && Object.keys(bo.depot).length) hab.push("cash");
    if ((de && de.hab && de.hab.length) || (sk && sk.hab && sk.hab.length > 1)) hab.push("store");
    return hab;
  }
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || !Array.isArray(D.hab)) D = { hab: vorher(), neu: [] };
    if (!Array.isArray(D.neu)) D.neu = [];
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("apps")); };
  load();
  addEventListener("storage", (e) => { if (e.key === KEY) load(); });
  const hat = (a) => !a.preis || D.hab.includes(a.id);
  const istNeu = (id) => D.neu.includes(id);
  const gesehen = (id) => { if (istNeu(id)) { D.neu = D.neu.filter((x) => x !== id); save(); } };
  function kaufen(a) {
    if (hat(a)) return true;
    if (!Wallet.sub(a.preis, "App Store: " + a.name)) return false;
    D.hab.push(a.id); D.neu.push(a.id); save(); return true;
  }

  // root: Bildschirm, o.apps: [{id, name, info, preis, k, icon}], o.oeffnen(id), o.fokus: id zum Hervorheben
  function start(root, o) {
    const ich = String(Math.random()); root.dataset.appstore = ich;
    let laedt = {}; // id -> Startzeit der Lade-Animation
    const apps = o.apps;
    const offen = apps.filter((a) => !hat(a)).sort((a, b) => a.preis - b.preis);
    const top = offen.length ? offen[offen.length - 1] : null;
    function knopf(a) {
      if (laedt[a.id]) return `<span class="as-ring" style="--d:${1600}ms" aria-label="Wird geladen"><i></i></span>`;
      if (hat(a)) return `<button class="as-k offen" data-auf="${a.id}">ÖFFNEN</button>`;
      const zuwenig = Wallet.e() < a.preis;
      return `<button class="as-k kauf ${zuwenig ? "arm" : ""}" data-kauf="${a.id}" ${zuwenig ? "disabled" : ""} aria-label="${a.name} für ${a.preis} Elektronen laden">${fmt(a.preis)} e⁻</button>`;
    }
    const zeile = (a) => `<div class="as-zeile ${o.fokus === a.id ? "fokus" : ""}" data-zeile="${a.id}"><span class="hy-apps as-icw"><i class="as-ic ${a.k}">${a.icon}</i></span><span><b>${a.name}</b><small>${a.info || ""}</small>${!hat(a) && Wallet.e() < a.preis ? `<em>Dir fehlen ${fmt(a.preis - Wallet.e())} e⁻</em>` : ""}</span>${knopf(a)}</div>`;
    function zeichnen() {
      if (root.dataset.appstore !== ich) return;
      const sc = root.querySelector(".as-body") ? root.querySelector(".as-body").scrollTop : 0;
      const zuLaden = apps.filter((a) => !hat(a) || laedt[a.id]).sort((a, b) => a.preis - b.preis), da = apps.filter((a) => hat(a) && !laedt[a.id]);
      root.innerHTML = `<div class="as"><header class="as-kopf"><small>${new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</small><div><b>App Store</b><span class="as-geld">${fmt(Wallet.e())} e⁻</span></div></header>
        <div class="as-body">
          ${top && !laedt[top.id] && !hat(top) ? `<section class="as-hero" data-a="${top.id}"><small>APP DES TAGES</small><h2>${top.name}</h2><p>${top.info || ""}</p><span class="hy-apps as-icw"><i class="as-ic gross ${top.k}">${top.icon}</i></span>${knopf(top)}</section>` : zuLaden.length ? "" : `<section class="as-hero fertig"><small>GESCHAFFT</small><h2>Du hast alle Apps!</h2><p>Jede App ist auf deinem Handy.</p></section>`}
          ${zuLaden.length ? `<section class="as-karte"><h3>Noch nicht geladen</h3>${zuLaden.map(zeile).join("")}</section>` : ""}
          <section class="as-karte"><h3>Auf deinem Handy</h3>${da.map(zeile).join("")}</section>
          <p class="as-fuss">Kostenlose Apps sind schon da. Spiel Slot, Ninja oder die Bahn, um Geld für neue Apps zu verdienen.</p>
        </div></div>`;
      root.querySelector(".as-body").scrollTop = sc;
      root.querySelectorAll("[data-auf]").forEach((b) => (b.onclick = () => o.oeffnen(b.dataset.auf)));
      root.querySelectorAll("[data-kauf]").forEach((b) => (b.onclick = () => {
        const a = apps.find((x) => x.id === b.dataset.kauf);
        if (!kaufen(a)) return;
        laedt[a.id] = Date.now(); zeichnen();
        try { navigator.vibrate && navigator.vibrate(20); } catch (e) {}
        setTimeout(() => { delete laedt[a.id]; try { AtomSlot.Ton.gewinn(1); } catch (e) {} zeichnen(); const z = root.querySelector(`[data-zeile="${a.id}"]`); if (z) z.classList.add("fertig"); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 1600);
      }));
      if (o.fokus) { const f = root.querySelector(`[data-zeile="${o.fokus}"]`); if (f) { f.scrollIntoView({ block: "center" }); o.fokus = null; } }
    }
    const neu = () => { if (root.dataset.appstore !== ich || !root.querySelector(".as")) return removeEventListener("elektronen", neu); if (!Object.keys(laedt).length) zeichnen(); };
    addEventListener("elektronen", neu);
    zeichnen();
  }
  return { start, hat, istNeu, gesehen, kaufen };
})();
