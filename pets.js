// Eigene Pets im Kawaii-Stil (Hase, Hamster, Bär, Pinguin, Schaf) mit Chemie-Accessoires.
// Einheitliches Gesicht + einheitliche Animationen (idle, freuen, traurig).
(function () {
  const INK = "#29201b";
  // gemeinsames Gesicht im Kawaii-Stil (Knopfaugen blinzeln, drei Münder je nach Stimmung, Bäckchen, Träne)
  const face = (cy, nose) => `
    <g class="pet-face" transform="translate(50 ${cy})">
      <g class="blink"><ellipse cx="-12" cy="0" rx="3.3" ry="4.6" fill="${INK}"/><ellipse cx="12" cy="0" rx="3.3" ry="4.6" fill="${INK}"/></g>
      <g class="joy-eyes"><path d="M-16 1.5 q4 -6 8 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path d="M8 1.5 q4 -6 8 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>
      <ellipse cx="-19" cy="8" rx="4.6" ry="2.8" fill="#f3a6b4" opacity=".9"/><ellipse cx="19" cy="8" rx="4.6" ry="2.8" fill="#f3a6b4" opacity=".9"/>
      ${nose || `<ellipse cx="0" cy="4.5" rx="2.6" ry="2" fill="#c97b6f" stroke="${INK}" stroke-width="1.4"/>`}
      <path class="m-neutral" d="M-3 9 q3 2.6 6 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path class="m-happy" d="M-4.5 8.5 q4.5 7 9 0 z" fill="${INK}"/>
      <path class="m-sad" d="M-3 11 q3 -3 6 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path class="tear" d="M16 3 q3 5 0 7 q-3 -2 0 -7z" fill="#8fc4ef"/>
    </g>`;
  const S = `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"`;
  // kleiner Körper mit Outfit, Ärmchen und Füßchen (bei allen gleich)
  const body = (fur, shirt, extra) => `
    <ellipse cx="38" cy="95" rx="8" ry="4.5" fill="${fur}" ${S}/><ellipse cx="62" cy="95" rx="8" ry="4.5" fill="${fur}" ${S}/>
    <ellipse cx="28" cy="80" rx="6" ry="8" fill="${fur}" ${S} transform="rotate(25 28 80)"/><ellipse cx="72" cy="80" rx="6" ry="8" fill="${fur}" ${S} transform="rotate(-25 72 80)"/>
    <path d="M33 70 h34 q3 0 3 6 v12 q0 6 -6 6 h-28 q-6 0 -6 -6 v-12 q0 -6 3 -6z" fill="${shirt}" ${S}/>${extra || ""}`;
  const head = (fill) => `<ellipse cx="50" cy="45" rx="36" ry="28" fill="${fill}" ${S}/>`;
  const BODY = {
    hoppel: `<g class="pet-body">
        <ellipse cx="37" cy="14" rx="7.5" ry="18" fill="#fffaf8" ${S} transform="rotate(-8 37 14)"/><ellipse cx="37" cy="15" rx="3.2" ry="11" fill="#f3b8c4" transform="rotate(-8 37 15)"/>
        <ellipse cx="63" cy="14" rx="7.5" ry="18" fill="#fffaf8" ${S} transform="rotate(8 63 14)"/><ellipse cx="63" cy="15" rx="3.2" ry="11" fill="#f3b8c4" transform="rotate(8 63 15)"/>
        ${body("#fffaf8", "#eeb6b7")}${head("#fffaf8")}
        <rect x="27" y="22" width="46" height="5" rx="2.5" fill="#55647c"/>
        <circle cx="40" cy="24" r="6.5" fill="#d9e6f5" ${S}/><circle cx="60" cy="24" r="6.5" fill="#d9e6f5" ${S}/>
      </g>${face(48)}`,
    kruemel: `<g class="pet-body">
        <circle cx="22" cy="24" r="8" fill="#f2c695" ${S}/><circle cx="22" cy="24" r="3.6" fill="#f3b8c4"/>
        <circle cx="78" cy="24" r="8" fill="#f2c695" ${S}/><circle cx="78" cy="24" r="3.6" fill="#f3b8c4"/>
        ${body("#f2c695", "#9fb0cc", `<path d="M47 75 h6 v5 l6 10 q1 3 -2 3 h-14 q-3 0 -2 -3 l6 -10z" fill="#fff" ${S.replace("3.4", "2.2")}/><path d="M44 88 h12 l2 3 q0 2 -2 2 h-12 q-2 0 -2 -2z" fill="#eeb6b7"/>`)}
        ${head("#f2c695")}<ellipse cx="50" cy="55" rx="20" ry="14" fill="#fff6ea"/>
      </g>${face(48)}`,
    brummi: `<g class="pet-body">
        <circle cx="20" cy="22" r="10" fill="#c99b78" ${S}/><circle cx="20" cy="22" r="4.6" fill="#e8c3a6"/>
        <circle cx="80" cy="22" r="10" fill="#c99b78" ${S}/><circle cx="80" cy="22" r="4.6" fill="#e8c3a6"/>
        ${body("#c99b78", "#ffffff", `<path d="M50 70 l-7 9 M50 70 l7 9" stroke="${INK}" stroke-width="2.4" fill="none"/><circle cx="50" cy="84" r="1.6" fill="${INK}"/><circle cx="50" cy="90" r="1.6" fill="${INK}"/>`)}
        ${head("#c99b78")}<ellipse cx="50" cy="55" rx="14" ry="10" fill="#f1dcc8"/>
      </g>${face(46, `<ellipse cx="0" cy="5" rx="3.4" ry="2.4" fill="${INK}"/>`)}`,
    flocke: `<g class="pet-body">
        ${body("#f3a65e", "#475469", `<path d="M43 71 l7 4 l7 -4 l0 7 l-7 -3 l-7 3z" fill="#eeb6b7" ${S.replace("3.4", "2")}/>`)}
        ${head("#55647c")}<path d="M24 50 q0 -18 18 -16 q8 2 8 8 q0 -6 8 -8 q18 -2 18 16 q0 18 -26 19 q-26 -1 -26 -19z" fill="#fffaf8"/>
      </g>${face(48, `<path d="M-4 4 h8 l-4 5z" fill="#f3a65e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`)}`,
    woelkchen: `<g class="pet-body">
        <ellipse cx="17" cy="40" rx="8" ry="5" fill="#d9c7bf" ${S} transform="rotate(-25 17 40)"/><ellipse cx="83" cy="40" rx="8" ry="5" fill="#d9c7bf" ${S} transform="rotate(25 83 40)"/>
        ${body("#d9c7bf", "#c9a09d")}
        <path d="M22 40 q-6 -14 8 -18 q4 -12 16 -8 q6 -8 14 0 q12 -4 15 8 q14 4 9 18 q8 12 -4 20 q-2 12 -16 10 q-6 6 -14 2 q-8 4 -14 -2 q-14 2 -16 -10 q-12 -8 2 -20z" fill="#fffaf8" ${S}/>
        <ellipse cx="50" cy="50" rx="22" ry="17" fill="#f4e7e2"/>
      </g>${face(50)}`
  };
  window.PETS = [
    { id: "keins", label: "Kein Pet" },
    { id: "hoppel", label: "Hoppel" },
    { id: "kruemel", label: "Krümel" },
    { id: "brummi", label: "Brummi" },
    { id: "flocke", label: "Flocke" },
    { id: "woelkchen", label: "Wölkchen" }
  ];
  window.petSVG = (id) => (BODY[id] ? `<svg viewBox="0 0 100 104" aria-hidden="true">${BODY[id]}</svg>` : "");

  const SAY_OK = ["Super!", "Yay! 🎉", "Richtig!", "Stark!", "Weiter so!"];
  const SAY_NO = ["Oh nein …", "Nicht schlimm!", "Knapp daneben", "Nächstes Mal!", "Hmm …"];
  // Reaktion: el = .pet-Element, ok = true/false
  window.petReact = function (el, ok, quiet) {
    if (!el) return;
    el.classList.remove("happy", "sad");
    void el.offsetWidth;
    el.classList.add(ok ? "happy" : "sad");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("happy", "sad"), ok ? 1900 : 2600);
    if (!quiet) {
      const say = el.querySelector(".pet-say");
      if (say) {
        const list = ok ? SAY_OK : SAY_NO;
        say.textContent = list[Math.floor(Math.random() * list.length)];
        say.classList.remove("show"); void say.offsetWidth; say.classList.add("show");
      }
    }
    if (ok) for (let i = 0; i < 6; i++) {
      const h = document.createElement("span");
      h.className = "pet-fx";
      h.textContent = ["❤", "✦", "❤", "✧"][i % 4];
      h.style.setProperty("--dx", (Math.random() * 2 - 1) * 3 + "rem");
      h.style.setProperty("--dy", -(2.5 + Math.random() * 2.5) + "rem");
      h.style.animationDelay = i * 60 + "ms";
      el.appendChild(h);
      setTimeout(() => h.remove(), 1300);
    }
  };
})();
