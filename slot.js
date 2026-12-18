// Atom-Slot: Spielautomat auf dem Handy (handy.js öffnet ihn mit AtomSlot.start(...)).
// Drei Walzen ergeben ein Molekül: Rest links, Mitte (C=O oder CH–OH), Rest rechts.
// Gewinn je nach Molekül: Alkohol verliert, Aldehyd gibt den Einsatz zurück, Keton x2, Aceton x6.
// Gespielt wird mit den Elektronen aus wallet.js, nicht mit Geld.
window.AtomSlot = (function () {
  const REST = ["H", "CH₃", "C₂H₅"], MITTE = ["C=O", "CH–OH"];
  const NAME = { "C=O": [["Methanal", "Ethanal", "Propanal"], [null, "Propanon", "Butanon"], [null, null, "Pentan-3-on"]], "CH–OH": [["Methanol", "Ethanol", "Propan-1-ol"], [null, "Propan-2-ol", "Butan-2-ol"], [null, null, "Pentan-3-ol"]] };
  const KLASSE = (m, a, b) => (m === "CH–OH" ? "Alkohol" : a && b ? "Keton" : "Aldehyd");
  const FAKTOR = { Alkohol: 0, Aldehyd: 1, Keton: 2 }, JACKPOT = 6, EINSATZ = [1, 5, 10];
  const H = 76; // Höhe einer Zelle in px

  function start(root, S, save) {
    const B = S.slot || (S.slot = {}); B.einsatz = B.einsatz || 1;
    const zelle = (t) => `<span class="sl-z">${t}</span>`;
    const streifen = (L) => { let h = ""; for (let i = 0; i < 12; i++) h += L.map(zelle).join(""); return h; };
    root.innerHTML = `<div class="sl"><div class="sl-kopf"><b>Atom-Slot</b><span class="sl-e" aria-live="polite"></span></div>
      <div class="sl-auto"><div class="sl-lampen" aria-hidden="true">${"<i></i>".repeat(9)}</div>
        <div class="sl-walzen" aria-label="Walzen">${[REST, MITTE, REST].map((L, i) => `<div class="sl-w"><div class="sl-s" data-w="${i}">${streifen(L)}</div></div>`).join("")}<div class="sl-linie" aria-hidden="true"></div></div>
        <button class="sl-hebel" aria-label="Hebel ziehen"><span></span></button></div>
      <div class="sl-unten"><div class="sl-plan"><span>Alkohol ×0</span><span>Aldehyd ×1</span><span>Keton ×2</span><span class="j">Aceton ×${JACKPOT}</span></div>
        <div class="sl-einsatz" role="group" aria-label="Einsatz">${EINSATZ.map((n) => `<button data-n="${n}">${n} e⁻</button>`).join("")}</div>
        <button class="hy-cta sl-dreh">Drehen</button></div>
      <div class="sl-erg" role="status" hidden><div class="sl-mol"></div><b class="sl-name"></b><p class="sl-msg"></p></div>
      <div class="sl-pleite" hidden><h2>Zu wenig Elektronen</h2><p>Verdien neue in Übungen, im Quiz oder in den Spielen auf dem Handy.</p></div></div>`;
    const $ = (s) => root.querySelector(s), box = $(".sl"), dreh = $(".sl-dreh"), erg = $(".sl-erg");
    const s = [0, 1, 2].map((i) => $(`[data-w="${i}"]`)), pos = [0, 0, 0];
    let laeuft = false, wurf = null;
    const zeig = () => {
      if (!box.isConnected) return removeEventListener("elektronen", zeig);
      $(".sl-e").textContent = Wallet.e() + " e⁻";
      root.querySelectorAll("[data-n]").forEach((b) => { b.classList.toggle("an", +b.dataset.n === B.einsatz); b.disabled = laeuft; });
      dreh.textContent = `Drehen · ${B.einsatz} e⁻`; dreh.disabled = laeuft || Wallet.e() < B.einsatz;
      $(".sl-pleite").hidden = laeuft || Wallet.e() >= EINSATZ[0];
    };
    addEventListener("elektronen", zeig);
    root.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { B.einsatz = +b.dataset.n; save(); zeig(); }));
    const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    function setz(i, idx, dauer) { // Walze i bleibt auf Feld idx stehen (Mitte des Fensters)
      const L = i === 1 ? MITTE : REST, n = L.length, ziel = (n * 9 + idx) * H - H;
      s[i].style.transition = dauer ? `transform ${dauer}ms cubic-bezier(.2,.75,.25,1.04)` : "none";
      s[i].style.transform = `translateY(${-ziel}px)`; pos[i] = idx;
    }
    function drehen() {
      if (laeuft || !Wallet.sub(B.einsatz, "Atom-Slot")) return;
      laeuft = true; erg.hidden = true; zeig();
      const h = $(".sl-hebel"); h.classList.remove("zug"); void h.offsetWidth; h.classList.add("zug");
      box.classList.add("dreht");
      const r = [Math.floor(Math.random() * 3), Math.floor(Math.random() * 2), Math.floor(Math.random() * 3)];
      s.forEach((x, i) => { const L = i === 1 ? MITTE : REST; x.style.transition = "none"; x.style.transform = `translateY(${-(L.length * 2 + pos[i]) * H + H}px)`; });
      void s[0].offsetWidth;
      const T = CALM() ? [0, 0, 0] : [1300, 1800, 2400];
      r.forEach((idx, i) => setz(i, idx, T[i]));
      setTimeout(() => fertig(r), T[2] + 120);
    }
    function fertig(r) {
      laeuft = false; box.classList.remove("dreht");
      const m = MITTE[r[1]], lo = Math.min(r[0], r[2]), hi = Math.max(r[0], r[2]);
      wurf = { name: NAME[m][lo][hi], k: KLASSE(m, lo, hi) }; wurf.jackpot = wurf.name === "Propanon";
      const f = wurf.jackpot ? JACKPOT : FAKTOR[wurf.k], gewinn = B.einsatz * f; wurf.gewinn = gewinn;
      if (gewinn) Wallet.add(gewinn, wurf.jackpot ? "Atom-Slot: Jackpot" : "Atom-Slot: " + wurf.k);
      $(".sl-mol").innerHTML = STRUKTUR.svg(wurf.name, { still: 1 });
      $(".sl-name").textContent = wurf.jackpot ? "JACKPOT! Aceton" : `${wurf.name} · ${wurf.k}`;
      $(".sl-msg").textContent = gewinn > B.einsatz ? `×${f} → +${gewinn} e⁻` : gewinn ? "Einsatz zurück" : "Alkohol – leider nichts";
      erg.className = "sl-erg " + (wurf.jackpot ? "jack" : gewinn > B.einsatz ? "gut" : gewinn ? "" : "nix"); erg.hidden = false;
      zeig(); dreh.focus({ preventScroll: true });
      if (wurf.jackpot && !CALM()) box.animate([{ filter: "brightness(1.4)" }, { filter: "none" }], { duration: 300, iterations: 4 });
    }
    dreh.onclick = drehen; $(".sl-hebel").onclick = drehen;
    [0, 1, 2].forEach((i) => setz(i, [1, 0, 1][i], 0));
    zeig();
    return { drehen, get wurf() { return wurf; } };
  }
  return { start };
})();
