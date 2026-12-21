// Bilder für das Mertz-Handy ohne Chemie (handy.html): Obst, Glocke, Niete, Bombe.
// window.OBST[name] gibt ein SVG (viewBox 0 0 120 120) zurück. Eigene, schlichte Zeichnungen mit schwarzem Rand.
window.OBST = (function () {
  const R = `stroke="#111827" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (inhalt) => `<svg viewBox="0 0 120 120" aria-hidden="true">${inhalt}</svg>`;
  const glanz = (x, y, rx, ry, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(${rot || -30} ${x} ${y})"/>`;
  const blatt = (x, y, rot, f) => `<path d="M${x} ${y} q14 -16 30 -6 q-14 16 -30 6z" fill="${f || "#3bb273"}" ${R} transform="rotate(${rot || 0} ${x} ${y})"/>`;
  return {
    kirsche: svg(`<path d="M44 74 Q52 38 78 18 M80 76 Q76 44 78 18" fill="none" ${R}/>${blatt(76, 20, -10)}
      <circle cx="40" cy="82" r="22" fill="#e5383b" ${R}/><circle cx="82" cy="84" r="22" fill="#e5383b" ${R}/>${glanz(33, 75, 6, 4)}${glanz(75, 77, 6, 4)}`),
    zitrone: svg(`<path d="M18 62 Q16 48 26 40 Q46 22 76 26 Q96 30 104 46 Q110 56 102 66 Q94 92 64 96 Q34 98 22 80 Q14 72 18 62Z" fill="#ffd54a" ${R}/>
      <path d="M100 50 l10 -6" ${R} fill="none"/>${glanz(46, 46, 14, 6, -20)}`),
    traube: svg(`<path d="M62 30 Q64 18 74 10" fill="none" ${R}/>${blatt(64, 24, -150, "#3bb273")}
      ${[[44, 44], [64, 42], [84, 46], [52, 62], [74, 62], [42, 80], [62, 80], [82, 78], [52, 98], [72, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#8e5bd6" ${R}/>`).join("")}${glanz(40, 40, 4, 3)}${glanz(60, 38, 4, 3)}`),
    glocke: svg(`<path d="M60 16 Q84 18 88 48 L92 74 Q94 84 104 90 L16 90 Q26 84 28 74 L32 48 Q36 18 60 16Z" fill="#ffd54a" ${R}/>
      <rect x="52" y="8" width="16" height="10" rx="4" fill="#e9b52f" ${R}/><circle cx="60" cy="100" r="10" fill="#e9b52f" ${R}/>${glanz(44, 44, 5, 14, 10)}`),
    niete: svg(`<circle cx="60" cy="60" r="42" fill="#d5dae3" ${R}/><path d="M42 42 L78 78 M78 42 L42 78" stroke="#8a93a3" stroke-width="12" stroke-linecap="round"/>`),
    apfel: svg(`<path d="M60 34 Q40 22 26 36 Q12 54 22 80 Q32 104 50 102 Q56 100 60 98 Q64 100 70 102 Q88 104 98 80 Q108 54 94 36 Q80 22 60 34Z" fill="#e5383b" ${R}/>
      <path d="M60 34 Q60 22 66 14" fill="none" ${R}/>${blatt(64, 22, -20)}${glanz(38, 52, 6, 12, 20)}`),
    erdbeere: svg(`<path d="M24 40 Q60 26 96 40 Q100 70 64 106 Q58 110 54 104 Q18 70 24 40Z" fill="#e5383b" ${R}/>
      <path d="M30 38 L42 22 L52 34 L60 18 L68 34 L78 22 L90 38 Q60 48 30 38Z" fill="#3bb273" ${R}/>
      ${[[44, 56], [62, 54], [78, 58], [50, 72], [68, 72], [58, 88]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="#ffe08a"/>`).join("")}`),
    tomate: svg(`<ellipse cx="60" cy="66" rx="44" ry="38" fill="#ff5a3c" ${R}/><path d="M40 34 L52 38 L60 26 L68 38 L80 34 L72 46 L60 42 L48 46Z" fill="#3bb273" ${R}/>${glanz(38, 56, 8, 12, 30)}`),
    banane: svg(`<path d="M16 34 Q22 84 66 96 Q96 102 106 86 Q102 80 92 82 Q56 84 36 32 Q30 24 22 26 Q14 28 16 34Z" fill="#ffd54a" ${R}/>
      <path d="M16 30 L12 22" ${R} fill="none"/><path d="M30 44 Q44 74 80 86" fill="none" stroke="#e9b52f" stroke-width="4" stroke-linecap="round"/>`),
    ananas: svg(`<path d="M60 34 L46 8 L58 20 L60 4 L64 20 L76 8 L62 34Z" fill="#3bb273" ${R}/>
      <ellipse cx="60" cy="74" rx="30" ry="38" fill="#ffc43d" ${R}/><path d="M38 52 L82 98 M82 52 L38 98 M34 70 L60 44 L86 70 M34 86 L60 60 L86 86" fill="none" stroke="#c9871a" stroke-width="3.5"/>`),
    mango: svg(`<path d="M30 70 Q24 36 56 22 Q88 12 100 40 Q110 70 84 92 Q60 108 40 96 Q32 88 30 70Z" fill="#ffb12b" ${R}/>
      <path d="M78 98 Q90 82 98 50" fill="none" stroke="#ff7b2b" stroke-width="10" stroke-linecap="round" opacity=".7"/>${blatt(62, 22, -40)}${glanz(48, 46, 6, 12, 30)}`),
    bombe: svg(`<circle cx="56" cy="70" r="38" fill="#2b2f3a" ${R}/><rect x="62" y="22" width="22" height="18" rx="4" fill="#5b6575" ${R} transform="rotate(30 73 31)"/>
      <path d="M84 20 Q92 8 104 12" fill="none" ${R}/><circle cx="106" cy="12" r="7" fill="#ffb12b" stroke="#e5383b" stroke-width="3"/>${glanz(40, 56, 7, 11, 30)}`)
  };
})();
