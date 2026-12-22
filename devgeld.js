// Developer-Menü: fünfmal schnell auf die Uhr oben im Handy tippen, dann den Developer-Code eingeben.
// Im Code steht nur der SHA-256-Hash des Codes, nicht der Code selbst. Danach kann man sich Geld geben (bis zum Neuladen freigeschaltet).
(function () {
  const HASH = "430580469d056f33f8c179475ed7929e1e3756289e4ce8659cc36fe7f9851390";
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  let frei = false, tipps = [];
  async function pruefen(text) {
    const t = String(text || "").trim().toLowerCase();
    try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("") === HASH; } catch (e) { return false; }
  }
  function schliessen() { const d = document.querySelector(".dv"); if (d) d.remove(); }
  function oeffnen() {
    schliessen();
    const d = document.createElement("div");
    d.className = "dv"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Developer-Menü");
    document.body.appendChild(d);
    frei ? menue(d) : code(d);
  }
  function code(d) {
    d.innerHTML = `<form class="dv-box"><b>🛠️ Developer</b><small>Code eingeben</small><input type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Developer-Code"><p class="dv-fehler" aria-live="polite"></p><div class="dv-kn"><button type="button" class="dv-ab">Abbrechen</button><button class="dv-ok">OK</button></div></form>`;
    const f = d.querySelector("form"), inp = d.querySelector("input");
    d.querySelector(".dv-ab").onclick = schliessen;
    d.onclick = (e) => { if (e.target === d) schliessen(); };
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (await pruefen(inp.value)) { frei = true; menue(d); }
      else { d.querySelector(".dv-fehler").textContent = "Falscher Code."; inp.value = ""; inp.focus(); f.classList.remove("wackel"); void f.offsetWidth; f.classList.add("wackel"); }
    };
    setTimeout(() => inp.focus(), 50);
  }
  function menue(d) {
    const betr = [1000, 10000, 100000, 1e6, 1e8, 1e9];
    d.innerHTML = `<div class="dv-box"><b>🛠️ Developer</b><small>Kontostand: <span class="dv-e">${fmt(Wallet.e())}</span> e⁻</small>
      <div class="dv-geld">${betr.map((n) => `<button data-n="${n}">+${n >= 1e9 ? n / 1e9 + " Mrd" : n >= 1e6 ? n / 1e6 + " Mio" : fmt(n)}</button>`).join("")}</div>
      <form class="dv-eigen"><input inputmode="numeric" placeholder="Eigener Betrag" aria-label="Eigener Betrag"><button>Geben</button></form>
      <div class="dv-kn"><button type="button" class="dv-ab">Fertig</button></div></div>`;
    const zeig = () => { const el = d.querySelector(".dv-e"); if (el) el.textContent = fmt(Wallet.e()); };
    d.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { Wallet.add(+b.dataset.n, "Developer"); zeig(); }));
    d.querySelector(".dv-eigen").onsubmit = (e) => { e.preventDefault(); const i = d.querySelector(".dv-eigen input"), n = Math.floor(+String(i.value).replace(/[^\d]/g, "")); if (n > 0 && n <= 1e13) { Wallet.add(n, "Developer"); i.value = ""; zeig(); } };
    d.querySelector(".dv-ab").onclick = schliessen;
    d.onclick = (e) => { if (e.target === d) schliessen(); };
  }
  document.addEventListener("pointerdown", (e) => {
    if (!e.target || !e.target.closest || !e.target.closest(".hy-status span")) return;
    tipps = tipps.filter((t) => Date.now() - t < 3000); tipps.push(Date.now());
    if (tipps.length >= 5) { tipps = []; oeffnen(); }
  }, true);
  addEventListener("keydown", (e) => { if (e.key === "Escape") schliessen(); });
})();
