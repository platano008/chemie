// =====================================================
//  REAKTIONSZEIT – Inhalte des Quiz
//  Hier stehen die Witze und die Fragen.
//  "richtig" = Nummer der richtigen Antwort (0 = erste, 1 = zweite, 2 = dritte, 3 = vierte)
// =====================================================

window.QUIZ = {
  titel: "Reaktionszeit",
  untertitel: "Das Chemie-Quiz",
  zeitProFrage: 20, // Sekunden

  witze: [
    {
      frage: "Zwei Wasserstoffatome treffen sich. Sagt das eine: „Ich hab mein Elektron verloren!“ Fragt das andere: „Bist du dir sicher?“",
      pointe: "„Ja, ganz positiv!“"
    },
    {
      frage: "Was sagt das Br⁻-Ion zum Carbokation?",
      pointe: "„Ich glaub, ich hab dir gerade noch gefehlt.“"
    }
  ],

  // ---- TESTFRAGEN – werden später durch eure echten Fragen ersetzt ----
  fragen: [
    {
      frage: "Welche funktionelle Gruppe haben Alkohole?",
      antworten: ["Carboxygruppe", "Hydroxygruppe", "Carbonylgruppe", "Aminogruppe"],
      richtig: 1
    },
    {
      frage: "Propen + HBr: Welches Produkt entsteht hauptsächlich?",
      antworten: ["1-Brompropan", "2-Brompropen", "2-Brompropan", "1,2-Dibrompropan"],
      richtig: 2
    },
    {
      frage: "Was ist ein Radikal?",
      antworten: ["Ein Teilchen mit voller Ladung", "Ein Teilchen mit ungepaartem Elektron", "Ein Teilchen mit Teilladung", "Ein Edelgas"],
      richtig: 1
    }
  ]
};
