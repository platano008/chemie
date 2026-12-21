// Avatare: Profil speichern, anzeigen und bearbeiten.
// Statt Farben wählt man einen Rahmen (Glow, Gold, Kette …).
const AV_FRAMES = [
  { id: "schlicht", label: "Schlicht", color: "#5b6678" },
  { id: "atom", label: "Atom", color: "#55647c" },
  { id: "banane", label: "Bananenschale", color: "#f2d16b" },
  { id: "karte", label: "Rote Karte", color: "#e05a4f" },
  { id: "engel", label: "Engel", color: "#f3dfa0" },
  { id: "kugel", label: "Schneekugel", color: "#bcd6ee" },
  { id: "nerd", label: "Nerd", color: "#8d8bc2" },
  // Premium-Rahmen: nur im Mertz-Store gegen Elektronen (shop = Preis, r = Seltenheit)
  { id: "portal", label: "Regenbogen-Portal", color: "#c45bff", shop: 80, r: "s" },
  { id: "orbit", label: "Molekül-Orbit", color: "#2f5d9e", shop: 100, r: "s" },
  { id: "feuerring", label: "Feuerring", color: "#e5383b", shop: 150, r: "e" },
  { id: "blitzkranz", label: "Blitzkranz", color: "#3b5bff", shop: 150, r: "e" },
  { id: "galaxie", label: "Galaxie", color: "#6b2fd6", shop: 200, r: "e" },
  { id: "mertzfan", label: "Mertz-Fan", color: "#e07a2b", shop: 250, r: "l" },
  { id: "krone", label: "Königskrone", color: "#e9b52f", shop: 400, r: "l" }
];
// Premium-Rahmen gehören einem erst nach dem Kauf im Mertz-Store (store.js / Deko, Schlüssel "profil:<id>")
const avHat = (id) => { const f = AV_FRAMES.find((x) => x.id === id); return !f || !f.shop || (window.Deko ? Deko.hat("profil", id) : false); };
// Deko-Zeichnungen um das Profilbild (Koordinaten: Profilbild = 0..100)
const AV_DECO = {
  banane: { front: `<g class="dk-wob">
      <path d="M58 -8 C74 -8 90 4 95 26 Q96 31 91 30 C86 14 74 4 55 -1 Z" fill="#f2d16b" stroke="#5e4131" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M56 -2.6 C72 2 84 12 89.4 27" fill="none" stroke="#fbf0c4" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M62 -6 C75 -4 86 6 91 20" fill="none" stroke="#d9b146" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M94.6 25 Q96 31 91 30 Q91.4 27 92.4 24.6z" fill="#7a4e27"/>
      <path d="M42 -8 C26 -8 10 4 5 26 Q4 31 9 30 C14 14 26 4 45 -1 Z" fill="#f2d16b" stroke="#5e4131" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M44 -2.6 C28 2 16 12 10.600000000000001 27" fill="none" stroke="#fbf0c4" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M38 -6 C25 -4 14 6 9 20" fill="none" stroke="#d9b146" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M5.399999999999999 25 Q4 31 9 30 Q8.600000000000001 27 7.600000000000001 24.6z" fill="#7a4e27"/>
      <path d="M43 -5 C40 6 42 16 50 22 C58 16 60 6 57 -5 Z" fill="#f6dc82" stroke="#5e4131" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M46.4 -2 C45 6 46.4 13 50 17.6" fill="none" stroke="#fff6d2" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M53.6 -1 C54.4 5 54 10 52 14" fill="none" stroke="#d9b146" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M47.4 18.8 Q50 23.4 52.6 18.8 Q50 21 47.4 18.8z" fill="#7a4e27"/>
      <path d="M37 -9 C42 -16 58 -16 63 -9 C60 -4 40 -4 37 -9z" fill="#ecc85a" stroke="#5e4131" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M41.6 -10.2 C46 -13.4 54 -13.4 58.4 -10.2" fill="none" stroke="#fbf0c4" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M47.4 -13.6 L46.8 -23 Q47 -25.4 49.4 -25.6 L51.6 -25.6 Q53.8 -25.2 53.6 -23 L52.8 -13.6" fill="#c6ae55" stroke="#5e4131" stroke-width="2" stroke-linejoin="round"/>
      <path d="M49.2 -22 v7" stroke="#e3d083" stroke-width="1.2" stroke-linecap="round"/>
      <rect x="46.4" y="-29" width="7.2" height="4.4" rx="1.6" fill="#5b3b22" stroke="#5e4131" stroke-width="1.6"/>
      <circle cx="24" cy="5" r="1.1" fill="#8a5a2b"/><circle cx="15" cy="15" r=".9" fill="#8a5a2b"/><circle cx="77" cy="4" r="1" fill="#8a5a2b"/><circle cx="86" cy="14" r="1.2" fill="#8a5a2b"/><circle cx="55" cy="8" r=".9" fill="#8a5a2b"/><circle cx="44" cy="3" r=".7" fill="#8a5a2b"/>
    </g>` },
  karte: { front: `<g class="dk-card"><rect x="86" y="30" width="26" height="36" rx="4" fill="#e05a4f" stroke="#5e4131" stroke-width="2.4"/>
      <path d="M90 34 h8" stroke="#f6a39b" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M84 70 q-2 -10 6 -12 l8 -1 q5 0 5 5 v12 q0 10 -10 12 l-5 1 q-6 0 -6 -6z" fill="#f6d2b4" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M88 64 h9 M88 70 h9" stroke="#5e4131" stroke-width="1.8" stroke-linecap="round"/><path d="M86 86 l-4 10 h16 l-2 -9" fill="#1f2937"/></g>` },
  engel: { back: `<g class="dk-wingL"><path d="M6 46 q-20 -10 -26 4 q8 0 8 6 q-8 2 -6 10 q8 -2 10 2 q-4 6 2 10 q8 -8 16 -14z" fill="#fff" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8 52 q4 4 8 2 M-6 64 q4 2 8 -1" stroke="#f3b8c4" stroke-width="2" fill="none" stroke-linecap="round"/></g>
      <g class="dk-wingR"><path d="M94 46 q20 -10 26 4 q-8 0 -8 6 q8 2 6 10 q-8 -2 -10 2 q4 6 -2 10 q-8 -8 -16 -14z" fill="#fff" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/><path d="M108 52 q-4 4 -8 2 M106 64 q-4 2 -8 -1" stroke="#f3b8c4" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
    front: `<ellipse class="dk-halo" cx="50" cy="-12" rx="26" ry="7" fill="none" stroke="#e8c15a" stroke-width="5"/><ellipse class="dk-halo" cx="50" cy="-12" rx="26" ry="7" fill="none" stroke="#fff3c4" stroke-width="1.6"/>` },
  kugel: { back: `<defs><radialGradient id="kgl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset=".6" stop-color="#dcebf8" stop-opacity=".12"/><stop offset="1" stop-color="#9fc0e2" stop-opacity=".5"/></radialGradient></defs>
      <circle cx="50" cy="46" r="64" fill="url(#kgl)"/>
      <path d="M-10 92 q14 -14 30 -8 q10 -12 26 -6 q14 -10 30 0 q14 -6 32 10 q-8 18 -60 22 q-50 -2 -58 -18z" fill="#fff" stroke="#9fc0e2" stroke-width="2"/>
      <g><path d="M-1 82 l7 -15 l7 15z" fill="#738650" stroke="#5e4131" stroke-width="1.8" stroke-linejoin="round"/><path d="M1 74 l5 -10 l5 10z" fill="#869a5e" stroke="#5e4131" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 66 l3 -5 l3 4" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><rect x="4.8" y="82" width="2.6" height="4" fill="#a16854"/></g>
      <g><path d="M90 84 l7 -15 l7 15z" fill="#738650" stroke="#5e4131" stroke-width="1.8" stroke-linejoin="round"/><path d="M92 76 l5 -10 l5 10z" fill="#869a5e" stroke="#5e4131" stroke-width="1.8" stroke-linejoin="round"/><path d="M94 68 l3 -5 l3 4" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><rect x="95.8" y="84" width="2.6" height="4" fill="#a16854"/></g>`,
    front: `<path d="M-12 96 C-2 88 10 90 18 94 C26 88 38 90 46 96 C54 91 66 90 74 95 C82 89 96 89 112 98 C108 110 84 112 50 112 C16 112 -8 110 -12 96z" fill="#fff" stroke="#9fc0e2" stroke-width="2"/>
      <path d="M-4 98 C4 94 12 95 18 98 M30 98 C36 95 42 96 46 99 M62 98 C68 95 76 95 82 98" stroke="#dcebf8" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="26" cy="104" r="1.2" fill="#bcd6ee"/><circle cx="70" cy="106" r="1.2" fill="#bcd6ee"/><circle cx="52" cy="104" r="1" fill="#bcd6ee"/>
      <circle cx="50" cy="46" r="64" fill="none" stroke="#5e4131" stroke-width="2.4"/><circle cx="50" cy="46" r="61.4" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>
      <path d="M4 22 q8 -24 34 -34" stroke="#fff" stroke-width="5.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M-2 40 q0 -6 2 -10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M102 70 q-4 14 -16 22" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>
      <g class="dk-snow"><g transform="translate(14 8)"><path d="M0 -3 V3 M-2.61 -1.50 L2.61 1.50 M-2.61 1.50 L2.61 -1.50" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(84 -2)"><path d="M0 -2.6 V2.6 M-2.26 -1.30 L2.26 1.30 M-2.26 1.30 L2.26 -1.30" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(28 -14)"><path d="M0 -2.2 V2.2 M-1.91 -1.10 L1.91 1.10 M-1.91 1.10 L1.91 -1.10" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(98 28)"><path d="M0 -2.8 V2.8 M-2.44 -1.40 L2.44 1.40 M-2.44 1.40 L2.44 -1.40" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(66 -12)"><path d="M0 -2.4 V2.4 M-2.09 -1.20 L2.09 1.20 M-2.09 1.20 L2.09 -1.20" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(0 52)"><path d="M0 -2.2 V2.2 M-1.91 -1.10 L1.91 1.10 M-1.91 1.10 L1.91 -1.10" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g><circle cx="40" cy="-6" r="1.4" fill="#fff"/><circle cx="92" cy="52" r="1.4" fill="#fff"/><circle cx="6" cy="30" r="1.2" fill="#fff"/></g>
      <path d="M-4 104 q54 16 108 0 l8 16 q-62 18 -124 0z" fill="#c0504d" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-1 108 q51 14 102 0" stroke="#e98a84" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M-9 114 q59 17 118 0 l2 5 q-61 18 -122 0z" fill="#e8c15a" stroke="#5e4131" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-14 120 q64 18 128 0 l3 8 q-67 19 -134 0z" fill="#8f3a38" stroke="#5e4131" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="38" y="111" width="24" height="9" rx="2" fill="#fff3c4" stroke="#5e4131" stroke-width="1.6"/><path d="M50 112.6 l1.1 2.2 l2.4 .3 l-1.8 1.6 l.5 2.4 l-2.2 -1.2 l-2.2 1.2 l.5 -2.4 l-1.8 -1.6 l2.4 -.3z" fill="#e8c15a"/>` },
  nerd: { front: `<g>
      <path d="M6 40 L-6 37" stroke="#2f2a3f" stroke-width="4.6" stroke-linecap="round"/><path d="M94 40 L106 37" stroke="#2f2a3f" stroke-width="4.6" stroke-linecap="round"/>
      ${[[6, 44], [56, 94]].map(([a, b]) => `<path d="M${a + 9} 32 H${b - 9} q9 0 9 9 v8 q0 12 -12 12 H${a + 12} q-12 0 -12 -12 v-8 q0 -9 9 -9z" fill="rgba(214,230,255,.28)" stroke="#2f2a3f" stroke-width="5" stroke-linejoin="round"/>
        <path d="M${a + 9} 35.2 H${b - 9} q6 0 6 6" fill="none" stroke="#6d6494" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M${a + 8} 52 l9 -14 M${a + 14} 54 l6 -9" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>`).join("")}
      <path d="M44 41 q6 -5 12 0" fill="none" stroke="#2f2a3f" stroke-width="4.6" stroke-linecap="round"/>
      <rect x="45" y="35.6" width="10" height="9" rx="1.6" fill="#f7f3ea" stroke="#5e4131" stroke-width="1.5" transform="rotate(-6 50 40)"/><path d="M47.4 37 v6.4 M50 36.8 v6.4 M52.6 36.6 v6.4" stroke="#d9cfae" stroke-width=".9" transform="rotate(-6 50 40)"/>
      <rect x="2.6" y="35.6" width="5" height="6" rx="1.4" fill="#6d6494" stroke="#2f2a3f" stroke-width="1.2"/><circle cx="5.1" cy="38.6" r=".9" fill="#d9cfae"/>
      <rect x="92.4" y="35.6" width="5" height="6" rx="1.4" fill="#6d6494" stroke="#2f2a3f" stroke-width="1.2"/><circle cx="94.9" cy="38.6" r=".9" fill="#d9cfae"/>
      <ellipse cx="42" cy="55" rx="1.8" ry="2.6" fill="rgba(255,255,255,.6)" stroke="#2f2a3f" stroke-width="1"/><ellipse cx="58" cy="55" rx="1.8" ry="2.6" fill="rgba(255,255,255,.6)" stroke="#2f2a3f" stroke-width="1"/>
    </g>` }
};
// ---------- Premium-Deko (animiert) ----------
(function () {
  const pol = (r, deg) => { const a = (deg * Math.PI) / 180; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
  const um = (n, f) => Array.from({ length: n }, (_, i) => f((i * 360) / n, i)).join("");
  const dreh = (s, rueck) => `<animateTransform attributeName="transform" type="rotate" from="${rueck ? 360 : 0} 50 50" to="${rueck ? 0 : 360} 50 50" dur="${s}s" repeatCount="indefinite"/>`;
  const stern = (x, y, s, d) => `<path class="dk-twink" style="animation-delay:${d || 0}s" d="M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="#fff"/>`;
  AV_DECO.feuerring = {
    back: `<circle cx="50" cy="50" r="60" fill="#ff6a00" opacity=".35" class="dk-puls"/>`,
    front: um(16, (a, i) => { const [x, y] = pol(48, a); return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(a + 90).toFixed(1)})"><g class="dk-flamme" style="animation-delay:${(-i * 0.13).toFixed(2)}s"><path d="M-6 2 Q-8 -9 0 -${18 + (i % 3) * 4} Q8 -9 6 2 Z" fill="#ff5a1f" stroke="#7a1d00" stroke-width="1.4" stroke-linejoin="round"/><path d="M-3 1 Q-4 -6 0 -${10 + (i % 3) * 2} Q4 -6 3 1 Z" fill="#ffd600"/></g></g>`; })
  };
  AV_DECO.blitzkranz = {
    back: `<circle cx="50" cy="50" r="58" fill="#4f7bff" opacity=".3" class="dk-puls"/>`,
    front: `<g><circle cx="50" cy="50" r="51" fill="none" stroke="#bfe0ff" stroke-width="1.6" stroke-dasharray="3 7">${dreh(3)}</circle></g>` +
      um(7, (a, i) => { const [x, y] = pol(50, a); return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(a + 90).toFixed(1)})"><path class="dk-zap" style="animation-delay:${(i * 0.23).toFixed(2)}s" d="M0 2 L-4 -8 L1 -9 L-3 -20 L6 -6 L1 -5 L4 2 Z" fill="#fff36b" stroke="#1a1f4a" stroke-width="1.4" stroke-linejoin="round"/></g>`; })
  };
  AV_DECO.galaxie = {
    back: `<g transform="rotate(-22 50 50)"><ellipse cx="50" cy="50" rx="68" ry="20" fill="none" stroke="#c39bff" stroke-width="1.6" opacity=".7"/><circle r="6" fill="#ffb84d" stroke="#1f2937" stroke-width="1.6"><animateMotion dur="5s" repeatCount="indefinite" path="M-18 50 a68 20 0 1 0 136 0 a68 20 0 1 0 -136 0"/></circle><circle r="3.6" fill="#7fd3ff" stroke="#1f2937" stroke-width="1.4"><animateMotion dur="5s" begin="-2.5s" repeatCount="indefinite" path="M-18 50 a68 20 0 1 0 136 0 a68 20 0 1 0 -136 0"/></circle></g>`,
    front: stern(-6, 8, 4, 0) + stern(104, 20, 3, 0.7) + stern(96, 96, 3.6, 1.3) + stern(2, 92, 2.6, 0.4) + stern(50, -14, 3.2, 1)
  };
  AV_DECO.orbit = {
    front: [[-25, 0], [35, -2], [90, -4]].map(([w, b]) => `<g transform="rotate(${w} 50 50)"><ellipse cx="50" cy="50" rx="64" ry="18" fill="none" stroke="#9fb8de" stroke-width="1.2" stroke-dasharray="2 4"/><g><animateMotion dur="${6 + (w % 3)}s" begin="${b}s" repeatCount="indefinite" path="M-14 50 a64 18 0 1 1 128 0 a64 18 0 1 1 -128 0"/><g transform="rotate(${-w})"><rect x="-11" y="-6.5" width="22" height="13" rx="6.5" fill="#fff" stroke="#1f2937" stroke-width="1.5"/><text x="0" y="0.5" font-size="8" font-weight="900" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" fill="#c0392b">${window.NUR_HANDY ? "★" : "C=O"}</text></g></g></g>`).join("")
  };
  AV_DECO.portal = {
    back: `<circle cx="50" cy="50" r="58" fill="none" stroke="#c45bff" stroke-width="10" opacity=".25" class="dk-puls"/>`,
    front: ""
  };
  AV_DECO.mertzfan = {
    front: `<g class="dk-wob"><g transform="translate(50 -6)"><circle r="16" fill="#f0c8ab" stroke="#1f2937" stroke-width="2"/><path d="M-16 -2 q0 -16 16 -16 q16 0 16 16 q-4 -6 -16 -6 q-12 0 -16 6z" fill="#9a7a58" opacity=".6"/><path d="M-14 4 q2 14 14 14 q12 0 14 -14 q-4 5 -14 5 q-10 0 -14 -5z" fill="#9b6a48" opacity=".7"/><circle cx="-5.5" cy="-1" r="1.8" fill="#2c3e5c"/><circle cx="5.5" cy="-1" r="1.8" fill="#2c3e5c"/><path d="M-4 7 q4 3 8 0" stroke="#1f2937" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>
      <g class="dk-card"><g transform="translate(96 74) rotate(-15)"><rect x="-6" y="-2" width="14" height="16" rx="5" fill="#f0c8ab" stroke="#1f2937" stroke-width="1.8"/><path d="M-4 -1 q-2 -10 2 -12 q4 -1 4 4 v8" fill="#f0c8ab" stroke="#1f2937" stroke-width="1.8" stroke-linejoin="round"/></g></g>`
  };
  AV_DECO.krone = {
    back: `<circle cx="50" cy="50" r="64" fill="url(#kronGlow)" class="dk-puls"/><defs><radialGradient id="kronGlow"><stop offset=".55" stop-color="#ffd54a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd54a" stop-opacity="0"/></radialGradient></defs>`,
    front: `<g class="dk-wob"><path d="M22 4 l4 -26 l12 14 l12 -22 l12 22 l12 -14 l4 26 q-28 -6 -56 0z" fill="#ffd54a" stroke="#7a5512" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 -2 q26 -5 52 0" stroke="#fff3c4" stroke-width="1.6" fill="none"/><circle cx="50" cy="-3" r="4" fill="#e5383b" stroke="#7a5512" stroke-width="1.4"/><circle cx="34" cy="-1" r="2.6" fill="#3d8bff" stroke="#7a5512" stroke-width="1.2"/><circle cx="66" cy="-1" r="2.6" fill="#2fbf6b" stroke="#7a5512" stroke-width="1.2"/><circle cx="26" cy="-22" r="2.4" fill="#fff3c4"/><circle cx="50" cy="-30" r="2.4" fill="#fff3c4"/><circle cx="74" cy="-22" r="2.4" fill="#fff3c4"/></g>` + stern(-4, 30, 4.4, 0) + stern(104, 40, 3.6, 0.8) + stern(98, 98, 4, 1.4) + stern(4, 96, 3, 0.5)
  };
})();
// ---------- Rahmen als saubere SVG-Ringe (Profilbild = Kreis 0..100, Rand zwischen r 41.5 und 50) ----------
let AV_UID = 0;
const AV_INK = "#1f2937";
function avRing(id) {
  const u = "r" + ++AV_UID, C = 50, R = 44.5, W = 11;
  const pol = (r, deg) => { const a = (deg * Math.PI) / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const arc = (r, a0, a1) => { const [x0, y0] = pol(r, a0), [x1, y1] = pol(r, a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  const edge = (w) => `<circle cx="50" cy="50" r="50" fill="none" stroke="${AV_INK}" stroke-width="${w || 1.7}"/><circle cx="50" cy="50" r="39" fill="none" stroke="${AV_INK}" stroke-width="${w || 1.7}"/>`;
  const shine = (op) => `<path d="${arc(47, 200, 258)}" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${op || 0.75}"/><path d="${arc(47, 266, 274)}" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${op || 0.75}"/>`;
  const band = (paint) => `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${paint}" stroke-width="${W}"/>`;
  const star = (x, y, s) => `<path d="M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="#fff"/>`;
  const metal = (stops, line) => `<defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>
      <linearGradient id="${u}b" x1="1" y1="1" x2="0" y2="0">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient></defs>
    ${band(`url(#${u})`)}<circle cx="50" cy="50" r="${R}" fill="none" stroke="url(#${u}b)" stroke-width="4" opacity=".5"/>
    <circle cx="50" cy="50" r="48.3" fill="none" stroke="${line}" stroke-width="1.1" opacity=".55"/><circle cx="50" cy="50" r="40.6" fill="none" stroke="#fff" stroke-width="1.1" opacity=".65"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="${line}" stroke-width=".6" opacity=".35"/>`;
  switch (id) {
    case "portal": {
      const F = ["#ff3b3b", "#ff9f1c", "#ffe14d", "#2fd56b", "#25c6f4", "#5b6bff", "#c45bff", "#ff5ab4"];
      return `<g>${F.map((c, i) => `<path d="${arc(R, i * 45, i * 45 + 46)}" stroke="${c}" stroke-width="${W}" fill="none"/>`).join("")}<animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="3s" repeatCount="indefinite"/></g><circle cx="50" cy="50" r="41" fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"/>${edge()}${shine(0.8)}`;
    }
    case "orbit": return `${band("#2f5d9e")}<circle cx="50" cy="50" r="${R}" fill="none" stroke="#c9d9f0" stroke-width="1" stroke-dasharray="1.5 3"/>${edge()}${shine(0.6)}`;
    case "feuerring": return metal(["#ffd600", "#ff9100", "#e5383b", "#7a1d00", "#ff5a1f", "#ffd600"], "#5a1400") + edge() + shine(0.6);
    case "blitzkranz": return `${band("#1a1f4a")}<circle cx="50" cy="50" r="${R}" fill="none" stroke="#7fb3ff" stroke-width="4.4" class="neon-tube dk-flacker"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#fff" stroke-width="1.3"/>${edge()}`;
    case "galaxie": return `<defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140a2e"/><stop offset=".5" stop-color="#6b2fd6"/><stop offset="1" stop-color="#25c6f4"/></linearGradient></defs>${band(`url(#${u})`)}${[20, 75, 130, 200, 250, 310].map((d, i) => { const [x, y] = pol(R + (i % 2 ? 2 : -2), d); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${i % 3 ? 0.9 : 1.4}" fill="#fff" class="dk-twink" style="animation-delay:${i * 0.3}s"/>`; }).join("")}${edge()}${shine(0.7)}`;
    case "mertzfan": return `${band("#111827")}<defs><path id="${u}t" d="M50 50 m-44.5 0 a44.5 44.5 0 1 1 89 0 a44.5 44.5 0 1 1 -89 0"/></defs><g><text font-size="7.4" font-weight="900" font-family="sans-serif" fill="#e07a2b" letter-spacing="1.2"><textPath href="#${u}t" dominant-baseline="central">MERTZ ★ FAN ★ MERTZ ★ FAN ★ MERTZ ★ FAN ★</textPath></text><animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="12s" repeatCount="indefinite"/></g>${edge()}`;
    case "krone": return metal(["#fff4c9", "#f3d77a", "#c99a3a", "#a8741d", "#e8c15a", "#fff0b0", "#b8862b"], "#7a5512") + `${[0, 60, 120, 180, 240, 300].map((d) => { const [x, y] = pol(R, d); return `<path d="M${x} ${y - 3.4} l2.6 3.4 l-2.6 3.4 l-2.6 -3.4z" fill="#bfe9ff" stroke="#3a6a8a" stroke-width=".8"/>`; }).join("")}` + edge() + shine(0.95);
    case "gold": return metal(["#fff4c9", "#f3d77a", "#c99a3a", "#a8741d", "#e8c15a", "#fff0b0", "#b8862b"], "#7a5512") + edge() + shine(0.9) + star(82, 14, 5) + star(90, 24, 2.6);
    case "silber": return metal(["#ffffff", "#e3e7ee", "#a9afba", "#7f8693", "#d5dae2", "#ffffff", "#8e95a1"], "#5b616c") + edge() + shine(0.95) + star(82, 14, 5) + star(90, 24, 2.6);
    case "glow": return `<defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe4e4"/><stop offset=".5" stop-color="#c9d9f0"/><stop offset="1" stop-color="#e29a9d"/></linearGradient></defs>${band(`url(#${u})`)}<circle cx="50" cy="50" r="41" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>${edge()}${shine()}`;
    case "neon": return `${band("#2b3550")}<circle cx="50" cy="50" r="${R}" fill="none" stroke="#8fa4ff" stroke-width="4.6" class="neon-tube"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#f2f5ff" stroke-width="1.5"/>${edge()}`;
    case "regenbogen": {
      const cols = ["#b39cf2", "#8fd3f4", "#b6e38c", "#f9d48a", "#9fbbe3"];
      return cols.map((c, i) => `<circle cx="50" cy="50" r="${(40.1 + i * 2.2).toFixed(2)}" fill="none" stroke="${c}" stroke-width="2.3"/>`).join("") + edge() + shine(0.6);
    }
    case "kette": {
      let links = "";
      const N = 20;
      for (let i = 0; i < N; i++) {
        const deg = (i * 360) / N, [x, y] = pol(R, deg), rot = deg + 90;
        links += i % 2 === 0
          ? `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})"><ellipse rx="8.2" ry="4.8" fill="none" stroke="${AV_INK}" stroke-width="4.4"/><ellipse rx="8.2" ry="4.8" fill="none" stroke="#b9b4ba" stroke-width="2.4"/><path d="M-6 -3 q4.4 -2.4 9 -1.4" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`
          : `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})"><rect x="-8" y="-2.2" width="16" height="4.4" rx="2.2" fill="#7e7880" stroke="${AV_INK}" stroke-width="1.5"/><path d="M-5.6 -.6 h10" stroke="#e7e3e8" stroke-width="1" stroke-linecap="round"/></g>`;
      }
      return `<circle cx="50" cy="50" r="${R}" fill="none" stroke="#6d676f" stroke-width="2"/>${links}`;
    }
    case "atom": {
      const e = [[30, 1], [-30, 1], [90, 0.92]].map(([r, k]) => { const [x, y] = [C + Math.cos((r * Math.PI) / 180) * 62 * k, C + Math.sin((r * Math.PI) / 180) * 62 * k]; return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4.6" fill="#c9d9f0" stroke="${AV_INK}" stroke-width="1.6"/><circle cx="${(x - 1.4).toFixed(2)}" cy="${(y - 1.4).toFixed(2)}" r="1.3" fill="#fff"/>`; }).join("");
      return `${band("#55647c")}<circle cx="50" cy="50" r="${R}" fill="none" stroke="#7d8ca5" stroke-width="3"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#a9b5cc" stroke-width=".8" stroke-dasharray="2 4"/>${edge()}${shine(0.5)}${e}`;
    }
    case "banane": return `${band("#f2d16b")}<path d="${arc(R, 150, 390)}" stroke="#fbe8a0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/><path d="${arc(42.2, 20, 160)}" stroke="#d9b146" stroke-width="1.4" fill="none"/><path d="${arc(R, 255, 285)}" stroke="#b8c86a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>${[60, 75, 200, 320, 345].map((d) => { const [x, y] = pol(R + 1.5, d); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".8" fill="#8a5a2b" opacity=".8"/>`; }).join("")}<circle cx="50" cy="50" r="47.6" fill="none" stroke="#e2b847" stroke-width="2.6"/><circle cx="50" cy="50" r="41" fill="none" stroke="#fff3c0" stroke-width="1.4"/>${[30, 110, 160, 230, 300].map((d) => { const [x, y] = pol(R, d); return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="1.6" ry="1.1" fill="#8a5a2b"/>`; }).join("")}${edge()}${shine()}`;
    case "karte": return `${band("#e05a4f")}<circle cx="50" cy="50" r="47.6" fill="none" stroke="#b8433a" stroke-width="2.6"/><circle cx="50" cy="50" r="41" fill="none" stroke="#f6a39b" stroke-width="1.2"/>${edge()}${shine(0.6)}`;
    case "engel": return `<defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe9"/><stop offset=".55" stop-color="#f3dfa0"/><stop offset="1" stop-color="#e2c472"/></linearGradient></defs>${band(`url(#${u})`)}${edge()}${shine(0.9)}`;
    case "kugel": return `${band("#eef5fc")}<path d="${arc(R, 150, 390)}" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#bcd6ee" stroke-width="4"/><circle cx="50" cy="50" r="41" fill="none" stroke="#fff" stroke-width="1.2"/>${edge()}${shine(1)}`;
    case "nerd": return `${band("#8d8bc2")}<path d="${arc(R, 0, 360 - 0.01)}" stroke="#7b79b4" stroke-width="1" stroke-dasharray="1.2 3" fill="none"/><circle cx="50" cy="50" r="47.6" fill="none" stroke="#6f6da6" stroke-width="2.4"/><circle cx="50" cy="50" r="41" fill="none" stroke="#c4c3ea" stroke-width="1.2"/>${edge()}${shine(0.6)}`;
    default: return `${band("#5b6678")}<circle cx="50" cy="50" r="47.6" fill="none" stroke="#6e5551" stroke-width="2.4"/><circle cx="50" cy="50" r="41" fill="none" stroke="#7d8aa0" stroke-width="1.2"/>${edge()}${shine(0.55)}`;
  }
}
// Atom-Bahnen liegen hinter dem Bild (wirken dadurch räumlich)
const AV_BACK = { atom: [30, -30, 90].map((r, i) => `<ellipse cx="50" cy="50" rx="${i === 2 ? 57 : 62}" ry="17" transform="rotate(${r} 50 50)" fill="none" stroke="#1f2937" stroke-width="3.6"/><ellipse cx="50" cy="50" rx="${i === 2 ? 57 : 62}" ry="17" transform="rotate(${r} 50 50)" fill="none" stroke="#a9b5cc" stroke-width="1.6"/>`).join("") };
const AV_FRAME_IDS = AV_FRAMES.map((f) => f.id);
const AV_COLORS = AV_FRAMES.map((f) => f.color); // (für ältere Stellen)
const AV_KEY = "mertzlab-profil";

function frameOf(id) { return AV_FRAMES.find((f) => f.id === id) || AV_FRAMES[AV_FRAMES.length - 1]; }
function loadProfile() {
  try { const p = JSON.parse(localStorage.getItem(AV_KEY) || "null"); return p && p.name ? cleanProfile(p) : null; } catch (e) { return null; }
}
function saveProfile(p) {
  try { localStorage.setItem(AV_KEY, JSON.stringify(p)); } catch (e) {}
}
function cleanProfile(p) {
  const name = String((p && p.name) || "").trim().slice(0, 20);
  const frame = AV_FRAME_IDS.includes(p && p.frame) ? p.frame : "schlicht";
  const photo = p && typeof p.photo === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo) && p.photo.length < 90000 ? p.photo : null;
  const known = typeof PETS !== "undefined" ? PETS.map((x) => x.id) : null;
  let pet = (p && p.pet) || "hoppel";
  if (known ? !known.includes(pet) : !/^[a-z]{2,12}$/.test(pet)) pet = "hoppel";
  return { name, frame, color: frameOf(frame).color, photo, pet };
}
function initials(name) {
  return (String(name || "").trim().split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase()) || "?";
}
function avatarHTML(p, size) {
  const c = cleanProfile(p || {});
  const inner = c.photo ? `<img src="${c.photo}" alt="">` : esc(initials(c.name));
  const d = AV_DECO[c.frame];
  const svg = (s, cls) => `<span class="${cls}"><svg viewBox="-35 -35 170 170" aria-hidden="true">${s}</svg></span>`;
  const back = (AV_BACK[c.frame] || "") + (d && d.back ? d.back : "");
  return `<span class="av f-${c.frame}" style="--avs:${size || "2.4em"}">${back ? svg(back, "dkb") : ""}<span class="in">${inner}</span>${svg(avRing(c.frame) + (d && d.front ? d.front : ""), "dk")}</span>`;
}

// Foto verkleinern und quadratisch zuschneiden
function photoToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const S = 160, c = document.createElement("canvas");
      c.width = S; c.height = S;
      const s = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, S, S);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Bild konnte nicht geladen werden")); };
    img.src = url;
  });
}

// Editor: el = Container, opts = { title, button, error, onDone(profile), onBack, backLabel, kicker }
function avatarEditor(el, opts) {
  let p = Object.assign({ name: "", frame: "schlicht", photo: null, pet: "hoppel" }, loadProfile() || {});
  if (!avHat(p.frame)) p.frame = "schlicht";
  el.innerHTML = `
    <div class="aved">
      <div class="aved-top">
        <div id="avPrev"></div>
        <div><div class="kicker">${esc(opts.kicker || "Dein Avatar")}</div><h2 class="aved-title">${esc(opts.title || "Avatar bearbeiten")}</h2></div>
      </div>
      <label class="lbl" for="avName">Name</label>
      <input class="field" id="avName" maxlength="20" placeholder="z. B. Radikal Rudi" value="${esc(p.name)}" autocomplete="off">
      <label class="lbl">Rahmen</label>
      <div class="frames">${AV_FRAMES.map((f) => `<button type="button" class="fr ${f.shop ? "premium" : ""} ${avHat(f.id) ? "" : "zu"}" data-f="${f.id}" aria-label="${esc(f.label)}${avHat(f.id) ? "" : ` – gesperrt, ${f.shop} Elektronen im Mertz-Store`}">
        ${avatarHTML({ name: p.name || "?", frame: f.id, photo: p.photo }, "2.3rem")}<small>${esc(f.label)}</small>${avHat(f.id) ? "" : `<em class="fr-lock">🔒 ${f.shop} e⁻</em>`}</button>`).join("")}</div>
      <p class="fr-hinweis" hidden>Diesen Rahmen gibt es im <b>Mertz-Store</b> auf dem Handy (unten rechts).</p>
      ${typeof PETS !== "undefined" ? `<label class="lbl">Dein Begleiter</label>
      <div class="pets">${PETS.map((x) => `<button type="button" class="pt" data-p="${x.id}">${petEl(x.id, "idle")}<small>${esc(x.label)}</small></button>`).join("")}</div>` : ""}
      <label class="lbl">Foto</label>
      <div class="photo-row">
        <label class="btn ghost small" for="avFile">Foto wählen</label>
        <input type="file" id="avFile" accept="image/*" hidden>
        <button type="button" class="btn ghost small" id="avDel">Entfernen</button>
      </div>
      ${opts.error ? `<div class="err">${esc(opts.error)}</div>` : ""}
      <div class="err" id="avErr" hidden></div>
      <button class="btn" id="avDone" style="width:100%;margin-top:1.2rem">${esc(opts.button || "Speichern")}</button>
      ${opts.onBack ? `<button class="btn ghost" id="avBack" style="width:100%;margin-top:.6rem">${esc(opts.backLabel || "Zurück")}</button>` : ""}
    </div>`;
  const prev = el.querySelector("#avPrev"), name = el.querySelector("#avName"), err = el.querySelector("#avErr");
  const paint = () => {
    prev.innerHTML = avatarHTML(p, "5.5rem");
    el.querySelectorAll(".fr").forEach((b) => {
      b.classList.toggle("on", b.dataset.f === p.frame);
      b.querySelector(".in").innerHTML = p.photo ? `<img src="${p.photo}" alt="">` : esc(initials(p.name));
    });
    el.querySelector("#avDel").disabled = !p.photo;
    el.querySelectorAll(".pt").forEach((b) => b.classList.toggle("on", b.dataset.p === p.pet));
  };
  name.addEventListener("input", () => { p.name = name.value; paint(); });
  el.querySelectorAll(".fr").forEach((b) => (b.onclick = () => { if (!avHat(b.dataset.f)) { el.querySelector(".fr-hinweis").hidden = false; return; } p.frame = b.dataset.f; paint(); }));
  el.querySelector("#avFile").onchange = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try { p.photo = await photoToDataUrl(f); err.hidden = true; } catch (x) { err.textContent = x.message; err.hidden = false; }
    paint();
  };
  el.querySelector("#avDel").onclick = () => { p.photo = null; paint(); };
  const done = () => {
    p.name = name.value.trim();
    if (!p.name) { err.textContent = "Gib dir einen Namen."; err.hidden = false; name.focus(); return; }
    const c = cleanProfile(p);
    saveProfile(c);
    opts.onDone(c);
  };
  el.querySelector("#avDone").onclick = done;
  name.addEventListener("keydown", (e) => { if (e.key === "Enter") done(); });
  if (opts.onBack) el.querySelector("#avBack").onclick = opts.onBack;
  paint();
}
