// Übungen für den Lernpfad (öffentlich, zum Üben – mit Lernzettel, ohne Punkte):
// Carbonylgruppe, dann Aldehyde (a1–a5) und Ketone (k1–k5) mit genau demselben Aufbau, dann der Vergleich, dann das Quiz.
// Wer a1 ändert, sollte k1 gleich mitändern.
// stelle = passende Stelle im Lernzettel, die Herr Mertz zeigt (Liste in lernzettel.js)
// Aufgabentypen: mc, bauen (Baukasten, builder.js; name = genau dieses Molekül) · luecke, namen, sortieren (games.js) · tau, oxid, ausweis, reaktion (labor.js; fest = vorgegebene Seite)
// Moleküle immer als Strukturformel (struktur.js): bild = über der Frage ("?Name" = ohne Namen), bilder = zu jeder Antwort, mol = Molekül der Aufgabe, ohneNamen = Namen erst nach der Antwort
// antwort = Lösungstext für Dev-Ansicht und Zusammenfassung (nur nötig, wo er sich nicht von selbst ergibt)
window.UEBUNGEN = {
  c1: {
    titel: "Die C=O-Gruppe", name: "Die C=O-Gruppe", thema: "Carbonylgruppe",
    aufgaben: [
      { typ: "mc", stelle: "carbonyl", frage: "Welche davon ist die Carbonylgruppe?", antworten: ["Hydroxygruppe", "C=C-Doppelbindung", "C=O-Doppelbindung", "C≡C-Dreifachbindung"], bilder: ["Hydroxygruppe", "Doppelbindung", "Ketogruppe", "Dreifachbindung"], richtig: 2 },
      { typ: "bauen", stelle: "carbonyl", frage: "Bau ein Molekül mit einer Carbonylgruppe!", ziel: "carbonyl", tipp: "Ein C und ein O mit Doppelbindung, den Rest mit H auffüllen." },
      { typ: "mc", stelle: "paare", frage: "Wie viele freie Elektronenpaare hat das O der Carbonylgruppe?", antworten: ["1", "2", "3", "4"], richtig: 1 },
      { typ: "tau", stelle: "polar", frage: "C und O ziehen an den Elektronen. Zieh sie dahin, wo sie wirklich sitzen!", antwort: "Näher am O: O ist δ−, C ist δ+" }
    ]
  },
  a1: {
    titel: "Aufbau", name: "Aufbau", thema: "Aldehyde",
    aufgaben: [
      { typ: "mc", stelle: "al-gruppe", frage: "Woran erkennst du ein Aldehyd?", antworten: ["Hydroxygruppe", "C=O mit H am Kettenende", "C=O zwischen zwei C-Atomen", "Carboxygruppe"], bilder: ["Hydroxygruppe", "Aldehydgruppe", "Ketogruppe", "Carboxygruppe"], richtig: 1 },
      { typ: "luecke", stelle: "al-gruppe", frage: "Vervollständige Ethanal: Welche Elemente fehlen?", mol: "Ethanal", luecken: ["cO", "cC", "cH"] },
      { typ: "bauen", stelle: "al-gruppe", frage: "Bau ein Aldehyd!", ziel: "aldehyd", tipp: "Das C-Atom der Aldehydgruppe hat eine Doppelbindung zum O und ein H-Atom." },
      { typ: "bauen", stelle: "al-name", frage: "Jetzt genauer: Bau Propanal!", ziel: "aldehyd", name: "Propanal", tipp: "Propanal hat 3 C-Atome, die C=O sitzt am Ende." }
    ]
  },
  a2: {
    titel: "Namen und Alltag", name: "Namen und Alltag", thema: "Aldehyde",
    aufgaben: [
      { typ: "mc", stelle: "al-name", frage: "Welche Endung haben Aldehyde?", antworten: ["-ol", "-al", "-on", "-an"], richtig: 1 },
      { typ: "mc", stelle: "al-name", frage: "Wie heißt dieses Molekül?", bild: ["?Ethanal"], antworten: ["Ethanol", "Ethanon", "Ethanal", "Ethansäure"], richtig: 2 },
      { typ: "namen", stelle: "al-name", frage: "Wie heißt dieses Aldehyd? Setz den Namen zusammen!", mol: "Propanal", loesung: ["Prop", "an", "al"], extra: ["Eth", "But", "on", "ol"] },
      { typ: "mc", stelle: "al-name", frage: "Und andersrum: Welches Molekül ist Butanal?", ohneNamen: true, antworten: ["Butanon", "Butan-1-ol", "Butanal", "Propanal"], bilder: ["Butanon", "Butan-1-ol", "Butanal", "Propanal"], richtig: 2 },
      { typ: "mc", stelle: "al-name", frage: "Welche Nummer bekommt das C der C=O-Gruppe?", bild: ["Propanal"], antworten: ["Immer die 1", "Immer die 2", "Immer die höchste", "Es wird nicht mitgezählt"], richtig: 0 },
      { typ: "mc", stelle: "alltag-al", frage: "Welches Aldehyd ist schuld am Kater?", antworten: ["Vanillin", "Zimtaldehyd", "Ethanal", "Glucose"], richtig: 2 }
    ]
  },
  a3: {
    titel: "Herstellung", name: "Herstellung", thema: "Aldehyde",
    aufgaben: [
      { typ: "mc", stelle: "ox-prim", frage: "Aus welchem Alkohol entsteht ein Aldehyd?", antworten: ["primärer Alkohol", "sekundärer Alkohol", "tertiärer Alkohol", "aus allen dreien"], bilder: ["primärer Alkohol", "sekundärer Alkohol", "tertiärer Alkohol", ""], richtig: 0 },
      { typ: "mc", stelle: "ox-prim", frage: "Das ist Propanal. Aus welchem Alkohol ist es entstanden?", bild: ["?Propanal"], antworten: ["Ethanol", "Propan-2-ol", "Propan-1-ol", "2-Methylpropan-2-ol"], bilder: ["Ethanol", "Propan-2-ol", "Propan-1-ol", "2-Methylpropan-2-ol"], richtig: 2 },
      { typ: "reaktion", stelle: "cuo", frage: "Was entsteht? Ergänze die Seite nach dem Pfeil!", ziel: "Ethanal", links: ["Ethanol", "Kupferoxid"], rechts: ["Ethanal", "Kupfer", "Wasser"], fest: "links", extra: ["Propanon", "Ethanol", "Propanal"], antwort: "Ethanol + Kupferoxid → Ethanal + Kupfer + Wasser" },
      { typ: "reaktion", stelle: "cuo", frage: "Jetzt andersrum: Was stand vor dem Pfeil?", ziel: "Propanal", links: ["Propan-1-ol", "Kupferoxid"], rechts: ["Propanal", "Kupfer", "Wasser"], fest: "rechts", extra: ["Propan-2-ol", "Ethanol", "Wasser", "Propanon"], antwort: "Propan-1-ol + Kupferoxid → Propanal + Kupfer + Wasser" },
      { typ: "reaktion", stelle: "cuo", frage: "Und jetzt alles: Bau die Reaktion, bei der Butanal entsteht!", ziel: "Butanal", links: ["Butan-1-ol", "Kupferoxid"], rechts: ["Butanal", "Kupfer", "Wasser"], extra: ["Butanon"], antwort: "Butan-1-ol + Kupferoxid → Butanal + Kupfer + Wasser" }
    ]
  },
  a4: {
    titel: "Elektronen", name: "Elektronen", thema: "Aldehyde",
    aufgaben: [
      { typ: "oxid", stelle: "ox-prim", frage: "Das O²⁻ holt sich zwei H-Atome vom Ethanol und wird zu Wasser. Welche? Tipp sie an!", stoff: "Ethanol", antwort: "Ein H am C mit der OH-Gruppe und das H der OH-Gruppe" },
      { typ: "mc", stelle: "elektronen", frage: "Wohin gehen die Elektronen der C–H-Bindung?", bild: ["Ethanol", "+", "Kupferoxid"], antworten: ["Zum O²⁻", "Zum Cu²⁺", "In die C=O-Bindung", "Ins Wasser"], richtig: 1 },
      { typ: "mc", stelle: "elektronen", frage: "Und wohin gehen die Elektronen der O–H-Bindung?", bild: ["Ethanol", "+", "Kupferoxid"], antworten: ["Zum O²⁻", "Zum Cu²⁺", "In die C=O-Bindung", "Ins Wasser"], richtig: 2 },
      { typ: "mc", stelle: "oz", frage: "Wie ändert sich die Oxidationszahl vom C der C=O-Gruppe?", bild: ["Ethanol", "→", "Ethanal"], antworten: ["Von +I zu −I", "Von 0 zu +II", "Von +II zu 0", "Von −I zu +I"], richtig: 3 },
      { typ: "mc", stelle: "oz", frage: "Und was passiert dabei mit dem Kupfer?", antworten: ["Oxidation: 0 zu +II", "Oxidation: +II zu 0", "Reduktion: +II zu 0", "Es bleibt gleich"], richtig: 2 }
    ]
  },
  a5: {
    titel: "Eigenschaften", name: "Eigenschaften", thema: "Aldehyde",
    aufgaben: [
      { typ: "namen", stelle: "sdp", frage: "Wer siedet zuerst? Ordne von niedrig nach hoch!", titel: "Reihenfolge", formel: "kalt → heiß", loesung: ["Propan", "Propanal", "Propan-1-ol"], bilder: true, trenner: " < ", antwort: "Propan (−42 °C), Propanal (49 °C), Propan-1-ol (97 °C)" },
      { typ: "mc", stelle: "kraefte", frage: "Welche Kräfte wirken zwischen Aldehyd-Molekülen, weil die C=O polar ist?", antworten: ["H-Brücken", "Van-der-Waals-Kräfte", "Dipol-Dipol-Kräfte", "Ionenbindungen"], richtig: 2 },
      { typ: "mc", stelle: "loeslich", frage: "Wie hält sich Ethanal am Wasser fest?", bild: ["Ethanal", "Wasser"], antworten: ["Sein C (δ+) zieht das H vom Wasser an", "Sein O (δ−) zieht das H vom Wasser an", "Durch Ionenbindungen", "Gar nicht, es schwimmt oben"], richtig: 1 },
      { typ: "mc", stelle: "loeslich", frage: "Und warum schwimmt Decanal trotzdem oben?", bild: ["Decanal"], antworten: ["Es hat keine C=O-Gruppe", "Es ist ein Gas", "Seine lange Kette ist unpolar", "Es bildet zu viele H-Brücken"], richtig: 2 },
      { typ: "ausweis", stelle: "vergleich", frage: "Dieser Ausweis ist gefälscht! Finde die drei Fehler.", name: "Decanal", antwort: "Decanal ist ein Aldehyd, entsteht aus einem primären Alkohol und schwimmt auf Wasser", zeilen: [["Familie", "Ketone", "Aldehyde"], ["Endung", "-al"], ["C-Atome", "10"], ["C=O sitzt", "am Kettenende"], ["Entsteht aus", "sekundärem Alkohol", "primärem Alkohol"], ["Kette", "lang, unpolar"], ["In Wasser", "mischt sich", "schwimmt oben"]] }
    ]
  },
  k1: {
    titel: "Aufbau", name: "Aufbau", thema: "Ketone",
    aufgaben: [
      { typ: "mc", stelle: "ke-gruppe", frage: "Woran erkennst du ein Keton?", antworten: ["Hydroxygruppe", "C=O mit H am Kettenende", "C=O zwischen zwei C-Atomen", "Carboxygruppe"], bilder: ["Hydroxygruppe", "Aldehydgruppe", "Ketogruppe", "Carboxygruppe"], richtig: 2 },
      { typ: "luecke", stelle: "ke-gruppe", frage: "Vervollständige Propanon: Welche Elemente fehlen?", mol: "Propanon", luecken: ["cO", "cC"] },
      { typ: "bauen", stelle: "ke-gruppe", frage: "Bau ein Keton!", ziel: "keton", tipp: "Das C=O muss zwischen zwei C-Atomen sitzen, also kein H-Atom an diesem C." },
      { typ: "bauen", stelle: "ke-name", frage: "Jetzt genauer: Bau Butanon!", ziel: "keton", name: "Butanon", tipp: "Butanon hat 4 C-Atome, die C=O sitzt in der Kette." }
    ]
  },
  k2: {
    titel: "Namen und Alltag", name: "Namen und Alltag", thema: "Ketone",
    aufgaben: [
      { typ: "mc", stelle: "ke-name", frage: "Welche Endung haben Ketone?", antworten: ["-ol", "-al", "-on", "-an"], richtig: 2 },
      { typ: "mc", stelle: "propanon", frage: "Wie heißt dieses Molekül?", bild: ["?Propanon"], antworten: ["Propanal", "Propanon", "Propanol", "Propansäure"], richtig: 1 },
      { typ: "namen", stelle: "ke-name", frage: "Wie heißt dieses Keton? Setz den Namen zusammen!", mol: "Butanon", loesung: ["But", "an", "on"], extra: ["Prop", "Pent", "al", "ol"] },
      { typ: "mc", stelle: "ke-name", frage: "Und andersrum: Welches Molekül ist Pentan-2-on?", ohneNamen: true, antworten: ["Pentan-3-on", "Pentan-2-on", "Butanon", "Pentanal"], bilder: ["Pentan-3-on", "Pentan-2-on", "Butanon", "Pentanal"], richtig: 1 },
      { typ: "mc", stelle: "ke-name", frage: "Welche Nummer bekommt das C der C=O-Gruppe?", bild: ["Pentan-2-on"], antworten: ["Immer die 1", "Immer die höchste", "Es wird nicht mitgezählt", "Die kleinste mögliche"], richtig: 3 },
      { typ: "mc", stelle: "alltag-ke", frage: "Welches Keton steckt in Nagellackentferner?", antworten: ["Fructose", "Propanon", "Pentan-3-on", "Decan-2-on"], richtig: 1 }
    ]
  },
  k3: {
    titel: "Herstellung", name: "Herstellung", thema: "Ketone",
    aufgaben: [
      { typ: "mc", stelle: "ox-sek", frage: "Aus welchem Alkohol entsteht ein Keton?", antworten: ["primärer Alkohol", "sekundärer Alkohol", "tertiärer Alkohol", "aus allen dreien"], bilder: ["primärer Alkohol", "sekundärer Alkohol", "tertiärer Alkohol", ""], richtig: 1 },
      { typ: "mc", stelle: "ox-sek", frage: "Das ist Butanon. Aus welchem Alkohol ist es entstanden?", bild: ["?Butanon"], antworten: ["Butan-1-ol", "Butan-2-ol", "Propan-2-ol", "2-Methylpropan-2-ol"], bilder: ["Butan-1-ol", "Butan-2-ol", "Propan-2-ol", "2-Methylpropan-2-ol"], richtig: 1 },
      { typ: "reaktion", stelle: "cuo-ke", frage: "Was entsteht? Ergänze die Seite nach dem Pfeil!", ziel: "Propanon", links: ["Propan-2-ol", "Kupferoxid"], rechts: ["Propanon", "Kupfer", "Wasser"], fest: "links", extra: ["Propanal", "Propan-1-ol", "Ethanal"], antwort: "Propan-2-ol + Kupferoxid → Propanon + Kupfer + Wasser" },
      { typ: "reaktion", stelle: "cuo-ke", frage: "Jetzt andersrum: Was stand vor dem Pfeil?", ziel: "Butanon", links: ["Butan-2-ol", "Kupferoxid"], rechts: ["Butanon", "Kupfer", "Wasser"], fest: "rechts", extra: ["Butan-1-ol", "Propan-2-ol", "Wasser", "Butanal"], antwort: "Butan-2-ol + Kupferoxid → Butanon + Kupfer + Wasser" },
      { typ: "reaktion", stelle: "cuo-ke", frage: "Und jetzt alles: Bau die Reaktion, bei der Pentan-3-on entsteht!", ziel: "Pentan-3-on", links: ["Pentan-3-ol", "Kupferoxid"], rechts: ["Pentan-3-on", "Kupfer", "Wasser"], extra: ["Pentan-2-on"], antwort: "Pentan-3-ol + Kupferoxid → Pentan-3-on + Kupfer + Wasser" }
    ]
  },
  k4: {
    titel: "Elektronen", name: "Elektronen", thema: "Ketone",
    aufgaben: [
      { typ: "oxid", stelle: "ox-sek", frage: "Das O²⁻ holt sich zwei H-Atome vom Propan-2-ol und wird zu Wasser. Welche? Tipp sie an!", stoff: "Propan-2-ol", antwort: "Ein H am C mit der OH-Gruppe und das H der OH-Gruppe" },
      { typ: "mc", stelle: "elektronen", frage: "Wohin gehen die Elektronen der C–H-Bindung?", bild: ["Propan-2-ol", "+", "Kupferoxid"], antworten: ["Zum O²⁻", "Zum Cu²⁺", "In die C=O-Bindung", "Ins Wasser"], richtig: 1 },
      { typ: "mc", stelle: "elektronen", frage: "Und wohin gehen die Elektronen der O–H-Bindung?", bild: ["Propan-2-ol", "+", "Kupferoxid"], antworten: ["Zum O²⁻", "Zum Cu²⁺", "In die C=O-Bindung", "Ins Wasser"], richtig: 2 },
      { typ: "mc", stelle: "oz", frage: "Wie ändert sich die Oxidationszahl vom C der C=O-Gruppe?", bild: ["Propan-2-ol", "→", "Propanon"], antworten: ["Von +I zu −I", "Von 0 zu +II", "Von +II zu 0", "Von −I zu +I"], richtig: 1 },
      { typ: "mc", stelle: "oz", frage: "Und was passiert dabei mit dem Kupfer?", antworten: ["Oxidation: 0 zu +II", "Oxidation: +II zu 0", "Reduktion: +II zu 0", "Es bleibt gleich"], richtig: 2 }
    ]
  },
  k5: {
    titel: "Eigenschaften", name: "Eigenschaften", thema: "Ketone",
    aufgaben: [
      { typ: "namen", stelle: "sdp", frage: "Wer siedet zuerst? Ordne von niedrig nach hoch!", titel: "Reihenfolge", formel: "kalt → heiß", loesung: ["Propan", "Propanon", "Propan-1-ol"], bilder: true, trenner: " < ", antwort: "Propan (−42 °C), Propanon (56 °C), Propan-1-ol (97 °C)" },
      { typ: "mc", stelle: "kraefte", frage: "Welche Kräfte wirken zwischen Keton-Molekülen, weil die C=O polar ist?", antworten: ["Dipol-Dipol-Kräfte", "Ionenbindungen", "H-Brücken", "Van-der-Waals-Kräfte"], richtig: 0 },
      { typ: "mc", stelle: "loeslich", frage: "Wie hält sich Propanon am Wasser fest?", bild: ["Propanon", "Wasser"], antworten: ["Sein C (δ+) zieht das H vom Wasser an", "Sein O (δ−) zieht das H vom Wasser an", "Durch Ionenbindungen", "Gar nicht, es schwimmt oben"], richtig: 1 },
      { typ: "mc", stelle: "loeslich", frage: "Und warum schwimmt Decan-2-on trotzdem oben?", bild: ["Decan-2-on"], antworten: ["Es hat keine C=O-Gruppe", "Es ist ein Gas", "Seine lange Kette ist unpolar", "Es bildet zu viele H-Brücken"], richtig: 2 },
      { typ: "ausweis", stelle: "vergleich", frage: "Dieser Ausweis ist gefälscht! Finde die drei Fehler.", name: "Propanon", antwort: "Propanon ist ein Keton, entsteht aus einem sekundären Alkohol und mischt sich mit Wasser", zeilen: [["Familie", "Aldehyde", "Ketone"], ["Endung", "-on"], ["C-Atome", "3"], ["C=O sitzt", "in der Kette"], ["Entsteht aus", "primärem Alkohol", "sekundärem Alkohol"], ["Kette", "kurz"], ["In Wasser", "schwimmt oben", "mischt sich"]] }
    ]
  },
  v1: {
    titel: "Aldehyd oder Keton?", name: "Aldehyd oder Keton?", thema: "Vergleich",
    aufgaben: [
      { typ: "sortieren", stelle: "vergleich", frage: "Aldehyd oder Keton? Sortiere die Moleküle!", ohneNamen: true, karten: [{ mol: "Ethanal", z: "aldehyd" }, { mol: "Propanon", z: "keton" }, { mol: "Methanal", z: "aldehyd" }, { mol: "Butanon", z: "keton" }, { mol: "Butanal", z: "aldehyd" }, { mol: "Pentan-3-on", z: "keton" }] },
      { typ: "mc", stelle: "vergleich", frage: "Was haben Aldehyde und Ketone gemeinsam?", antworten: ["Eine OH-Gruppe", "Eine polare C=O-Gruppe", "Die C=O sitzt am Kettenende", "Sie entstehen aus demselben Alkohol"], richtig: 1 },
      { typ: "mc", stelle: "tertiaer", frage: "Welcher Alkohol wird weder zum Aldehyd noch zum Keton?", antworten: ["Ethanol", "Propan-2-ol", "Propan-1-ol", "2-Methylpropan-2-ol"], bilder: ["Ethanol", "Propan-2-ol", "Propan-1-ol", "2-Methylpropan-2-ol"], richtig: 3 },
      { typ: "mc", stelle: "methanon", frage: "Warum gibt es Methanal, aber kein Methanon?", bild: ["Methanal"], antworten: ["Ein Keton braucht mindestens 3 C", "Methanon verdampft zu schnell", "Methanon reagiert sofort mit Wasser", "Methanon wäre ein Alkohol"], richtig: 0 }
    ]
  }
};
