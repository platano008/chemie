// ASCII-Kunst: ein pulsierender Benzolring, gezeichnet aus Zeichen.
(function () {
  const RAMP = " ..:·>/1i0";

  function field(X, Y, t) {
    // Sechseck (Spitze oben) als Ring
    const hex = Math.max(Math.abs(X), 0.866 * Math.abs(Y) + 0.5 * Math.abs(X));
    const ring = 1 - Math.abs(hex - 0.82) / 0.13;
    // innerer Kreis (aromatischer Ring)
    const r = Math.hypot(X, Y);
    const inner = (1 - Math.abs(r - 0.47) / 0.07) * 0.85;
    let v = Math.max(ring, inner, 0);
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

  window.LOGO_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,8 86,29 86,71 50,92 14,71 14,29" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><circle cx="50" cy="50" r="20" fill="none" stroke="#d9ed92" stroke-width="7" stroke-dasharray="12 6"/></svg>`;
})();
