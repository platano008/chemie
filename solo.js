// Mertz-Handy als normales Spiel (handy.html setzt window.NUR_HANDY).
// Keine Chemie: Währung heißt „$“ statt Elektronen, chemische Namen werden beim Anzeigen ersetzt.
// Die Apps selbst schalten mit window.NUR_HANDY ihre Inhalte um (Slot, Ninja, Rubbellose, Fragen …);
// hier werden nur Texte umgeschrieben, die mehrere Dateien gemeinsam haben.
(function () {
  window.EINH = window.NUR_HANDY ? "$" : "e⁻";
  if (!window.NUR_HANDY) return;
  const ERSATZ = [
    [/e⁻Cash/g, "MertzCash"], [/Elektronen/g, "Dollar"], [/Elektron\b/g, "Dollar"], [/e⁻/g, "$"],
    [/Atom-Slot/g, "Mertz-Slot"], [/Atom-Los/g, "Super-Los"], [/C-Bahn/g, "Mertz-Bahn"], [/Molekül-Ninja/g, "Obst-Ninja"],
    [/Aceton-Drip/g, "Drip-Mertz"], [/Ho ho ho – Oxidation!/g, "Ho ho ho!"], [/Molekül-Orbit/g, "Orbit"],
    [/Zwei Seiten über Ketone\./g, "Zwei Seiten extra."], [/Kittel und Schutzbrille\. Sicherheit zuerst\./g, "Kittel und Brille. Sieht wichtig aus."],
    [/Mystery-Box: Dollar/g, "Mystery-Box: Geld"],
    [/Periodensystem/g, "Kacheln"], [/Strukturformeln/g, "Kritzeleien"], [/Stinkendes Ethanal/g, "Stinkesocke"],
    [/Riecht stechend\./g, "Riecht komisch."], [/frisch reduziertes Kupfer/g, "neues Kupfer"], [/Riecht leicht nach Ethanal\./g, "Riecht leicht komisch."]
  ];
  const neu = (s) => { for (const [a, b] of ERSATZ) if (a.test(s)) { a.lastIndex = 0; s = s.replace(a, b); } else a.lastIndex = 0; return s; };
  const ATTR = ["aria-label", "title", "placeholder"];
  function text(n) { const s = n.data, t = neu(s); if (t !== s) n.data = t; }
  function attr(el) { for (const a of ATTR) { const v = el.getAttribute && el.getAttribute(a); if (v) { const t = neu(v); if (t !== v) el.setAttribute(a, t); } } }
  function lauf(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1 || root.tagName === "SCRIPT" || root.tagName === "STYLE") return;
    attr(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? text(n) : attr(n);
  }
  const mo = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") text(m.target);
      else if (m.type === "attributes") attr(m.target);
      else m.addedNodes.forEach(lauf);
    }
  });
  const go = () => { lauf(document.body); document.title = neu(document.title); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); };
  if (document.body) go(); else addEventListener("DOMContentLoaded", go);
})();
