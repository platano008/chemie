// TikStoff: Kurzclips auf dem Handy (handy.js öffnet die App mit TikStoff.start(...)).
// Clips ohne f sind nur zum Anschauen und zählen nicht mit.
// CLIPS: wer, t = Text, f = Frage, a = [richtig, falsch], w = Erklärung, likes, k = Kommentare [wer, Text], sz = Szene (Bewegung in tikstoff.css)
window.TikStoff = (function () {
  const mol = (n, l, t, w, c) => `<div class="tk-m ${c || ""}" style="left:${l}%;top:${t}%;width:${w}%">${STRUKTUR.svg(n)}<b>${n}</b></div>`;
  const mertz = (p) => `<div class="teacher-fig ${p}">${window.Teacher ? Teacher.svg() : ""}</div>`;
  // Clip "labor": 14 Sekunden, Zeitplan in tikstoff.css (.lb-…)
  const KUERBIS = `<g class="kb"><path d="M0 -17 q-2 -9 5 -12" fill="none" stroke="#2e7d4f" stroke-width="6" stroke-linecap="round"/><ellipse rx="25" ry="19" fill="#e07a2b" stroke="#111827" stroke-width="4"/><path d="M-9 -17 q-9 17 0 34 M9 -17 q9 17 0 34" fill="none" stroke="#b55a17" stroke-width="3"/><path d="M-13 -4 l5 -5 l4 6z M13 -4 l-5 -5 l-4 6z M-10 6 q10 8 20 0" fill="#111827" stroke="#111827" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  const fenster = (x, y) => `<rect x="${x}" y="${y}" width="30" height="34" rx="3" fill="#c9d9f0" stroke="#111827" stroke-width="4"/><path d="M${x + 15} ${y} v34 M${x} ${y + 17} h30" stroke="#111827" stroke-width="3"/>`;
  const CLIPS = [
    { id: "kuerbis", wer: "herr_mertz", av: "HM", t: "Kürbis-Katapult, Versuch 1 🎃 Keine Sorge: Es ist Sonntag, die Schule ist leer.", likes: 3110,
      k: [["grundschule", "Das war unser Dach."], ["kuerbis", "Ich kann fliegen! … oh."], ["hausmeister", "Ich hatte heute frei."], ["herr_mertz", "Versuch 2 gibt es mit Fallschirm."]],
      sz: `<div class="kk"><svg viewBox="0 0 900 400">
        <rect x="-60" y="338" width="1300" height="400" fill="#2e7d4f"/><path d="M-60 338 H1240" stroke="#111827" stroke-width="5"/>
        <path d="M400 338 q0 -46 34 -46 q12 -30 44 -18 q36 -8 40 30 q22 6 20 34z" fill="#3f9462" stroke="#111827" stroke-width="4" stroke-linejoin="round"/>
        <g class="kk-haus"><path d="M815 196 V96" stroke="#111827" stroke-width="5"/><path d="M815 98 h44 l-11 13 l11 13 h-44z" fill="#e9c46a" stroke="#111827" stroke-width="4" stroke-linejoin="round"/>
          <rect x="620" y="206" width="230" height="132" fill="#fff" stroke="#111827" stroke-width="5"/><path d="M604 208 L642 148 H828 L866 208Z" fill="#c0392b" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>
          ${fenster(638, 262)}${fenster(682, 262)}${fenster(760, 262)}${fenster(804, 262)}<rect x="721" y="272" width="30" height="66" fill="#2f5d9e" stroke="#111827" stroke-width="4"/>
          <rect x="644" y="216" width="182" height="32" rx="6" fill="#e9c46a" stroke="#111827" stroke-width="4"/><text x="735" y="239" text-anchor="middle" class="kk-t">GRUNDSCHULE</text>
          <g transform="rotate(-5 736 298)"><rect x="714" y="290" width="44" height="18" rx="3" fill="#fff" stroke="#111827" stroke-width="3"/><text x="736" y="304" text-anchor="middle" class="kk-z">ZU</text></g></g>
        <g class="kk-platsch"><path d="M735 108 l14 24 l28 -16 l-4 30 l34 2 l-24 22 l20 22 l-34 0 l2 28 l-22 -14 l-14 30 l-14 -30 l-22 14 l2 -28 l-34 0 l20 -22 l-24 -22 l34 -2 l-4 -30 l28 16z" fill="#e07a2b" stroke="#111827" stroke-width="5" stroke-linejoin="round"/><ellipse cx="735" cy="172" rx="26" ry="20" fill="#f3b23c"/></g>
        <text x="735" y="86" text-anchor="middle" class="kk-wort">PLATSCH!</text>
        <g class="kk-arm"><path d="M262 282 L166 300" stroke="#8a5a34" stroke-width="13" stroke-linecap="round"/><path d="M140 290 q8 28 44 12" fill="none" stroke="#111827" stroke-width="7" stroke-linecap="round"/><g transform="translate(158 276)">${KUERBIS}</g></g>
        <path d="M206 330 L262 276 L316 330Z" fill="none" stroke="#111827" stroke-width="19" stroke-linejoin="round"/><path d="M206 330 L262 276 L316 330Z" fill="none" stroke="#b07a48" stroke-width="11" stroke-linejoin="round"/>
        <circle cx="208" cy="330" r="17" fill="#e9c46a" stroke="#111827" stroke-width="5"/><circle cx="316" cy="330" r="17" fill="#e9c46a" stroke="#111827" stroke-width="5"/><circle cx="262" cy="280" r="8" fill="#fff" stroke="#111827" stroke-width="4"/>
        <g class="kk-x"><g class="kk-y"><g class="kk-r">${KUERBIS}</g></g></g></svg>${mertz("t-nod")}</div>` },
    { id: "labor", wer: "herr_mertz", av: "HM", t: "Ein Tag im Labor 🧪 Heute: Kupferblech trifft Ethanol. Bis zum Ende schauen!", f: "Warum wird das schwarze Blech im Ethanol wieder rot?", a: ["Kupferoxid wird zu Kupfer reduziert", "Ethanol färbt das Blech rot"], w: "CuO gibt sein O ab, Cu²⁺ bekommt 2 Elektronen. Aus Ethanol wird Ethanal.", likes: 642,
      k: [["ethanol", "Ich bin jetzt Ethanal. Danke, glaub ich."], ["kupferblech", "Erst schwarz, dann wieder schön. Mein Glow-up!"], ["schutzbrille", "Mich hat er heute vergessen 👀"], ["herr_mertz", "Hab sie danach aufgesetzt. Versprochen."]],
      sz: `<div class="lb">
        <div class="lb-cap">${["1 · Kupferblech in die Flamme 🔥", "2 · Schwarz? Das ist Kupferoxid!", "3 · Ab ins Ethanol", "4 · Wieder kupferrot ✨", "5 · Riecht stechend: Ethanal 👃"].map((x, i) => `<span style="--i:${i}">${x}</span>`).join("")}</div>
        <div class="lb-tisch"></div>
        <svg class="lb-brenner" viewBox="0 0 60 120" aria-hidden="true"><path class="lb-fl" d="M30 4 C42 22 50 34 48 50 C46 62 39 68 30 68 C21 68 14 62 12 50 C11 38 22 30 24 18 C28 22 29 14 30 4Z" fill="#e9a23b" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path class="lb-fl" d="M30 34 C36 44 38 50 37 55 C36 61 33 64 30 64 C27 64 23 61 23 55 C23 49 28 46 30 34Z" fill="#8fb0dc"/><rect x="22" y="66" width="16" height="36" rx="3" fill="#dfe5ee" stroke="#111827" stroke-width="4"/><rect x="8" y="100" width="44" height="14" rx="4" fill="#5b6575" stroke="#111827" stroke-width="4"/></svg>
        <div class="lb-becher"><i></i><b>Ethanol</b></div>
        <div class="lb-duft"><i></i><i></i><i></i></div>
        <div class="lb-z"><span class="lb-griff"></span><span class="lb-blech"></span></div>
        ${mertz("t-idle")}</div>` },
    { id: "wasser", wer: "decanal", av: "C₁₀", t: "POV: Alle springen ins Wasser und du hast 10 C-Atome 🥲", f: "Warum schwimmt Decanal oben?", a: ["Die lange Kette ist unpolar", "Es hat keine C=O"], w: "Je länger die Kette, desto schlechter löslich.", likes: 208,
      k: [["propanon", "Komm rein, ist voll schön hier 🌊"], ["wasser", "Sorry, ich steh nur auf polar."], ["decanal", "Danke für nichts."]],
      sz: `<div class="tk-see"></div>${mol("Decanal", 2, 8, 98, "boje")}${mol("Propanon", 28, 56, 46, "taucht")}` },
    { id: "kupfer", wer: "cu2plus", av: "Cu", t: "Mein Glow-up in 5 Sekunden ✨ Danke für die 2 Elektronen!", f: "Was ist mit dem Kupfer passiert?", a: ["Reduktion", "Oxidation"], w: "Cu²⁺ nimmt 2 Elektronen auf: von +II zu 0.", likes: 1085,
      k: [["ethanol", "Gern geschehen 😌"], ["o2minus", "Und wer holt die H-Atome ab? Genau, ich."], ["herr_mertz", "Schönes Rot. Sauber reduziert."]],
      sz: `<div class="tk-blech"><span class="vor">Cu²⁺</span><span class="nach">Cu</span></div><i class="tk-e e1">e⁻</i><i class="tk-e e2">e⁻</i><svg class="tk-flamme" viewBox="0 0 60 80"><path d="M30 4 C44 24 56 36 54 54 C52 70 42 78 30 78 C18 78 8 70 6 54 C5 42 16 36 18 22 C24 26 28 18 30 4Z" fill="#e9a23b" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M30 42 C38 52 41 58 40 64 C39 71 35 74 30 74 C25 74 21 71 20 64 C20 57 27 54 30 42Z" fill="#fff2b8"/></svg>` },
    { id: "rennen", wer: "siedepunkt", av: "°C", t: "Siedepunkt-Rennen: Wer hält am längsten durch? Bis zum Ende schauen 👀", f: "Wer bleibt am längsten flüssig?", a: ["Propan-1-ol", "Propanon"], w: "Propan-1-ol siedet erst bei 97 °C: Alkohole haben H-Brücken, die halten am stärksten. Propanon verdampft schon bei 56 °C.", likes: 97,
      k: [["propan", "Ich war schon vor dem Start weg 💨"], ["propanal", "49 °C, knapp vor dir @propanon"], ["propan_1_ol", "H-Brücken, Leute. H-Brücken."]],
      sz: `<div class="tk-temp"><i></i></div><div class="tk-bahn">${[["Propan", "−42 °C"], ["Propanal", "49 °C"], ["Propanon", "56 °C"], ["Propan-1-ol", "97 °C"]].map(([n, t], i) => `<div class="b${i}"><div class="dampf"><i></i><i></i><i></i></div><div class="becher"><i></i></div><b>${n}</b><small>${t}</small></div>`).join("")}</div>` },
    { id: "tert", wer: "tertiaer", av: "OH", t: "Kupferoxid versucht es jeden Tag aufs Neue 🧍", f: "Was fehlt dem tertiären Alkohol?", a: ["Ein H am C mit der OH-Gruppe", "Die OH-Gruppe"], w: "Ohne dieses H gibt es keine Oxidation.", likes: 0,
      k: [["kupferoxid", "Einmal noch. Ich schaff das."], ["tertiaer", "Nein."], ["propan_2_ol", "Bei mir hat es sofort geklappt 😅"]],
      sz: `${mol("2-Methylpropan-2-ol", 2, 8, 54, "ruhig")}${mol("Kupferoxid", 58, 34, 38, "prallt")}<b class="tk-boing">boing</b>` },
    { id: "tanz", wer: "carbonyl", av: "C=O", t: "Elektronen-Dance: alle nach rechts! 💃 Wer macht mit?", f: "Wer zieht die Elektronen stärker an?", a: ["O", "C"], w: "EN 3,5 gegen 2,5: O wird δ−, C wird δ+.", likes: 35,
      k: [["aldehyde", "Können wir auch!"], ["ketone", "Wir auch!"], ["alkane", "Wir bleiben sitzen. Unpolar."]],
      sz: `<svg class="l-mol tk-tanz" viewBox="0 0 320 220"><text x="26" y="50" class="grau">R</text><text x="26" y="170" class="grau">R′</text><line x1="40" y1="64" x2="74" y2="96"/><line x1="40" y1="156" x2="74" y2="124"/><text x="92" y="110" class="gr">C</text><line x1="118" y1="103" x2="212" y2="103"/><line x1="118" y1="117" x2="212" y2="117"/><text x="238" y="110" class="gr">O</text><line x1="252" y1="78" x2="270" y2="88"/><line x1="252" y1="142" x2="270" y2="132"/><g class="wolke"><ellipse cx="160" cy="110" rx="36" ry="25"/><text x="160" y="110" class="we">e⁻ e⁻</text></g><g class="delta"><text x="92" y="58" class="dp">δ+</text><text x="238" y="52" class="dm">δ−</text></g></svg>` },
    { id: "verwandlung", wer: "ethanol", av: "C₂", t: "Vorher / Nachher mit heißem Kupferoxid 🔥 Wait for it …", f: "Was ist aus Ethanol geworden?", a: ["Ethanal", "Ethanon"], w: "Primärer Alkohol wird zum Aldehyd: Endung -al.", likes: 78,
      k: [["ethanal", "Neuer Name, neues Ich 💅"], ["methanon", "Bei mir hat das nicht funktioniert"], ["cu2plus", "Ich war die Regie 😎"]],
      sz: `<div class="tk-m tk-vor" style="left:13%;top:26%;width:74%">${STRUKTUR.svg("Ethanol", { still: 1 })}<b>vorher</b></div><div class="tk-m tk-nach" style="left:13%;top:26%;width:74%">${STRUKTUR.svg("Ethanal", { still: 1 })}<b>nachher</b></div><i class="tk-h h1">H</i><i class="tk-h h2">H</i><div class="tk-blitz"></div>` },
    { id: "suche", wer: "nutzer_unbekannt", av: "?", t: "Ich such den jetzt schon seit drei Stunden 😭", f: "Ab wie vielen C gibt es Ketone?", a: ["Ab 3 C", "Ab 1 C"], w: "Links und rechts vom C=O muss ein C sitzen.", likes: 3,
      k: [["propanon", "Kleiner als ich gibt es nicht."], ["methanal", "Das bin doch ich?!"], ["herr_mertz", "Steht auf dem Lernzettel, Nummer 07."]],
      sz: `<div class="tk-suche"><span><i>Methanon</i></span></div><div class="tk-leer">Nutzer nicht gefunden</div>` },
    { id: "mertz", wer: "herr_mertz", av: "HM", t: "Wenn die Klasse die Endung endlich kann 🕺", f: "Die C=O sitzt am Kettenende. Welche Endung?", a: ["-al", "-on"], w: "-al wie Aldehyd, -on wie Keton.", likes: 10,
      k: [["propanal", "Er hat mich gemeint!"], ["klasse_q1", "Bitte nie wieder tanzen"], ["herr_mertz", "Morgen gibt es Teil 2."]],
      sz: `<div class="tk-scheibe"></div>${mertz("t-nod")}` }
  ];
  const HERZ = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 C4 15 2.5 11 2.5 8.4 A4.9 4.9 0 0 1 12 6.6 A4.9 4.9 0 0 1 21.5 8.4 C21.5 11 20 15 12 20.5Z"/></svg>`;
  const BLASE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 C6.5 3.5 2.5 7 2.5 11.3 C2.5 15.6 6.5 19 12 19 C12.9 19 13.7 18.9 14.5 18.7 L19 21 L18.3 16.9 C20.3 15.6 21.5 13.6 21.5 11.3 C21.5 7 17.5 3.5 12 3.5Z"/></svg>`;
  const PFEIL = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9 L12 16 L19 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const FRAGEN = CLIPS.filter((c) => c.f);

  // root: Bildschirm des Handys, S: gespeicherter Stand, save(): speichern
  function start(root, S, save) {
    const M = S.tik || (S.tik = {}), of = (id) => M[id] || (M[id] = {});
    root.innerHTML = `<div class="tk"><header><b>TikStoff</b><span></span></header><div class="tk-feed" tabindex="0" aria-label="Clips, nach oben wischen">${CLIPS.map((c, i) => {
      const s = of(c.id), opt = (c.id.length + i) % 2 ? [0, 1] : [1, 0];
      return `<article data-id="${c.id}" class="s-${c.id}"><div class="tk-sz" aria-hidden="true">${c.sz}</div>
        <div class="tk-rail"><span class="tk-av">${c.av}</span><button class="like ${s.like ? "on" : ""}" aria-label="Gefällt mir">${HERZ}<small>${c.likes + (s.like ? 1 : 0)}</small></button><button class="komm" aria-label="Kommentare">${BLASE}<small>${c.k.length}</small></button>${i < CLIPS.length - 1 ? `<button class="next" aria-label="Nächster Clip">${PFEIL}</button>` : ""}</div>
        <div class="tk-txt"><b>@${c.wer}</b><p>${c.t}</p></div>
        ${!c.f ? "" : `<div class="tk-q"><strong role="status">${c.f}</strong><div>${opt.map((j) => `<button data-a="${j}">${c.a[j]}</button>`).join("")}</div></div>`}</article>`;
    }).join("")}</div></div>`;
    const feed = root.querySelector(".tk-feed"), arts = [...feed.children], zahl = root.querySelector("header span");
    const count = () => (zahl.textContent = `${FRAGEN.filter((c) => of(c.id).ok !== undefined).length} von ${FRAGEN.length}`);
    count();
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("on", e.intersectionRatio > 0.6)), { root: feed, threshold: [0, 0.6, 0.9] });
    const go = (i) => arts[i] && feed.scrollTo({ top: arts[i].offsetTop, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    feed.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(feed.scrollTop / feed.clientHeight) + d); } });
    arts.forEach((el, i) => {
      const c = CLIPS[i], s = of(c.id), like = el.querySelector(".like");
      io.observe(el);
      const setLike = (v) => { s.like = v ? 1 : 0; save(); like.classList.toggle("on", !!v); like.querySelector("small").textContent = c.likes + s.like; };
      like.onclick = () => setLike(!s.like);
      // Doppeltippen auf den Clip gibt ein Herz
      let last = 0;
      el.querySelector(".tk-sz").onclick = (e) => {
        if (e.timeStamp - last < 350) { setLike(1); const r = el.getBoundingClientRect(), h = document.createElement("i"); h.className = "tk-herz"; h.innerHTML = HERZ; h.style.left = e.clientX - r.left + "px"; h.style.top = e.clientY - r.top + "px"; el.appendChild(h); setTimeout(() => h.remove(), 800); }
        last = e.timeStamp;
      };
      const nx = el.querySelector(".next"); if (nx) nx.onclick = () => go(i + 1);
      const show = () => { const q = el.querySelector(".tk-q"); q.classList.add("fertig"); q.querySelectorAll("button").forEach((b) => { b.disabled = true; b.classList.toggle("ok", b.dataset.a === "0"); b.classList.toggle("no", b.dataset.a === "1" && !s.ok); }); q.querySelector("strong").textContent = (s.ok ? "Richtig! " : "Nicht ganz. ") + c.w; };
      if (s.ok !== undefined) show();
      el.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => { s.ok = b.dataset.a === "0" ? 1 : 0; save(); show(); count(); if (s.ok && window.Wallet) Wallet.add(5, "TikStoff"); }));
      el.querySelector(".komm").onclick = () => {
        const d = document.createElement("div"); d.className = "tk-komm";
        d.innerHTML = `<section role="dialog" aria-label="Kommentare"><header><b>${c.k.length} Kommentare</b><button>Schließen</button></header>${c.k.map(([w, t]) => `<p><b>@${w}</b>${t}</p>`).join("")}</section>`;
        d.onclick = (e) => { if (e.target === d || e.target.closest("button")) d.remove(); };
        root.querySelector(".tk").appendChild(d); d.querySelector("button").focus({ preventScroll: true });
      };
    });
    const offen = CLIPS.findIndex((c) => (c.f ? of(c.id).ok === undefined : !of(c.id).da));
    arts.forEach((el, i) => { if (!CLIPS[i].f && i === Math.max(0, offen)) { of(CLIPS[i].id).da = 1; save(); } });
    if (offen > 0) feed.scrollTop = arts[offen].offsetTop;
  }
  return { start };
})();
