// Lernzettel: zeigt die drei Seiten (lernzettel-1..3.webp), zoomt zur passenden Stelle und markiert sie.
//
// LZ_STELLEN: jede Stelle hat n (Name), s (Seite 1–3), b (Markierungen [x0, y0, x1, y1] in PDF-Punkten, A4 = 596 × 843),
//   t (was Herr Mertz dazu sagt), k (Stichwörter mit Gewicht, damit auch Quizfragen automatisch passen).
// Eigener Spruch zu einer Frage:  hilfe: "…"  (sonst gilt t)
// Feste Zuordnung: in einer Aufgabe oder Quizfrage  stelle: "al-name"  angeben. Sonst sucht stelleFuer() selbst.
window.LZ_STELLEN = {
  "fehling": { n: "steht nicht auf dem Lernzettel", t: "Fehling steht nicht auf dem Zettel. Merk dir: Aldehyde lassen sich weiter oxidieren, Ketone nicht.", k: [[/fehling|tollens|silberspiegel|benedict/, 10]] },
  "alltag-al": { n: "01 Im Alltag · Aldehyde", s: 1, b: [[41, 127, 293, 201]], t: "Diese Aldehyde kennst du aus dem Alltag.", k: [[/zimt|vanill|glu[ck]ose|traubenzucker|kater|alkoholabbau/, 4], [/alltag/, 2]] },
  "alltag-ke": { n: "01 Im Alltag · Ketone", s: 1, b: [[302, 127, 555, 201]], t: "Diese Ketone kennst du aus dem Alltag.", k: [[/nagellack|lösungsmittel|fru[ck]tose|fruchtzucker/, 4], [/aceton/, 2]] },
  "alltag": { n: "01 Im Alltag", s: 1, b: [[41, 127, 293, 201], [302, 127, 555, 201]], t: "Links stehen die Aldehyde, rechts die Ketone.", k: [] },
  "carbonyl": { n: "02 Carbonylgruppe", s: 1, b: [[66, 262, 166, 356], [48, 378, 182, 405]], t: "Diese Gruppe haben beide.", k: [[/carbonyl/, 4], [/doppelbindung/, 1]] },
  "polar": { n: "02 Carbonylgruppe · polar", s: 1, b: [[64, 364, 164, 379], [48, 404, 182, 442]], t: "Schau, wer stärker an den Elektronen zieht.", k: [[/elektronegativ|δ|delta|teilladung|partialladung|\bpolar/, 4]] },
  "paare": { n: "02 Carbonylgruppe · Elektronenpaare", s: 1, b: [[48, 442, 166, 458]], t: "Zähl die freien Elektronenpaare am O.", k: [[/freie\S* elektronenpaar/, 6]] },
  "al-gruppe": { n: "03 Aldehyde · Aufbau", s: 1, b: [[245, 262, 350, 358], [232, 366, 373, 407]], t: "So sieht jedes Aldehyd am Ende der Kette aus.", k: [[/aldehydgruppe|[–-]cho\b/, 3], [/sitz.*aldehyd|aldehyd.*sitz/, 5], [/(erkenn|typisch|merkmal|aufbau|gruppe|kettenende).*aldehyd|aldehyd.*(erkenn|typisch|merkmal|aufbau|gruppe|kettenende)/, 3]] },
  "al-name": { n: "03 Aldehyde · Benennung", s: 1, b: [[223, 422, 373, 481], [274, 578, 322, 591]], t: "Kette zählen, dann die Endung anhängen.", k: [[/(endung|endet|enden|benenn|name|heißt|heißen|nennt|nummer).*(aldehyd|cho\b)|aldehyd.*(endung|endet|enden|benenn|name|heißt|nummer)/, 4]] },
  "ke-gruppe": { n: "04 Ketone · Aufbau", s: 1, b: [[436, 262, 534, 356], [415, 362, 556, 391]], t: "Schau, was links und rechts vom C=O sitzt.", k: [[/ketogruppe/, 3], [/sitz.*keton|keton.*sitz/, 5], [/(erkenn|typisch|merkmal|aufbau|gruppe|kettenende).*keton|keton.*(erkenn|typisch|merkmal|aufbau|gruppe|kettenende)/, 3]] },
  "ke-name": { n: "04 Ketone · Benennung", s: 1, b: [[407, 406, 547, 464], [449, 528, 514, 540]], t: "Kette zählen, Nummer finden, Endung anhängen.", k: [[/(endung|endet|enden|benenn|name|heißt|heißen|nennt|nummer).*(keton|[–-]co[–-])|keton.*(endung|endet|enden|benenn|name|heißt|nummer)/, 4]] },
  "ox-prim": { n: "05 Oxidation · Aldehyd", s: 2, b: [[41, 64, 153, 80], [41, 85, 307, 96]], t: "Achte darauf, welcher Alkohol hier steht.", k: [[/primär/, 2], [/aldehyd.*(oxid|entsteh|herstell|bildung|alkohol)|(oxid|entsteh|herstell|bildung|alkohol).*aldehyd/, 3], [/ethanol/, 1]] },
  "ox-sek": { n: "05 Oxidation · Keton", s: 2, b: [[156, 64, 269, 80], [41, 194, 321, 205]], t: "Achte darauf, welcher Alkohol hier steht.", k: [[/sekundär/, 2], [/(keton|propanon).*(oxid|entsteh|herstell|bildung|alkohol)|(oxid|entsteh|herstell|bildung|alkohol).*(keton|propanon)/, 3], [/propan-2-ol/, 1]] },
  "cuo": { n: "05 Oxidation mit Kupferoxid", s: 2, b: [[41, 64, 358, 80], [41, 85, 555, 182]], t: "Hier steht die ganze Reaktion.", k: [[/kupferoxid|\bcuo\b|kupfer/, 4], [/reaktionsgleichung/, 2]] },
  "cuo-ke": { n: "05 Oxidation · Keton", s: 2, b: [[156, 64, 358, 80], [41, 194, 555, 308]], t: "Hier steht die ganze Reaktion.", k: [] },
  "elektronen": { n: "05 Weg der Elektronen", s: 2, b: [[41, 337, 260, 394]], t: "Folge den Farben: So wandern die Elektronen.", k: [[/elektronenpaar|elektronen.*(wander|weg|abgeb|aufnehm|übertrag)|o[–-]h-bindung|c[–-]h-bindung/, 4]] },
  "oz": { n: "05 Oxidationszahlen", s: 2, b: [[303, 340, 555, 412]], t: "Vergleich vorher und nachher.", k: [[/oxidationszahl/, 7], [/redu[kz]/, 4]] },
  "tertiaer": { n: "06 Tertiärer Alkohol", s: 2, b: [[48, 597, 224, 626], [41, 631, 280, 654]], v: [41, 470, 281, 654], t: "Entscheidend ist das H am C mit der OH-Gruppe.", k: [[/tertiär/, 5], [/keine reaktion|reagiert nicht|nicht oxidier/, 3]] },
  "methanon": { n: "07 Warum kein Methanon?", s: 2, b: [[317, 556, 555, 597], [317, 601, 555, 625]], t: "Zähl mit: Ein Keton braucht links und rechts ein C.", k: [[/methanon|ethanon/, 3], [/(kleinste|erste|einfachste)\S* keton|mindestens/, 5]] },
  // Genauere Stellen (nur über stelle: "…", werden nicht automatisch gesucht)
  "al-nummer": { n: "03 Aldehyde · Nummer", s: 1, b: [[223, 438, 373, 465], [229, 489, 357, 592]], t: "Schau auf die blauen Nummern.", k: [] },
  "al-endung": { n: "03 Aldehyde · Endung", s: 1, b: [[223, 465, 373, 482], [274, 578, 322, 591]], t: "Schau auf die blaue Endung.", k: [] },
  "propanal": { n: "03 Propanal", s: 1, b: [[229, 489, 357, 592]], t: "So sieht Propanal aus.", k: [] },
  "ke-nummer": { n: "04 Ketone · Nummer", s: 1, b: [[407, 421, 547, 448], [411, 469, 552, 526]], t: "Schau auf die blauen Nummern.", k: [] },
  "ke-endung": { n: "04 Ketone · Endung", s: 1, b: [[407, 447, 547, 464], [449, 528, 514, 540]], t: "Schau auf die blaue Endung.", k: [] },
  "o-atom": { n: "02 Carbonylgruppe · O-Atom", s: 1, b: [[48, 404, 182, 458]], t: "Lies alles, was hier über das O steht.", k: [] },
  "h-ab": { n: "05 Welche H gehen ab?", s: 2, b: [[44, 108, 172, 179], [41, 380, 261, 394]], t: "Zwei H sind hier farbig.", k: [] },
  "h-ab-ke": { n: "05 Welche H gehen ab?", s: 2, b: [[44, 213, 162, 306], [41, 380, 261, 394]], t: "Zwei H sind hier farbig.", k: [] },
  "cu": { n: "05 Weg der Elektronen · Kupfer", s: 2, b: [[41, 351, 261, 366]], t: "Folge den Elektronen zum Cu²⁺.", k: [] },
  "h-bruecke": { n: "09 H-Brücke zum Wasser", s: 3, b: [[342, 72, 534, 247], [317, 256, 556, 284]], t: "Schau auf die gepunktete Linie.", k: [] },
  "kette": { n: "09 Löslichkeit · Kettenlänge", s: 3, b: [[317, 282, 556, 310], [317, 314, 555, 350]], t: "Achte auf die Länge der Kette.", k: [] },
  "gemeinsam": { n: "10 Aldehyd vs Keton · gemeinsam", s: 3, b: [[41, 568, 320, 590]], t: "Das steht in der letzten Zeile.", k: [] },
  "steckbrief": { n: "09 und 10 · Steckbrief", s: 3, b: [[41, 420, 432, 548], [317, 282, 556, 350]], t: "Vergleich Zeile für Zeile.", k: [] },
  "propanon": { n: "07 Propanon", s: 2, b: [[468, 474, 553, 553]], t: "Vergleich die Formel mit diesem Molekül.", k: [[/propanon/, 1]] },
  "sdp": { n: "08 Siedetemperaturen", s: 3, b: [[41, 81, 280, 160], [41, 249, 280, 273]], t: "Vergleich die Temperaturen in der Tabelle.", k: [[/siede|sdp|gasförmig|°c/, 6]] },
  "kraefte": { n: "08 Kräfte zwischen den Molekülen", s: 3, b: [[41, 182, 280, 239], [41, 249, 280, 273]], t: "Je stärker die Kräfte, desto höher der Siedepunkt.", k: [[/van[- ]der[- ]waals|dipol|zwischenmolekular|kräfte/, 6], [/h-brück|wasserstoffbrück/, 3]] },
  "loeslich": { n: "09 Löslichkeit in Wasser", s: 3, b: [[317, 256, 556, 310], [317, 314, 555, 350]], t: "Achte auf die Länge der Kette.", k: [[/löslich|mischbar|decanal|löst sich/, 7]] },
  "vergleich": { n: "10 Aldehyd vs Keton", s: 3, b: [[41, 420, 432, 484], [41, 507, 432, 526]], t: "Hier stehen beide nebeneinander.", k: [[/unterschied|unterscheid|vergleich|gemeinsam/, 5], [/aldehyd oder keton/, 5]] }
};
window.stelleFuer = function (a) {
  if (!a) return null;
  if (a.stelle && LZ_STELLEN[a.stelle]) return a.stelle;
  const norm = (x) => String(x || "").toLowerCase().replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c));
  const q = norm(a.frage), rest = norm((a.antworten || []).join(" · "));
  let best = null, top = 2.9;
  for (const id in LZ_STELLEN) {
    let p = 0;
    LZ_STELLEN[id].k.forEach(([re, w]) => { p += re.test(q) ? w * 3 : re.test(rest) ? w : 0; });
    if (p > top) { top = p; best = id; }
  }
  return best;
};

