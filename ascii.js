// ASCII-Kunst: ein pulsierender Benzolring mit Uhrzeiger, gezeichnet aus Zeichen.
(function () {
  const RAMP = " ..:·>/1i0";

  function field(X, Y, t) {
    // Sechseck (Spitze oben) als Ring
    const hex = Math.max(Math.abs(X), 0.866 * Math.abs(Y) + 0.5 * Math.abs(X));
    const ring = 1 - Math.abs(hex - 0.82) / 0.13;
    // innerer Kreis (aromatischer Ring)
    const r = Math.hypot(X, Y);
    const inner = (1 - Math.abs(r - 0.47) / 0.07) * 0.85;
    // Uhrzeiger, dreht sich langsam
    const ang = -Math.PI / 2 + t * 0.35;
    const hx = Math.cos(ang), hy = Math.sin(ang);
    const proj = X * hx + Y * hy;
    const perp = Math.abs(-X * hy + Y * hx);
    const hand = proj > -0.04 && proj < 0.34 ? 1 - perp / 0.06 : 0;
    const core = 1 - r / 0.09;
    let v = Math.max(ring, inner, hand, core, 0);
    // Puls, der um den Ring wandert
    const a = Math.atan2(Y, X);
    v *= 0.68 + 0.32 * Math.sin(a * 3 - t * 1.6);
    return Math.min(1, v);
  }

  function render(pre, cols, rows, t) {
    let out = "";
    for (let row = 0; row < rows; row++) {
      for (let c = 0; c < cols; c++) {
        const X = ((c + 0.5 - cols / 2) * 0.6) / (rows / 2);
        const Y = (row + 0.5 - rows / 2) / (rows / 2);
        const v = field(X, Y, t);
        out += RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(v * RAMP.length)))];
      }
      out += "\n";
    }
    pre.textContent = out;
  }

  window.asciiArt = function (pre, opts) {
    const o = Object.assign({ cols: 52, rows: 30 }, opts || {});
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    render(pre, o.cols, o.rows, t);
    if (still) return;
    const id = setInterval(() => {
      if (!document.body.contains(pre)) return clearInterval(id);
      t += 0.09;
      render(pre, o.cols, o.rows, t);
    }, 90);
  };

  window.LOGO_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" stroke-dasharray="14 7"/><circle cx="50" cy="50" r="6" fill="#c6ef3a"/><line x1="50" y1="50" x2="50" y2="27" stroke="#c6ef3a" stroke-width="8" stroke-linecap="round"/><line x1="50" y1="50" x2="66" y2="58" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`;
})();
