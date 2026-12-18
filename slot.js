// Atom-Slot: Spielautomat auf dem Handy (handy.js öffnet ihn mit AtomSlot.start(...)).
// Drei Walzen ergeben ein Molekül: Rest links, Mitte (C=O oder CH–OH), Rest rechts.
// Danach sagt man, was es ist: Aldehyd, Keton oder Alkohol. Richtig = Elektronen.
// Gespielt wird nur um Elektronen, nicht um Geld. Jackpot: Aceton (Propanon).
window.AtomSlot = (function () {
  const REST = ["H", "CH₃", "C₂H₅"], MITTE = ["C=O", "CH–OH"];
  const NAME = { "C=O": [["Methanal", "Ethanal", "Propanal"], [null, "Propanon", "Butanon"], [null, null, "Pentan-3-on"]], "CH–OH": [["Methanol", "Ethanol", "Propan-1-ol"], [null, "Propan-2-ol", "Butan-2-ol"], [null, null, "Pentan-3-ol"]] };
  const KLASSE = (m, a, b) => (m === "CH–OH" ? "Alkohol" : a && b ? "Keton" : "Aldehyd");
  const GEWINN = { Alkohol: 2, Aldehyd: 3, Keton: 4 }, START = 10, JACKPOT = 25;
  const H = 76; // Höhe einer Zelle in px

  function start(root, S, save) {
    const B = S.slot || (S.slot = { e: START, best: START });
    const zelle = (t) => `<span class="sl-z">${t}</span>`;
    const streifen = (L) => { let h = ""; for (let i = 0; i < 12; i++) h += L.map(zelle).join(""); return h; };
    root.innerHTML = `<div class="sl"><div class="sl-kopf"><b>Atom-Slot</b><span class="sl-e" aria-live="polite"></span></div>
      <div class="sl-auto"><div class="sl-lampen" aria-hidden="true">${"<i></i>".repeat(9)}</div>
        <div class="sl-walzen" aria-label="Walzen">${[REST, MITTE, REST].map((L, i) => `<div class="sl-w"><div class="sl-s" data-w="${i}">${streifen(L)}</div></div>`).join("")}<div class="sl-linie" aria-hidden="true"></div></div>
        <button class="sl-hebel" aria-label="Hebel ziehen"><span></span></button></div>
      <div class="sl-unten"><button class="hy-cta sl-dreh">Drehen · 1 e⁻</button></div>
      <div class="sl-erg" hidden><div class="sl-mol"></div><b class="sl-name"></b><p>Was hast du gezogen?</p><div class="sl-wahl">${["Aldehyd", "Keton", "Alkohol"].map((k) => `<button data-k="${k}">${k}</button>`).join("")}</div><p class="sl-msg" role="status"></p></div>
      <div class="sl-pleite" hidden><h2>Keine Elektronen mehr</h2><p>Kein Problem, hier wird nicht um Geld gespielt.</p><button class="hy-cta">Neue 10 e⁻</button></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".sl"), dreh = $(".sl-dreh"), erg = $(".sl-erg");
    const s = [0, 1, 2].map((i) => $(`[data-w="${i}"]`)), pos = [0, 0, 0];
    let laeuft = false, wurf = null;
    const zeig = () => { $(".sl-e").textContent = B.e + " e⁻"; dreh.disabled = laeuft || B.e < 1 || !erg.hidden; };
    const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    function setz(i, idx, dauer) { // Walze i bleibt auf Feld idx stehen (Mitte des Fensters)
      const L = i === 1 ? MITTE : REST, n = L.length, ziel = (n * 9 + idx) * H - H;
      s[i].style.transition = dauer ? `transform ${dauer}ms cubic-bezier(.2,.75,.25,1.04)` : "none";
      s[i].style.transform = `translateY(${-ziel}px)`; pos[i] = idx;
    }
    function drehen() {
      if (laeuft || B.e < 1 || !erg.hidden) return;
      laeuft = true; B.e--; save(); zeig();
      const h = $(".sl-hebel"); h.classList.remove("zug"); void h.offsetWidth; h.classList.add("zug");
      box.classList.add("dreht");
      const r = [Math.floor(Math.random() * 3), Math.floor(Math.random() * 2), Math.floor(Math.random() * 3)];
      if (Math.random() < 0.06) { r[0] = 1; r[1] = 0; r[2] = 1; } // ab und zu der Jackpot
      // Walzen zuerst nach oben zurück, dann von unten drehen lassen
      s.forEach((x, i) => { const L = i === 1 ? MITTE : REST; x.style.transition = "none"; x.style.transform = `translateY(${-(L.length * 2 + pos[i]) * H + H}px)`; });
      void s[0].offsetWidth;
      const T = CALM() ? [0, 0, 0] : [1300, 1800, 2400];
      r.forEach((idx, i) => setz(i, idx, T[i]));
      setTimeout(() => fertig(r), T[2] + 120);
    }
    function fertig(r) {
      laeuft = false; box.classList.remove("dreht");
      let [a, m, b] = [r[0], MITTE[r[1]], r[2]]; const lo = Math.min(a, b), hi = Math.max(a, b);
      wurf = { m, a, b, name: NAME[m][lo][hi], k: KLASSE(m, lo, hi) };
      wurf.jackpot = wurf.name === "Propanon";
      $(".sl-mol").innerHTML = STRUKTUR.svg(wurf.name, { still: 1 });
      $(".sl-name").textContent = wurf.jackpot ? "JACKPOT! Aceton" : wurf.name;
      erg.classList.toggle("jack", wurf.jackpot);
      $(".sl-msg").textContent = ""; erg.querySelectorAll("button").forEach((x) => { x.disabled = false; x.className = ""; });
      erg.hidden = false; zeig(); erg.querySelector("button").focus({ preventScroll: true });
      if (wurf.jackpot && !CALM()) box.animate([{ filter: "brightness(1.4)" }, { filter: "none" }], { duration: 300, iterations: 4 });
    }
    erg.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => {
      const ok = x.dataset.k === wurf.k, p = ok ? (wurf.jackpot ? JACKPOT : GEWINN[wurf.k]) : 0;
      erg.querySelectorAll("button").forEach((y) => { y.disabled = true; y.classList.toggle("ok", y.dataset.k === wurf.k); });
      if (!ok) x.classList.add("no");
      B.e += p; B.best = Math.max(B.best, B.e); save();
      $(".sl-msg").textContent = ok ? `Richtig! +${p} e⁻` : `Das ist ein ${wurf.k}.` + (wurf.k === "Keton" ? " Zwei C neben der C=O." : wurf.k === "Aldehyd" ? " H an der C=O." : " Die OH-Gruppe zählt.");
      setTimeout(() => { erg.hidden = true; zeig(); if (B.e < 1) { $(".sl-pleite").hidden = false; $(".sl-pleite button").focus({ preventScroll: true }); } else dreh.focus({ preventScroll: true }); }, ok ? 1300 : 2400);
    }));
    dreh.onclick = drehen; $(".sl-hebel").onclick = drehen;
    $(".sl-pleite button").onclick = () => { B.e = START; save(); $(".sl-pleite").hidden = true; zeig(); };
    [0, 1, 2].forEach((i) => setz(i, [1, 0, 1][i], 0));
    if (B.e < 1) $(".sl-pleite").hidden = false;
    zeig();
    return { drehen, get wurf() { return wurf; } };
  }
  return { start };
})();