// ---------- Anzeige ----------
(function () {
  const X0 = 20, Y0 = 28, PW = 556, ENDS = [610, 676, 610]; // Ausschnitt der Bilder in PDF-Punkten
  const ALT = ["Lernzettel Seite 1: Aldehyde und Ketone im Alltag, Carbonylgruppe, Aufbau und Benennung von Aldehyden und Ketonen",
    "Lernzettel Seite 2: Oxidation von Alkoholen mit Kupferoxid, Weg der Elektronen, Oxidationszahlen, tertiärer Alkohol, warum es kein Methanon gibt",
    "Lernzettel Seite 3: Siedetemperaturen, Löslichkeit in Wasser, Vergleich von Aldehyd und Keton"];
  let box = null, inner = null, z = 1, run = null;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mount(el) {
    run = null; z = 1;
    el.insertAdjacentHTML("afterbegin", `<div class="lzv" tabindex="0" aria-label="Lernzettel"><div class="lzs">${ENDS.map((e, i) =>
      `<div class="lzp" data-s="${i + 1}"><img src="lernzettel-${i + 1}.webp" width="${PW}" height="${e - Y0}" alt="${ALT[i]}" draggable="false"></div>`).join("")}</div></div>
      <div class="lzz"><b></b><button type="button" data-z="-1" aria-label="Verkleinern">−</button><button type="button" data-z="1" aria-label="Vergrößern">+</button></div>`);
    box = el.querySelector(".lzv"); inner = el.querySelector(".lzs"); clear();
    el.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => {
      const nz = Math.max(1, Math.min(4, b.dataset.z === "1" ? z * 1.5 : z / 1.5)), k = nz / z;
      go(nz, (box.scrollLeft + box.clientWidth / 2) * k - box.clientWidth / 2, (box.scrollTop + box.clientHeight / 2) * k - box.clientHeight / 2, 260);
    }));
  }
  // Zoomt weich auf Zoomstufe nz mit Scrollposition (x, y)
  function go(nz, x, y, ms) {
    if (run) run.finish();
    const W = box.clientWidth, H = box.clientHeight, sx = box.scrollLeft, sy = box.scrollTop, oz = z, k = nz / oz, h = inner.offsetHeight;
    x = Math.max(0, Math.min(x, W * nz - W)); y = Math.max(0, Math.min(y, Math.max(0, h * k - H)));
    const set = () => { z = nz; inner.style.width = nz * 100 + "%"; box.scrollLeft = x; box.scrollTop = y; };
    if (calm() || !ms) { set(); return Promise.resolve(); }
    const a = inner.animate([{ transform: "none" }, { transform: `translate(${sx - x}px,${sy - y}px) scale(${k})` }], { duration: ms, easing: "cubic-bezier(.5,0,.15,1)" });
    run = a;
    return new Promise((r) => { a.onfinish = () => { if (run === a) run = null; set(); r(); }; });
  }
  const title = (s) => (box.parentElement.querySelector(".lzz b").textContent = s);
  const clear = () => { if (!inner) return; inner.querySelectorAll(".lzm").forEach((m) => m.remove()); title("Lernzettel"); };
  function show(id) {
    const S = LZ_STELLEN[id];
    if (!S || !S.s || !box || !box.clientWidth) return false;
    if (run) run.finish();
    clear(); title(S.n);
    const page = inner.querySelector(`[data-s="${S.s}"]`), ph = ENDS[S.s - 1] - Y0, all = S.v ? S.b.concat([S.v]) : S.b;
    const m = [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...all.map((r) => r[i])));
    const W = box.clientWidth, free = Math.max(box.clientHeight * 0.5, box.clientHeight - under()), u = page.offsetWidth / PW; // px pro Punkt bei aktuellem Zoom
    const nz = Math.max(1, Math.min(4, z * Math.min((W - 36) / ((m[2] - m[0]) * u), (free - 36) / ((m[3] - m[1]) * u)))), k = nz / z;
    const cx = (page.offsetLeft + ((m[0] + m[2]) / 2 - X0) * u) * k, cy = (page.offsetTop + ((m[1] + m[3]) / 2 - Y0) * u) * k;
    S.b.forEach((r, i) => {
      const d = document.createElement("div"); d.className = "lzm"; d.style.setProperty("--i", i);
      d.style.cssText += `left:${((r[0] - X0) / PW) * 100}%;top:${((r[1] - Y0) / ph) * 100}%;width:${((r[2] - r[0]) / PW) * 100}%;height:${((r[3] - r[1]) / ph) * 100}%`;
      page.appendChild(d);
    });
    go(nz, cx - W / 2, cy - free / 2, 900).then(() => inner && inner.querySelectorAll(".lzm").forEach((d) => d.classList.add("on")));
    return true;
  }
  // Platz unten, den Herr Mertz braucht
  const under = () => { const t = box.parentElement.querySelector(".teacher"); return t ? t.offsetHeight + 8 : 0; };
  function reset() { if (!box) return; if (run) run.finish(); clear(); if (box.clientWidth) go(1, 0, 0, 0); else { z = 1; inner.style.width = "100%"; } }
  window.Lernzettel = { mount, show, reset };
})();
