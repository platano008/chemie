// Elektronen: die Währung auf der ganzen Seite. Man verdient sie in Übungen, Quiz und Spielen
// und gibt sie im Atom-Slot oder für Aktien in e⁻Cash aus. Nur Spielgeld, nichts kann man kaufen.
// Wallet.e() Kontostand · Wallet.add(n, grund) · Wallet.sub(n, grund) → true/false · Wallet.log() Verlauf
window.Wallet = (function () {
  const KEY = "mertzlab-elektronen", START = 200;
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d.e === "number") return d; } catch (e) {} return { e: START, log: [{ n: START, g: "Startguthaben", t: Date.now() }] }; };
  let D = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} dispatchEvent(new CustomEvent("elektronen", { detail: D.e })); };
  function buch(n, g) { D.e = Math.max(0, Math.round(D.e + n)); D.log.unshift({ n: Math.round(n), g, t: Date.now() }); D.log.length = Math.min(D.log.length, 60); save(); }
  // kleines „+5 e⁻“, das aufsteigt
  function plus(n) {
    if (!document.body || n <= 0) return;
    const p = document.createElement("div"); p.className = "e-plus"; p.textContent = `+${n} e⁻`; p.setAttribute("aria-hidden", "true");
    document.body.appendChild(p);
    if (p.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) p.animate([{ transform: "translateY(10px) scale(.6)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.2 }, { transform: "translateY(-30px)", opacity: 0 }], { duration: 1600, easing: "ease-out" }).onfinish = () => p.remove();
    else setTimeout(() => p.remove(), 1600);
  }
  addEventListener("storage", (e) => { if (e.key === KEY) { D = load(); dispatchEvent(new CustomEvent("elektronen", { detail: D.e })); } });
  return {
    e: () => D.e,
    add(n, g) { n = Math.round(n); if (n > 0) { buch(n, g); plus(n); } },
    sub(n, g) { n = Math.round(n); if (n > D.e) return false; buch(-n, g); return true; },
    log: () => D.log.slice(),
    START
  };
})();
