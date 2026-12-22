// Mertz-Poker: Texas Hold'em gegen vier Computer-Gegner (handy.js öffnet die App mit Poker.start(root)).
// Vier Tische mit Buy-in und Blinds. Die Chips kommen beim Hinsetzen vom Konto (wallet.js) und gehen beim Aufstehen zurück.
// Gegner rechnen ihre Gewinnchance mit einer Monte-Carlo-Simulation aus und spielen je nach Typ vorsichtig, wild oder bluffen.
// Richtig mit Side-Pots bei All-in, Showdown mit Gewinnkarten. Der Stand am Tisch wird nach jeder Aktion in localStorage „mertzlab-poker“ gespeichert.
window.Poker = (function () {
  const KEY = "mertzlab-poker";
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");
  const kurz = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1).replace(".", ",") + " Mrd" : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",") + " Mio" : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(".", ",") + "k" : fmt(n));
  const TISCHE = [
    { id: "kneipe", n: "Hinterzimmer", e: "🍺", bb: 10, buy: 500, f: "#1f7a4d" },
    { id: "club", n: "Mertz-Club", e: "🎩", bb: 100, buy: 5000, f: "#1d4e89" },
    { id: "casino", n: "Casino Royale", e: "🎰", bb: 1000, buy: 50000, f: "#7a1f3d" },
    { id: "vip", n: "VIP-Lounge", e: "💎", bb: 10000, buy: 500000, f: "#3b2a6b" }
  ];
  const GEGNER = [
    { n: "Herr Mertz", sk: "std", t: 0.1, a: 0.45, b: 0.08 }, { n: "Björn", sk: "bjoern", t: -0.08, a: 0.7, b: 0.2 },
    { n: "Lady Luck", sk: "gold", t: 0.05, a: 0.55, b: 0.12 }, { n: "Oma Gerda", sk: "kuerbis", t: 0.2, a: 0.25, b: 0.03 },
    { n: "Der Typ im Mantel", sk: "drip", t: -0.02, a: 0.6, b: 0.28 }, { n: "Professor Ox", sk: "kittel", t: 0.12, a: 0.4, b: 0.06 },
    { n: "Crazy Kevin", sk: "zombie", t: -0.18, a: 0.85, b: 0.35 }, { n: "Die Bankerin", sk: "kupfer", t: 0.15, a: 0.5, b: 0.05 }
  ];
  const FARBE = ["♠", "♥", "♦", "♣"], RANG = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "B", "D", "K", "A"];
  const HAND = ["Höchste Karte", "Ein Paar", "Zwei Paare", "Drilling", "Straße", "Flush", "Full House", "Vierling", "Straight Flush", "Royal Flush"];
  const r = (c) => c % 13, s = (c) => Math.floor(c / 13);

  // ---------- Hand bewerten ----------
  function fuenf(k) {
    const rs = k.map(r).sort((a, b) => b - a), fl = k.every((c) => s(c) === s(k[0]));
    let str = -1; const u = [...new Set(rs)];
    if (u.length === 5) { if (rs[0] - rs[4] === 4) str = rs[0]; else if (rs[0] === 12 && rs[1] === 3) str = 3; }
    const z = {}; rs.forEach((x) => (z[x] = (z[x] || 0) + 1));
    const gr = Object.entries(z).map(([x, n]) => [n, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const w = (cat, ks) => cat * 371293 + ks.reduce((a, x, i) => a + x * Math.pow(13, 4 - i), 0);
    if (str >= 0 && fl) return w(str === 12 ? 9 : 8, [str]);
    if (gr[0][0] === 4) return w(7, [gr[0][1], gr[1][1]]);
    if (gr[0][0] === 3 && gr[1][0] === 2) return w(6, [gr[0][1], gr[1][1]]);
    if (fl) return w(5, rs);
    if (str >= 0) return w(4, [str]);
    if (gr[0][0] === 3) return w(3, [gr[0][1], ...gr.slice(1).map((g) => g[1])]);
    if (gr[0][0] === 2 && gr[1][0] === 2) return w(2, [gr[0][1], gr[1][1], gr[2][1]]);
    if (gr[0][0] === 2) return w(1, [gr[0][1], ...gr.slice(1).map((g) => g[1])]);
    return w(0, rs);
  }
  function beste(k) {
    let best = -1, b5 = null; const n = k.length;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) {
      const h = [k[a], k[b], k[c], k[d], k[e]], v = fuenf(h); if (v > best) { best = v; b5 = h; }
    }
    return { v: best, cat: Math.floor(best / 371293), k: b5 };
  }
  // Gewinnchance per Simulation
  function chance(hole, board, gegner, n) {
    const frei = []; for (let c = 0; c < 52; c++) if (!hole.includes(c) && !board.includes(c)) frei.push(c);
    let sieg = 0;
    for (let i = 0; i < n; i++) {
      const d = frei.slice(); for (let j = d.length - 1; j > 0; j--) { const q = Math.floor(Math.random() * (j + 1)); [d[j], d[q]] = [d[q], d[j]]; }
      let p = 0; const b = board.concat(d.slice(p, p + 5 - board.length)); p += 5 - board.length;
      const ich = beste(hole.concat(b)).v; let best = true, gleich = 0;
      for (let g = 0; g < gegner; g++) { const v = beste([d[p], d[p + 1]].concat(b)).v; p += 2; if (v > ich) { best = false; break; } if (v === ich) gleich++; }
      if (best) sieg += gleich ? 1 / (gleich + 1) : 1;
    }
    return sieg / n;
  }

  // ---------- Spielstand ----------
  let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.stat = S.stat || { haende: 0, siege: 0, groesster: 0, beste: -1 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---------- Karten zeichnen ----------
  const karte = (c, o) => {
    o = o || {};
    if (c == null || o.zu) return `<i class="pk-karte zu ${o.k || ""}" style="${o.st || ""}"></i>`;
    const rot = s(c) === 1 || s(c) === 2;
    return `<i class="pk-karte ${rot ? "rot" : ""} ${o.k || ""}" style="${o.st || ""}" aria-label="${RANG[r(c)]} ${["Pik", "Herz", "Karo", "Kreuz"][s(c)]}"><b>${RANG[r(c)]}</b><em>${FARBE[s(c)]}</em><span>${FARBE[s(c)]}</span></i>`;
  };
  const chips = (n) => { if (!n) return ""; const st = Math.min(5, 1 + Math.floor(Math.log10(Math.max(1, n)) / 1.3)); return `<span class="pk-chips"><span class="pk-stapel">${Array.from({ length: st }, (_, i) => `<i class="c${i}"></i>`).join("")}</span><b>${kurz(n)}</b></span>`; };

  function start(root) {
    const ich = String(Math.random()); root.dataset.poker = ich;
    let G = null; // Spiel am Tisch
    let timer = null, warteSpieler = false, erhoehen = 0, hilfe = false;
    const lebt = () => root.dataset.poker === ich && root.querySelector(".pk");
    const ton = (n) => { try { AtomSlot.Ton.gewinn(n); } catch (e) {} };
    const tick = () => { try { AtomSlot.Ton.klick && AtomSlot.Ton.klick(); } catch (e) {} };

    // ---------- Lobby ----------
    function lobby() {
      clearTimeout(timer); G = null;
      const e = Wallet.e(), st = S.stat;
      root.innerHTML = `<div class="pk"><div class="pk-lobby">
        <header class="pk-logo"><span>♠</span><b>MERTZ<br>POKER</b><span class="rot">♥</span><small>Texas Hold'em</small></header>
        <div class="pk-geld">${kurz(e)} e⁻</div>
        <div class="pk-tische">${TISCHE.map((t) => `<button class="pk-tisch" data-tisch="${t.id}" style="--f:${t.f}" ${e < t.buy ? "disabled" : ""}>
          <span class="pk-t-e">${t.e}</span><span><b>${t.n}</b><small>Blinds ${kurz(t.bb / 2)} / ${kurz(t.bb)}</small></span><span class="pk-t-buy"><small>Buy-in</small><b>${kurz(t.buy)}</b></span></button>`).join("")}</div>
        <section class="pk-stat"><div><small>Hände</small><b>${fmt(st.haende)}</b></div><div><small>Gewonnen</small><b>${fmt(st.siege)}</b></div><div><small>Größter Pot</small><b>${kurz(st.groesster)}</b></div><div><small>Beste Hand</small><b>${st.beste >= 0 ? HAND[st.beste] : "–"}</b></div></section>
        <button class="pk-regeln">📖 Welche Hand schlägt welche?</button>
      </div>${hilfe ? regeln() : ""}</div>`;
      root.querySelectorAll("[data-tisch]").forEach((b) => (b.onclick = () => hinsetzen(TISCHE.find((t) => t.id === b.dataset.tisch))));
      root.querySelector(".pk-regeln").onclick = () => { hilfe = true; lobby(); };
      const rz = root.querySelector(".pk-hilfe-x"); if (rz) rz.onclick = () => { hilfe = false; lobby(); };
    }
    function regeln() {
      const bsp = [[51, 50, 49, 48, 47], [47, 46, 45, 44, 43], [12, 25, 38, 51, 3], [11, 24, 37, 10, 23], [9, 21, 6, 14, 26], [1, 5, 8, 10, 12], [3, 17, 31, 33, 22], [8, 21, 34, 2, 4], [0, 13, 18, 31, 5], [12, 25, 14, 33, 4]];
      return `<div class="pk-hilfe" role="dialog" aria-label="Poker-Hände"><div class="pk-hilfe-box"><button class="pk-hilfe-x" aria-label="Schließen">✕</button><h3>Poker-Hände</h3><small>von stark nach schwach</small>
        <ol>${HAND.slice().reverse().map((h, i) => `<li><b>${h}</b><span>${bsp[i].map((c) => karte(c, { k: "mini" })).join("")}</span></li>`).join("")}</ol>
        <p>Jeder bekommt 2 Karten, in die Mitte kommen 5. Du nimmst die besten 5 aus deinen 7. Setzen: <b>Check</b> (nichts), <b>Call</b> (mitgehen), <b>Raise</b> (erhöhen), <b>Fold</b> (aussteigen).</p></div></div>`;
    }

    // ---------- Tisch ----------
    function hinsetzen(t, chipsAlt) {
      if (!chipsAlt) { if (!Wallet.sub(t.buy, "Poker: Buy-in " + t.n)) return; }
      const namen = GEGNER.slice().sort(() => Math.random() - 0.5).slice(0, 4);
      G = { t, dealer: Math.floor(Math.random() * 5), hand: 0, board: [], log: [], plaetze: [{ n: "Du", du: true, chips: chipsAlt || t.buy }].concat(namen.map((g) => ({ ...g, chips: Math.round(t.buy * (0.7 + Math.random() * 0.9)) }))) };
      S.sitz = { t: t.id, chips: G.plaetze[0].chips }; save();
      neueHand();
    }
    function aufstehen() {
      if (!G) return;
      const p = G.plaetze[0], mitte = G.laeuft && !p.weg ? 0 : 0;
      void mitte;
      if (p.chips > 0) Wallet.add(p.chips, "Poker: Chips eingelöst");
      delete S.sitz; save(); clearTimeout(timer); G = null; lobby();
    }
    function sitzSpeichern() { if (G) { S.sitz = { t: G.t.id, chips: G.plaetze[0].chips }; save(); } }
    function neueHand() {
      clearTimeout(timer);
      const t = G.t;
      // pleite Gegner verlassen den Tisch, neue setzen sich
      G.plaetze.forEach((p, i) => { if (!p.du && p.chips < t.bb) { const frei = GEGNER.filter((g) => !G.plaetze.some((x) => x.n === g.n)); const g = frei[Math.floor(Math.random() * frei.length)] || GEGNER[0]; G.plaetze[i] = { ...g, chips: Math.round(t.buy * (0.7 + Math.random() * 0.9)), neu: 1 }; } });
      const du = G.plaetze[0];
      if (du.chips < t.bb) { G.laeuft = false; return pleite(); }
      G.hand++; S.stat.haende++; save();
      G.dealer = (G.dealer + 1) % 5;
      const deck = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      G.deck = deck; G.board = []; G.str = 0; G.sieger = null; G.laeuft = true; G.gezeigt = false; G.neueKarten = 2;
      G.plaetze.forEach((p) => { p.k = [G.deck.pop(), G.deck.pop()]; p.bet = 0; p.ges = 0; p.weg = false; p.allin = false; p.akt = ""; p.dran = false; p.gew = 0; p.hand = null; });
      const sb = (G.dealer + 1) % 5, bb = (G.dealer + 2) % 5;
      setzen(sb, t.bb / 2, "Small Blind"); setzen(bb, t.bb, "Big Blind");
      G.hoch = t.bb; G.minR = t.bb; G.gehandelt = new Set(); G.am = (bb + 1) % 5;
      zeichnen(true);
      timer = setTimeout(weiter, 900);
    }
    function setzen(i, n, text) { const p = G.plaetze[i], x = Math.min(n, p.chips); p.chips -= x; p.bet += x; p.ges += x; if (!p.chips) p.allin = true; if (text) p.akt = text; return x; }
    const aktive = () => G.plaetze.filter((p) => !p.weg);
    const pot = () => G.plaetze.reduce((a, p) => a + p.ges, 0);
    function rundeFertig() {
      const im = G.plaetze.filter((p) => !p.weg && !p.allin);
      return im.every((p) => G.gehandelt.has(p) && p.bet === G.hoch) || im.length === 0 || (im.length === 1 && im[0].bet >= G.hoch && G.gehandelt.has(im[0]));
    }
    function weiter() {
      if (!G || !lebt()) return;
      if (aktive().length === 1) return showdown(true);
      if (rundeFertig()) return naechsteStrasse();
      let i = G.am, n = 0;
      while ((G.plaetze[i].weg || G.plaetze[i].allin) && n < 5) { i = (i + 1) % 5; n++; }
      G.am = i; const p = G.plaetze[i];
      G.plaetze.forEach((x) => (x.dran = x === p));
      if (p.du) { warteSpieler = true; erhoehen = Math.min(p.chips + p.bet, Math.max(G.hoch + G.minR, G.t.bb * 2)); zeichnen(); return; }
      warteSpieler = false; zeichnen();
      timer = setTimeout(() => botZug(i), 650 + Math.random() * 900);
    }
    function handeln(i, art, ziel) {
      const p = G.plaetze[i], toCall = G.hoch - p.bet;
      if (art === "fold") { p.weg = true; p.akt = "Fold"; }
      else if (art === "call") { if (toCall <= 0) p.akt = "Check"; else { setzen(i, toCall); p.akt = p.allin ? "All-in" : "Call " + kurz(toCall); } }
      else if (art === "raise") {
        const max = p.chips + p.bet; ziel = Math.min(max, Math.max(ziel, G.hoch + G.minR));
        const alt = G.hoch; setzen(i, ziel - p.bet);
        if (p.bet > alt) { G.minR = Math.max(G.minR, p.bet - alt); G.hoch = p.bet; G.gehandelt = new Set(); }
        p.akt = p.allin ? "All-in!" : (alt === 0 || alt === G.t.bb && G.str === 0 && alt === G.t.bb ? "Raise " : "Raise ") + kurz(p.bet);
      }
      G.gehandelt.add(p); G.am = (i + 1) % 5;
      if (p.du) { warteSpieler = false; sitzSpeichern(); }
      tick(); zeichnen();
      timer = setTimeout(weiter, 380);
    }
    function botZug(i) {
      if (!G || !lebt()) return;
      const p = G.plaetze[i], toCall = G.hoch - p.bet, gegner = aktive().length - 1, pt = pot();
      const eq = chance(p.k, G.board, Math.max(1, gegner), G.board.length ? 220 : 160);
      const odds = toCall / (pt + toCall || 1), zuf = Math.random(), stark = eq * (1 + 0.15 * (gegner - 1)) - p.t;
      const groesse = (f) => Math.round(Math.max(G.hoch + G.minR, G.hoch + pt * f) / (G.t.bb / 2)) * (G.t.bb / 2);
      if (toCall <= 0) {
        if (stark > 0.62 && zuf < p.a) return handeln(i, "raise", groesse(0.5 + Math.random() * 0.7));
        if (zuf < p.b * 0.8) return handeln(i, "raise", groesse(0.4));
        return handeln(i, "call");
      }
      if (stark > 0.82 && zuf < p.a) return handeln(i, "raise", stark > 0.9 && Math.random() < 0.3 ? p.chips + p.bet : groesse(0.8 + Math.random()));
      if (stark > odds + 0.07 - p.a * 0.05 || (toCall <= G.t.bb && stark > 0.25)) return handeln(i, "call");
      if (zuf < p.b * 0.4 && toCall < p.chips * 0.3) return handeln(i, "raise", groesse(0.7));
      return handeln(i, "fold");
    }
    function naechsteStrasse() {
      G.plaetze.forEach((p) => { p.bet = 0; if (!p.weg && p.akt !== "All-in" && p.akt !== "All-in!") p.akt = ""; });
      G.hoch = 0; G.minR = G.t.bb; G.gehandelt = new Set();
      if (G.str === 3) return showdown(false);
      G.str++;
      const n = G.str === 1 ? 3 : 1; G.deck.pop(); for (let k = 0; k < n; k++) G.board.push(G.deck.pop());
      G.neueBoard = n; G.am = (G.dealer + 1) % 5;
      zeichnen(); tick();
      // niemand kann mehr setzen: Karten einfach aufdecken
      const koennen = G.plaetze.filter((p) => !p.weg && !p.allin).length;
      timer = setTimeout(koennen <= 1 ? naechsteStrasse : weiter, koennen <= 1 ? 1300 : 700);
    }
    function showdown(alleRaus) {
      clearTimeout(timer);
      G.plaetze.forEach((p) => { p.dran = false; p.bet = 0; });
      while (!alleRaus && G.board.length < 5) G.board.push(G.deck.pop());
      const im = aktive();
      im.forEach((p) => (p.hand = alleRaus ? null : beste(p.k.concat(G.board))));
      // Side-Pots: nach Einsatzhöhe aufteilen
      const stufen = [...new Set(G.plaetze.map((p) => p.ges).filter((x) => x > 0))].sort((a, b) => a - b);
      let vorher = 0; const pots = [];
      stufen.forEach((h) => { const betrag = G.plaetze.reduce((a, p) => a + Math.max(0, Math.min(p.ges, h) - vorher), 0); const wer = im.filter((p) => p.ges >= h); if (betrag > 0) pots.push({ betrag, wer }); vorher = h; });
      const gewinner = new Set();
      pots.forEach((pt) => {
        let w = pt.wer; if (!w.length) w = im;
        if (!alleRaus && w.length > 1) { const best = Math.max(...w.map((p) => p.hand.v)); w = w.filter((p) => p.hand.v === best); }
        const teil = Math.floor(pt.betrag / w.length); let rest = pt.betrag - teil * w.length;
        w.forEach((p) => { p.chips += teil + (rest-- > 0 ? 1 : 0); p.gew += teil; gewinner.add(p); });
      });
      const du = G.plaetze[0], gesamt = pots.reduce((a, x) => a + x.betrag, 0);
      if (gewinner.has(du)) { S.stat.siege++; S.stat.groesster = Math.max(S.stat.groesster, du.gew); ton(du.gew >= G.t.buy ? 3 : 2); }
      if (du.hand && !du.weg) S.stat.beste = Math.max(S.stat.beste, du.hand.cat);
      G.sieger = [...gewinner]; G.gezeigt = !alleRaus; G.laeuft = false; G.potEnde = gesamt;
      sitzSpeichern(); save();
      zeichnen();
    }
    function pleite() {
      zeichnen();
      const box = document.createElement("div"); box.className = "pk-pleite";
      box.innerHTML = `<div><b>💸 Keine Chips mehr!</b><small>Neu einkaufen für ${kurz(G.t.buy)} e⁻ oder aufstehen.</small><div><button class="pk-k gruen" data-rebuy ${Wallet.e() < G.t.buy ? "disabled" : ""}>Rebuy</button><button class="pk-k" data-weg>Aufstehen</button></div></div>`;
      root.querySelector(".pk").appendChild(box);
      box.querySelector("[data-rebuy]").onclick = () => { if (!Wallet.sub(G.t.buy, "Poker: Rebuy")) return; G.plaetze[0].chips += G.t.buy; sitzSpeichern(); box.remove(); neueHand(); };
      box.querySelector("[data-weg]").onclick = aufstehen;
    }

    // ---------- Zeichnen ----------
    const PL = [[50, 90], [8, 62], [17, 17], [83, 17], [92, 62]], BET = [[50, 70], [26, 58], [31, 33], [69, 33], [74, 58]];
    function zeichnen() {
      if (!G || !lebt() && root.dataset.poker !== ich) return;
      const t = G.t, du = G.plaetze[0], pt = pot() - G.plaetze.reduce((a, p) => a + p.bet, 0), toCall = G.hoch - du.bet;
      const zeigen = (p) => p.du || (G.gezeigt && !p.weg);
      const gewK = new Set(); if (G.sieger && G.gezeigt) G.sieger.forEach((p) => p.hand && p.hand.k.forEach((c) => gewK.add(c)));
      const nb = G.neueBoard || 0; G.neueBoard = 0; const nk = G.neueKarten || 0; G.neueKarten = 0;
      const sitz = (p, i) => {
        const [x, y] = PL[i], d = i === G.dealer, sieg = G.sieger && G.sieger.includes(p);
        return `<div class="pk-sitz ${p.du ? "du" : ""} ${p.weg ? "weg" : ""} ${p.dran ? "dran" : ""} ${sieg ? "sieg" : ""}" style="left:${x}%;top:${y}%">
          ${p.du ? "" : `<div class="pk-hand">${p.k ? p.k.map((c, j) => karte(c, { zu: !zeigen(p), k: (nk ? "neu" : "") + (gewK.has(c) ? " gew" : ""), st: `--d:${(i * 2 + j) * 70}ms` })).join("") : ""}</div>`}
          <div class="pk-ava">${p.du ? (typeof loadProfile === "function" && loadProfile() && loadProfile().photo ? `<img src="${loadProfile().photo}" alt="">` : "🙂") : window.Teacher ? Teacher.svg(p.sk, { kopf: 1 }) : "🙂"}${p.dran ? `<svg class="pk-uhr" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/></svg>` : ""}</div>
          <div class="pk-schild"><b>${p.du ? "Du" : p.n}</b><span>${kurz(p.chips)}</span></div>
          ${p.akt ? `<div class="pk-akt ${/Raise|All/.test(p.akt) ? "heiss" : p.akt === "Fold" ? "kalt" : ""}">${p.akt}</div>` : ""}
          ${sieg ? `<div class="pk-gewinn">+${kurz(p.gew)}</div>` : ""}
          ${d ? `<i class="pk-dealer">D</i>` : ""}</div>`;
      };
      const sieger = G.sieger && G.sieger[0];
      const meldung = G.sieger ? (G.sieger.includes(du) ? (G.sieger.length > 1 ? "Split Pot!" : "Du gewinnst!") : `${sieger.n} gewinnt`) + (G.gezeigt && sieger.hand ? ` · ${HAND[sieger.hand.cat]}` : "") : "";
      const meine = !du.weg && du.k ? beste(du.k.concat(G.board)) : null;
      root.innerHTML = `<div class="pk"><header class="pk-kopf"><button class="pk-zur" aria-label="Aufstehen">‹</button><div><b>${t.e} ${t.n}</b><small>Blinds ${kurz(t.bb / 2)}/${kurz(t.bb)} · Hand ${G.hand}</small></div><button class="pk-info" aria-label="Poker-Hände">?</button></header>
        <div class="pk-raum"><div class="pk-tischform" style="--f:${t.f}">
          <div class="pk-filz"><div class="pk-logo-filz">MERTZ POKER</div>
            <div class="pk-board">${[0, 1, 2, 3, 4].map((j) => G.board[j] != null ? karte(G.board[j], { k: (j >= G.board.length - nb ? "flip" : "") + (gewK.has(G.board[j]) ? " gew" : "") + (G.sieger && G.gezeigt && !gewK.has(G.board[j]) ? " matt" : ""), st: `--d:${(j - (G.board.length - nb)) * 160}ms` }) : `<i class="pk-platz"></i>`).join("")}</div>
            <div class="pk-pot">${pt ? `${chips(pt)}<small>Pot</small>` : ""}</div>
            ${meldung ? `<div class="pk-meldung ${G.sieger.includes(du) ? "du" : ""}">${meldung}</div>` : ""}
          </div>
          ${G.plaetze.map((p, i) => (p.bet ? `<div class="pk-einsatz" style="left:${BET[i][0]}%;top:${BET[i][1]}%">${chips(p.bet)}</div>` : "")).join("")}
          ${G.plaetze.map(sitz).join("")}
        </div></div>
        <div class="pk-unten">
          <div class="pk-meine">${du.k ? du.k.map((c, j) => karte(c, { k: "gross" + (nk ? " neu" : "") + (gewK.has(c) ? " gew" : "") + (du.weg ? " matt" : ""), st: `--d:${j * 90}ms` })).join("") : ""}<div class="pk-was">${meine && G.board.length ? `<b>${HAND[meine.cat]}</b>` : du.weg ? "<b>Ausgestiegen</b>" : ""}<small>${kurz(du.chips)} e⁻ am Tisch</small></div></div>
          ${steuer(toCall)}</div>${hilfe ? regeln() : ""}</div>`;
      binden();
    }
    function steuer(toCall) {
      const du = G.plaetze[0];
      if (!G.laeuft) return `<div class="pk-steuer"><button class="pk-k" data-weg>Aufstehen</button><button class="pk-k gruen gross" data-neu>Nächste Hand ▶</button></div>`;
      if (!warteSpieler) return `<div class="pk-steuer warten"><span class="pk-denk"><i></i><i></i><i></i></span>${G.plaetze.find((p) => p.dran) ? G.plaetze.find((p) => p.dran).n + " überlegt …" : "…"}</div>`;
      const max = du.chips + du.bet, min = Math.min(max, G.hoch + G.minR), pt = pot(), kann = max > G.hoch;
      erhoehen = Math.max(min, Math.min(max, erhoehen));
      const schnell = [["½ Pot", G.hoch + pt / 2], ["Pot", G.hoch + pt], ["All-in", max]];
      return `<div class="pk-steuer">
        ${kann ? `<div class="pk-raise"><input type="range" min="${min}" max="${max}" step="${Math.max(1, G.t.bb / 2)}" value="${erhoehen}" aria-label="Erhöhen auf"><div>${schnell.map(([n, v]) => `<button data-sch="${Math.round(Math.min(max, Math.max(min, v)))}">${n}</button>`).join("")}</div></div>` : ""}
        <div class="pk-knoepfe"><button class="pk-k rot" data-a="fold">Fold</button><button class="pk-k" data-a="call">${toCall <= 0 ? "Check" : toCall >= du.chips ? "All-in " + kurz(du.chips) : "Call " + kurz(toCall)}</button>${kann ? `<button class="pk-k gruen" data-a="raise">${erhoehen >= max ? "All-in" : (G.hoch ? "Raise " : "Bet ") + kurz(erhoehen)}</button>` : ""}</div></div>`;
    }
    function binden() {
      const q = (x) => root.querySelector(x);
      q(".pk-zur").onclick = () => { if (G && G.laeuft && !G.plaetze[0].weg) { G.plaetze[0].weg = true; } aufstehen(); };
      q(".pk-info").onclick = () => { hilfe = true; zeichnen(); };
      const hx = q(".pk-hilfe-x"); if (hx) hx.onclick = () => { hilfe = false; zeichnen(); };
      root.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => { if (!warteSpieler) return; handeln(0, b.dataset.a, erhoehen); }));
      const rg = q(".pk-raise input"); if (rg) rg.oninput = () => { erhoehen = +rg.value; const rb = q('[data-a="raise"]'); if (rb) rb.textContent = (erhoehen >= G.plaetze[0].chips + G.plaetze[0].bet ? "All-in" : (G.hoch ? "Raise " : "Bet ") + kurz(erhoehen)); };
      root.querySelectorAll("[data-sch]").forEach((b) => (b.onclick = () => { erhoehen = +b.dataset.sch; zeichnen(); }));
      const nx = q("[data-neu]"); if (nx) nx.onclick = neueHand;
      const wg = q("[data-weg]"); if (wg && !root.querySelector(".pk-pleite")) wg.onclick = aufstehen;
    }
    // Wer noch Chips vom letzten Mal am Tisch hat, sitzt wieder dort
    if (S.sitz && S.sitz.chips > 0) { const t = TISCHE.find((x) => x.id === S.sitz.t); if (t) return hinsetzen(t, S.sitz.chips); }
    lobby();
  }
  return { start, _beste: beste, _chance: chance };
})();
