// Abschluss einer Übung: Antworten zählen hoch und füllen den Bildschirm, dann hebt die Welle Herrn Mertz auf die Bühne.
// Der Hintergrund besteht nur aus zwei Flächen. Antippen überspringt die Animation.
// log: [{ ok, frage, du, richtig }]
(function () {
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wordFor = (q) => (q === 1 ? "Perfekt!" : q >= 0.7 ? "Stark!" : q >= 0.4 ? "Weiter so!" : "Guter Start!");

  // ---------- Hintergrund: eine blaue Fläche, die steigt, und ein kurzer Konfettiregen ----------
  function stage(cv, fin, floor) {
    const c = cv.getContext("2d"), d = Math.min(2, devicePixelRatio || 1), bits = [];
    let W = 0, H = 0, y = 0, target = 1, amp = 0, last = 0, docked = false, vy = 0;
    const size = () => { W = fin.clientWidth; H = fin.clientHeight; cv.width = W * d; cv.height = H * d; };
    size(); y = H + 20;
    function draw(ms) {
      if (!fin.isConnected) return;
      const t = ms / 1000, dt = Math.min(0.034, t - (last || t)); last = t;
      if (W !== fin.clientWidth || H !== fin.clientHeight) size();
      const ty = docked ? floor() : H * target;
      if (docked === "fest") y = ty;
      else { vy += ((ty - y) * 90 - vy * 13) * dt; y += vy * dt; if (docked && Math.abs(ty - y) < 1 && Math.abs(vy) < 4) docked = "fest"; }
      amp *= 1 - Math.min(1, dt * 1.8);
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      c.fillStyle = "#2f5d9e"; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, y + Math.sin(x / 110 + t * 4) * amp);
      c.lineTo(W + 16, H); c.fill();
      for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i]; p.vy += 900 * dt; p.vx *= 1 - 1.2 * dt; p.vy *= 1 - 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt;
        if (p.y > H + 20) { bits.splice(i, 1); continue; }
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.cos(p.a * 1.7)); c.fillStyle = p.c; c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    return {
      fill(q) { target = 1 - q * 0.42; amp = Math.min(20, amp + 9); },
      dock(now) { docked = now ? "fest" : true; amp = now ? 0 : 24; },
      party(x, py, n) { const C = ["#e9c46a", "#ffffff", "#2f5d9e", "#e9c46a"]; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 420 + Math.random() * 900; bits.push({ x, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, s: (Math.random() - 0.5) * 14, r: 5 + Math.random() * 5, c: C[i % 4] }); } }
    };
  }

  window.Buehne = stage; // auch für feier.js

  const dot = (ok) => `<i class="${ok ? "ok" : "no"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ok ? "M6 12.5 L10.5 17 L18 8" : "M8 8 L16 16 M16 8 L8 16"}"/></svg></i>`;

  window.finishScreen = function (host, o) {
    const log = o.log, n = log.length, good = log.filter((l) => l.ok).length, bad = n - good, q = good / n, word = wordFor(q);
    const fails = log.filter((l) => !l.ok);
    const fin = document.createElement("section");
    fin.className = "fin";
    fin.innerHTML = `<canvas aria-hidden="true"></canvas>
      <div class="fin-build" aria-hidden="true"><b>0</b><div class="fin-dots">${log.map((l) => dot(l.ok)).join("")}</div></div>
      <div class="fin-scroll"><div class="fin-hero">
        <h1 style="--len:${word.length}">${esc(word)}</h1>
        <div class="fin-stand"><div class="fin-disc"></div><div class="teacher-fig t-idle" aria-hidden="true">${window.Teacher ? Teacher.svg() : ""}</div></div>
        <div class="fin-panel">
          <div class="good"><b>${good}</b><span>richtig</span></div><div class="bad ${bad ? "" : "null"}"><b>${bad}</b><span>falsch</span></div>
        </div>
        <div class="fin-btns"><button class="btn" data-go="path">Weiter →</button><button class="lnk" data-go="again">Nochmal üben</button>${bad ? `<button class="lnk" data-go="fails">Fehler ansehen ↓</button>` : ""}</div>
      </div>
      ${bad ? `<div class="fin-fails"><h2>Schau nochmal hin</h2><ol>${fails.map((l) => `<li><b>${STRUKTUR.html(l.frage)}</b>${l.bild ? STRUKTUR.bild(l.bild) : ""}${l.richtig ? `<p class="so">${STRUKTUR.html(l.richtig)}</p>` : ""}${l.du ? `<p class="du">Du: ${STRUKTUR.html(l.du)}</p>` : ""}</li>`).join("")}</ol></div>` : ""}</div>`;
    host.appendChild(fin);
    const $ = (s) => fin.querySelector(s), $$ = (s) => [...fin.querySelectorAll(s)];
    const scroll = $(".fin-scroll"), build = $(".fin-build"), num = $(".fin-build b"), dots = $$(".fin-dots i"), h1 = $("h1"), fig = $(".teacher-fig"), disc = $(".fin-disc"), panel = $(".fin-panel"), btns = $(".fin-btns"), list = $(".fin-fails");
    // Bühnenkante: Mitte der Ergebniskarte, läuft beim Scrollen mit
    const bg = stage($("canvas"), fin, () => { const r = panel.getBoundingClientRect(); return r.top - fin.getBoundingClientRect().top + panel.offsetHeight / 2; });
    $("[data-go=path]").onclick = o.onPath; $("[data-go=again]").onclick = o.onAgain;
    if (list) $("[data-go=fails]").onclick = () => scroll.scrollTo({ top: list.offsetTop - 16, behavior: CALM() ? "auto" : "smooth" });

    let fast = CALM(), wake = null, poseT = 0;
    const wait = (ms) => new Promise((r) => { if (fast) return r(); const t = setTimeout(r, ms); wake = () => { clearTimeout(t); r(); }; });
    const play = (el, frames, duration, easing, delay) => { if (!fast && el) return el.animate(frames, { duration, easing: easing || "ease-out", delay: delay || 0, fill: "backwards" }); };
    const BOUNCE = "cubic-bezier(.2,1.7,.4,1)";
    const cheer = () => { fig.className = "teacher-fig t-idle"; void fig.getBoundingClientRect(); fig.className = "teacher-fig t-nod"; clearTimeout(poseT); poseT = setTimeout(() => (fig.className = "teacher-fig t-idle"), 2600); };
    fig.onclick = cheer;
    const skip = () => { fast = true; if (wake) wake(); fin.getAnimations({ subtree: true }).forEach((a) => { if (a.effect.getTiming().iterations !== Infinity) try { a.finish(); } catch (e) {} }); };
    fin.addEventListener("pointerdown", skip);

    (async () => {
      scroll.style.visibility = "hidden"; dots.forEach((x) => (x.style.visibility = "hidden"));
      const [ox, oy] = o.from || [innerWidth / 2, innerHeight / 2];
      play(fin, [{ clipPath: `circle(0px at ${ox}px ${oy}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${ox}px ${oy}px)` }], 550, "cubic-bezier(.6,0,.3,1)");
      await wait(600);
      if (o.onCovered) o.onCovered();

      // 1. Antworten zählen hoch, die Fläche steigt mit jeder richtigen
      let g = 0;
      for (let i = 0; i < n; i++) {
        if (!fin.isConnected) return;
        dots[i].style.visibility = "";
        play(dots[i], [{ transform: "translateY(-45vh) scale(2.2)" }, { transform: "translateY(0) scale(1.25,.75)", offset: 0.75 }, { transform: "none" }], 320, "cubic-bezier(.5,0,.8,.6)");
        await wait(240);
        if (log[i].ok) { num.textContent = ++g; bg.fill(g / n); play(num, [{ transform: "scale(1.35)" }, { transform: "none" }], 260, BOUNCE); }
        await wait(190);
      }
      await wait(300);

      // 2. Die Welle hebt Herrn Mertz hoch, das Wort springt auf
      const out = play(build, [{ transform: "none", opacity: 1 }, { transform: "scale(.6)", opacity: 0 }], 200, "ease-in");
      await wait(190); if (out) out.cancel(); build.remove();
      scroll.style.visibility = ""; bg.dock(fast);
      play(panel, [{ transform: "translateY(90vh)" }, { transform: "none" }], 620, "cubic-bezier(.2,1.25,.4,1)");
      play(fig, [{ transform: "translateY(100vh)" }, { transform: "translateY(-16vh)", offset: 0.6, easing: "ease-in" }, { transform: "none" }], 900);
      play(disc, [{ transform: "translate(-50%,0) scale(0)" }, { transform: "translate(-50%,0) scale(1)" }], 520, BOUNCE, 560);
      play(h1, [{ transform: "scale(0) rotate(-8deg)" }, { transform: "none" }], 480, BOUNCE, 820);
      play(btns, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], 320, "ease-out", 1350);
      play(list, [{ opacity: 0 }, { opacity: 1 }], 320, "ease-out", 1350);
      await wait(900);
      if (!fast) { const r = fig.getBoundingClientRect(); bg.party(r.left + r.width / 2, r.top + r.height / 2, 60 + Math.round(q * 70)); }
      cheer();
      [panel.children[0], panel.children[1]].forEach((x, i) => play(x.firstChild, [{ transform: "scale(1.5)" }, { transform: "none" }], 320, BOUNCE, i * 160));
      await wait(800);
      fin.removeEventListener("pointerdown", skip);
      if (fin.isConnected) $("[data-go=path]").focus({ preventScroll: true });
    })();
  };
})();
