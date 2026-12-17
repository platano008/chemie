// Dev-Fragen: neue Aufgabentypen zum Ausprobieren. Alle Inhalte stehen auf dem Lernzettel.
// Jeder Typ ist ein Minispiel wie in games.js: spiel(el, aufgabe, fertig(ohneFehler, fehler, text)).
// Zum Übernehmen in eine Übung: den Eintrag aus LABOR.aufgaben nach uebungen.js kopieren.
window.LABOR = {
  titel: "Dev-Fragen", thema: "Neue Ideen",
  aufgaben: [
    { typ: "oxid", titel: "Atome klauen", idee: "Direkt im Molekül antippen, dann läuft die Reaktion ab.", stelle: "h-ab-ke",
      frage: "Das O²⁻ holt sich zwei H-Atome und wird zu Wasser. Welche? Tipp sie an!", antwort: "Das H am C mit der OH-Gruppe und das H der OH-Gruppe" },
    { typ: "ausweis", titel: "Gefälschter Ausweis", idee: "Nicht die Lösung suchen, sondern die Fehler.", stelle: "steckbrief",
      frage: "Dieser Ausweis ist gefälscht! Finde die drei Fehler.", name: "Propanon", antwort: "Propanon ist ein Keton, entsteht aus einem sekundären Alkohol und mischt sich mit Wasser",
      zeilen: [["Familie", "Aldehyde", "Ketone"], ["Endung", "-on"], ["C-Atome", "3"], ["Entsteht aus", "primärem Alkohol", "sekundärem Alkohol"], ["Siedet bei", "56 °C"], ["Job", "Nagellackentferner"], ["In Wasser", "schwimmt oben", "mischt sich"]] },
    { typ: "tau", titel: "Tauziehen", idee: "Die Elektronen mit dem Finger dahin ziehen, wo sie sitzen.", stelle: "polar",
      frage: "C und O ziehen an den Elektronen. Zieh sie dahin, wo sie wirklich sitzen!", antwort: "Näher am O: O ist δ−, C ist δ+" }
  ]
};

