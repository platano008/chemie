// Mertz-Immo: Handy-App (handy.js öffnet sie mit Immo.start(root)).
// Häuser kaufen, die jede Minute Miete in die Mietkasse spülen (höchstens 60 Minuten Miete passen rein, auch wenn das Spiel zu ist).
// Ausbauen bis Stufe 5 (mehr Miete, sichtbar mehr Stockwerke). Der Immo-Index schwankt: Kaufen und Verkaufen kostet je nach Markt mehr oder weniger.
// Ab und zu gibt es einen Boom: ein Haus bringt ein paar Minuten lang dreifache Miete.
// Gespeichert in localStorage „mertzlab-immo“.
window.Immo = (function () {
  const KEY = "mertzlab-immo", MIN = 60000, KASSE_MIN = 60, MAX_STUFE = 5;
  // p = Preis, m = Miete pro Minute auf Stufe 1, f = Farbe, h = Grundhöhe, b = Breite
  const HAEUSER = [
    { id: "garage", n: "Garage", t: "Klein, aber vermietet. Jemand lagert hier Kartons.", p: 400, m: 6, f: "#9aa5b1", h: 34, b: 46, e: "🚗" },
    { id: "kiosk", n: "Kiosk", t: "Chips, Cola, Lottoscheine. Läuft immer.", p: 1500, m: 24, f: "#ff8a3d", h: 44, b: 50, e: "🥤" },
    { id: "pizza", n: "Pizzeria", t: "Holzofen und Stammkunden. Riecht nach Geld.", p: 6000, m: 100, f: "#e5383b", h: 56, b: 58, e: "🍕" },
    { id: "wohnung", n: "Altbau-Wohnung", t: "Hohe Decken, Stuck, Mieter zahlen pünktlich.", p: 20000, m: 330, f: "#f2c14e", h: 78, b: 56, e: "🛋️" },
    { id: "miets", n: "Mietshaus", t: "Zwölf Parteien. Der Hausmeister heißt Günther.", p: 80000, m: 1400, f: "#5c9ead", h: 104, b: 64, e: "🏢" },
    { id: "hotel", n: "Hotel Mertz", t: "Fünf Sterne, Pool auf dem Dach.", p: 300000, m: 5400, f: "#a259ff", h: 132, b: 70, e: "🏨" },
    { id: "tower", n: "Mertz Tower", t: "Der höchste Turm der Stadt. Ganz oben: dein Büro.", p: 1200000, m: 22000, f: "#2b6cff", h: 168, b: 60, e: "🏙️" },
    { id: "insel", n: "Privatinsel", t: "Palmen, Villa, Hubschrauberlandeplatz. Mehr geht nicht.", p: 5000000, m: 95000, f: "#14b8a6", h: 70, b: 96, e: "🏝️" }
  ];
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",") + " Mio" : n >= 1e4 ? Math.round(n / 1e3) + "k" : fmt(n));
  let D;
  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || typeof D.hab !== "object") D = { hab: {}, idx: 1, idxT: Date.now(), verlauf: [1], boom: null, boomT: Date.now() + 5 * MIN, summe: 0 };
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new Event("immo")); };
  load();
  addEventListener("storage", (e) => { if (e.key === KEY) { load(); dispatchEvent(new Event("immo")); } });
  const H = (id) => HAEUSER.find((h) => h.id === id);
  const faktor = (s) => 1 + 0.6 * (s - 1); // Miete wächst mit der Stufe
  const boomAn = (id) => D.boom && D.boom.id === id && Date.now() < D.boom.bis;
  const miete = (id) => { const x = D.hab[id]; return x ? H(id).m * faktor(x.s) * (boomAn(id) ? 3 : 1) : 0; };
  const mieteSumme = () => Object.keys(D.hab).reduce((a, id) => a + miete(id), 0);
  const kasseMax = (id) => H(id).m * faktor(D.hab[id].s) * KASSE_MIN;
  const ausbauPreis = (id) => Math.round(H(id).p * 0.55 * D.hab[id].s * D.idx);
  const kaufPreis = (id) => Math.round(H(id).p * D.idx);
  const verkaufPreis = (id) => { const x = D.hab[id]; return x ? Math.round(x.inv * 0.75 * D.idx) : 0; };
  const wert = () => Object.keys(D.hab).reduce((a, id) => a + verkaufPreis(id), 0);

  // Miete und Markt nachrechnen; läuft alle 2 Sekunden, auch wenn die App zu ist
  function tick() {
    const jetzt = Date.now();
    Object.keys(D.hab).forEach((id) => {
      const x = D.hab[id], dt = Math.min(jetzt - x.t, 12 * 60 * MIN) / MIN;
      if (dt <= 0) return;
      x.k = Math.min(kasseMax(id) * (boomAn(id) ? 3 : 1), x.k + miete(id) * dt); x.t = jetzt;
    });
    // Immo-Index: jede Minute ein kleiner Schritt, zurück Richtung 1
    let n = Math.min(60, Math.floor((jetzt - D.idxT) / MIN));
    if (n > 0) {
      while (n--) { D.idx = Math.max(0.7, Math.min(1.45, D.idx + (1 - D.idx) * 0.08 + (Math.random() - 0.5) * 0.06)); D.verlauf.push(Math.round(D.idx * 1000) / 1000); }
      D.verlauf = D.verlauf.slice(-60); D.idxT = jetzt - ((jetzt - D.idxT) % MIN);
    }
    // Boom für ein zufälliges eigenes Haus
    const ids = Object.keys(D.hab);
    if (ids.length && jetzt > D.boomT) { D.boom = { id: ids[Math.floor(Math.random() * ids.length)], bis: jetzt + 3 * MIN }; D.boomT = jetzt + (6 + Math.random() * 8) * MIN; }
    save();
  }
  setInterval(tick, 2000); setTimeout(tick, 300);

  function kaufen(id) {
    if (D.hab[id]) return false;
    const p = kaufPreis(id);
    if (!Wallet.sub(p, "Immo: " + H(id).n + " gekauft")) return false;
    D.hab[id] = { s: 1, k: 0, t: Date.now(), inv: p }; save(); return true;
  }
  function ausbauen(id) {
    const x = D.hab[id]; if (!x || x.s >= MAX_STUFE) return false;
    const p = ausbauPreis(id);
    if (!Wallet.sub(p, `Immo: ${H(id).n} auf Stufe ${x.s + 1}`)) return false;
    x.s++; x.inv += p; save(); return true;
  }
  function verkaufen(id) {
    const x = D.hab[id]; if (!x) return 0;
    const p = verkaufPreis(id) + Math.floor(x.k);
    delete D.hab[id]; save(); Wallet.add(p, "Immo: " + H(id).n + " verkauft"); return p;
  }
  function einsammeln(id) {
    const ids = id ? [id] : Object.keys(D.hab); let s = 0;
    ids.forEach((i) => { const x = D.hab[i]; if (!x) return; const n = Math.floor(x.k); x.k -= n; s += n; });
    if (s > 0) { D.summe += s; save(); Wallet.add(s, "Immo: Miete eingesammelt"); }
    return s;
  }
  const kasse = () => Object.keys(D.hab).reduce((a, id) => a + Math.floor(D.hab[id].k), 0);

  // ---------- Zeichnen: ein Haus als SVG (mit der Stufe wächst es) ----------
  const nacht = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };
  function haus(id, s, o) {
    o = o || {};
    const h = H(id), st = s || 1, L = "#1f2937", hoch = h.h + (st - 1) * (id === "garage" || id === "kiosk" ? 6 : id === "insel" ? 4 : 14), W = h.b, n = nacht();
    const fen = (x, y, w, hh, an) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="1.5" fill="${an ? "#ffe680" : n ? "#33415c" : "#cfe8ff"}" stroke="${L}" stroke-width="1.2"/>`;
    const lichtAn = (i) => n && ((i * 7 + st) % 3 !== 0);
    let k = "";
    if (id === "insel") {
      k = `<ellipse cx="${W / 2}" cy="${hoch - 6}" rx="${W / 2}" ry="10" fill="#f4d58d" stroke="${L}" stroke-width="1.6"/>
        <rect x="${W / 2 - 18}" y="${hoch - 34}" width="36" height="24" rx="3" fill="#fff" stroke="${L}" stroke-width="1.6"/><path d="M${W / 2 - 22} ${hoch - 34} h44 l-6 -9 h-32z" fill="${h.f}" stroke="${L}" stroke-width="1.6"/>
        ${fen(W / 2 - 13, hoch - 28, 9, 8, lichtAn(1))}${fen(W / 2 + 4, hoch - 28, 9, 8, lichtAn(2))}
        <path d="M12 ${hoch - 12} q2 -26 6 -34" stroke="#8b5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 ${hoch - 46} q-12 -2 -16 6 M18 ${hoch - 46} q10 -6 16 2 M18 ${hoch - 46} q-2 -10 -10 -12 M18 ${hoch - 46} q6 -10 14 -8" stroke="#2e9e4f" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${st >= 3 ? `<circle cx="${W - 16}" cy="${hoch - 14}" r="7" fill="#3a3f4b" stroke="${L}" stroke-width="1.4"/><text x="${W - 16}" y="${hoch - 11}" font-size="8" text-anchor="middle" fill="#fff" font-weight="900">H</text>` : ""}
        ${st >= 4 ? `<rect x="${W / 2 + 20}" y="${hoch - 16}" width="16" height="6" rx="3" fill="#4fd1ff" stroke="${L}" stroke-width="1.2"/>` : ""}
        ${st >= 5 ? `<path d="M${W / 2 - 4} ${hoch - 43} l4 -8 l4 8z" fill="#ffd54a" stroke="${L}" stroke-width="1.2"/>` : ""}`;
    } else {
      const top = 8, koerper = hoch - top, cols = Math.max(2, Math.floor((W - 10) / 12)), rows = Math.max(1, Math.floor((koerper - 18) / 13));
      let f = "", i = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) f += fen(6 + c * ((W - 12) / cols) + 1, top + 6 + r * 13, (W - 12) / cols - 3, 8, lichtAn(i++));
      const dach = id === "wohnung" ? `<path d="M-3 ${top + 1} L${W / 2} -8 L${W + 3} ${top + 1}z" fill="#8c3b2c" stroke="${L}" stroke-width="1.6"/>`
        : id === "tower" ? `<path d="M${W / 2} -26 v26" stroke="${L}" stroke-width="2"/><circle cx="${W / 2}" cy="-27" r="2.6" fill="#ff4d6d" class="im-blink"/><rect x="6" y="${top - 6}" width="${W - 12}" height="8" fill="${h.f}" stroke="${L}" stroke-width="1.6"/>`
        : id === "hotel" ? `<rect x="-2" y="${top - 4}" width="${W + 4}" height="6" fill="#ffd54a" stroke="${L}" stroke-width="1.6"/><text x="${W / 2}" y="${top - 7}" font-size="7" text-anchor="middle" fill="#ffd54a" font-weight="900" stroke="${L}" stroke-width=".4">${"★".repeat(Math.min(5, st))}</text>`
        : id === "pizza" ? `<path d="M-4 ${top + 16} h${W + 8} l-4 -8 h-${W}z" fill="#fff" stroke="${L}" stroke-width="1.4"/><path d="M0 ${top + 16} h${W}" stroke="#e5383b" stroke-width="4" stroke-dasharray="6 6"/>`
        : id === "kiosk" ? `<path d="M-4 ${top + 14} h${W + 8} l-3 -8 h-${W + 2}z" fill="#2fbf6b" stroke="${L}" stroke-width="1.4"/>`
        : `<rect x="-2" y="${top - 3}" width="${W + 4}" height="5" fill="${h.f}" stroke="${L}" stroke-width="1.4" filter="brightness(.8)"/>`;
      const tuer = id === "garage" ? `<rect x="7" y="${hoch - 22}" width="${W - 14}" height="22" fill="#cfd6de" stroke="${L}" stroke-width="1.4"/><path d="M7 ${hoch - 16} h${W - 14} M7 ${hoch - 10} h${W - 14} M7 ${hoch - 4} h${W - 14}" stroke="#9aa5b1" stroke-width="1.2"/>`
        : `<rect x="${W / 2 - 6}" y="${hoch - 14}" width="12" height="14" rx="2" fill="#5b3a29" stroke="${L}" stroke-width="1.4"/>`;
      k = `<rect x="0" y="${top}" width="${W}" height="${koerper}" rx="2" fill="${h.f}" stroke="${L}" stroke-width="1.8"/>${id === "garage" ? "" : f}${dach}${tuer}
        ${st >= 5 ? `<path d="M${W - 10} ${top - 2} v-14 l10 4 l-10 4" fill="#ffd54a" stroke="${L}" stroke-width="1.2"/>` : ""}`;
    }
    const pad = 30;
    return `<svg class="im-haus${boomAn(id) && !o.flach ? " boom" : ""}" viewBox="-6 ${-pad} ${W + 12} ${hoch + pad + 2}" width="${(W + 12) * (o.z || 1)}" height="${(hoch + pad + 2) * (o.z || 1)}" aria-hidden="true">${k}</svg>`;
  }

  // ---------- App ----------
  function start(root) {
    const ich = String(Math.random()); root.dataset.immo = ich;
    let tab = "stadt", sel = null, sicher = null, sichT = 0;
    const $ = (q) => root.querySelector(q);
    function stadt() {
      const ids = HAEUSER.filter((h) => D.hab[h.id]).map((h) => h.id), n = nacht();
      return `<div class="im-stadt ${n ? "nacht" : ""}" aria-label="Deine Stadt"><i class="im-sonne"></i><i class="im-wolke a"></i><i class="im-wolke b"></i>
        <div class="im-skyline">${ids.length ? ids.map((id) => `<button class="im-hb ${sel === id ? "an" : ""}" data-sel="${id}" aria-label="${H(id).n}">${D.hab[id].k >= 1 ? `<em class="im-muenze">${kurz(Math.floor(D.hab[id].k))}</em>` : ""}${haus(id, D.hab[id].s, { z: (ids.length > 5 ? 0.72 : 0.9) * (document.body.classList.contains("ipad") ? 1.5 : 1) })}</button>`).join("") : `<p class="im-leer">Hier ist noch alles leer. Kauf unten dein erstes Haus!</p>`}</div><i class="im-strasse"></i></div>`;
    }
    function zeichnen() {
      if (root.dataset.immo !== ich) return;
      const k = kasse(), ms = mieteSumme(), idx = D.idx, sc = $(".im-body") ? $(".im-body").scrollTop : 0;
      const boom = D.boom && Date.now() < D.boom.bis && D.hab[D.boom.id] ? D.boom : null;
      let inhalt = "";
      if (tab === "stadt") {
        const ids = HAEUSER.filter((h) => D.hab[h.id]);
        inhalt = `<div class="im-links">${stadt()}
          <section class="im-kasse"><div><small>Mietkasse</small><b class="im-zahl">${fmt(k)} <i>e⁻</i></b><span>+${fmt(ms)} e⁻ pro Minute</span></div><button class="im-ein" ${k < 1 ? "disabled" : ""}>💰 Einsammeln</button></section>
          ${boom ? `<section class="im-boom">🔥 <b>BOOM!</b> ${H(boom.id).n} bringt gerade dreifache Miete · noch ${Math.max(1, Math.ceil((boom.bis - Date.now()) / 1000))} s</section>` : ""}
          </div><div class="im-rechts">${sel && D.hab[sel] ? detail(sel) : ""}
          <section class="im-karte"><h3>Meine Häuser <small>${ids.length}/${HAEUSER.length} · Wert ${fmt(wert())} e⁻</small></h3>
            ${ids.length ? ids.map((h) => zeile(h.id)).join("") : `<p class="im-hinweis">Du hast noch keine Häuser. Schau im Markt vorbei.</p>`}</section></div>`;
      } else {
        inhalt = `<div class="im-links"><section class="im-index"><div><small>Immo-Index</small><b class="${idx >= 1 ? "plus" : "minus"}">${(idx * 100).toFixed(0)}</b><span>${idx > 1.08 ? "Teuer – gut zum Verkaufen" : idx < 0.92 ? "Billig – gut zum Kaufen" : "Normaler Markt"}</span></div>${idxChart()}</section></div>
          <div class="im-rechts"><section class="im-karte"><h3>Zu verkaufen</h3>${HAEUSER.map((h) => markt(h)).join("")}</section></div>`;
      }
      root.innerHTML = `<div class="im"><header class="im-kopf"><b>Mertz<span>Immo</span></b><span class="im-geld">${fmt(Wallet.e())} e⁻</span></header>
        <div class="im-body">${inhalt}</div>
        <nav class="im-nav"><button data-tab="stadt" class="${tab === "stadt" ? "an" : ""}"><span>🏙️</span>Meine Stadt</button><button data-tab="markt" class="${tab === "markt" ? "an" : ""}"><span>🏷️</span>Markt</button></nav></div>`;
      $(".im-body").scrollTop = sc;
      binden();
    }
    function zeile(id) {
      const h = H(id), x = D.hab[id], voll = x.k >= kasseMax(id) - 0.5;
      return `<button class="im-zeile ${sel === id ? "an" : ""}" data-sel="${id}"><span class="im-zb">${haus(id, x.s, { z: 0.42, flach: 1 })}</span><span><b>${h.n}</b><small>Stufe ${x.s} · ${fmt(miete(id))} e⁻/min${boomAn(id) ? " 🔥" : ""}</small><i class="im-bar"><i style="width:${Math.min(100, (x.k / kasseMax(id)) * 100)}%"></i></i></span><span class="im-r"><b>${fmt(Math.floor(x.k))}</b><small>${voll ? "Kasse voll!" : "in der Kasse"}</small></span></button>`;
    }
    function detail(id) {
      const h = H(id), x = D.hab[id], ap = x.s < MAX_STUFE ? ausbauPreis(id) : 0, vp = verkaufPreis(id), e = Wallet.e();
      return `<section class="im-detail" style="--f:${h.f}"><div class="im-dbild">${haus(id, x.s, { z: 1 })}</div>
        <div class="im-dtext"><small>${h.e} Stufe ${x.s}/${MAX_STUFE}</small><h2>${h.n}</h2><p>${h.t}</p>
          <div class="im-kv"><span>Miete</span><b>${fmt(miete(id))} e⁻/min</b><span>Kasse</span><b>${fmt(Math.floor(x.k))} / ${fmt(kasseMax(id))}</b><span>Investiert</span><b>${fmt(x.inv)} e⁻</b></div></div>
        <div class="im-dk">${x.s < MAX_STUFE ? `<button class="im-aus" data-aus="${id}" ${e < ap ? "disabled" : ""}><b>⬆ Ausbauen</b><small>${fmt(ap)} e⁻ · Miete ${fmt(h.m * faktor(x.s + 1))}/min</small></button>` : `<p class="im-max">⭐ Voll ausgebaut</p>`}
          <button class="im-ver ${sicher === id && Date.now() < sichT ? "sicher" : ""}" data-ver="${id}"><b>${sicher === id && Date.now() < sichT ? "Wirklich verkaufen?" : "Verkaufen"}</b><small>${fmt(vp + Math.floor(x.k))} e⁻</small></button></div></section>`;
    }
    function markt(h) {
      const x = D.hab[h.id], p = kaufPreis(h.id), e = Wallet.e();
      return `<div class="im-angebot ${x ? "hat" : ""}" style="--f:${h.f}"><span class="im-zb">${haus(h.id, 1, { z: 0.5, flach: 1 })}</span>
        <span><b>${h.n}</b><small>${h.t}</small><em>${fmt(h.m)} e⁻/min · zahlt sich nach ${Math.round(p / h.m)} min aus</em></span>
        ${x ? `<span class="im-hat">✓ Gehört dir</span>` : `<button class="im-kauf" data-kauf="${h.id}" ${e < p ? "disabled" : ""}><b>${kurz(p)}</b><small>${e < p ? `fehlen ${kurz(p - e)}` : "Kaufen"}</small></button>`}</div>`;
    }
    function idxChart() {
      const V = D.verlauf.length > 1 ? D.verlauf : [D.idx, D.idx], lo = Math.min(...V, 0.95), hi = Math.max(...V, 1.05);
      const pts = V.map((v, i) => `${((i / (V.length - 1)) * 160).toFixed(1)},${(44 - ((v - lo) / (hi - lo)) * 40).toFixed(1)}`).join(" ");
      const y1 = (44 - ((1 - lo) / (hi - lo)) * 40).toFixed(1);
      return `<svg viewBox="0 0 160 48" class="im-chart" aria-hidden="true"><path d="M0 ${y1} H160" stroke="#94a3b8" stroke-dasharray="3 3" stroke-width="1"/><polyline points="${pts}" fill="none" stroke="${D.idx >= 1 ? "#2fbf6b" : "#ef5350"}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    }
    function fliegen(n, wo) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || !wo) return;
      const r = wo.getBoundingClientRect(), box = root.getBoundingClientRect();
      for (let i = 0; i < Math.min(12, 3 + Math.floor(Math.log10(n + 1) * 2)); i++) {
        const m = document.createElement("i"); m.className = "im-fly"; m.textContent = "💰";
        m.style.left = r.left - box.left + r.width / 2 + "px"; m.style.top = r.top - box.top + "px";
        m.style.setProperty("--dx", (Math.random() - 0.5) * 160 + "px"); m.style.setProperty("--dy", -60 - Math.random() * 120 + "px"); m.style.animationDelay = i * 40 + "ms";
        root.appendChild(m); setTimeout(() => m.remove(), 1300);
      }
      const p = document.createElement("b"); p.className = "im-plus"; p.textContent = "+" + fmt(n) + " e⁻";
      p.style.left = r.left - box.left + r.width / 2 + "px"; p.style.top = r.top - box.top - 10 + "px"; root.appendChild(p); setTimeout(() => p.remove(), 1500);
    }
    function binden() {
      root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; zeichnen(); $(".im-body").scrollTop = 0; }));
      root.querySelectorAll("[data-sel]").forEach((b) => (b.onclick = () => { sel = sel === b.dataset.sel ? null : b.dataset.sel; zeichnen(); }));
      const ein = $(".im-ein"); if (ein) ein.onclick = () => { const n = einsammeln(); if (n) { try { AtomSlot.Ton.gewinn(1); } catch (e) {} zeichnen(); fliegen(n, $(".im-kasse")); } };
      root.querySelectorAll("[data-kauf]").forEach((b) => (b.onclick = () => { const id = b.dataset.kauf; if (kaufen(id)) { try { AtomSlot.Ton.gewinn(2); } catch (e) {} tab = "stadt"; sel = id; zeichnen(); const hb = $(`.im-hb[data-sel="${id}"]`); if (hb) hb.classList.add("neu"); } }));
      root.querySelectorAll("[data-aus]").forEach((b) => (b.onclick = () => { const id = b.dataset.aus; if (ausbauen(id)) { try { AtomSlot.Ton.gewinn(1); } catch (e) {} zeichnen(); const d = $(".im-dbild"); if (d) d.classList.add("hoch"); const hb = $(`.im-hb[data-sel="${id}"]`); if (hb) hb.classList.add("neu"); } }));
      root.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => {
        const id = b.dataset.ver;
        if (sicher !== id || Date.now() >= sichT) { sicher = id; sichT = Date.now() + 3000; zeichnen(); return; }
        sicher = null; const n = verkaufen(id); sel = null; zeichnen(); fliegen(n, $(".im-kasse"));
      }));
    }
    let druck = false, spaeter = false;
    root.addEventListener("pointerdown", () => (druck = true));
    const los = () => { druck = false; if (spaeter) { spaeter = false; setTimeout(neu, 0); } };
    root.addEventListener("pointerup", los); root.addEventListener("pointercancel", los);
    let letzt = 0;
    function neu() {
      if (root.dataset.immo !== ich || !root.querySelector(".im")) return aus();
      if (druck) { spaeter = true; return; }
      if (Date.now() - letzt < 900) return; letzt = Date.now(); zeichnen();
    }
    function aus() { removeEventListener("immo", neu); removeEventListener("elektronen", neu); }
    addEventListener("immo", neu); addEventListener("elektronen", neu);
    zeichnen();
  }
  return { start, wert, kasse, mieteSumme, HAEUSER, _D: () => D };
})();
