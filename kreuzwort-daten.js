// Kreuzworträtsel
// pos = an welcher Stelle (ab 0) im Wort der Buchstabe des Lösungsworts steht

const WOERTER = [];

// Gemeinsame Gitter-Maße
const RAETSEL_WOERTER = WOERTER.filter((w) => !w.luecke);
const RAETSEL_MAXPOS = Math.max(...RAETSEL_WOERTER.map((w) => w.pos));
const RAETSEL_SPALTEN = Math.max(...RAETSEL_WOERTER.map((w) => RAETSEL_MAXPOS - w.pos + w.wort.length));
