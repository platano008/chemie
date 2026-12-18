// Mertz-Store: Skins für Herr Mertz mit Elektronen kaufen (Skins in teacher.js, Elektronen in wallet.js).
// Der Goldene Mertz ist exklusiv und nur über den Jackpot im Atom-Slot (3× Herr Mertz) zu bekommen.
window.MertzStore = (function () {
  function start(root, o) {
    o = o || {};
    let vor = Skins.an(), knall = null;
    const ich = String(Math.random()); root.dataset.store = ich; // nur die zuletzt geöffnete Store-Ansicht zeichnet neu
    function bild() {
      const e = Wallet.e(), an = Skins.an(), v = Skins.SKINS.find((s) => s.id === vor) || Skins.SKINS[0], vHab = Skins.hat(v.id);
      const sc = root.querySelector(".ms-body") ? root.querySelector(".ms-body").scrollTop : 0;
      root.innerHTML = `<div class="ms"><header><b>MERTZ<i>STORE</i></b><span>${e} e⁻</span></header><div class="ms-body">
        <section class="ms-hero ${v.gold ? "gold" : ""}"><div class="teacher-fig t-${v.id === an ? "idle" : "nod"}">${Teacher.svg(v.id)}</div>
          <div><small>${v.id === an ? "Du trägst gerade" : vHab ? "In deinem Schrank" : "Anprobe"}</small><h2>${v.n}</h2><p>${v.t}</p></div></section>
        <h3>Alle Skins</h3><ul class="ms-grid">${Skins.SKINS.map((s) => {
          const hab = Skins.hat(s.id), traegt = s.id === an;
          let knopf;
          if (traegt) knopf = `<button class="ms-k an" disabled>Angezogen ✓</button>`;
          else if (hab) knopf = `<button class="ms-k zieh" data-an="${s.id}">Anziehen</button>`;
          else if (s.gold) knopf = `<button class="ms-k slot" data-slot>🔒 Atom-Slot</button>`;
          else knopf = `<button class="ms-k kauf" data-kauf="${s.id}" ${e < s.p ? "disabled" : ""}>${e < s.p ? `${s.p} e⁻ · fehlen ${s.p - e}` : `Kaufen · ${s.p} e⁻`}</button>`;
          return `<li class="${s.gold ? "gold" : ""} ${vor === s.id ? "vor" : ""} ${knall === s.id ? "knall" : ""}"><button class="ms-bild" data-vor="${s.id}" aria-label="${s.n} anprobieren">${s.tag || s.gold ? `<em>${s.gold ? "Exklusiv" : s.tag}</em>` : ""}<span class="teacher-fig t-idle">${Teacher.svg(s.id)}</span></button>
            <b>${s.n}</b><small>${hab ? (traegt ? "Angezogen" : "Gehört dir") : s.gold ? "3× Herr Mertz im Slot" : s.p + " e⁻"}</small>${knopf}</li>`;
        }).join("")}</ul><p class="ms-fuss">Tippe auf einen Skin zum Anprobieren. Bezahlt wird mit Elektronen – nur Spielgeld.</p></div></div>`;
      root.querySelector(".ms-body").scrollTop = sc;
      root.querySelectorAll("[data-vor]").forEach((b) => (b.onclick = () => { vor = b.dataset.vor; bild(); root.querySelector(".ms-body").scrollTo({ top: 0, behavior: "smooth" }); }));
      root.querySelectorAll("[data-an]").forEach((b) => (b.onclick = () => { Skins.anziehen(b.dataset.an); vor = b.dataset.an; bild(); }));
      root.querySelectorAll("[data-kauf]").forEach((b) => (b.onclick = () => { const id = b.dataset.kauf; if (Skins.kaufen(id)) { knall = vor = id; Skins.anziehen(id); bild(); if (window.AtomSlot && AtomSlot.Ton) AtomSlot.Ton.gewinn(1); setTimeout(() => { knall = null; }, 900); } }));
      const sl = root.querySelector("[data-slot]"); if (sl) sl.onclick = () => o.zumSlot && o.zumSlot();
    }
    const neu = () => { if (!root.querySelector(".ms") || root.dataset.store !== ich) return aus(); bild(); };
    function aus() { removeEventListener("elektronen", neu); removeEventListener("skin", neu); }
    addEventListener("elektronen", neu); addEventListener("skin", neu);
    bild();
  }
  return { start };
})();
