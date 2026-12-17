// Dev-Ansicht: alle Fragen mit Lösungen (Lernpfad und Spielleitung)
function devSolution(a) {
  if (a.antwort) return a.antwort;
  if (a.typ === "luecke") return "Lücken: " + a.luecken.map((k) => k[1]).join(", ");
  if (a.typ === "bauen") return (a.name || { keton: "Ein Keton", aldehyd: "Ein Aldehyd", carbonyl: "C=O mit H aufgefüllt" }[a.ziel]) + (a.tipp ? " – " + a.tipp : "");
  if (a.typ === "namen") return "Name: " + a.loesung.join("");
  if (a.typ === "sortieren") {
    const of = (z) => a.karten.filter((k) => k.z === z).map((k) => k.mol || k.f).join(", ");
    return "Aldehyd: " + of("aldehyd") + " · Keton: " + of("keton");
  }
  return a.antworten ? a.antworten[a.richtig] : "";
}
// Welche Stelle im Lernzettel zeigt Herr Mertz?
function devStelle(a) {
  const s = window.stelleFuer && LZ_STELLEN[stelleFuer(a)];
  return `<div class="devlz">📖 ${s ? esc(s.n) + ": „" + esc(a.hilfe || s.t) + "“" : "keine Stelle gefunden"}</div>`;
}
function devList(fragen) {
  const KIND = { bauen: "Baukasten", luecke: "Periodensystem", namen: "Namens-Puzzle", sortieren: "Sortieren", tau: "Tauziehen", oxid: "Atome klauen", ausweis: "Gefälschter Ausweis", reaktion: "Reaktion bauen" };
  return `<ol class="devq">${fragen.map((a) => {
    const mc = a.antworten && (!a.typ || a.typ === "mc");
    const meta = (a.titel || KIND[a.typ] || a.thema || "") + (a.zeit ? ` · ${a.zeit} s` : "");
    return `<li>${meta ? `<span class="devmeta">${esc(meta)}</span>` : ""}<b>${STRUKTUR.html(a.frage)}</b>${a.bild || a.mol ? STRUKTUR.bild(a.bild || ["?" + a.mol]) : ""}${mc
      ? `<ul>${a.antworten.map((x, j) => `<li class="${j === a.richtig ? "ok" : ""}">${j === a.richtig ? "✓ " : ""}${STRUKTUR.html(x)}</li>`).join("")}</ul>`
      : `<div class="devsol">✓ ${esc(devSolution(a))}</div>`}${devStelle(a)}</li>`;
  }).join("")}</ol>`;
}
document.head.insertAdjacentHTML("beforeend", `<style>
  .devhead{display:flex;align-items:center;justify-content:space-between;gap:.8rem;flex-wrap:wrap}
  .devhead h2,.devhead h3{font:400 1.6rem/1 var(--display);text-transform:uppercase;margin:0}
  .devq{margin:.8rem 0 0;padding-left:1.3rem}
  .devq>li{margin:.8rem 0}
  .devq ul{margin:.3rem 0 0;padding-left:.2rem;list-style:none;color:var(--muted)}
  .devq ul li.ok{color:var(--c7);font-weight:700}
  .devsol{color:var(--c7);font-weight:700;margin-top:.2rem}
  .devlz{color:var(--muted);font-size:.9rem;margin-top:.2rem}
  .devskip{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:-.4rem}
  .devmeta{display:block;font:500 .7rem/1.3 var(--mono);text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
</style>`);