(function () {
  const { dragKit, shake, shuffle } = window.GAMEKIT;
  const CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
  const later = (el, ms, f) => setTimeout(() => el.isConnected && f(), ms);
  const note = (el, text, bad) => { const n = $(el, ".l-note"); n.textContent = text; n.classList.toggle("bad", !!bad); };

  const { T, B, E, carbonyl, svg: molekuel } = window.STRUKTUR;
  // Atome (C, H, O, Cu) für die Waage in „Reaktion bauen“
  const STOFF = { "Ethanol": [2, 6, 1, 0], "Propan-1-ol": [3, 8, 1, 0], "Propan-2-ol": [3, 8, 1, 0], "Ethanal": [2, 4, 1, 0], "Propanal": [3, 6, 1, 0], "Propanon": [3, 6, 1, 0], "Kupferoxid": [0, 0, 1, 1], "Kupfer": [0, 0, 0, 1], "Wasser": [0, 2, 1, 0],
    "Butan-1-ol": [4, 10, 1, 0], "Butan-2-ol": [4, 10, 1, 0], "Butanal": [4, 8, 1, 0], "Butanon": [4, 8, 1, 0], "Pentan-3-ol": [5, 12, 1, 0], "Pentan-2-on": [5, 10, 1, 0], "Pentan-3-on": [5, 10, 1, 0] };

  // ---------- 1. Atome klauen ----------
  // a.stoff: "Propan-2-ol" (wird Propanon) oder "Ethanol" (wird Ethanal)
  function oxid(el, a, done) {
    let bad = 0, hits = 0;
    const eth = a.stoff === "Ethanol", y = 112, X = eth ? [78, 156] : [78, 156, 234], px = eth ? 322 : 332;
    const h = (x, y, bx, by, k) => `<g class="b ${k ? "b-" + k : ""}">${B(bx, by, x, y)}</g><g class="h" ${k ? `data-k="${k}"` : ""} data-x="${x}" data-y="${y}" role="button" tabindex="0" aria-label="H-Atom"><circle cx="${x}" cy="${y}" r="25"/>${T(x, y, "H")}</g>`;
    const kette = X.map((x, i) => T(x, y, "C") + (i ? B(X[i - 1], y, x, y) : "")).join("") + h(24, y, 78, y) + h(78, 56, 78, y) + h(78, 168, 78, y);
    const mitte = eth
      ? `<g class="vor">${T(220, y, "O")}${B(156, y, 220, y)}${E(220, y, 90)}${E(220, y, -90)}</g><g class="nach neu"></g>${h(156, 56, 156, y, "ch")}${h(156, 168, 156, y, "ch")}${h(276, y, 220, y, "oh")}`
      : `${h(288, y, 234, y)}${h(234, 56, 234, y)}${h(234, 168, 234, y)}<g class="vor">${B(156, y, 156, 172)}${E(156, 172, 0)}${E(156, 172, 180)}</g>
      <g class="nach"><g transform="translate(-4.5 0)">${B(156, y, 156, 172)}</g><g class="blau" transform="translate(4.5 0)">${B(156, y, 156, 172)}</g>${E(156, 172, 30)}${E(156, 172, 150)}</g>${T(156, 172, "O")}${h(156, 56, 156, y, "ch")}${h(156, 230, 156, 172, "oh")}`;
    el.innerHTML = `<div class="l l-oxid"><div class="l-card"><svg class="l-mol" viewBox="0 0 470 ${eth ? 230 : 272}" role="group" aria-label="${a.stoff || "Propan-2-ol"}, Kupfer-Ion und Oxid-Ion">${kette}${mitte}${T(px, y, "+")}
      <g class="gruen">${T(400, 84, "O")}<g class="vor">${[0, 90, 180, 270].map((d) => E(400, 84, d)).join("")}<path d="M374 50 h-8 v68 h8 M426 50 h8 v68 h-8"/></g><g class="nach">${E(400, 84, -55)}${E(400, 84, -125)}${B(400, 84, 360, 118)}${B(400, 84, 440, 118)}</g></g>
      <g class="vor">${T(449, 48, "2−", "kl")}${T(400, 190, "Cu")}${T(427, 177, "2+", "kl")}</g><g class="nach rot">${T(400, 190, "Cu")}</g>
      </svg><b class="l-name">${a.stoff || "Propan-2-ol"}</b></div><p class="l-note" role="status"></p></div>`;
    const svg = $(el, "svg");
    $$(el, ".h").forEach((g) => {
      const tap = () => {
        if (g.classList.contains("hit") || hits === 2) return;
        if (g.dataset.k === "ch" && $(el, ".h.hit[data-k=ch]")) return note(el, "Von diesem C reicht ein H. Es fehlt noch ein anderes.");
        if (!g.dataset.k) { bad++; shake(g); return note(el, "Das H bleibt. Schau auf das C mit der OH-Gruppe!", 1); }
        g.blur(); g.classList.add("hit"); g.previousElementSibling.classList.add("hit"); hits++;
        g.style.setProperty("--to", `translate(${(g.dataset.k === "ch" ? 440 : 360) - g.dataset.x}px,${118 - g.dataset.y}px)`);
        note(el, hits === 1 ? "Erwischt! Noch eins." : "Beide weg! Schau, was passiert.");
        if (hits < 2) return;
        if (eth) { // das übrige H und das O rücken in den 120°-Winkel
          const r = $(el, ".h[data-k=ch]:not(.hit)"), s = +$(el, ".h.hit[data-k=ch]").dataset.y < y ? -1 : 1;
          r.classList.add("vor"); r.previousElementSibling.classList.add("vor");
          $(el, ".neu").innerHTML = carbonyl(156, y, s, "blau");
        }
        later(el, 700, () => { svg.classList.add("go"); $(el, ".l-name").textContent = (eth ? "Ethanal" : "Propanon") + " + Kupfer + Wasser"; });
        later(el, CALM() ? 900 : 2300, () => done(!bad, bad, eth ? "Aus dem primären Alkohol ist ein Aldehyd geworden." : "Aus dem sekundären Alkohol ist ein Keton geworden."));
      };
      g.onclick = tap; g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } };
    });
  }

  // ---------- 2. Gefälschter Ausweis ----------
  function ausweis(el, a, done) {
    let bad = 0, left = a.zeilen.filter((z) => z[2]).length;
    el.innerHTML = `<div class="l l-aus"><div class="l-id ${a.name === "Decanal" ? "breit" : ""}"><header>Molekül-Ausweis</header><div class="l-foto">${molekuel(a.name)}<b>${a.name}</b></div>
      <div class="rows">${a.zeilen.map((z, i) => `<button data-i="${i}"><span>${esc(z[0])}</span><b>${esc(z[1])}</b></button>`).join("")}</div></div><p class="l-note" role="status">Tipp die falschen Zeilen an.</p></div>`;
    $$(el, "[data-i]").forEach((b) => (b.onclick = () => {
      const z = a.zeilen[b.dataset.i];
      if (!left || b.disabled) return;
      if (!z[2]) { bad++; shake(b); return note(el, `${z[0]} stimmt.`, 1); }
      b.disabled = true; b.classList.add("found"); $(b, "b").innerHTML = `<s>${esc(z[1])}</s> ${esc(z[2])}`; left--;
      note(el, left ? `Ertappt! Noch ${left}.` : "Alle Fälschungen gefunden!");
      if (!left) later(el, 900, () => done(!bad, bad, a.antwort + "."));
    }));
  }

  // ---------- 3. Tauziehen ----------
  function tau(el, a, done) {
    let bad = 0, step = 0, x = 210, drag = false;
    el.innerHTML = `<div class="l l-tau"><div class="l-card"><div class="l-field"><span class="g-slot" data-drop data-v="δ+" style="left:21.4%"></span><span class="g-slot" data-drop data-v="δ−" style="left:78.6%"></span>
      <svg class="l-mol" viewBox="0 0 420 190" role="img" aria-label="C=O-Doppelbindung mit verschiebbarer Elektronenwolke">${T(24, 34, "R", "grau")}${T(24, 156, "R′", "grau")}${B(24, 34, 90, 95, "", 22)}${B(24, 156, 90, 95, "", 22)}
      <line x1="118" y1="88" x2="302" y2="88"/><line x1="118" y1="102" x2="302" y2="102"/>${T(90, 95, "C", "gr")}${T(330, 95, "O", "gr")}<g transform="translate(330 95) scale(1.35)">${E(0, 0, -60)}${E(0, 0, 60)}</g>
      <g class="cloud" tabindex="0" role="slider" aria-label="Elektronen" aria-valuemin="0" aria-valuemax="100"><ellipse rx="52" ry="34"/>${T(0, 0, "e⁻ e⁻", "wolke")}</g>${T(90, 172, "EN 2,5", "kl2")}${T(330, 172, "EN 3,5", "kl2")}</svg></div></div>
      <p class="l-note" role="status">Zieh die blaue Wolke.</p><div class="g-tiles" hidden><span class="g-tile" data-tile data-v="δ−">δ−</span><span class="g-tile" data-tile data-v="δ+">δ+</span></div></div>`;
    const svg = $(el, "svg"), c = $(el, ".cloud"), put = () => { c.setAttribute("transform", `translate(${x} 95)`); c.setAttribute("aria-valuenow", Math.round((x - 140) / 1.4)); };
    put();
    const drop = () => {
      if (step) return;
      if (x >= 238) { step = 1; x = 246; c.classList.add("ok"); put(); $(el, ".l").classList.add("s2"); $(el, ".g-tiles").hidden = false; return note(el, "Genau, O zieht stärker. Jetzt verteil die Teilladungen!"); }
      if (Math.abs(x - 210) < 6) return;
      bad++; note(el, x < 182 ? "Andersrum! Vergleich die EN-Werte." : "Nicht genau in der Mitte: Einer zieht stärker.", 1); x = 210; c.classList.add("back"); put(); later(el, 300, () => c.classList.remove("back"));
    };
    c.addEventListener("pointerdown", (e) => { if (step) return; drag = true; c.setPointerCapture(e.pointerId); e.preventDefault(); });
    c.addEventListener("pointermove", (e) => { if (!drag) return; const r = svg.getBoundingClientRect(); x = Math.max(140, Math.min(280, ((e.clientX - r.left) / r.width) * 420)); put(); });
    ["pointerup", "pointercancel"].forEach((n) => c.addEventListener(n, () => { if (drag) { drag = false; drop(); } }));
    c.addEventListener("keydown", (e) => { if (step) return; if (e.key === "ArrowRight") x = Math.min(280, x + 14); else if (e.key === "ArrowLeft") x = Math.max(140, x - 14); else if (e.key === "Enter") return drop(); else return; e.preventDefault(); put(); });
    dragKit($(el, ".l"), { canDrag: (t) => !t.classList.contains("g-used"), onDrop(t, d) {
      if (d.classList.contains("g-done")) return;
      if (t.dataset.v !== d.dataset.v) { bad++; shake(d); return note(el, "Wo mehr Elektronen sind, ist es negativer.", 1); }
      d.textContent = d.dataset.v; d.classList.add("g-done", "g-pop"); t.classList.add("g-used");
      if ($$(el, ".g-slot.g-done").length === 2) { note(el, "Die C=O-Gruppe ist polar."); later(el, 800, () => done(!bad, bad, "O zieht die Elektronen an: O ist δ−, C ist δ+.")); }
    } });
  }

  // ---------- 4. Reaktion bauen ----------
  // Stoffe auf beide Seiten des Pfeils ziehen. a.fest = "links" oder "rechts": diese Seite ist vorgegeben. Die Atom-Waage zählt mit, ob links und rechts gleich viele Atome stehen.
  function reaktion(el, a, done) {
    let bad = 0, fin = false;
    const all = shuffle((a.fest === "links" ? [] : a.links).concat(a.fest === "rechts" ? [] : a.rechts, a.extra)), EL = ["C", "H", "O", "Cu"];
    const slots = (list, s, fest) => list.map((n, i) => `${i ? "<em>+</em>" : ""}${fest ? `<div class="r-slot voll fest" data-s="${s}" data-n="${n}">${molekuel(n)}<b>${n}</b></div>` : `<div class="r-slot" data-drop data-s="${s}"></div>`}`).join("");
    el.innerHTML = `<div class="l l-reak"><div class="l-card"><div class="r-row zwei">${slots(a.links, 0, a.fest === "links")}</div>
      <div class="r-mid"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 3 V40 M8 29 L20 42 L32 29"/></svg><b>Δ</b><div class="r-scale" role="status"></div></div>
      <div class="r-row drei">${slots(a.rechts, 1, a.fest === "rechts")}</div></div><p class="l-note" role="status">${a.fest === "links" ? "Zieh unter den Pfeil, was entsteht." : a.fest ? "Zieh über den Pfeil, was reagiert hat." : "Oben: was reagiert. Unten: was entsteht."}</p>
      <div class="r-tiles">${all.map((n, i) => `<div class="r-tile" data-tile data-k="${i}">${molekuel(n)}<b>${n}</b></div>`).join("")}</div></div>`;
    const S = $$(el, ".r-slot"), val = (s) => s.dataset.n;
    const sum = (side) => EL.map((_, j) => S.filter((s) => s.dataset.s === side && val(s)).reduce((n, s) => n + STOFF[val(s)][j], 0));
    const scale = () => { const L = sum("0"), R = sum("1"); $(el, ".r-scale").innerHTML = EL.map((e, j) => `<span class="${L[j] && L[j] === R[j] ? "ok" : ""}">${e} <b>${L[j]}</b>:<b>${R[j]}</b></span>`).join(""); return L.every((x, j) => x === R[j]); };
    const free = (s) => { if (!s.dataset.k) return; $(el, `.r-tile[data-k="${s.dataset.k}"]`).classList.remove("g-used"); s.innerHTML = ""; delete s.dataset.k; delete s.dataset.n; s.classList.remove("voll"); };
    scale();
    S.forEach((s) => s.addEventListener("click", () => { if (!fin && !$(el, ".g-sel")) { free(s); scale(); } }));
    dragKit($(el, ".l"), { canDrag: (t) => !fin && !t.classList.contains("g-used"), onDrop(t, s) {
      if (fin) return;
      free(s); s.innerHTML = t.innerHTML; s.dataset.k = t.dataset.k; s.dataset.n = all[t.dataset.k]; s.classList.add("voll"); t.classList.add("g-used");
      const eq = scale();
      if (!S.every(val)) return;
      const soll = [a.links, a.rechts], wrong = S.filter((x) => !soll[x.dataset.s].includes(val(x)));
      if (!wrong.length) { fin = true; $(el, ".l-card").classList.add("fertig"); note(el, "Geht auf: überall gleich viele Atome!"); return later(el, 1300, () => done(!bad, bad, a.antwort + ".")); }
      bad++; shake($(el, ".l-card")); wrong.forEach((x) => x.classList.add("falsch"));
      note(el, eq ? (a.fest === "rechts" ? `Die Atome gehen auf, aber aus diesem Alkohol wird nicht ${a.ziel}.` : `Die Atome gehen auf, aber es soll ${a.ziel} entstehen.`) : wrong.some((x) => soll[1 - x.dataset.s].includes(val(x))) ? "Da steht etwas auf der falschen Seite vom Pfeil." : "Schau auf die Waage: Links und rechts müssen gleich viele Atome stehen.", 1);
      later(el, 1100, () => { wrong.forEach((x) => { x.classList.remove("falsch"); free(x); }); scale(); });
    } });
  }

  Object.assign(window.MINIGAMES, { oxid, ausweis, tau, reaktion });
})();
