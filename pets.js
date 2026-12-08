// Eigene Chemie-Pets: einheitliches Gesicht + einheitliche Animationen (idle, freuen, traurig).
(function () {
  const INK = "#29201b";
  // gemeinsames Gesicht (Augen blinzeln, drei Münder je nach Stimmung, Bäckchen, Träne)
  const face = (cx, cy, s) => `
    <g class="pet-face" transform="translate(${cx} ${cy}) scale(${s || 1})">
      <g class="blink"><ellipse cx="-9" cy="0" rx="3.6" ry="4.4" fill="${INK}"/><ellipse cx="9" cy="0" rx="3.6" ry="4.4" fill="${INK}"/>
        <circle cx="-8" cy="-1.6" r="1.3" fill="#fff"/><circle cx="10" cy="-1.6" r="1.3" fill="#fff"/></g>
      <g class="joy-eyes"><path d="M-13 1 q4 -6 8 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M5 1 q4 -6 8 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <ellipse cx="-15" cy="7" rx="4.2" ry="2.6" fill="#f2a7b0" opacity=".85"/><ellipse cx="15" cy="7" rx="4.2" ry="2.6" fill="#f2a7b0" opacity=".85"/>
      <path class="m-neutral" d="M-4 7 q4 4 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path class="m-happy" d="M-6 6 q6 9 12 0 z" fill="${INK}"/>
      <path class="m-sad" d="M-4 10 q4 -4 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path class="tear" d="M13 3 q3 5 0 7 q-3 -2 0 -7z" fill="#8fc4ef"/>
    </g>`;
  const BODY = {
    kolbi: `<g class="pet-body">
        <path d="M40 8 h20 v6 h-3 v16 l20 34 q7 13 -7 18 h-40 q-14 -5 -7 -18 l20 -34 v-16 h-3z" fill="#fbeeee" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M30 60 h40 l7 10 q4 9 -6 12 h-42 q-10 -3 -6 -12z" fill="#eeb6b7"/>
        <circle class="bub b1" cx="44" cy="74" r="2.4" fill="#fff"/><circle class="bub b2" cx="55" cy="77" r="1.8" fill="#fff"/><circle class="bub b3" cx="50" cy="70" r="1.4" fill="#fff"/>
      </g>${face(50, 52, 0.9)}`,
    atomi: `<g class="pet-body">
        <g class="orbit"><ellipse cx="50" cy="56" rx="44" ry="15" fill="none" stroke="${INK}" stroke-width="2.2" opacity=".55"/>
          <circle cx="94" cy="56" r="5" fill="#eeb6b7" stroke="${INK}" stroke-width="2"/></g>
        <circle cx="50" cy="56" r="30" fill="#9fb0cc" stroke="${INK}" stroke-width="3.2"/>
        <circle cx="40" cy="44" r="7" fill="#fff" opacity=".35"/>
      </g>${face(50, 58)}`,
    flammi: `<g class="pet-body flick">
        <path d="M50 6 q10 18 22 30 q14 16 6 36 q-8 18 -28 18 q-20 0 -28 -18 q-8 -20 6 -36 q10 -11 14 -22 q4 8 2 16 q4 -10 6 -24z" fill="#f9d48a" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M50 46 q10 10 10 22 q0 14 -10 14 q-10 0 -10 -14 q0 -12 10 -22z" fill="#f6b48f" opacity=".75"/>
      </g>${face(50, 62)}`,
    tropfi: `<g class="pet-body">
        <path d="M50 8 q26 34 26 54 q0 26 -26 26 q-26 0 -26 -26 q0 -20 26 -54z" fill="#bcd3f2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M36 50 q-2 12 6 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>${face(50, 62)}`,
    molli: `<g class="pet-body">
        <line x1="22" y1="34" x2="40" y2="52" stroke="${INK}" stroke-width="3.2"/><line x1="78" y1="34" x2="60" y2="52" stroke="${INK}" stroke-width="3.2"/>
        <circle cx="20" cy="30" r="10" fill="#fbeeee" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="30" r="10" fill="#fbeeee" stroke="${INK}" stroke-width="3"/>
        <circle cx="50" cy="62" r="27" fill="#c9a09d" stroke="${INK}" stroke-width="3.2"/>
      </g>${face(50, 63)}`
  };
  window.PETS = [
    { id: "keins", label: "Kein Pet" },
    { id: "kolbi", label: "Kolbi" },
    { id: "atomi", label: "Atomi" },
    { id: "flammi", label: "Flämmi" },
    { id: "tropfi", label: "Tröpfi" },
    { id: "molli", label: "Molli" }
  ];
  window.petSVG = (id) => (BODY[id] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${BODY[id]}</svg>` : "");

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
