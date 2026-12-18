// Mertz-Roulette: Handy-App (handy.js öffnet sie mit Roulette.start(root, S, save)).
// Europäisches Roulette mit 37 Feldern (0–36). Chip wählen, auf den Tisch tippen, drehen.
// Auszahlung inkl. Einsatz: Zahl ×36, Dutzend/Spalte ×3, Rot/Schwarz, Gerade/Ungerade, 1–18/19–36 ×2.
// Die 0 ist die „Mertz-Null“: Wer auf 0 setzt und trifft, bekommt ×36 mit Jackpot-Show.
// Fällt die 0, gibt es auf einfache Chancen (Rot, Gerade …) die Hälfte zurück.
window.Roulette = (function () {
  const RAD = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const ROT = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const farbe = (n) => (n === 0 ? "gruen" : ROT.has(n) ? "rot" : "schwarz");
  const CHIPS = [1, 5, 10, 50, 100];
  // Wetten: id → { n: Name, f: Auszahlung inkl. Einsatz, trifft(z), einfach: halbe Rückgabe bei 0 }
  const WETTEN = {};
  for (let z = 0; z <= 36; z++) WETTEN["z" + z] = { n: z === 0 ? "Mertz-Null" : "Zahl " + z, f: 36, trifft: (x) => x === z };
  [1, 2, 3].forEach((d) => (WETTEN["d" + d] = { n: `${d}. Dutzend`, f: 3, trifft: (x) => x > 0 && Math.ceil(x / 12) === d }));
  [1, 2, 3].forEach((s) => (WETTEN["s" + s] = { n: `${s}. Spalte`, f: 3, trifft: (x) => x > 0 && ((x - 1) % 3) + 1 === s }));
  Object.assign(WETTEN, {
    tief: { n: "1–18", f: 2, einfach: 1, trifft: (x) => x >= 1 && x <= 18 },
    hoch: { n: "19–36", f: 2, einfach: 1, trifft: (x) => x >= 19 },
    gerade: { n: "Gerade", f: 2, einfach: 1, trifft: (x) => x > 0 && x % 2 === 0 },
    ungerade: { n: "Ungerade", f: 2, einfach: 1, trifft: (x) => x % 2 === 1 },
    rot: { n: "Rot", f: 2, einfach: 1, trifft: (x) => ROT.has(x) },
    schwarz: { n: "Schwarz", f: 2, einfach: 1, trifft: (x) => x > 0 && !ROT.has(x) }
  });
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ton = () => (window.AtomSlot && AtomSlot.Ton) || null;
  const SEG = 360 / 37;

  // Rad als SVG: Taschen im Uhrzeigersinn ab oben, Zahlen außen
  function radSVG() {
    const R1 = 96, R2 = 70, R3 = 54, pt = (r, a) => [100 + r * Math.sin((a * Math.PI) / 180), 100 - r * Math.cos((a * Math.PI) / 180)];
    let s = "";
    RAD.forEach((z, i) => {
      const a0 = i * SEG - SEG / 2, a1 = a0 + SEG, [x0, y0] = pt(R1, a0), [x1, y1] = pt(R1, a1), [x2, y2] = pt(R3, a1), [x3, y3] = pt(R3, a0);
      const f = { rot: "#d6283d", schwarz: "#1b1f2b", gruen: "#1f9a52" }[farbe(z)];
      s += `<path d="M${x0} ${y0} A${R1} ${R1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${R3} ${R3} 0 0 0 ${x3} ${y3}Z" fill="${f}" stroke="#d9b45a" stroke-width=".8"/>`;
      const [tx, ty] = pt(84, i * SEG);
      s += `<text x="${tx}" y="${ty}" transform="rotate(${i * SEG} ${tx} ${ty})" class="rt-zahl">${z}</text>`;
    });
    return `<circle cx="100" cy="100" r="99" fill="#6b3f1d" stroke="#111827" stroke-width="2"/>${s}
      <circle cx="100" cy="100" r="${R2}" fill="none" stroke="#d9b45a" stroke-width="1.2" opacity=".7"/>
      <circle cx="100" cy="100" r="${R3}" fill="#2a1a0e" stroke="#d9b45a" stroke-width="2"/>
      ${[0, 45, 90, 135].map((a) => `<rect x="97" y="54" width="6" height="92" rx="3" fill="#d9b45a" transform="rotate(${a} 100 100)"/>`).join("")}
      <circle cx="100" cy="100" r="14" fill="#ffd54a" stroke="#111827" stroke-width="2"/>`;
  }

  function start(root, S, save) {
    const B = S.roulette || (S.roulette = { last: null, hist: [] });
    let chip = 5, einsaetze = {}, laeuft = false, wR = 0, bR = 0;
    root.innerHTML = `<div class="rt">
      <canvas class="rt-fx" aria-hidden="true"></canvas>
      <header class="rt-kopf"><b>MERTZ<span>ROULETTE</span></b><span class="rt-hist" aria-label="Letzte Zahlen"></span></header>
      <div class="rt-radbox">
        <svg class="rt-rad" viewBox="0 0 200 200" aria-hidden="true"><g class="rt-drehteil">${radSVG()}</g>
          <g class="rt-bahn"><g class="rt-kpos"><circle cx="100" cy="9" r="4.6" fill="#fff" stroke="#111827" stroke-width="1.2"/></g></g></svg>
        <div class="rt-mitte" aria-live="polite"></div>
      </div>
      <p class="rt-info" aria-live="polite">Chip wählen und auf den Tisch tippen.</p>
      <div class="rt-tisch" role="group" aria-label="Roulette-Tisch">
        <button class="rt-f gruen rt-null" data-w="z0"><span class="rt-mz">${window.Teacher ? Teacher.svg(null, { kopf: 1 }) : ""}</span>0</button>
        <div class="rt-zahlen">${[3, 2, 1].map((r) => Array.from({ length: 12 }, (_, c) => { const z = c * 3 + r; return `<button class="rt-f ${farbe(z)}" data-w="z${z}">${z}</button>`; }).join("")).join("")}</div>
        <div class="rt-spalten">${[3, 2, 1].map((s) => `<button class="rt-f leer" data-w="s${s}" aria-label="${s}. Spalte">2:1</button>`).join("")}</div>
        <div class="rt-dutz">${[1, 2, 3].map((d) => `<button class="rt-f leer" data-w="d${d}">${d}. 12</button>`).join("")}</div>
        <div class="rt-aussen"><button class="rt-f leer" data-w="tief">1–18</button><button class="rt-f leer" data-w="gerade">Gerade</button><button class="rt-f rot" data-w="rot" aria-label="Rot">◆</button><button class="rt-f schwarz" data-w="schwarz" aria-label="Schwarz">◆</button><button class="rt-f leer" data-w="ungerade">Ungerade</button><button class="rt-f leer" data-w="hoch">19–36</button></div>
      </div>
      <div class="rt-chips" role="radiogroup" aria-label="Chip-Wert">${CHIPS.map((c) => `<button class="rt-chip c${c}" data-c="${c}" role="radio">${c}</button>`).join("")}<button class="rt-chip eigen" role="radio" aria-label="Eigener Chip-Wert">✎</button></div>
      <div class="rt-knoepfe"><button class="rt-weg">Löschen</button><button class="rt-dreh">DREHEN</button></div>
    </div>`;
    const $ = (s) => root.querySelector(s), box = $(".rt"), dreh = $(".rt-dreh"), info = $(".rt-info"), mitte = $(".rt-mitte");
    const da = () => box.isConnected;
    const summe = () => Object.values(einsaetze).reduce((a, b) => a + b, 0);

    function chipsZeigen() {
      const eg = $(".rt-chip.eigen"), eigen = !CHIPS.includes(chip);
      eg.textContent = eigen ? (chip >= 1000 ? Math.round(chip / 100) / 10 + "k" : chip) : "✎"; eg.classList.toggle("an", eigen); eg.setAttribute("aria-checked", eigen); eg.disabled = laeuft;
      root.querySelectorAll(".rt-chip[data-c]").forEach((b) => { b.classList.toggle("an", +b.dataset.c === chip); b.setAttribute("aria-checked", +b.dataset.c === chip); b.disabled = laeuft; });
    }
    function tischZeigen(infoLassen) {
      root.querySelectorAll("[data-w]").forEach((b) => {
        const n = einsaetze[b.dataset.w] || 0;
        let m = b.querySelector(".rt-marke");
        if (!n) { if (m) m.remove(); return; }
        if (!m) { m = document.createElement("i"); m.className = "rt-marke"; b.appendChild(m); }
        m.textContent = n >= 1000 ? Math.round(n / 100) / 10 + "k" : n;
        m.className = "rt-marke c" + [100, 50, 10, 5, 1].find((c) => n >= c);
      });
      const s = summe(), e = Wallet.e();
      const nochmal = !s && B.last && Object.keys(B.last).length;
      dreh.textContent = laeuft ? "…" : nochmal ? `NOCHMAL · ${Object.values(B.last).reduce((a, b) => a + b, 0)} e⁻` : s ? `DREHEN · ${s} e⁻` : "DREHEN";
      dreh.disabled = laeuft || (!s && !nochmal);
      $(".rt-weg").disabled = laeuft || !s;
      if (!laeuft && !infoLassen) info.textContent = s ? `Einsatz ${s} e⁻ · frei ${e - s} e⁻` : "Chip wählen und auf den Tisch tippen.";
    }
    function histZeigen() { $(".rt-hist").innerHTML = B.hist.slice(0, 8).map((z) => `<i class="${farbe(z)}">${z}</i>`).join(""); }

    $(".rt-chip.eigen").onclick = () => {
      if (!window.AtomSlot || !AtomSlot.eingabe) return;
      AtomSlot.eingabe({ titel: "Eigener Chip", wert: CHIPS.includes(chip) ? 25 : chip, max: Math.max(1, Wallet.e() - summe()), ok: (n) => { chip = n; chipsZeigen(); } }, box);
    };
    root.querySelectorAll(".rt-chip[data-c]").forEach((b) => (b.onclick = () => { chip = +b.dataset.c; chipsZeigen(); const t = ton(); if (t) t.tick(); }));
    root.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => {
      if (laeuft) return;
      if (summe() + chip > Wallet.e()) { info.textContent = "Nicht genug Elektronen für diesen Chip."; box.classList.remove("wackel"); void box.offsetWidth; box.classList.add("wackel"); return; }
      einsaetze[b.dataset.w] = (einsaetze[b.dataset.w] || 0) + chip;
      tischZeigen(); const t = ton(); if (t) t.muenze(3);
      const m = b.querySelector(".rt-marke"); if (m && !CALM()) m.animate([{ transform: "translateY(-14px) scale(1.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "ease-out" });
    }));
    $(".rt-weg").onclick = () => { einsaetze = {}; tischZeigen(); };
    dreh.onclick = drehen;

    function drehen(testZahl) {
      if (laeuft) return;
      if (!summe() && B.last) {
        const n = Object.values(B.last).reduce((a, b) => a + b, 0);
        if (n > Wallet.e()) { info.textContent = "Nicht genug Elektronen für die letzte Runde."; return; }
        einsaetze = { ...B.last };
      }
      const s = summe(); if (!s || !Wallet.sub(s, `Roulette: Einsatz ${s} e⁻`)) return tischZeigen();
      B.last = { ...einsaetze }; laeuft = true;
      root.querySelectorAll(".rt-f.hit, .rt-f.verl").forEach((b) => b.classList.remove("hit", "verl"));
      mitte.innerHTML = ""; mitte.className = "rt-mitte"; info.textContent = "Nichts geht mehr!";
      chipsZeigen(); tischZeigen();
      const z = typeof testZahl === "number" ? testZahl : Math.floor(Math.random() * 37), idx = RAD.indexOf(z);
      // Rad dreht im Uhrzeigersinn, Kugel dagegen; am Ende liegt die Kugel über der Tasche
      const dauer = CALM() ? 300 : 5200, w1 = wR + 720 + Math.random() * 360, ziel = w1 + idx * SEG;
      let b1 = ziel - 360 * 6; while (b1 > bR - 360 * 5) b1 -= 360;
      const rad = $(".rt-drehteil"), bahn = $(".rt-bahn"), kpos = $(".rt-kpos");
      const ease = "cubic-bezier(.12,.6,.18,1)";
      rad.animate([{ transform: `rotate(${wR}deg)` }, { transform: `rotate(${w1}deg)` }], { duration: dauer, easing: ease, fill: "forwards" });
      bahn.animate([{ transform: `rotate(${bR}deg)` }, { transform: `rotate(${b1}deg)` }], { duration: dauer, easing: "cubic-bezier(.2,.55,.25,1)", fill: "forwards" });
      kpos.animate([{ transform: "translateY(0)" }, { transform: "translateY(0)", offset: 0.62 }, { transform: "translateY(9px)", offset: 0.7 }, { transform: "translateY(5px)", offset: 0.76 }, { transform: "translateY(13px)", offset: 0.86 }, { transform: "translateY(13px)" }], { duration: dauer, fill: "forwards" });
      wR = w1 % 360; bR = ((b1 % 360) + 360) % 360;
      // Klackern, das langsamer wird
      if (!CALM()) { let t = 0, d = 40; const klack = () => { if (!da() || t > dauer - 300) return; const T = ton(); if (T) T.tick(); t += d; d *= 1.09; setTimeout(klack, d); }; klack(); }
      setTimeout(() => {
        if (!da()) return;
        rad.getAnimations().forEach((a) => a.cancel()); bahn.getAnimations().forEach((a) => a.cancel()); kpos.getAnimations().forEach((a) => a.cancel());
        rad.style.transform = `rotate(${wR}deg)`; bahn.style.transform = `rotate(${bR}deg)`; kpos.style.transform = "translateY(13px)";
        ergebnis(z);
      }, dauer + 80);
    }

    function ergebnis(z) {
      laeuft = false;
      B.hist.unshift(z); B.hist = B.hist.slice(0, 20); save(); histZeigen();
      mitte.className = "rt-mitte zeig " + farbe(z); mitte.innerHTML = `<b>${z}</b><small>${z === 0 ? "MERTZ" : farbe(z) === "rot" ? "ROT" : "SCHWARZ"}</small>`;
      let gewinn = 0, nullTreffer = false;
      Object.entries(einsaetze).forEach(([w, n]) => {
        const W = WETTEN[w], b = root.querySelector(`[data-w="${w}"]`);
        if (W.trifft(z)) { gewinn += n * W.f; if (w === "z0") nullTreffer = true; if (b) b.classList.add("hit"); }
        else if (z === 0 && W.einfach) { gewinn += Math.floor(n / 2); if (b) b.classList.add("verl"); }
        else if (b) b.classList.add("verl");
      });
      const zf = root.querySelector(`[data-w="z${z}"]`); if (zf) zf.classList.add("hit");
      const s = summe(), T = ton();
      if (gewinn) Wallet.add(gewinn, `Roulette: ${z} (${farbe(z) === "gruen" ? "Mertz-Null" : farbe(z)})`);
      const stufe = nullTreffer ? 4 : gewinn >= s * 10 ? 3 : gewinn >= s * 3 ? 2 : gewinn > s ? 1 : 0;
      einsaetze = {};
      if (gewinn > s) {
        info.innerHTML = `<b class="rt-plus">+${gewinn} e⁻</b> ${nullTreffer ? "MERTZ-NULL! ×36" : stufe >= 3 ? "VOLLTREFFER!" : "Gewonnen!"}`;
        if (T) { if (stufe >= 2) T.boom(); T.gewinn(Math.min(3, stufe)); }
        if (!CALM()) {
          if (window.AtomSlot && AtomSlot.regen) AtomSlot.regen(mitte, Math.min(4, stufe), [0, 1200, 2200, 3500, 6000][stufe]);
          if (window.HandyFX) HandyFX.aura(nullTreffer ? "#2fbf6b" : "#ffd54a", [0, 1500, 2500, 4000, 7000][stufe], stufe >= 3);
          if (stufe >= 3) (root.closest(".hy-case") || box).animate([{ transform: "none" }, { transform: "translate(-7px,4px) rotate(-1deg)" }, { transform: "translate(7px,-4px) rotate(1deg)" }, { transform: "none" }], { duration: 240, iterations: stufe === 4 ? 5 : 2 });
          if (stufe >= 3) { box.classList.remove("jubel"); void box.offsetWidth; box.classList.add("jubel"); }
        }
        try { navigator.vibrate && navigator.vibrate(stufe >= 3 ? [80, 50, 80, 50, 200] : [50, 30, 50]); } catch (x) {}
      } else if (gewinn) {
        info.innerHTML = `Die 0! Halber Einsatz zurück: <b>+${gewinn} e⁻</b>`; if (T) T.stop();
      } else {
        info.textContent = `${z} – leider nichts. Nochmal?`; if (T) T.verlust();
      }
      chipsZeigen(); tischZeigen(true);
      return gewinn;
    }

    chipsZeigen(); tischZeigen(); histZeigen();
    if (B.hist.length) { const z = B.hist[0]; mitte.className = "rt-mitte zeig " + farbe(z); mitte.innerHTML = `<b>${z}</b>`; }
    return { drehen, get einsaetze() { return einsaetze; }, setzen: (w, n) => { einsaetze[w] = n; tischZeigen(); } };
  }
  return { start, WETTEN, RAD };
})();
