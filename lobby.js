// Weltkarte für die Online-App (online.js): jeder Spieler sucht sich einen Ort auf der Welt aus und baut dort seine Stadt.
// Auf der Karte steht bei jedem Ort die Stadt jedes Spielers (größer, je mehr Häuser) und daneben seine Figur (Herr Mertz im Skin).
// Wer offline ist, wird ausgegraut. Antippen öffnet das Profil, von dort kann man die Stadt ansehen.
// Wer noch keinen Ort hat, steht auf der Mertz-Insel. Mit dem Finger verschieben, zwei Finger oder ＋/－ zum Zoomen.
// Lobby.start(el, { ich, meinOrt(), ortSetzen(id), waehle(id) }) gibt { setzen(liste), aus() } zurück.
window.Lobby = (function () {
  const W = 2000, LAT_O = 78, LAT_U = -56, H = Math.round(W * (LAT_O - LAT_U) / 360);
  const px = (lon, lat) => [((lon + 180) / 360) * W, ((LAT_O - lat) / (LAT_O - LAT_U)) * H];
  const ORTE = {
    berlin: { n: "Berlin", f: "🇩🇪", ll: [13.4, 52.5] }, hamburg: { n: "Hamburg", f: "🇩🇪", ll: [10, 53.6] }, muenchen: { n: "München", f: "🇩🇪", ll: [11.6, 48.1] },
    paris: { n: "Paris", f: "🇫🇷", ll: [2.35, 48.85] }, london: { n: "London", f: "🇬🇧", ll: [-0.1, 51.5] }, rom: { n: "Rom", f: "🇮🇹", ll: [12.5, 41.9] },
    madrid: { n: "Madrid", f: "🇪🇸", ll: [-3.7, 40.4] }, reykjavik: { n: "Reykjavík", f: "🇮🇸", ll: [-21.9, 64.1] }, moskau: { n: "Moskau", f: "🇷🇺", ll: [37.6, 55.7] },
    istanbul: { n: "Istanbul", f: "🇹🇷", ll: [29, 41] }, kairo: { n: "Kairo", f: "🇪🇬", ll: [31.2, 30] }, nairobi: { n: "Nairobi", f: "🇰🇪", ll: [36.8, -1.3] },
    kapstadt: { n: "Kapstadt", f: "🇿🇦", ll: [18.4, -33.9] }, dubai: { n: "Dubai", f: "🇦🇪", ll: [55.3, 25.2] }, mumbai: { n: "Mumbai", f: "🇮🇳", ll: [72.8, 19] },
    peking: { n: "Peking", f: "🇨🇳", ll: [116.4, 39.9] }, seoul: { n: "Seoul", f: "🇰🇷", ll: [127, 37.6] }, tokio: { n: "Tokio", f: "🇯🇵", ll: [139.7, 35.7] },
    singapur: { n: "Singapur", f: "🇸🇬", ll: [103.8, 1.35] }, bali: { n: "Bali", f: "🇮🇩", ll: [115.2, -8.6] }, sydney: { n: "Sydney", f: "🇦🇺", ll: [151.2, -33.9] },
    wellington: { n: "Wellington", f: "🇳🇿", ll: [174.8, -41.3] }, hawaii: { n: "Hawaii", f: "🌺", ll: [-157.8, 21.3] }, alaska: { n: "Alaska", f: "🐻", ll: [-149.9, 61.2] },
    losangeles: { n: "Los Angeles", f: "🇺🇸", ll: [-118.2, 34] }, newyork: { n: "New York", f: "🇺🇸", ll: [-74, 40.7] }, toronto: { n: "Toronto", f: "🇨🇦", ll: [-79.4, 43.7] },
    mexiko: { n: "Mexiko-Stadt", f: "🇲🇽", ll: [-99.1, 19.4] }, rio: { n: "Rio de Janeiro", f: "🇧🇷", ll: [-43.2, -22.9] }, buenosaires: { n: "Buenos Aires", f: "🇦🇷", ll: [-58.4, -34.6] }
  };
  const INSEL = { n: "Mertz-Insel", f: "🏝️", ll: [-140, -18] }; // für alle ohne Ort
  const ortVon = (id) => ORTE[id] || INSEL;
  // grobe Umrisse der Kontinente (Länge, Breite)
  const LAND = [
    [[-168, 66], [-162, 70], [-140, 70], [-125, 72], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 41], [-76, 35], [-81, 31], [-80, 25], [-84, 30], [-90, 29], [-97, 26], [-97, 21], [-90, 21], [-87, 15], [-83, 9], [-78, 8], [-86, 13], [-92, 15], [-105, 20], [-110, 24], [-115, 30], [-118, 34], [-124, 40], [-124, 48], [-133, 56], [-146, 60], [-158, 57], [-165, 61]],
    [[-55, 60], [-44, 60], [-20, 70], [-18, 77], [-40, 78], [-65, 77], [-70, 77], [-55, 70]],
    [[-80, 9], [-72, 12], [-60, 10], [-50, 0], [-35, -6], [-39, -15], [-41, -22], [-48, -28], [-58, -38], [-65, -42], [-68, -52], [-72, -50], [-74, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 1]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [8, 57], [5, 62], [14, 68], [25, 71], [45, 68], [60, 70], [80, 73], [100, 77], [130, 72], [160, 70], [180, 68], [180, 65], [165, 60], [156, 52], [140, 52], [135, 43], [129, 35], [122, 31], [120, 23], [110, 20], [108, 12], [105, 9], [100, 13], [100, 3], [104, 1], [98, 8], [92, 22], [88, 22], [80, 15], [78, 8], [73, 17], [67, 25], [57, 25], [56, 27], [52, 25], [48, 30], [44, 15], [43, 12], [38, 22], [34, 28], [35, 36], [29, 36], [26, 40], [23, 37], [20, 40], [16, 38], [12, 44], [8, 44], [3, 43], [-1, 37]],
    [[-17, 21], [-16, 12], [-8, 4], [5, 5], [9, 4], [10, -2], [13, -12], [12, -18], [18, -33], [25, -34], [33, -26], [40, -15], [40, -5], [51, 11], [43, 12], [33, 28], [32, 31], [20, 32], [10, 37], [-6, 36], [-10, 30]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -27], [150, -37], [141, -39], [135, -35], [129, -32], [115, -34]],
    [[-5, 50], [1, 51], [2, 53], [-3, 58], [-6, 57], [-3, 54], [-5, 52]], [[-10, 52], [-6, 54], [-6, 52]],
    [[130, 31], [135, 34], [140, 35], [142, 40], [141, 45], [140, 42], [136, 36], [131, 34]],
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]], [[172, -34], [178, -38], [174, -41], [167, -46], [172, -41]],
    [[95, 5], [106, -6], [100, -1]], [[109, 1], [117, 7], [119, 1], [115, -4], [110, -3]], [[131, -1], [141, -3], [150, -10], [141, -9]],
    [[-24, 64], [-14, 64], [-14, 66], [-22, 66]], [[80, 9], [82, 7], [80, 6]], [[120, 22], [122, 25], [121, 22]], [[124, 10], [126, 7], [122, 13]]
  ];
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function karte() {
    const land = LAND.map((pts) => `<path d="M${pts.map((p) => px(p[0], p[1]).map((v) => v.toFixed(1)).join(" ")).join(" L")}Z"/>`).join("");
    const gitter = []; for (let lon = -150; lon <= 180; lon += 30) { const [x] = px(lon, 0); gitter.push(`<path d="M${x} 0 V${H}"/>`); } for (let lat = -40; lat <= 70; lat += 20) { const [, y] = px(0, lat); gitter.push(`<path d="M0 ${y} H${W}"/>`); }
    const wellen = Array.from({ length: 60 }, (_, i) => { const x = hash("wx" + i) * W, y = hash("wy" + i) * H; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q8 -5 16 0 q8 5 16 0"/>`; }).join("");
    const [ix, iy] = px(...INSEL.ll);
    return `<svg class="wk-karte" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs><radialGradient id="wk-meer" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#5ec8f6"/><stop offset="1" stop-color="#2b86cf"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#wk-meer)"/>
      <g fill="none" stroke="#ffffff22" stroke-width="1.5">${gitter.join("")}</g>
      <g fill="none" stroke="#ffffff55" stroke-width="2" stroke-linecap="round" class="wk-wellen">${wellen}</g>
      <g fill="#e9d8a6" stroke="#e9d8a6" stroke-width="16" stroke-linejoin="round">${land}</g>
      <g fill="#8fd16a" stroke="#5d9c3c" stroke-width="3" stroke-linejoin="round">${land}</g>
      <g data-ei="insel" class="wk-insel"><ellipse cx="${ix}" cy="${iy}" rx="46" ry="26" fill="#e9d8a6" stroke="#c9b27a" stroke-width="3"/><ellipse cx="${ix}" cy="${iy - 2}" rx="30" ry="16" fill="#8fd16a"/><text x="${ix + 6}" y="${iy + 4}" font-size="28" text-anchor="middle">🌴</text></g>
    </svg>`;
  }
  function stadtSymbol(h) { const n = h || 0; return n === 0 ? "⛺" : n < 3 ? "🏠" : n < 9 ? "🏘️" : n < 21 ? "🏙️" : "🌆"; }

  function start(el, o) {
    el.innerHTML = `<div class="wk"><div class="wk-scroll"><div class="wk-flaeche">${karte()}<div class="wk-orte"></div><div class="wk-leute"></div></div></div>
      <div class="wk-zoom"><button data-z="1.3" aria-label="Hineinzoomen">＋</button><button data-z="0.77" aria-label="Herauszoomen">－</button><button data-ich aria-label="Zu mir">🎯</button></div>
      <button class="wk-ortk"></button>
      <div class="wk-wahl" hidden><b>Wo soll deine Stadt stehen?</b><small>Tipp auf einen Ort auf der Karte.</small><button class="wk-wahl-x">Abbrechen</button></div>
      <div class="wk-leiste" aria-label="Spieler"></div></div>`;
    const sc = el.querySelector(".wk-scroll"), fl = el.querySelector(".wk-flaeche"), orteEl = el.querySelector(".wk-orte"), leute = el.querySelector(".wk-leute"), leiste = el.querySelector(".wk-leiste"), wahlEl = el.querySelector(".wk-wahl"), ortK = el.querySelector(".wk-ortk");
    let zoom = 1, liste = [], waehlt = false;
    const M = {}; // id -> Element
    // Orte (Punkte mit Namen)
    orteEl.innerHTML = Object.entries(ORTE).map(([id, d]) => `<button class="wk-ort" data-ort="${id}"><i></i><span>${d.f} ${e(d.n)}</span></button>`).join("");
    function lage() {
      orteEl.querySelectorAll("[data-ort]").forEach((b) => { const [x, y] = px(...ORTE[b.dataset.ort].ll); b.style.left = x * zoom + "px"; b.style.top = y * zoom + "px"; });
      Object.values(M).forEach((m) => { m.el.style.left = m.x * zoom + "px"; m.el.style.top = m.y * zoom + "px"; });
      el.querySelector(".wk").classList.toggle("fern", zoom < 0.55);
    }
    function setZoom(z, mx, my) {
      const alt = zoom, nz = Math.max(Math.max(sc.clientWidth / W, 0.25), Math.min(3, z));
      const ax = mx ?? sc.clientWidth / 2, ay = my ?? sc.clientHeight / 2, wx = (sc.scrollLeft + ax) / alt, wy = (sc.scrollTop + ay) / alt;
      zoom = nz; fl.style.width = W * nz + "px"; fl.style.height = H * nz + "px"; lage();
      sc.scrollLeft = wx * nz - ax; sc.scrollTop = wy * nz - ay;
    }
    const hin = (x, y, glatt) => sc.scrollTo({ left: x * zoom - sc.clientWidth / 2, top: y * zoom - sc.clientHeight / 2, behavior: glatt ? "smooth" : "auto" });
    const zuMir = (glatt) => { const [x, y] = px(...ortVon(o.meinOrt()).ll); hin(x, y, glatt); };
    requestAnimationFrame(() => { setZoom(Math.max(sc.clientWidth / W, Math.min(1.2, sc.clientWidth / 700))); zuMir(); });
    el.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => setZoom(zoom * +b.dataset.z)));
    el.querySelector("[data-ich]").onclick = () => zuMir(true);
    let pinch = null;
    sc.addEventListener("touchstart", (ev) => { if (ev.touches.length === 2) { const [a, b] = ev.touches, r = sc.getBoundingClientRect(); pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom, mx: (a.clientX + b.clientX) / 2 - r.left, my: (a.clientY + b.clientY) / 2 - r.top }; } }, { passive: true });
    sc.addEventListener("touchmove", (ev) => { if (pinch && ev.touches.length === 2) { ev.preventDefault(); const [a, b] = ev.touches; setZoom(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, pinch.mx, pinch.my); } }, { passive: false });
    sc.addEventListener("touchend", (ev) => { if (ev.touches.length < 2) pinch = null; });
    sc.addEventListener("wheel", (ev) => { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault(); const r = sc.getBoundingClientRect(); setZoom(zoom * (ev.deltaY < 0 ? 1.1 : 0.9), ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });
    let zieh = null, gezogen = false;
    sc.addEventListener("pointerdown", (ev) => { if (ev.pointerType !== "mouse") return; zieh = { x: ev.clientX, y: ev.clientY, l: sc.scrollLeft, t: sc.scrollTop }; gezogen = false; });
    const mv = (ev) => { if (!zieh) return; const dx = ev.clientX - zieh.x, dy = ev.clientY - zieh.y; if (Math.abs(dx) + Math.abs(dy) > 6) gezogen = true; if (gezogen) { sc.scrollLeft = zieh.l - dx; sc.scrollTop = zieh.t - dy; } };
    const up = () => { zieh = null; };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
    // Ort wählen
    const ortText = () => { const m = ORTE[o.meinOrt()]; ortK.innerHTML = m ? `📍 Meine Stadt: <b>${m.f} ${e(m.n)}</b> <small>ändern</small>` : `📍 <b>Wähle deinen Ort!</b> <small>Wo steht deine Stadt?</small>`; ortK.classList.toggle("blink", !m); };
    ortText();
    const wahl = (an) => { waehlt = an; wahlEl.hidden = !an; ortK.hidden = an; el.querySelector(".wk").classList.toggle("waehlt", an); if (an && zoom > 0.9) setZoom(0.8); };
    ortK.onclick = () => wahl(true);
    el.querySelector(".wk-wahl-x").onclick = () => wahl(false);
    fl.addEventListener("click", (ev) => {
      if (gezogen) { gezogen = false; return; }
      const b = ev.target.closest("[data-ort]"), p = ev.target.closest("[data-id]");
      if (waehlt && b) { o.ortSetzen(b.dataset.ort); wahl(false); ortText(); setzen(liste); const [x, y] = px(...ORTE[b.dataset.ort].ll); hin(x, y, true); return; }
      if (!waehlt && p) o.waehle(p.dataset.id);
      else if (!waehlt && b) { const [x, y] = px(...ORTE[b.dataset.ort].ll); setZoom(Math.max(zoom, 1.4)); hin(x, y, true); }
    });
    leiste.addEventListener("click", (ev) => { const b = ev.target.closest("[data-id]"); if (!b) return; const m = M[b.dataset.id]; if (m) { if (zoom < 1) setZoom(1.2); hin(m.x, m.y, true); m.el.classList.remove("blitz"); void m.el.offsetWidth; m.el.classList.add("blitz"); } });

    function setzen(neu) {
      liste = neu;
      const proOrt = {}, da = new Set();
      neu.forEach((p) => { const k = ORTE[p.o] ? p.o : "_insel"; (proOrt[k] = proOrt[k] || []).push(p); });
      Object.entries(proOrt).forEach(([k, gruppe]) => {
        gruppe.sort((a, b) => b.v - a.v);
        const [bx, by] = px(...(k === "_insel" ? INSEL.ll : ORTE[k].ll));
        gruppe.forEach((p, i) => {
          da.add(p.id);
          const w = i * 2.4 + 0.6, r = i ? 30 + 16 * Math.sqrt(i) : 0, x = bx + Math.cos(w) * r * 1.2, y = by + Math.sin(w) * r * 0.75;
          let m = M[p.id];
          if (!m) { const d = document.createElement("button"); d.type = "button"; d.className = "wk-fig"; d.dataset.id = p.id; d.innerHTML = `<span class="wk-stadt"></span><span class="wk-koerper"></span><span class="wk-name"></span>`; leute.appendChild(d); m = M[p.id] = { el: d, sk: null }; }
          m.x = x; m.y = y;
          if (m.sk !== p.sk) { m.sk = p.sk; m.el.querySelector(".wk-koerper").innerHTML = window.Teacher ? Teacher.svg(p.sk, { kopf: 1 }) : "🙂"; }
          m.el.querySelector(".wk-stadt").textContent = stadtSymbol(p.h);
          m.el.querySelector(".wk-stadt").style.fontSize = (1.4 + Math.min(1.2, (p.h || 0) / 25)) + "em";
          m.el.querySelector(".wk-name").textContent = (p.id === o.ich ? "⭐ " : "") + (p.n || "Spieler");
          m.el.classList.toggle("du", p.id === o.ich); m.el.classList.toggle("weg", p.on === false);
          m.el.style.zIndex = Math.round(y) + (p.on === false ? 0 : 5000);
          m.el.setAttribute("aria-label", `${p.n || "Spieler"}: Stadt in ${ortVon(p.o).n}, ${p.h || 0} Häuser${p.on === false ? ", offline" : ""}`);
        });
      });
      Object.keys(M).forEach((id) => { if (!da.has(id)) { M[id].el.remove(); delete M[id]; } });
      lage();
      const on = neu.filter((p) => p.on !== false);
      leiste.innerHTML = on.slice(0, 40).map((p) => `<button data-id="${e(p.id)}" class="${p.id === o.ich ? "du" : ""}"><b>${e(p.n || "Spieler")}</b><small>${ortVon(p.o).f}</small></button>`).join("") + (neu.length > on.length ? `<span class="wk-weg">💤 ${neu.length - on.length} offline</span>` : "");
    }
    return { setzen, aus() { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); } };
  }
  return { start, ORTE, ortName: (id) => ortVon(id).n, ortFlagge: (id) => ortVon(id).f };
})();
