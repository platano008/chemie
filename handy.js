// Das Handy unten rechts: zehn Apps zum Üben.
//   Oxidr     – Swipe-App: Du bist ein Aldehyd oder Keton und suchst den Alkohol, aus dem du entstehst
//   Molgramm  – Chats mit Molekülen (CHATS: m = Nachrichten [wer?, Text], a = Antworten [Text, Reaktion bei falsch]; ohne Reaktion = richtig)
//   TikStoff  – kurze Clips mit Fragen (tikstoff.js)
//   C-Bahn    – Laufspiel mit Fragetoren (cbahn.js)
//   Katapult  – Kürbis-Katapult mit Fragen (katapult.js)
//   Atom-Slot – Spielautomat: Molekül ziehen und einordnen (slot.js)
//   Molekül-Ninja – Strukturformeln durchschneiden (ninja.js)
//   Roulette – europäisches Roulette mit Mertz-Null (roulette.js)
//   Mertz-Store – Skins für Herr Mertz kaufen (store.js)
//   e⁻Cash    – Konto für die Elektronen und eine erfundene Börse (cash.js)
//   Tresor    – Zahlencodes knacken (TRESORE)
(function () {
  // ---------- Inhalte ----------
  const ALK = {
    "Methanol": { t: 65, zu: "Methanal", bio: "Klein und allein. Hab nur ein C." },
    "Ethanol": { t: 78, zu: "Ethanal", bio: "Kennst du von Partys. Suche was mit 2 C." },
    "Propan-1-ol": { t: 97, zu: "Propanal", bio: "Sitze gern ganz am Rand." },
    "Propan-2-ol": { t: 82, zu: "Propanon", bio: "Stehe gern im Mittelpunkt." },
    "Butan-1-ol": { t: 118, zu: "Butanal", bio: "Lange Kette, klares Ende." },
    "Butan-2-ol": { t: 100, zu: "Butanon", bio: "Nicht ganz am Rand, nicht ganz in der Mitte." },
    "Pentan-3-ol": { t: 116, zu: "Pentan-3-on", bio: "Links wie rechts: total symmetrisch." },
    "2-Methylpropan-2-ol": { t: 82, zu: null, bio: "Es ist kompliziert. Ich geb kein H ab." }
  };
  const TERT = "2-Methylpropan-2-ol";
  const DATES = {
    Aldehyd: [["Ethanal", "Ethanol", ["Methanol", "Propan-1-ol"]], ["Propanal", "Propan-1-ol", ["Propan-2-ol", TERT, "Ethanol"]], ["Butanal", "Butan-1-ol", ["Butan-2-ol", "Propan-1-ol", TERT]]],
    Keton: [["Propanon", "Propan-2-ol", ["Propan-1-ol", TERT, "Ethanol"]], ["Butanon", "Butan-2-ol", ["Butan-1-ol", "Propan-2-ol", TERT]], ["Pentan-3-on", "Pentan-3-ol", ["Butan-2-ol", TERT, "Propan-1-ol"]]]
  };
  const CHATS = [
    { id: "gruppe", n: "Die Carbonyl-Gruppe", av: "C=O", sub: "Propan, Propanal, Propanon, Propan-1-ol", c: [
      { m: [["Propan", "Ich bin bei 20 °C schon Gas 😎"], ["Propan-1-ol", "Ich bleib bis 97 °C flüssig."], ["Propanal", "Kann uns das mal wer erklären?"]], a: [["Propan-1-ol hat H-Brücken, Propan nur Van-der-Waals-Kräfte."], ["Propan ist viel größer.", ["Propan", "Frechheit! Wir haben alle 3 C."]], ["Propan-1-ol hat eine C=O-Gruppe.", ["Propan-1-ol", "Nö, ich hab eine OH-Gruppe."]]] },
      { m: [["Propanon", "Und was ist mit uns beiden? Wir haben eine C=O."]], a: [["Bei euch wirken H-Brücken.", ["Propanal", "Dafür fehlt uns ein H am O."]], ["Dipol-Dipol-Kräfte, ihr liegt dazwischen."], ["Bei euch wirkt gar nichts.", ["Propanon", "Dann wären wir ja auch Gas. Wir sind polar!"]]] },
      { m: [["Propanal", "Also, wer verdampft von uns als Letztes?"]], a: [["Propanon", ["Propanon", "Ich bin schon bei 56 °C weg."]], ["Propanal", ["Propanal", "Ich bin schon bei 49 °C weg."]], ["Propan-1-ol"]] }
    ], e: [["Propan", "Okay, ich verzieh mich. Buchstäblich 💨"]] },
    { id: "decanal", n: "Decanal", av: "C₁₀", sub: "Aldehyd", story: "Lieg mal wieder oben auf dem Wasser. Schön hier, aber einsam.", c: [
      { m: [["", "Hey, alle chillen im Wasser und ich lieg immer nur oben drauf 😩"], ["", "Was stimmt nicht mit mir?"]], a: [["Deine lange Kette ist unpolar."], ["Du hast keine C=O-Gruppe.", "Hab ich wohl! Ich ende doch auf -al."], ["Du bist zu kalt.", "Hä? Was hat das mit dem Wasser zu tun?"]] },
      { m: [["", "Autsch. Aber Propanon hat doch auch eine Kette?"]], a: [["Propanon ist ein Alkohol.", "Quatsch, Propanon endet auf -on."], ["Ja, aber nur mit 3 C."], ["Propanon ist unpolar.", "Mit einer C=O? Die ist doch polar!"]] },
      { m: [["", "Und wie hält sich Propanon am Wasser fest?"]], a: [["Sein δ+ am C zieht das H vom Wasser an.", "Plus und plus? Die stoßen sich doch ab."], ["Gar nicht, es geht unter.", "Nee, es mischt sich doch."], ["Sein O (δ−) zieht das H (δ+) vom Wasser an."]] }
    ], e: [["", "Eine H-Brücke also! Danke, jetzt versteh ich mich endlich 🙌"]] },
    { id: "propanon", n: "Propanon", av: "C₃", sub: "Keton", story: "Kleinstes Keton der Welt. Kleiner geht nicht.", c: [
      { m: [["", "Jemand hat mich gerade Propanal genannt 🙄"], ["", "Woran sieht man, dass ich ein Keton bin?"]], a: [["Deine C=O sitzt am Kettenende.", "Nee, das wäre Propanal."], ["Deine C=O sitzt zwischen zwei C-Atomen."], ["Du hast eine OH-Gruppe.", "Dann wäre ich ja ein Alkohol!"]] },
      { m: [["", "Danke! Und wer war ich vor der Oxidation?"]], a: [["Propan-1-ol, ein primärer Alkohol.", "Daraus wird Propanal."], ["Ethanol, ein primärer Alkohol.", "Das hat nur 2 C, ich hab 3."], ["Propan-2-ol, ein sekundärer Alkohol."]] },
      { m: [["", "Und warum gibt es kein kleineres Keton als mich?"]], a: [["Links und rechts vom C=O muss ein C sitzen."], ["Doch, Ethanon!", "Ethanon wäre in Wahrheit Ethanal."], ["Kleinere Ketone verdampfen sofort.", "Daran liegt es nicht. Denk an meinen Aufbau."]] }
    ], e: [["", "Genau. Klein, aber Keton 💅"]] },
    { id: "ethanal", n: "Ethanal", av: "C₂", sub: "Aldehyd", story: "Alle feiern Ethanol. Und am nächsten Morgen bin ich schuld.", c: [
      { m: [["", "Sorry wegen dem Kater 😬"], ["", "Weißt du, wie ich in den Körper komme?"]], a: [["Du steckst im Traubenzucker.", "Nee, das ist Glucose."], ["Du entstehst beim Abbau von Alkohol."], ["Du bist im Nagellackentferner.", "Das ist Propanon."]] },
      { m: [["", "Im Labor kann man mich auch machen. Was brauchst du dafür?"]], a: [["Ethanol und heißes Kupferoxid"], ["Propan-2-ol und heißes Kupferoxid", "Daraus wird Propanon, nicht ich."], ["Ethanol und kaltes Wasser", "Dann mischt sich nur alles."]] },
      { m: [["", "Und welche Oxidationszahl hat mein C der Aldehydgruppe danach?"]], a: [["−I", "Das war vorher, im Ethanol."], ["+II", "Das wäre das C in einem Keton."], ["+I"]] }
    ], e: [["", "Stark! Trink trotzdem genug Wasser 💧"]] },
    { id: "tert", n: "Tertiärer Alkohol", mol: "2-Methylpropan-2-ol", av: "OH", sub: "reagiert nicht", story: "Kupferoxid lässt mich einfach in Ruhe. Immer.", c: [
      { m: [["", "Alle werden oxidiert, nur ich nicht 😭"], ["", "Was mach ich falsch?"]], a: [["Du hast keine OH-Gruppe.", "Doch, sogar eine sehr schöne."], ["Das Kupferoxid war nicht heiß genug.", "Doch, war es. Trotzdem nichts."], ["Nichts! Am C mit der OH-Gruppe fehlt dir ein H."]] },
      { m: [["", "Stimmt. Wie viele C hängen denn an diesem C?"]], a: [["Eins", "Dann wäre ich primär."], ["Drei"], ["Zwei", "Dann wäre ich sekundär."]] },
      { m: [["", "Und was wäre ich geworden, wenn ich sekundär wäre?"]], a: [["Ein Keton"], ["Ein Aldehyd", "Das werden nur primäre Alkohole."], ["Ein Alkan", "Nee, da kommt doch eine C=O rein."]] }
    ], e: [["", "Dann bleib ich halt, wie ich bin. Auch gut 😌"]] },
    { id: "cu", n: "Cu²⁺", av: "Cu", sub: "nimmt gern Elektronen", story: "Gerade 2 Elektronen bekommen. Fühl mich wie neu.", c: [
      { m: [["", "Yo, ich hab gerade 2 Elektronen bekommen ⚡"], ["", "Von welcher Bindung waren die?"]], a: [["Von der O–H-Bindung", "Die wird zur zweiten Bindung der C=O."], ["Von der C–H-Bindung"], ["Vom O²⁻", "Dessen Elektronen landen im Wasser."]] },
      { m: [["", "Und wie ändert sich meine Oxidationszahl?"]], a: [["Von 0 zu +II", "Andersrum! Ich hab ja Elektronen bekommen."], ["Gar nicht", "Doch, schau mal auf meine Ladung."], ["Von +II zu 0"]] },
      { m: [["", "Wie heißt das, was mit mir passiert?"]], a: [["Reduktion"], ["Oxidation", "Das passiert dem C."], ["Verdampfung", "Bro, ich bin ein Metall."]] }
    ], e: [["", "Reduziert und stolz drauf. Nenn mich ab jetzt Cu 😎"]] },
    { id: "methanon", n: "Methanon", av: "?", sub: "keine Beiträge", c: [
      { m: [["", "Warum findet mich niemand? Bin ich blockiert?"]], a: [["Dich gibt es nicht. Du wärst Methanal."], ["Du heißt eigentlich Aceton.", "Aceton ist Propanon."], ["Du bist nur sehr selten.", "Wie selten? Ich hab noch nie ein anderes Methanon getroffen."]] },
      { m: [["", "Aber ich hab doch eine C=O!"]], a: [["Nein, du hast eine OH-Gruppe.", "Dann würde ich auf -ol enden."], ["Ja, aber daneben sitzen nur H-Atome."], ["Die zählt nicht, weil sie polar ist.", "Jede C=O ist polar."]] },
      { m: [["", "Wie viele C bräuchte ich denn für ein Keton?"]], a: [["Mindestens 2", "Dann wäre ich Ethanal."], ["Mindestens 5", "Es geht schon früher."], ["Mindestens 3"]] }
    ], e: [["", "Okay. Dann lösch ich mal meinen Account 👋"]], weg: "Gelöschter Account" }
  ];
  const TRESORE = [
    { t: "Zähl die C-Atome!", r: [["Ethanal", 0, 2], ["Propanon", 0, 3], ["Butanal", 0, 4]], min: 0, max: 9 },
    { t: "Wie ist das gebaut?", r: [["H am C der Aldehydgruppe", 0, 1], ["C neben der C=O im Keton", 0, 2], ["freie Elektronenpaare am O", 0, 2]], min: 0, max: 9 },
    { t: "Oxidationszahlen vor der Reaktion", r: [["C mit OH, primär", 1, -1], ["C mit OH, sekundär", 1, 0], ["Cu im Kupferoxid", 0, 2]], min: -3, max: 3, rom: 1 },
    { t: "Oxidationszahlen nach der Reaktion", r: [["C im Aldehyd", 0, 1], ["C im Keton", 0, 2], ["Cu", 2, 0]], min: -3, max: 3, rom: 1 }
  ];

  // ---------- Grundgerüst ----------
  const KEY = "mertzlab-handy", CALM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
  const S = Object.assign({ chat: {}, tresor: 0, dates: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const shake = (el) => { el.classList.remove("g-shake"); void el.offsetWidth; el.classList.add("g-shake"); };
  const chatOf = (c) => S.chat[c.id] || (S.chat[c.id] = { log: [], i: 0, neu: true });
  const unread = () => CHATS.filter((c) => !(S.chat[c.id] && !S.chat[c.id].neu)).length;

  const IC = {
    oxidr: `<svg viewBox="0 0 60 60"><path d="M30 47 C14 36 11 28 11 22 A9.5 9.5 0 0 1 30 18 A9.5 9.5 0 0 1 49 22 C49 28 46 36 30 47Z" fill="#fff"/><path d="M20 27.5 H40 M20 33 H40" stroke="#c0392b" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    mol: `<svg viewBox="0 0 60 60"><path d="M30 12 L46 21 V39 L30 48 L14 39 V21Z" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><path d="M23 27 H37 M23 34 H32" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
    tresor: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="15" fill="none" stroke="#111827" stroke-width="4.5"/><path d="M30 8 V22 M30 38 V52 M8 30 H22 M38 30 H52" stroke="#111827" stroke-width="4.5" stroke-linecap="round"/><circle cx="30" cy="30" r="4" fill="#111827"/></svg>`,
    tik: `<svg viewBox="0 0 60 60"><path d="M30 8 C40 22 47 30 47 39 A17 17 0 0 1 13 39 C13 30 20 22 30 8Z" fill="#fff"/><path d="M25 30 V46 L39 38Z" fill="#111827" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    bahn: `<svg viewBox="0 0 60 60"><path d="M19 52 L27 40 M41 52 L33 40" stroke="#111827" stroke-width="4.5" stroke-linecap="round"/><rect x="15" y="10" width="30" height="32" rx="8" fill="#fff" stroke="#111827" stroke-width="3.5"/><rect x="20" y="16" width="20" height="11" rx="2.5" fill="#2f5d9e"/><circle cx="22" cy="34.5" r="3" fill="#e9c46a" stroke="#111827" stroke-width="2"/><circle cx="38" cy="34.5" r="3" fill="#e9c46a" stroke="#111827" stroke-width="2"/></svg>`,
    kat: `<svg viewBox="0 0 60 60"><path d="M30 17 q-2 -8 5 -10" fill="none" stroke="#2e7d4f" stroke-width="4" stroke-linecap="round"/><ellipse cx="30" cy="34" rx="19" ry="15" fill="#e07a2b" stroke="#111827" stroke-width="3.5"/><path d="M23 20 q-6 14 0 28 M37 20 q6 14 0 28" fill="none" stroke="#b55a17" stroke-width="2.5"/><path d="M21 31 l4 -4 l3 5z M39 31 l-4 -4 l-3 5z M23 39 q7 6 14 0" fill="#111827" stroke="#111827" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    // Symbole für den Startbildschirm: Farben wie bei den echten Apps, Zeichen eigene
    molApp: `<svg viewBox="0 0 60 60"><path d="M30 10 L47.3 20 V40 L30 50 L12.7 40 V20Z" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><circle cx="30" cy="30" r="9" fill="none" stroke="#fff" stroke-width="4.2"/><circle cx="41" cy="18.5" r="2.8" fill="#fff"/></svg>`,
    tikApp: `<svg viewBox="0 0 60 60">${[["#25f4ee", -2.4, -2], ["#fe2c55", 2.4, 2], ["#fff", 0, 0]].map(([f, x, y]) => `<g transform="translate(${x} ${y})"><path d="M24 10 H36 M26 10 V24 L14 46 Q12 51 18 51 H42 Q48 51 46 46 L34 24 V10Z" fill="${f}"/><path d="M19 41 H41" stroke="#111827" stroke-width="3" stroke-linecap="round" opacity="${f === "#fff" ? 1 : 0}"/></g>`).join("")}</svg>`,
    slot: `<svg viewBox="0 0 60 60"><rect x="9" y="12" width="36" height="38" rx="7" fill="#ffd54a" stroke="#111827" stroke-width="3.5"/><rect x="14" y="20" width="26" height="16" rx="3" fill="#fff" stroke="#111827" stroke-width="3"/><path d="M23 20 V36 M31 20 V36" stroke="#111827" stroke-width="2.5"/><text x="18.6" y="32" font-size="9" font-family="Archivo Black,sans-serif" fill="#c0392b" text-anchor="middle">C</text><text x="27" y="32" font-size="9" font-family="Archivo Black,sans-serif" fill="#c0392b" text-anchor="middle">=</text><text x="35.4" y="32" font-size="9" font-family="Archivo Black,sans-serif" fill="#c0392b" text-anchor="middle">O</text><path d="M49 34 V18" stroke="#111827" stroke-width="3.5" stroke-linecap="round"/><circle cx="49" cy="15" r="4.5" fill="#e5383b" stroke="#111827" stroke-width="3"/></svg>`,
    ninja: `<svg viewBox="0 0 60 60"><g transform="rotate(-35 30 30)"><path d="M28 12 L14 20 L14 38 L28 46z" transform="translate(-3 0)" fill="#2fbf6b" stroke="#f8fafc" stroke-width="3" stroke-linejoin="round"/><path d="M32 12 L46 20 L46 38 L32 46z" transform="translate(3 0)" fill="#9b6bff" stroke="#f8fafc" stroke-width="3" stroke-linejoin="round"/><path d="M30 4 V56" stroke="#ff4d5e" stroke-width="4" stroke-linecap="round"/><path d="M30 4 V56" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></g></svg>`,
    poker: `<svg viewBox="0 0 60 60"><rect x="12" y="14" width="22" height="32" rx="4" fill="#fff" stroke="#111827" stroke-width="2.5" transform="rotate(-12 23 30)"/><rect x="26" y="12" width="22" height="32" rx="4" fill="#fff" stroke="#111827" stroke-width="2.5" transform="rotate(10 37 28)"/><text x="37" y="34" text-anchor="middle" font-size="16" fill="#dc2626" transform="rotate(10 37 28)">♥</text><text x="21" y="34" text-anchor="middle" font-size="14" fill="#111827" transform="rotate(-12 23 30)">♠</text><circle cx="46" cy="47" r="7" fill="#facc15" stroke="#111827" stroke-width="2"/></svg>`,
    schwarz: `<svg viewBox="0 0 60 60"><path d="M14 26 q16 -16 32 0 v14 q-16 10 -32 0z" fill="#111" stroke="#a3e635" stroke-width="2.5"/><circle cx="24" cy="30" r="3" fill="#a3e635"/><circle cx="36" cy="30" r="3" fill="#a3e635"/><path d="M18 18 q12 -10 24 0" stroke="#a3e635" stroke-width="2.5" fill="none"/></svg>`,
    online: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="17" fill="none" stroke="#fff" stroke-width="4"/><path d="M13 30 H47 M30 13 q-11 17 0 34 M30 13 q11 17 0 34" stroke="#fff" stroke-width="3" fill="none"/><circle cx="46" cy="15" r="7" fill="#22c55e" stroke="#111827" stroke-width="2.5"/></svg>`,
    appstore: `<svg viewBox="0 0 60 60"><path d="M22 44 L34 16 M38 44 L26 16 M16 36 H44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`,
    immo: `<svg viewBox="0 0 60 60"><path d="M8 50 V30 L22 20 L36 30 V50Z" fill="#fff" stroke="#111827" stroke-width="3" stroke-linejoin="round"/><rect x="36" y="14" width="16" height="36" fill="#ffd54a" stroke="#111827" stroke-width="3"/><rect x="18" y="38" width="8" height="12" fill="#ff5f6d" stroke="#111827" stroke-width="2.5"/><path d="M40 20 h8 M40 27 h8 M40 34 h8 M40 41 h8" stroke="#111827" stroke-width="2.5"/><path d="M4 50 H56" stroke="#111827" stroke-width="3" stroke-linecap="round"/></svg>`,
    mining: `<svg viewBox="0 0 60 60"><circle cx="34" cy="34" r="16" fill="#ffd54a" stroke="#111827" stroke-width="3"/><text x="34" y="40.5" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="17" fill="#111827">M</text><path d="M8 14 q12 -8 24 2" stroke="#e5e7eb" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 14 q12 -8 24 2" stroke="#111827" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M19 9 L30 44" stroke="#8b5a2b" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    bank: `<svg viewBox="0 0 60 60"><path d="M30 10 L50 21 H10Z" fill="#fff" stroke="#111827" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="24" width="6" height="16" rx="1.5" fill="#fff" stroke="#111827" stroke-width="2.5"/><rect x="27" y="24" width="6" height="16" rx="1.5" fill="#fff" stroke="#111827" stroke-width="2.5"/><rect x="40" y="24" width="6" height="16" rx="1.5" fill="#fff" stroke="#111827" stroke-width="2.5"/><rect x="9" y="42" width="42" height="7" rx="2" fill="#ffd54a" stroke="#111827" stroke-width="3"/></svg>`,
    roulette: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="21" fill="#6b3f1d" stroke="#111827" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path d="M30 30 L${30 + 18 * Math.sin((i * 30 - 15) * Math.PI / 180)} ${30 - 18 * Math.cos((i * 30 - 15) * Math.PI / 180)} A18 18 0 0 1 ${30 + 18 * Math.sin((i * 30 + 15) * Math.PI / 180)} ${30 - 18 * Math.cos((i * 30 + 15) * Math.PI / 180)}Z" fill="${i === 0 ? "#1f9a52" : i % 2 ? "#d6283d" : "#1b1f2b"}"/>`).join("")}<circle cx="30" cy="30" r="9" fill="#d9b45a" stroke="#111827" stroke-width="2.5"/><circle cx="41" cy="17" r="4" fill="#fff" stroke="#111827" stroke-width="2"/></svg>`,
    store: `<svg viewBox="0 0 60 60"><path d="M15 22 h30 l-2.6 26 h-24.8z" fill="#fff" stroke="#111827" stroke-width="3" stroke-linejoin="round"/><path d="M23 24 v-5 a7 7 0 0 1 14 0 v5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><text x="30" y="43" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="15" fill="#ff5a1f">M</text></svg>`,
    cash: `<svg viewBox="0 0 60 60"><text x="30" y="40" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="30" fill="#fff">e</text><text x="44" y="24" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="16" fill="#fff">−</text></svg>`,
    back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };
  const btn = document.createElement("button");
  btn.className = "hy-btn"; btn.type = "button"; btn.setAttribute("aria-label", "Handy öffnen");
  btn.innerHTML = `<svg viewBox="0 0 40 60" aria-hidden="true"><rect x="3" y="3" width="34" height="54" rx="8" fill="#111827"/><rect x="7" y="9" width="26" height="39" rx="3" fill="#c9d9f0"/><rect x="10" y="13" width="8.5" height="8.5" rx="2.4" fill="#c0392b"/><rect x="21.5" y="13" width="8.5" height="8.5" rx="2.4" fill="#2f5d9e"/><rect x="10" y="25" width="8.5" height="8.5" rx="2.4" fill="#e9c46a"/><rect x="15" y="51" width="10" height="2.6" rx="1.3" fill="#fff"/></svg>`;
  const SOLO = !!window.NUR_HANDY; // handy.html: das Handy ist das ganze Spiel
  if (!SOLO) document.body.appendChild(btn);
  const box = document.createElement("div");
  box.className = "hy"; box.hidden = true;
  box.innerHTML = `<div class="hy-case"><div class="hy-aura" aria-hidden="true"></div><div class="hy-phone" role="dialog" aria-modal="true" aria-label="Handy"><div class="hy-status"><span></span><em class="hy-geld" aria-label="Elektronen"></em><button type="button" class="hy-x">Weglegen</button></div><div class="hy-screen"></div><button type="button" class="hy-home" aria-label="Zum Startbildschirm"><i></i></button></div></div>`;
  document.body.appendChild(box);
  const scr = box.querySelector(".hy-screen"), phone = box.querySelector(".hy-phone"), $ = (s) => scr.querySelector(s), $$ = (s) => [...scr.querySelectorAll(s)];
  let visit = 0; // jede neue Ansicht zählt hoch, alte Zeitgeber laufen dann ins Leere
  const later = (ms, f) => { const v = visit; setTimeout(() => v === visit && !box.hidden && f(), CALM() ? Math.min(ms, 80) : ms); };
  const view = (cls, html) => { visit++; phone.className = "hy-phone v-" + cls; scr.innerHTML = html; scr.scrollTop = 0; };
  const clock = () => (box.querySelector(".hy-status span").textContent = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
  const geld = () => (box.querySelector(".hy-geld").textContent = (window.Wallet ? Wallet.e() : 0) + " e⁻");
  addEventListener("elektronen", geld);
  // Hintergrund und Hülle aus dem Mertz-Store (store.js / Deko)
  const deko = () => {
    if (!window.Deko) return;
    const w = Deko.an("wand"), r = Deko.item("rahmen", Deko.an("rahmen")), c = box.querySelector(".hy-case");
    box.style.setProperty("--wand", Deko.item("wand", w).bg); box.classList.toggle("eigene-wand", w !== "std");
    c.className = "hy-case" + (r.id === "std" ? "" : " mit-huelle huelle-" + r.id + (r.anim ? " anim-" + r.anim : "")); c.style.background = r.id === "std" ? "" : r.bg;
  };
  addEventListener("deko", deko); deko();
  // Leuchten hinter dem Handy bei großen Gewinnen (Slot, Boxen): HandyFX.aura(farbe, ms, stark)
  let auraT = 0;
  window.HandyFX = {
    aura(farbe, ms, stark) {
      const a = box.querySelector(".hy-aura"); a.style.setProperty("--aura", farbe);
      a.classList.remove("an", "stark"); void a.offsetWidth; a.classList.add("an"); if (stark) a.classList.add("stark");
      clearTimeout(auraT); auraT = setTimeout(() => a.classList.remove("an", "stark"), ms || 2500);
    }
  };
  function open() { clock(); geld(); box.hidden = false; document.body.classList.add("hy-on"); home(); phone.querySelector(".hy-x").focus({ preventScroll: true }); }
  function close() { if (SOLO) return home(); visit++; box.hidden = true; document.body.classList.remove("hy-on"); btn.focus({ preventScroll: true }); }
  btn.onclick = open;
  box.onclick = (e) => { if (e.target === box) close(); };
  box.querySelector(".hy-x").onclick = close;
  box.querySelector(".hy-home").onclick = () => (phone.classList.contains("v-home") ? close() : home());
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });

  // App „Mertz-Handy“ (nur im Mertzlab): führt zum eigenen Handy-Spiel ohne Chemie. Kontostand bleibt gleich (gleiche Seite).
  IC.portal = `<svg viewBox="0 0 60 60"><defs><linearGradient id="pg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset=".5" stop-color="#a259ff"/><stop offset="1" stop-color="#25c6f4"/></linearGradient></defs>
    <rect x="17" y="7" width="26" height="46" rx="7" fill="#111827" stroke="#fff" stroke-width="2.5"/><rect x="20" y="12" width="20" height="34" rx="3" fill="url(#pg1)"/>
    <rect x="22.5" y="15" width="6" height="6" rx="1.8" fill="#ffd54a"/><rect x="31.5" y="15" width="6" height="6" rx="1.8" fill="#2fbf6b"/><rect x="22.5" y="24" width="6" height="6" rx="1.8" fill="#fff"/><rect x="31.5" y="24" width="6" height="6" rx="1.8" fill="#ff8a1f"/>
    <text x="30" y="42" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="7" fill="#fff">$$$</text><rect x="26" y="48.5" width="8" height="1.8" rx=".9" fill="#fff"/>
    <path d="M9 18l3 3M51 18l-3 3M8 40l4-1M52 40l-4-1" stroke="#ffd54a" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  function portal() {
    const ziel = (typeof ARTEFAKT !== "undefined" && ARTEFAKT) ? "handy.html?von=mertzlab" : "handy/?von=mertzlab";
    const b = scr.querySelector('[data-app="portal"] i');
    if (b && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const r = b.getBoundingClientRect(), f = document.createElement("div"); f.className = "hy-portal-flug";
      f.style.left = r.left + "px"; f.style.top = r.top + "px"; f.style.width = r.width + "px"; f.style.height = r.height + "px"; document.body.appendChild(f);
      f.animate([{ transform: "none", borderRadius: "16px" }, { transform: `translate(${innerWidth / 2 - r.left - r.width / 2}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(${Math.max(innerWidth, innerHeight) / r.width * 1.6})`, borderRadius: "0" }], { duration: 650, easing: "cubic-bezier(.6,0,.4,1)", fill: "forwards" });
      setTimeout(() => (location.href = ziel), 620);
    } else location.href = ziel;
  }
  // Mertz-Handy ohne Chemie: Symbole ohne Formeln
  if (SOLO) {
    IC.slot = IC.slot.replace(">C<", ">7<").replace(">=<", ">7<").replace(">O<", ">7<");
    IC.cash = `<svg viewBox="0 0 60 60"><text x="30" y="42" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="32" fill="#fff">$</text></svg>`;
    if (window.OBST) IC.ninja = OBST.apfel.replace("</svg>", `<path d="M14 100 L106 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`);
  }
  // Apps auf dem Startbildschirm. chemie: im Mertz-Handy ohne Chemie (handy.html) ausgeblendet; solo: anderer Name dort
  const APPS = [
    { id: "appstore", k: "app-appstore", ic: "appstore", n: "App Store" },
    { id: "portal", k: "app-portal", ic: "portal", n: "Mertz-Handy", chemie: 1 },
    { id: "oxidr", k: "app-ox", ic: "oxidr", n: "Oxidr", chemie: 1 }, { id: "mol", k: "app-mol", ic: "molApp", n: "Molgramm", chemie: 1 },
    { id: "tik", k: "app-tik", ic: "tikApp", n: "TikStoff", chemie: 1 }, { id: "tresor", k: "gold", ic: "tresor", n: "Tresor", chemie: 1 },
    { id: "schwarz", k: "app-schwarz", ic: "schwarz", n: "Black Market", geheim: 1 },
    { id: "online", k: "app-online", ic: "online", n: "Online", info: "Sieh, wer gerade spielt, und schau dir ihre Profile an." },
    { id: "slot", k: "app-slot", ic: "slot", n: "Atom-Slot", solo: "Mertz-Slot", info: "Drehen, gewinnen, Jackpot knacken." },
    { id: "ninja", k: "app-ninja", ic: "ninja", n: "Ninja", info: "Alles zerschneiden, nur keine Bomben." },
    { id: "bahn", k: "app-bahn", ic: "bahn", n: "C-Bahn", solo: "Mertz-Bahn", info: "Über die Gleise rennen und Münzen sammeln." },
    { id: "kat", k: "hellblau", ic: "kat", n: "Katapult", preis: 50, info: "Zielen, schießen, alles umwerfen." },
    { id: "store", k: "app-store", ic: "store", n: "Mertz-Store", preis: 100, info: "Skins für Herr Mertz, Hintergründe, Hüllen und Boxen." },
    { id: "bank", k: "app-bank", ic: "bank", n: "Bank", preis: 150, info: "Konto, Sparbuch mit Zinsen und Kredite." },
    { id: "roulette", k: "app-roulette", ic: "roulette", n: "Roulette", preis: 250, info: "Rot oder Schwarz? Setz auf deine Zahl." },
    { id: "poker", k: "app-poker", ic: "poker", n: "Poker", preis: 750, info: "Texas Hold'em gegen vier Gegner, vier Tische bis zur VIP-Lounge." },
    { id: "cash", k: "app-cash", ic: "cash", n: "e⁻Cash", solo: "MertzCash", preis: 500, info: "Aktien handeln wie ein Profi, mit Charts." },
    { id: "immo", k: "app-immo", ic: "immo", n: "Mertz-Immo", preis: 1500, info: "Eine ganze Stadt in 3D: Häuser kaufen, Miete kassieren." },
    { id: "mining", k: "app-mining", ic: "mining", n: "Mining", preis: 3000, info: "Rechner kaufen und MertzCoin schürfen." }
  ];
  const sichtbar = () => APPS.filter((a) => !SOLO || !a.chemie);
  const geladen = (a) => (a.geheim ? !!(window.Schwarz && Schwarz.sichtbar()) : !window.AppStore || AppStore.hat(a));
  let asFokus = null;

  function home() {
    const now = new Date(), u = unread();
    view("home", `<div class="hy-clock"><b>${now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</b><span>${now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}</span></div>
      <div class="hy-apps">${sichtbar().filter(geladen).map((a) => `<button data-app="${a.id}" class="${window.AppStore && AppStore.istNeu(a.id) ? "frisch" : ""}"><i class="${a.k}">${IC[a.ic]}</i>${window.AppStore && AppStore.istNeu(a.id) ? `<em class="neu">NEU</em>` : a.id === "portal" ? `<em class="neu">NEU</em>` : a.id === "online" && window.Online && Online.anzahl() ? `<em class="ol-zahl">${Online.anzahl()}</em>` : a.id === "mol" && u ? `<em>${u}</em>` : a.id === "bank" && window.Bank && Bank.ueberfaellig() ? "<em>!</em>" : ""}${SOLO && a.solo ? a.solo : a.n}</button>`).join("")}</div>`);
    const A = { portal: portal, oxidr: oxStart, mol: inbox, tik: () => { view("tik", ""); TikStoff.start(scr, S, save); }, tresor: () => safe(S.tresor), bahn: () => { view("cbahn", ""); CBahn.start(scr, S, save); }, kat: () => { view("kat", ""); Katapult.start(scr, S, save); }, slot: () => { view("slot", ""); AtomSlot.start(scr, S, save); }, cash: () => { view("cash", ""); ECash.start(scr); }, ninja: () => { view("ninja", ""); Ninja.start(scr, S, save); }, roulette: () => { view("roulette", ""); Roulette.start(scr, S, save); }, bank: () => { view("bank", ""); Bank.start(scr); }, immo: () => { view("immo", ""); Immo.start(scr); }, mining: () => { view("mining", ""); Mining.start(scr); }, store: () => { view("store", ""); MertzStore.start(scr, { zumSlot: () => A.slot() }); } };
    A.poker = () => { view("poker", ""); Poker.start(scr); };
    A.schwarz = () => { view("schwarz", ""); Schwarz.start(scr); };
    A.online = () => { view("online", ""); Online.start(scr); };
    A.appstore = () => { view("appstore", ""); const f = asFokus; asFokus = null;
      AppStore.start(scr, { apps: sichtbar().filter((a) => a.id !== "appstore" && !a.chemie && !a.geheim).map((a) => ({ id: a.id, name: SOLO && a.solo ? a.solo : a.n, info: a.info, preis: a.preis || 0, k: a.k, icon: IC[a.ic] })), fokus: f, oeffnen: (id) => { AppStore.gesehen(id); A[id](); } }); };
    $$("[data-app]").forEach((b) => (b.onclick = () => { if (window.AppStore) AppStore.gesehen(b.dataset.app); A[b.dataset.app](); }));
  }

  // ---------- Oxidr ----------
  const oxHead = (r) => `<header class="ox-head">${IC.oxidr}<b>oxidr</b>${r || ""}</header>`;
  function oxStart() {
    const c = (k, x) => `<button data-k="${k}">${STRUKTUR.svg(x)}<span>Ich bin ein <b>${k}</b></span>${S.dates[k] ? `<small>${S.dates[k]} von 3 beim ersten Wisch</small>` : ""}</button>`;
    view("ox", oxHead() + `<div class="ox-start"><h2>Wer bist du?</h2><p>Finde den Alkohol, aus dem du entstehst.</p>${c("Aldehyd", "Aldehydgruppe")}${c("Keton", "Ketogruppe")}</div>`);
    $$("[data-k]").forEach((b) => (b.onclick = () => round(b.dataset.k, 0, 0)));
  }
  function round(k, i, clean) {
    const [ich, ziel, andere] = DATES[k][i];
    let deck = mix(andere), miss = 0, busy = false;
    deck.splice(1 + Math.floor(Math.random() * deck.length), 0, ziel);
    view("ox", oxHead(`<span>${i + 1}/3</span>`) + `<div class="ox-me"><span>Du bist<b>${ich}</b></span>${STRUKTUR.svg(ich)}</div><div class="ox-deck"></div><p class="ox-note" role="status">Wer wird durch Oxidation zu dir?</p>
      <div class="ox-btns"><button data-v="0" aria-label="Nein, weiter"><svg viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button><button data-v="1" aria-label="Ja, das ist mein Alkohol"><svg viewBox="0 0 24 24"><path d="M12 20 C4 14.6 3 11 3 8.6 A4.6 4.6 0 0 1 12 7 A4.6 4.6 0 0 1 21 8.6 C21 11 20 14.6 12 20Z"/></svg></button></div>`);
    const D = $(".ox-deck"), say = (t, bad) => { const n = $(".ox-note"); n.textContent = t; n.classList.toggle("bad", !!bad); };
    const card = () => {
      const n = deck[0], A = ALK[n];
      D.innerHTML = `${deck.length > 1 ? "<i></i>" : ""}<article class="ox-card"><div class="pic">${STRUKTUR.svg(n)}</div><div class="txt"><h3>${n}, <span>${A.t} °C</span></h3><p>${A.bio}</p></div><em class="ja">Match?</em><em class="nein">Nope</em></article>`;
      const c = D.querySelector("article"); let sx = 0, on = false;
      const mv = (d) => { c.style.transform = `translateX(${d}px) rotate(${d / 16}deg)`; c.style.setProperty("--ja", Math.max(0, Math.min(1, d / 80))); c.style.setProperty("--nein", Math.max(0, Math.min(1, -d / 80))); };
      c.onpointerdown = (e) => { if (busy) return; on = true; sx = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = "none"; };
      c.onpointermove = (e) => on && mv(e.clientX - sx);
      c.onpointerup = c.onpointercancel = (e) => { if (!on) return; on = false; c.style.transition = ""; const d = e.clientX - sx; if (Math.abs(d) > 70 && e.type === "pointerup") go(d > 0 ? 1 : 0); else mv(0); };
    };
    const go = (v) => {
      if (busy) return; busy = true;
      const n = deck[0], A = ALK[n], c = D.querySelector("article"), s = v ? 1 : -1;
      c.style.setProperty(v ? "--ja" : "--nein", 1); c.style.transform = `translateX(${s * 125}%) rotate(${s * 22}deg)`;
      if (v && n === ziel) return later(350, () => match(k, i, clean + (miss ? 0 : 1), ich, n));
      deck.shift();
      if (v) { miss++; deck.push(n); say(A.zu ? `Kein Match: Aus ${n} wird ${A.zu}.` : `Kein Match: ${n} reagiert gar nicht.`, 1); }
      else if (n === ziel) { miss++; deck.push(n); say("Moment! Den solltest du dir nochmal ansehen.", 1); }
      else say(deck.length > 1 ? "Gut, weiter." : "Nur noch einer übrig …");
      later(350, () => { busy = false; card(); });
    };
    $$("[data-v]").forEach((b) => (b.onclick = () => go(+b.dataset.v)));
    card();
  }
  function match(k, i, clean, ich, alk) {
    const last = i === 2;
    if (last) { S.dates[k] = Math.max(S.dates[k] || 0, clean); save(); }
    view("match", `<div class="ox-match"><h2>Oxidiert!</h2><p>${alk} und du gehören zusammen.</p><div class="pair"><span>${STRUKTUR.svg(alk)}${alk}</span><span>${STRUKTUR.svg(ich)}${ich}</span><i aria-hidden="true">${IC.oxidr}</i></div>
      <p class="eq">${alk} + Kupferoxid → ${ich} + Kupfer + Wasser</p>${last ? `<p><b>${clean} von 3</b> beim ersten Wisch gefunden.</p>` : ""}<button class="hy-cta" data-n>${last ? "Fertig" : "Weiter swipen"}</button></div>`);
    $("[data-n]").onclick = () => (last ? oxStart() : round(k, i + 1, clean));
  }

  // ---------- Molgramm ----------
  const name = (c) => (c.weg && chatOf(c).done ? c.weg : c.n);
  const face = (c, ring) => `<span class="mg-av ${ring ? "ring" : ""}"><i>${c.weg && chatOf(c).done ? "" : c.av}</i></span>`;
  const lastOf = (c) => { const s = chatOf(c), l = s.log[s.log.length - 1]; return s.neu ? (c.c[0].m[0][0] ? c.c[0].m[0][0] + ": " : "") + c.c[0].m[0][1] : l ? (l[0] === "ich" ? "Du: " : "") + l[1] : ""; };
  function inbox() {
    view("mg", `<header class="mg-top"><b>Molgramm</b></header><div class="mg-stories">${CHATS.filter((c) => c.story).map((c) => `<button data-s="${c.id}">${face(c, !S["s-" + c.id])}<small>${c.n}</small></button>`).join("")}</div>
      <h2 class="mg-h">Nachrichten</h2><div class="mg-list">${CHATS.map((c) => { const s = chatOf(c); return `<button data-c="${c.id}" class="${s.neu ? "neu" : ""}">${face(c)}<span><b>${name(c)}</b><small>${esc(lastOf(c))}</small></span>${s.neu ? `<i class="dot" aria-label="ungelesen"></i>` : s.done ? `<i class="ok">✓</i>` : ""}</button>`; }).join("")}</div>`);
    $$("[data-c]").forEach((b) => (b.onclick = () => thread(CHATS.find((c) => c.id === b.dataset.c))));
    $$("[data-s]").forEach((b) => (b.onclick = () => story(b.dataset.s)));
  }
  function story(id) {
    const list = CHATS.filter((c) => c.story), k = list.findIndex((c) => c.id === id), c = list[k];
    S["s-" + id] = 1; save();
    view("story", `<button class="mg-story s${k % 3}"><u><i></i></u><span class="who">${face(c)}<b>${c.n}</b></span><strong>${c.story}</strong></button>`);
    const next = () => (list[k + 1] ? story(list[k + 1].id) : inbox());
    $(".mg-story").onclick = next;
    if (!CALM()) later(5200, next);
  }
  function thread(c) {
    const s = chatOf(c); let busy = false;
    view("chat", `<header class="mg-head"><button data-b aria-label="Zurück">${IC.back}</button>${face(c)}<span><b>${name(c)}</b><small>${c.sub}</small></span></header><div class="mg-msgs" role="log"></div><div class="mg-in"></div>`);
    $("[data-b]").onclick = inbox;
    const M = $(".mg-msgs"), I = $(".mg-in"), end = () => (M.scrollTop = M.scrollHeight);
    const bubble = ([who, t, herz], anim) => {
      const prev = M.lastElementChild, d = document.createElement("div");
      d.className = "mg-m" + (who === "ich" ? " ich" : "") + (anim ? " neu" : ""); d.dataset.w = who;
      const p = document.createElement("p"); p.textContent = t;
      if (who && who !== "ich" && !(prev && prev.dataset.w === who)) { const n = document.createElement("small"); n.textContent = who; d.appendChild(n); }
      d.appendChild(p); if (herz) d.insertAdjacentHTML("beforeend", `<em>❤️</em>`);
      M.appendChild(d); end(); return d;
    };
    if (!s.log.length) M.innerHTML = `<div class="mg-intro">${face(c, c.story)}<b>${c.n}</b><small>${c.sub}</small>${STRUKTUR.svg(c.mol || c.n)}</div>`;
    s.log.forEach((l) => bubble(l));
    const typing = (list, then) => {
      if (!list.length) return then && then();
      const [who, t] = list[0], d = bubble([who, ""], 1); d.classList.add("tippt"); d.querySelector("p").innerHTML = "<i></i><i></i><i></i>"; end();
      later(500 + Math.min(900, t.length * 16), () => { d.classList.remove("tippt"); d.querySelector("p").textContent = t; s.log.push([who, t]); save(); end(); later(260, () => typing(list.slice(1), then)); });
    };
    const ask = () => {
      const q = c.c[s.i], weg = s.weg || [];
      I.innerHTML = mix(q.a.filter((a) => !weg.includes(a[0]))).map((a) => `<button>${esc(a[0])}</button>`).join(""); end();
      [...I.children].forEach((b) => (b.onclick = () => {
        if (busy) return; busy = true; I.innerHTML = "";
        const a = q.a.find((x) => x[0] === b.textContent), ok = !a[1], d = bubble(["ich", a[0]], 1), l = ["ich", a[0], ok ? 1 : 0];
        s.log.push(l); save();
        if (!ok) { s.weg = weg.concat(a[0]); save(); return later(400, () => typing([Array.isArray(a[1]) ? a[1] : ["", a[1]]], () => { busy = false; ask(); })); }
        s.i++; s.weg = []; s.neuFrage = true; save();
        later(450, () => { d.insertAdjacentHTML("beforeend", `<em class="pop">❤️</em>`); end(); later(350, () => { busy = false; step(); }); });
      }));
    };
    const step = () => {
      if (s.i < c.c.length) return typing(c.c[s.i].m, () => { s.neuFrage = false; save(); ask(); });
      typing(c.e, finish);
    };
    const finish = () => {
      s.done = true; save();
      if (c.weg) { $(".mg-head b").textContent = c.weg; $(".mg-head .mg-av i").textContent = ""; }
      I.innerHTML = `<button class="re">Chat nochmal starten</button>`; end();
      I.firstChild.onclick = () => { S.chat[c.id] = { log: [], i: 0, neu: false, neuFrage: true }; save(); thread(c); };
    };
    const first = s.neu; s.neu = false; if (first) s.neuFrage = true; save();
    if (s.done) return finish();
    if (s.neuFrage) {
      // Nachrichten, die schon angekommen sind, nicht doppelt schicken
      const q = s.i < c.c.length ? c.c[s.i].m : c.e, tail = s.log.slice(-q.length).map((l) => l[1]);
      let k = 0; for (let n = q.length; n > 0; n--) if (q.slice(0, n).every((m, j) => tail[tail.length - n + j] === m[1])) { k = n; break; }
      return later(500, () => typing(q.slice(k), s.i < c.c.length ? () => { s.neuFrage = false; save(); ask(); } : finish));
    }
    ask();
  }

  // ---------- Tresor ----------
  const ROM = (n) => (n === 0 ? "0" : (n > 0 ? "+" : "−") + ["", "I", "II", "III"][Math.abs(n)]);
  function safe(i) {
    if (i >= TRESORE.length) {
      view("tre", `<div class="tr-all"><h2>Alle Tresore geknackt!</h2><div class="teacher-fig t-nod" aria-hidden="true">${window.Teacher ? Teacher.svg() : ""}</div><button class="hy-cta" data-n>Nochmal von vorn</button></div>`);
      $("[data-n]").onclick = () => { S.tresor = 0; save(); safe(0); }; return;
    }
    const T = TRESORE[i], v = T.r.map((r) => r[1]), f = T.rom ? ROM : String; let fin = false;
    view("tre", `<div class="tr-dots" aria-label="Tresor ${i + 1} von ${TRESORE.length}">${TRESORE.map((_, j) => `<i class="${j < i ? "ok" : j === i ? "on" : ""}"></i>`).join("")}</div><h2>${T.t}</h2>
      <div class="tr-safe"><div class="in" aria-hidden="true"><div class="teacher-fig t-idle">${window.Teacher ? Teacher.svg() : ""}</div></div><div class="door">
        <div class="dials">${T.r.map((r, j) => `<div><small>${r[0]}</small><button data-j="${j}" data-d="1" aria-label="${r[0]} höher">▲</button><b aria-live="polite">${f(r[1])}</b><button data-j="${j}" data-d="-1" aria-label="${r[0]} niedriger">▼</button></div>`).join("")}</div>
        <button class="wheel" data-ok aria-label="Tresor öffnen"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30"/><path d="M50 6 V94 M6 50 H94"/><circle cx="50" cy="50" r="11" class="nabe"/></svg></button></div></div>
      <p class="tr-note" role="status">Stell den Code ein und dreh am Rad.</p><button class="hy-cta" data-n hidden>${i + 1 < TRESORE.length ? "Nächster Tresor" : "Fertig"}</button>`);
    const N = $$(".dials b"), note = (t, bad) => { const n = $(".tr-note"); n.textContent = t; n.classList.toggle("bad", !!bad); };
    $$("[data-d]").forEach((b) => (b.onclick = () => { if (fin) return; const j = +b.dataset.j, o = v[j]; v[j] = Math.max(T.min, Math.min(T.max, o + +b.dataset.d)); N[j].textContent = f(v[j]); N[j].className = ""; void N[j].offsetWidth; if (o !== v[j]) N[j].className = b.dataset.d > 0 ? "up" : "dn"; }));
    $("[data-ok]").onclick = () => {
      if (fin) return;
      const ok = v.filter((x, j) => x === T.r[j][2]).length, w = $(".wheel svg");
      if (ok < 3) { if (!CALM()) w.animate([{ transform: "rotate(0)" }, { transform: "rotate(35deg)" }, { transform: "rotate(0)" }], 350); shake($(".tr-safe")); return note(ok ? `${ok} von 3 ${ok === 1 ? "stimmt" : "stimmen"} schon.` : "Klemmt! Noch keine Zahl stimmt.", 1); }
      fin = true; if (!CALM()) w.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 700, easing: "ease-in-out" });
      S.tresor = i + 1; save(); if (window.Wallet) Wallet.add(15, "Tresor geknackt");
      later(700, () => { $(".tr-safe").classList.add("open"); $(".in .teacher-fig").className = "teacher-fig t-nod"; note("Klick! Der Tresor ist offen."); $("[data-n]").hidden = false; });
    };
    $("[data-n]").onclick = () => safe(i + 1);
  }
  // eine App direkt öffnen (z. B. der kleine Atom-Slot oben links)
  function app(n) {
    open();
    const a = APPS.find((x) => x.id === n);
    if (a && !geladen(a)) { asFokus = n; n = "appstore"; } // noch nicht geladen: im App Store zeigen
    const b = scr.querySelector(`[data-app="${n}"]`); if (b) b.click();
  }
  window.Handy = { open, close, app, solo: SOLO };
  // Zahl der Online-Spieler auf dem Startbildschirm aktuell halten
  addEventListener("online", () => {
    const b = phone.classList.contains("v-home") && scr.querySelector('[data-app="online"]'); if (!b || !window.Online) return;
    let em = b.querySelector("em.ol-zahl"); const n = Online.anzahl();
    if (!n) { if (em) em.remove(); return; }
    if (!em) { em = document.createElement("em"); em.className = "ol-zahl"; b.appendChild(em); } em.textContent = n;
  });
  if (SOLO) open();
  if (SOLO && new URLSearchParams(location.search).get("von") === "mertzlab") {
    const z = document.createElement("a"); z.className = "hy-zurueck"; z.textContent = "‹ Mertzlab";
    z.href = (typeof ARTEFAKT !== "undefined" && ARTEFAKT) ? "index.html" : "../"; z.setAttribute("aria-label", "Zurück zum Mertzlab");
    document.body.appendChild(z);
  }
})();
