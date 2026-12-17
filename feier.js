// Zwei Bildschirme im Quiz: Feier.thema (Thema geschafft, nächstes Thema) und Feier.ende (Ergebnis).
// Antippen überspringt die Animation. Die Spielleitung kann beide über das Menü testen.
(function () {
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Bild und Spruch zu jedem Thema
  const THEMA = [
    [/carbonyl/i, "Ketogruppe", "Auf geht's!"], [/aldehyd/i, "Propanal", "Al-les klar?"], [/keton/i, "Propanon", "Kette? Keton!"],
    [/oxid|kupfer|reaktion/i, "Kupferoxid", "Jetzt wird's heiß!"], [/eigenschaft|vergleich/i, "Wasser", "Endspurt!"]
  ];
  const motiv = (t) => THEMA.find((x) => x[0].test(t)) || [0, "Ketogruppe", "Weiter geht's!"];
  const POP = "cubic-bezier(.2,1.7,.4,1)";
  const haken = (ok) => `<i class="${ok ? "ok" : "no"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ok ? "M6 12.5 L10.5 17 L18 8" : "M8 8 L16 16 M16 8 L8 16"}"/></svg></i>`;
  const mertz = () => `<div class="teacher-fig t-idle" aria-hidden="true">${window.Teacher ? Teacher.svg() : ""}</div>`;
  const weg = () => document.querySelectorAll(".fei").forEach((x) => x.remove());

  // Grundgerüst: Abspielen, Warten, Überspringen
  function buehne(cls, html) {
    weg();
    const el = document.createElement("section");
    el.className = "fei " + cls; el.innerHTML = html; document.body.appendChild(el);
    const r = { el, fast: CALM(), wake: null, $: (s) => el.querySelector(s), $$: (s) => [...el.querySelectorAll(s)] };
    r.wait = (ms) => new Promise((ok) => { if (r.fast) return ok(); const t = setTimeout(ok, ms); r.wake = () => { clearTimeout(t); ok(); }; });
    r.play = (x, frames, duration, easing, delay) => { if (!r.fast && x) return x.animate(frames, { duration, easing: easing || "ease-out", delay: delay || 0, fill: "backwards" }); };
    r.skip = (e) => { if (e && e.target.closest("button")) return; r.fast = true; if (r.wake) r.wake(); el.getAnimations({ subtree: true }).forEach((a) => { if (a.effect.getTiming().iterations !== Infinity) try { a.finish(); } catch (x) {} }); };
    el.addEventListener("pointerdown", r.skip);
    r.jubel = (fig) => { fig.className = "teacher-fig t-idle"; void fig.getBoundingClientRect(); fig.className = "teacher-fig t-nod"; setTimeout(() => (fig.className = "teacher-fig t-idle"), 2600); };
    return r;
  }
  // Molekül baut sich auf: Atome springen rein, Bindungen werden gezogen
  function baut(r, svg, ab) {
    const teile = [...svg.querySelectorAll("text,line,path")], s = Math.min(55, 900 / teile.length);
    teile.forEach((t, i) => {
      if (t.tagName === "text") { t.style.transformBox = "fill-box"; t.style.transformOrigin = "center"; r.play(t, [{ transform: "scale(0)" }, { transform: "scale(1)" }], 380, POP, ab + i * s); }
      else r.play(t, [{ strokeDasharray: "90", strokeDashoffset: "90" }, { strokeDasharray: "90", strokeDashoffset: "0" }], 260, "ease-out", ab + i * s);
    });
  }

  // o: { vor, nach, ti (Nummer des neuen Themas ab 0), tCount, erg: [true, false, …] }, los(): weiter
  function thema(o, los) {
    const m = motiv(o.nach), erg = o.erg || [], gut = erg.filter(Boolean).length;
    const r = buehne("fei-thema", `
      <div class="fei-alt"><h2 style="--len:${o.vor.length}">${esc(o.vor)}</h2><div class="fei-dots">${erg.map(haken).join("")}</div><b class="fei-stempel">${erg.length && gut === erg.length ? "Alles richtig!" : "Geschafft!"}</b></div>
      <div class="fei-neu"><div class="fei-kette" aria-label="Thema ${o.ti + 1} von ${o.tCount}">${Array.from({ length: o.tCount }, (_, i) => `<i class="${i < o.ti ? "war" : i === o.ti ? "ist" : ""}">${i < o.ti ? `<svg viewBox="0 0 24 24"><path d="M6 12.5 L10.5 17 L18 8"/></svg>` : i + 1}</i>`).join("")}</div>
        <h1 style="--len:${Math.max(7, o.nach.length)}">${esc(o.nach)}</h1>
        <div class="fei-stand"><div class="fei-disc"></div>${mertz()}<div class="fei-mol">${STRUKTUR.svg(m[1], { still: 1 })}</div><p class="fei-ruf">${m[2]}</p></div>
        <button class="btn fei-btn">Los geht's →</button></div>`);
    const neu = r.$(".fei-neu"), fig = r.$(".teacher-fig"), btn = r.$(".fei-btn");
    btn.onclick = () => { r.el.remove(); los(); };
    (async () => {
      neu.style.visibility = "hidden";
      r.play(r.el, [{ opacity: 0 }, { opacity: 1 }], 200);
      r.play(r.$("h2"), [{ transform: "scale(.5)" }, { transform: "none" }], 380, POP);
      const d = r.$$(".fei-dots i");
      d.forEach((x, i) => r.play(x, [{ transform: "translateY(-40vh) scale(1.8)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(0) scale(1.25,.75)", offset: 0.8 }, { transform: "none" }], 340, "cubic-bezier(.5,0,.8,.6)", 260 + i * 130));
      r.play(r.$(".fei-stempel"), [{ transform: "rotate(-6deg) scale(3.4)", opacity: 0 }, { transform: "rotate(-6deg) scale(.9)", opacity: 1, offset: 0.7 }, { transform: "rotate(-6deg) scale(1)" }], 360, "ease-in", 480 + d.length * 130);
      await r.wait(1650 + d.length * 130);
      if (!r.el.isConnected) return;
      neu.style.visibility = "";
      r.play(neu, [{ clipPath: "circle(0% at 50% 62%)" }, { clipPath: "circle(120% at 50% 62%)" }], 620, "cubic-bezier(.6,0,.3,1)");
      r.play(r.$("h1"), [{ transform: "translateY(60%) scale(.3) rotate(-7deg)", opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "none" }], 560, POP, 260);
      r.play(r.$(".fei-disc"), [{ transform: "translateX(-50%) scale(0)" }, { transform: "translateX(-50%) scale(1)" }], 520, POP, 300);
      r.play(fig, [{ transform: "translateY(90vh)" }, { transform: "translateY(-14vh)", offset: 0.6, easing: "ease-in" }, { transform: "none" }], 820, "ease-out", 340);
      r.play(r.$(".fei-mol"), [{ transform: "scale(0) rotate(12deg)" }, { transform: "rotate(3deg)" }], 420, POP, 900);
      baut(r, r.$(".fei-mol svg"), 1100);
      r.play(r.$(".fei-ruf"), [{ transform: "scale(0)" }, { transform: "none" }], 380, POP, 1250);
      const k = r.$(".fei-kette .ist"); r.play(k, [{ transform: "scale(0)" }, { transform: "scale(1.25)" }], 460, POP, 700);
      r.play(btn, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], 320, "ease-out", 1300);
      await r.wait(1180);
      if (!r.el.isConnected) return;
      r.jubel(fig); btn.focus({ preventScroll: true });
    })();
  }

  // d: { score, correct, total, parts, rank, of }, profil, knoepfe: [[Text, Funktion], …]
  const medaille = (n) => `<svg viewBox="0 0 60 76" aria-hidden="true"><path d="M14 2 L26 34 M46 2 L34 34" stroke="#2f5d9e" stroke-width="11"/><circle cx="30" cy="50" r="22" fill="${{ 1: "#e9c46a", 2: "#dfe5ee", 3: "#d99a6c" }[n] || "#fff"}" stroke="#111827" stroke-width="4"/><text x="30" y="51" text-anchor="middle" dominant-baseline="central">${n}</text></svg>`;
  function ende(d, profil, knoepfe) {
    const q = d.total ? d.correct / d.total : 0, wort = q === 1 ? "Perfekt!" : q >= 0.7 ? "Stark!" : q >= 0.4 ? "Gut gemacht!" : "Geschafft!";
    const r = buehne("fei-ende", `<canvas aria-hidden="true"></canvas>
      <div class="fei-zahl" aria-hidden="true"><b>0</b><span>Punkte</span></div>
      <div class="fei-scroll"><div class="fei-hero"><h1 style="--len:${wort.length}">${wort}</h1>
        <div class="fei-stand"><div class="fei-disc"></div><div class="fei-du">${avatarHTML(profil, "min(10.5rem,23vh)")}<span class="fei-med">${medaille(d.rank)}</span></div>${mertz()}</div>
        <div class="fei-panel"><div class="fei-werte"><div><b>${d.score}</b><span>Punkte</span></div><div><b id="feirang">${d.rank}.</b><span id="feivon">Platz von ${d.of}</span></div><div><b>${d.correct}</b><span>von ${d.total} richtig</span></div></div>
          ${d.parts ? `<ul>${d.parts.map((x) => `<li><span>${esc(x.thema)}</span><em aria-label="${x.correct} von ${x.total}">${Array.from({ length: x.total }, (_, i) => `<i class="${i < x.correct ? "an" : ""}"></i>`).join("")}</em></li>`).join("")}</ul>` : ""}</div>
        <div class="fei-btns">${knoepfe.map((k, i) => `<button class="${i ? "lnk" : "btn fei-btn"}">${esc(k[0])}</button>`).join("")}</div></div></div>`);
    r.$$(".fei-btns button").forEach((b, i) => (b.onclick = () => { r.el.remove(); knoepfe[i][1](); }));
    const scroll = r.$(".fei-scroll"), zahl = r.$(".fei-zahl"), num = zahl.querySelector("b"), panel = r.$(".fei-panel"), fig = r.$(".teacher-fig"), du = r.$(".fei-du");
    const bg = Buehne(r.$("canvas"), r.el, () => panel.getBoundingClientRect().top - r.el.getBoundingClientRect().top + r.$(".fei-werte").offsetHeight / 2);
    fig.onclick = () => r.jubel(fig);
    (async () => {
      scroll.style.visibility = "hidden";
      r.play(r.el, [{ opacity: 0 }, { opacity: 1 }], 220);
      r.play(zahl, [{ transform: "scale(.6)" }, { transform: "none" }], 420, POP);
      // 1. Punkte zählen hoch, die Fläche steigt mit
      const N = 24;
      for (let i = 1; i <= N && !r.fast; i++) {
        num.textContent = Math.round((d.score * i) / N / 10) * 10; if (i % 4 === 0) { bg.fill((q * i) / N); r.play(num, [{ transform: "scale(1.12)" }, { transform: "none" }], 200); }
        await r.wait(35 + (i / N) ** 3 * 110);
        if (!r.el.isConnected) return;
      }
      num.textContent = d.score;
      r.play(num, [{ transform: "scale(1.5)" }, { transform: "none" }], 420, POP);
      await r.wait(650);
      // 2. Die Welle hebt dich und Herrn Mertz hoch
      zahl.remove(); scroll.style.visibility = ""; bg.dock(r.fast);
      r.play(panel, [{ transform: "translateY(90vh)" }, { transform: "none" }], 640, "cubic-bezier(.2,1.25,.4,1)");
      r.play(r.$(".fei-disc"), [{ transform: "translateX(-50%) scale(0)" }, { transform: "translateX(-50%) scale(1)" }], 520, POP, 360);
      r.play(du, [{ transform: "translateY(100vh)" }, { transform: "translateY(-14vh)", offset: 0.6, easing: "ease-in" }, { transform: "none" }], 900);
      r.play(fig, [{ transform: "translateX(70vw) rotate(25deg)" }, { transform: "none" }], 560, "cubic-bezier(.2,1.25,.4,1)", 900);
      r.play(r.$(".fei-med"), [{ transform: "translateY(-70vh) rotate(-40deg)" }, { transform: "translateY(0) rotate(14deg)", offset: 0.7 }, { transform: "none" }], 620, "ease-in", 900);
      r.play(r.$("h1"), [{ transform: "scale(0) rotate(-8deg)" }, { transform: "none" }], 480, POP, 1250);
      r.$$(".fei-panel li i").forEach((x, i) => r.play(x, [{ transform: "scale(0)" }, { transform: "none" }], 260, POP, 1000 + i * 45));
      r.play(r.$(".fei-btns"), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], 320, "ease-out", 1700);
      await r.wait(1480);
      if (!r.el.isConnected) return;
      if (!r.fast) { const b = du.getBoundingClientRect(); bg.party(b.left + b.width / 2, b.top + b.height / 2, 70 + Math.round(q * 80)); }
      r.jubel(fig);
      await r.wait(600); r.el.removeEventListener("pointerdown", r.skip);
    })();
  }
  // Andere spielen noch: Platz kann sich ändern
  function rang(n, of) {
    const a = document.getElementById("feirang"), m = document.querySelector(".fei-med"); if (!a) return;
    if (a.textContent !== n + ".") { a.textContent = n + "."; m.innerHTML = medaille(n); if (!CALM()) m.animate([{ transform: "scale(1.5)" }, { transform: "none" }], { duration: 400, easing: POP }); }
    document.getElementById("feivon").textContent = "Platz von " + of;
  }
  window.Feier = { thema, ende, rang, weg };
})();
