// Lobby-Welt für die Online-App (online.js): eine kleine, süße Welt mit einem Ort für jede App.
// Jeder Spieler steht als Herr Mertz in seinem Skin an dem Ort der App, in der er gerade ist, und läuft hin, wenn er wechselt.
// Wer offline ist, schläft im Hotel Zzz. Antippen einer Figur öffnet ihr Profil. Mit dem Finger verschieben, zwei Finger oder ＋/－ zum Zoomen.
// Lobby.start(el, { ich, waehle(id) }) gibt { setzen(liste), aus() } zurück.
window.Lobby = (function () {
  const W = 1500, H = 1080;
  // Orte: x, y = Mitte, r = Platz für Figuren, e = Emoji, n = Name
  const ORTE = {
    platz: { x: 750, y: 540, r: 95, e: "⛲", n: "Marktplatz" },
    labor: { x: 760, y: 165, r: 70, e: "🧪", n: "Mertzlab" },
    slot: { x: 320, y: 250, r: 75, e: "🎰", n: "Casino" },
    roulette: { x: 540, y: 300, r: 55, e: "🎡", n: "Roulette" },
    cash: { x: 1000, y: 260, r: 70, e: "📈", n: "Börse" },
    bank: { x: 1220, y: 330, r: 60, e: "🏦", n: "Bank" },
    immo: { x: 1260, y: 600, r: 75, e: "🏗️", n: "Mertz-Immo" },
    mining: { x: 1200, y: 900, r: 70, e: "⛏️", n: "Mine" },
    ninja: { x: 780, y: 900, r: 70, e: "🥷", n: "Dojo" },
    bahn: { x: 360, y: 880, r: 75, e: "🚉", n: "Bahnhof" },
    kat: { x: 170, y: 560, r: 65, e: "🎯", n: "Katapult-Wiese" },
    store: { x: 980, y: 700, r: 55, e: "🛍️", n: "Mertz-Store" },
    appstore: { x: 520, y: 720, r: 50, e: "🅰️", n: "App Store" },
    hotel: { x: 1380, y: 130, r: 60, e: "💤", n: "Hotel Zzz" }
  };
  const WO = { Slot: "slot", Roulette: "roulette", Aktien: "cash", Bank: "bank", "Mertz-Immo": "immo", Mining: "mining", Ninja: "ninja", Bahn: "bahn", Katapult: "kat", "Mertz-Store": "store", "App Store": "appstore", TikStoff: "labor", Oxidr: "labor", Molgramm: "labor", Tresor: "labor", Mertzlab: "labor", offline: "hotel" };
  const ort = (p) => (p.on === false ? "hotel" : WO[p.app] || "platz");
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  // Platz einer Figur am Ort: Kreis um die Mitte, je nach ID und Anzahl
  function platzFuer(p, i, n) {
    const o = ORTE[ort(p)], w = hash(p.id) * Math.PI * 2 + (i / Math.max(1, n)) * Math.PI * 2, rr = o.r * (0.55 + 0.45 * ((i * 0.618) % 1));
    return { x: o.x + Math.cos(w) * rr, y: o.y + 40 + Math.sin(w) * rr * 0.45 };
  }

  // ---------- die Welt zeichnen (einmal) ----------
  const L = "#1f2937", S = `stroke="${L}" stroke-width="3" stroke-linejoin="round"`;
  const baum = (x, y, s) => { s = s || 1; return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="16" ry="5" fill="#0002"/><rect x="-3" y="-14" width="6" height="18" rx="2" fill="#8b5a2b"/><circle cx="0" cy="-24" r="17" fill="#4caf50" ${S}/><circle cx="-6" cy="-29" r="6" fill="#81c784"/></g>`; };
  const blume = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="3.5" cx="-4" fill="${c}"/><circle r="3.5" cx="4" fill="${c}"/><circle r="3.5" cy="-4" fill="${c}"/><circle r="3.5" cy="4" fill="${c}"/><circle r="2.6" fill="#ffd54a"/></g>`;
  const schild = (o) => `<g class="lw-schild" transform="translate(${o.x} ${o.y + 78})"><rect x="${-(o.n.length * 4.6 + 22)}" y="-13" width="${o.n.length * 9.2 + 44}" height="26" rx="13" fill="#fff" ${S}/><text y="5.5" text-anchor="middle" font-size="15" font-weight="800" fill="${L}">${o.e} ${o.n}</text></g>`;
  const haus = (x, y, w, h, wand, dach, extra) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="${h / 2 + 6}" rx="${w / 2 + 14}" ry="12" fill="#0002"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="${wand}" ${S}/>${dach ? `<path d="M${-w / 2 - 12} ${-h / 2 + 4} L0 ${-h / 2 - 40} L${w / 2 + 12} ${-h / 2 + 4}z" fill="${dach}" ${S}/>` : ""}${extra || ""}</g>`;
  const fenster = (pts) => pts.map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="16" rx="3" fill="#bfe6ff" stroke="${L}" stroke-width="2.4"/>`).join("");
  function gebaeude() {
    const O = ORTE;
    return [
      // Marktplatz mit Brunnen
      `<g transform="translate(${O.platz.x} ${O.platz.y})"><ellipse rx="150" ry="85" fill="#e7d7b4" ${S}/><ellipse rx="120" ry="66" fill="none" stroke="#d6c193" stroke-width="3" stroke-dasharray="10 8"/><ellipse cy="-6" rx="46" ry="24" fill="#90caf9" ${S}/><rect x="-7" y="-46" width="14" height="40" rx="5" fill="#cfd8dc" ${S}/><path class="lw-wasser" d="M0 -50 q-18 -10 -26 14 M0 -50 q18 -10 26 14" stroke="#4fc3f7" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
      // Mertzlab-Schule
      haus(O.labor.x, O.labor.y, 170, 90, "#fff3e0", "#e76f51", fenster([[-70, -26], [-40, -26], [24, -26], [54, -26]]) + `<rect x="-16" y="0" width="32" height="45" rx="5" fill="#8d6e63" ${S}/><circle cx="0" cy="-52" r="14" fill="#fff" ${S}/><text y="-46" text-anchor="middle" font-size="16">🧪</text>`),
      // Casino
      haus(O.slot.x, O.slot.y, 180, 110, "#7b1fa2", null, `<rect x="-90" y="-78" width="180" height="34" rx="10" fill="#ffd54a" ${S}/><text y="-54" text-anchor="middle" font-size="20" font-weight="900" fill="#b71c1c">CASINO</text>` + `<g class="lw-blink">${[-70, -40, -10, 20, 50, 80].map((x) => `<circle cx="${x - 5}" cy="-40" r="4" fill="#fff59d"/>`).join("")}</g>` + `<rect x="-22" y="5" width="44" height="50" rx="6" fill="#ffd54a" ${S}/><text x="-58" y="12" font-size="26">🎰</text><text x="34" y="12" font-size="26">🍒</text>`),
      // Roulette-Tisch
      `<g transform="translate(${O.roulette.x} ${O.roulette.y})"><ellipse cy="10" rx="62" ry="20" fill="#0002"/><ellipse rx="60" ry="30" fill="#1f9a52" ${S}/><g class="lw-dreh"><circle r="22" fill="#b71c1c" ${S}/><circle r="12" fill="#111" /><circle r="5" fill="#ffd54a"/></g></g>`,
      // Börse
      haus(O.cash.x, O.cash.y, 170, 100, "#263238", "#455a64", `<polyline points="-60,20 -30,0 -5,10 25,-25 60,-35" fill="none" stroke="#26a69a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 -42 l14 6 l-8 12z" fill="#26a69a"/><text x="-80" y="45" font-size="28">🐂</text>`),
      // Bank mit Säulen
      haus(O.bank.x, O.bank.y, 150, 90, "#eceff1", "#90a4ae", [-50, -20, 10, 40].map((x) => `<rect x="${x}" y="-36" width="12" height="70" rx="3" fill="#fff" ${S}/>`).join("") + `<circle cx="0" cy="-58" r="12" fill="#ffd54a" ${S}/><text y="-52" text-anchor="middle" font-size="14" font-weight="900">€</text>`),
      // Mertz-Immo: Kran und Hochhäuser
      `<g transform="translate(${O.immo.x} ${O.immo.y})"><ellipse cy="52" rx="110" ry="16" fill="#0002"/><rect x="-80" y="-60" width="50" height="110" rx="6" fill="#64b5f6" ${S}/><rect x="-20" y="-100" width="56" height="150" rx="6" fill="#3a86ff" ${S}/><rect x="46" y="-30" width="40" height="80" rx="6" fill="#ffb74d" ${S}/>${[-90, -70, -50, -30, -10, 10, 30].map((y) => `<rect x="-12" y="${y}" width="12" height="10" rx="2" fill="#bfe6ff"/><rect x="12" y="${y}" width="12" height="10" rx="2" fill="#bfe6ff"/>`).join("")}<g class="lw-kran"><path d="M70 -30 V-130 M30 -125 H140" stroke="#f9a825" stroke-width="7" stroke-linecap="round"/><path d="M120 -125 v30" stroke="${L}" stroke-width="2"/><rect x="112" y="-96" width="16" height="12" fill="#e53935" ${S}/></g></g>`,
      // Mine im Berg
      `<g transform="translate(${O.mining.x} ${O.mining.y})"><path d="M-130 50 Q-80 -110 0 -120 Q90 -110 140 50z" fill="#8d6e63" ${S}/><path d="M-40 50 v-50 a40 40 0 0 1 80 0 v50z" fill="#3e2723" ${S}/><path d="M-60 50 H60" stroke="#5d4037" stroke-width="6"/><g class="lw-wagen"><rect x="60" y="20" width="44" height="26" rx="5" fill="#78909c" ${S}/><circle cx="72" cy="48" r="7" fill="${L}"/><circle cx="94" cy="48" r="7" fill="${L}"/><circle cx="76" cy="18" r="8" fill="#ffd54a" ${S}/><circle cx="90" cy="16" r="7" fill="#ffd54a" ${S}/></g><text x="-110" y="0" font-size="30">⛏️</text></g>`,
      // Dojo
      `<g transform="translate(${O.ninja.x} ${O.ninja.y})"><ellipse cy="52" rx="110" ry="14" fill="#0002"/><rect x="-80" y="-20" width="160" height="70" rx="6" fill="#ffccbc" ${S}/><path d="M-110 -16 L-80 -56 H80 L110 -16z" fill="#c62828" ${S}/><path d="M-80 -60 L-55 -95 H55 L80 -60z" fill="#c62828" ${S}/><rect x="-20" y="5" width="40" height="45" fill="#5d4037" ${S}/><text x="-110" y="50" font-size="26">🍉</text><text x="80" y="50" font-size="26">🍍</text></g>`,
      // Bahnhof mit Gleis und Zug
      `<g transform="translate(${O.bahn.x} ${O.bahn.y})">${haus(0, -20, 160, 80, "#ffe0b2", "#6d4c41", fenster([[-60, -40], [-20, -40], [44, -40]]) + `<circle cy="-62" r="13" fill="#fff" ${S}/><path d="M0 -70 v8 h6" stroke="${L}" stroke-width="2.4" fill="none"/>`)}<path d="M-260 70 H260" stroke="#8d6e63" stroke-width="10"/>${Array.from({ length: 18 }, (_, i) => `<rect x="${-250 + i * 29}" y="62" width="8" height="18" fill="#6d4c41"/>`).join("")}<g class="lw-zug"><rect x="-200" y="34" width="90" height="34" rx="8" fill="#e53935" ${S}/><rect x="-190" y="40" width="22" height="14" rx="3" fill="#bfe6ff"/><rect x="-160" y="40" width="22" height="14" rx="3" fill="#bfe6ff"/><circle cx="-185" cy="70" r="7" fill="${L}"/><circle cx="-125" cy="70" r="7" fill="${L}"/></g></g>`,
      // Katapult-Wiese
      `<g transform="translate(${O.kat.x} ${O.kat.y})"><ellipse cy="40" rx="100" ry="40" fill="#9ccc65" ${S}/><g transform="rotate(-20)"><rect x="-50" y="-6" width="100" height="12" rx="6" fill="#8d6e63" ${S}/><circle cx="-50" cy="-12" r="10" fill="#ff7043" ${S}/></g><rect x="-10" y="0" width="20" height="36" fill="#6d4c41" ${S}/><circle cx="60" cy="-30" r="16" fill="#fff" ${S}/><circle cx="60" cy="-30" r="10" fill="#e53935"/><circle cx="60" cy="-30" r="4" fill="#fff"/></g>`,
      // Mertz-Store
      haus(O.store.x, O.store.y, 140, 80, "#fff", null, `<path d="M-78 -46 H78 L70 -20 H-70z" fill="#ff5a1f" ${S}/>${[-60, -30, 0, 30, 60].map((x) => `<path d="M${x - 10} -20 q10 14 20 0" fill="#fff" stroke="${L}" stroke-width="2"/>`).join("")}<text y="22" text-anchor="middle" font-size="34">🛍️</text>`),
      // App-Store-Kiosk
      `<g transform="translate(${O.appstore.x} ${O.appstore.y})"><ellipse cy="40" rx="60" ry="12" fill="#0002"/><rect x="-46" y="-40" width="92" height="80" rx="20" fill="#1a6dff" ${S}/><path d="M-14 22 L6 -24 M14 22 L-6 -24 M-22 8 H22" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`,
      // Hotel Zzz
      haus(O.hotel.x, O.hotel.y, 130, 110, "#d1c4e9", "#7e57c2", fenster([[-50, -40], [-8, -40], [34, -40], [-50, -8], [34, -8]]) + `<rect x="-14" y="18" width="28" height="37" rx="4" fill="#5e35b1" ${S}/><text class="lw-zzz" x="40" y="-90" font-size="26" font-weight="900" fill="#5e35b1">Z z z</text>`)
    ].join("") + Object.values(ORTE).map(schild).join("");
  }
  function welt() {
    const p = ORTE.platz, wege = Object.entries(ORTE).filter(([k]) => k !== "platz").map(([, o]) => { const mx = (o.x + p.x) / 2 + (o.y - p.y) * 0.18, my = (o.y + p.y) / 2 - (o.x - p.x) * 0.12; return `<path d="M${p.x} ${p.y} Q${mx} ${my} ${o.x} ${o.y + 45}" />`; }).join("");
    let deko = "";
    for (let i = 0; i < 46; i++) { const x = (hash("b" + i) * W) | 0, y = (hash("y" + i) * H) | 0; if (Object.values(ORTE).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 90)) continue; deko += baum(x, y, 0.7 + hash("s" + i) * 0.6); }
    for (let i = 0; i < 70; i++) { const x = (hash("f" + i) * W) | 0, y = (hash("g" + i) * H) | 0; if (Object.values(ORTE).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 50)) continue; deko += blume(x, y, ["#ff8a80", "#ea80fc", "#80d8ff", "#fff"][i % 4]); }
    return `<svg class="lw-welt" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <defs><pattern id="lw-gras" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#a5d66f"/><path d="M10 20 l3 -6 l3 6 M40 46 l3 -6 l3 6" stroke="#8bc34a" stroke-width="2" fill="none"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#lw-gras)"/>
      <path d="M0 ${H - 40} Q ${W / 2} ${H - 90} ${W} ${H - 30} V${H} H0z" fill="#64b5f6" opacity=".85"/>
      <ellipse cx="560" cy="500" rx="70" ry="34" fill="#81d4fa" ${S}/><text x="545" y="508" font-size="20">🦆</text>
      <g class="lw-wege" fill="none" stroke="#f3e5c3" stroke-width="30" stroke-linecap="round">${wege}</g>
      <g fill="none" stroke="#e8d5a6" stroke-width="2" stroke-dasharray="2 14">${wege}</g>
      ${deko}${gebaeude()}</svg>`;
  }

  // ---------- Figuren ----------
  const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function start(el, o) {
    el.innerHTML = `<div class="lw"><div class="lw-scroll"><div class="lw-flaeche">${welt()}<div class="lw-figuren"></div></div></div>
      <div class="lw-zoom"><button data-z="1.25" aria-label="Hineinzoomen">＋</button><button data-z="0.8" aria-label="Herauszoomen">－</button><button data-ich aria-label="Zu mir">📍</button></div>
      <div class="lw-leiste" aria-label="Spieler"></div></div>`;
    const sc = el.querySelector(".lw-scroll"), fl = el.querySelector(".lw-flaeche"), figs = el.querySelector(".lw-figuren"), leiste = el.querySelector(".lw-leiste");
    const F = {}; // id -> { el, x, y, sk }
    let zoom = 1, liste = [];
    const setZoom = (z, mx, my) => {
      const alt = zoom, nz = Math.max(Math.max(0.3, sc.clientWidth / W, sc.clientHeight / H), Math.min(2, z));
      const ax = mx ?? sc.clientWidth / 2, ay = my ?? sc.clientHeight / 2, wx = (sc.scrollLeft + ax) / alt, wy = (sc.scrollTop + ay) / alt;
      zoom = nz; fl.style.width = W * nz + "px"; fl.style.height = H * nz + "px"; fl.style.setProperty("--z", nz);
      sc.scrollLeft = wx * nz - ax; sc.scrollTop = wy * nz - ay;
    };
    const hin = (x, y, glatt) => sc.scrollTo({ left: x * zoom - sc.clientWidth / 2, top: y * zoom - sc.clientHeight / 2, behavior: glatt ? "smooth" : "auto" });
    requestAnimationFrame(() => { setZoom(Math.max(sc.clientWidth / W, Math.min(0.85, sc.clientWidth / 700))); const ichP = F[o.ich]; hin(ichP ? ichP.x : ORTE.platz.x, ichP ? ichP.y : ORTE.platz.y); });
    el.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => setZoom(zoom * +b.dataset.z)));
    el.querySelector("[data-ich]").onclick = () => { const f = F[o.ich]; if (f) hin(f.x, f.y - 30, true); };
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
    figs.addEventListener("click", (ev) => { if (gezogen) { gezogen = false; return; } const f = ev.target.closest("[data-id]"); if (f) o.waehle(f.dataset.id); });
    leiste.addEventListener("click", (ev) => { const b = ev.target.closest("[data-id]"); if (!b) return; const f = F[b.dataset.id]; if (f) { hin(f.x, f.y - 30, true); f.el.classList.remove("blitz"); void f.el.offsetWidth; f.el.classList.add("blitz"); } });

    function figur(p) {
      const d = document.createElement("button");
      d.className = "lw-fig"; d.dataset.id = p.id; d.type = "button";
      d.innerHTML = `<span class="lw-koerper teacher-fig t-idle"></span><span class="lw-name"></span>`;
      figs.appendChild(d); return d;
    }
    function setzen(neu) {
      liste = neu;
      const proOrt = {};
      neu.forEach((p) => (proOrt[ort(p)] = (proOrt[ort(p)] || []).concat(p)));
      const da = new Set();
      neu.forEach((p) => {
        da.add(p.id);
        const gruppe = proOrt[ort(p)], i = gruppe.indexOf(p), z = platzFuer(p, i, gruppe.length);
        let f = F[p.id];
        if (!f) { f = F[p.id] = { el: figur(p), x: z.x, y: z.y, sk: null }; f.el.style.left = z.x + "px"; f.el.style.top = z.y + "px"; }
        if (f.sk !== p.sk) { f.sk = p.sk; f.el.querySelector(".lw-koerper").innerHTML = window.Teacher ? Teacher.svg(p.sk) : "🙂"; }
        f.el.querySelector(".lw-name").textContent = (p.id === o.ich ? "⭐ " : "") + (p.n || "Spieler");
        f.el.classList.toggle("du", p.id === o.ich); f.el.classList.toggle("schlaeft", p.on === false);
        f.el.setAttribute("aria-label", `${p.n || "Spieler"}${p.on === false ? ", offline" : ", " + (p.app || "")}`);
        const weit = Math.hypot(z.x - f.x, z.y - f.y);
        if (weit > 4) {
          const dauer = Math.min(9, Math.max(0.6, weit / 90));
          f.el.style.transitionDuration = dauer + "s";
          f.el.classList.add("laeuft"); f.el.classList.toggle("links", z.x < f.x);
          f.el.style.left = z.x + "px"; f.el.style.top = z.y + "px";
          clearTimeout(f.t); f.t = setTimeout(() => f.el.classList.remove("laeuft"), dauer * 1000);
          f.x = z.x; f.y = z.y;
        }
        f.el.style.zIndex = Math.round(f.y);
      });
      Object.keys(F).forEach((id) => { if (!da.has(id)) { F[id].el.remove(); delete F[id]; } });
      const on = neu.filter((p) => p.on !== false);
      leiste.innerHTML = on.slice(0, 40).map((p) => `<button data-id="${e(p.id)}" class="${p.id === o.ich ? "du" : ""}"><b>${e(p.n || "Spieler")}</b><small>${e(ORTE[ort(p)].e)}</small></button>`).join("") + (neu.length > on.length ? `<span class="lw-weg">💤 ${neu.length - on.length}</span>` : "");
    }
    return { setzen, aus() { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); } };
  }
  return { start, ORTE };
})();
