// Kreuzworträtsel
// pos = an welcher Stelle (ab 0) im Wort der Buchstabe des Lösungsworts steht

const WOERTER = [
  { wort: "·······",      pos: 2, frage: "Glänzende Streifen, die früher an den Weihnachtsbaum kamen" },
  { wort: "·····",        pos: 1, frage: "Wird am Adventskranz angezündet" },
  { wort: "·····",        pos: 1, frage: "Runder Schmuck aus Tannenzweigen" },
  { wort: "·······",      pos: 0, frage: "Zieht den Schlitten des Weihnachtsmanns" },
  { wort: "·········",    pos: 4, frage: "Zuckerstange auf Englisch (ohne Leerzeichen)" },
  { luecke: true },
  { wort: "··········",   pos: 0, frage: "Bringt in vielen deutschen Familien die Geschenke" },
  { wort: "······",       pos: 0, frage: "Erfuhren auf dem Feld von der Geburt Jesu" },
  { wort: "······",       pos: 1, frage: "Hier wurde das Jesuskind hineingelegt" },
  { wort: "············", pos: 1, frage: "Leuchtet bunt am Weihnachtsbaum" },
  { wort: "·····",        pos: 0, frage: "Leuchtet am Himmel und oft auf der Baumspitze" },
  { wort: "··········",   pos: 0, frage: "Wird traditionell zu Weihnachten geschmückt" },
  { wort: "···········",  pos: 0, frage: "Darunter küsst man sich zu Weihnachten" },
  { wort: "······",       pos: 0, frage: "Die Zeit vor Weihnachten" },
  { wort: "······",       pos: 0, frage: "Fällt im Winter vom Himmel" },
];

// Gemeinsame Gitter-Maße
const RAETSEL_WOERTER = WOERTER.filter((w) => !w.luecke);
const RAETSEL_MAXPOS = Math.max(...RAETSEL_WOERTER.map((w) => w.pos));
const RAETSEL_SPALTEN = Math.max(...RAETSEL_WOERTER.map((w) => RAETSEL_MAXPOS - w.pos + w.wort.length));
