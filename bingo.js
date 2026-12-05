// Valorant-Bingo: 5×5-Karte, Mitte frei, Karte über einen Code reproduzierbar

const SPEICHER = "foxmas-bingo";
const LINIEN = [
  ...[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c)), // Reihen
  ...[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c)), // Spalten
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],                               // Diagonalen
];

const heute = heutigerTag();
if (heute.vorschau) document.getElementById("zurueck").href = "index.html" + location.search;
vorschauHinweis(heute);

// Zufallszahlen aus einem Code, damit dieselbe Karte immer gleich aussieht
function zufall(code) {
  let h = 1779033703;
  for (const ch of code) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function neuerCode() {
  const z = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => z[Math.floor(Math.random() * z.length)]).join("");
}

function kartenFelder(code) {
  const r = zufall(code);
  const pool = [...BINGO_OPTIONEN];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const felder = pool.slice(0, 24);
  felder.splice(12, 0, null); // Mitte = Freebie
  return felder;
}

// Lange Wörter, die auf kleinen Bildschirmen nicht in ein Feld passen: Trennstelle (nur sichtbar, wenn das Wort umbricht)
const TRENNUNG = { COMPLIMENT: "COMPLI&shy;MENT", ENCOURAGE: "ENCOUR&shy;AGE", DISCONNECT: "DIS&shy;CONNECT" };
const trennen = (t) => t.replace(/(COMPLIMENT|ENCOURAGE|DISCONNECT)/g, (w) => TRENNUNG[w]);

// Zustand laden: ?karte=CODE in der Adresse hat Vorrang
let stand = JSON.parse(localStorage.getItem(SPEICHER) || "null");
const urlCode = new URLSearchParams(location.search).get("karte");
if (urlCode && /^[A-Z0-9]{4,10}$/i.test(urlCode) && (!stand || stand.code !== urlCode.toUpperCase())) {
  stand = { code: urlCode.toUpperCase(), markiert: [] };
}
if (!stand) stand = { code: neuerCode(), markiert: [] };

let bisherigeBingos = 0;

function speichern() { localStorage.setItem(SPEICHER, JSON.stringify(stand)); }

function zeichne() {
  const felder = kartenFelder(stand.code);
  const karte = document.getElementById("karte");
  karte.innerHTML = "";
  felder.forEach((text, i) => {
    const b = document.createElement("button");
    b.dataset.i = i;
    if (text === null) {
      b.className = "zelle frei";
      b.innerHTML = `<span><img src="assets/emotes/Comfy.png" alt="">FREEBIE</span>`;
      b.setAttribute("aria-label", "Freies Feld");
      b.tabIndex = -1;
    } else {
      b.className = "zelle" + (stand.markiert.includes(i) ? " markiert" : "");
      b.innerHTML = `<span class="text">${trennen(text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])))}</span>
        <span class="stempel"><img src="assets/emotes/${BINGO_EMOTE[text] || "Hype"}.png" alt=""></span>`;
      b.setAttribute("aria-pressed", stand.markiert.includes(i));
      b.addEventListener("click", () => umschalten(i));
    }
    karte.appendChild(b);
  });
  document.getElementById("code").textContent = stand.code;
  bisherigeBingos = pruefe(false);
}

function umschalten(i) {
  const pos = stand.markiert.indexOf(i);
  if (pos >= 0) stand.markiert.splice(pos, 1); else stand.markiert.push(i);
  speichern();
  const b = document.querySelector(`.zelle[data-i="${i}"]`);
  b.classList.toggle("markiert", pos < 0);
  b.setAttribute("aria-pressed", pos < 0);
  pruefe(true);
}

function pruefe(feiern) {
  const an = new Set([...stand.markiert, 12]);
  const fertig = LINIEN.filter((l) => l.every((i) => an.has(i)));
  const inLinie = new Set(fertig.flat());
  document.querySelectorAll(".zelle").forEach((z) => z.classList.toggle("linie", inLinie.has(Number(z.dataset.i))));
  const n = fertig.length;
  const abgehakt = stand.markiert.length;
  const balken = `<div class="fortschritt"><span style="width:${abgehakt / 24 * 100}%"></span></div>`;
  document.getElementById("zaehler").innerHTML = n
    ? `<div class="zahl">${n}×</div><div class="was">${n === 1 ? "Bingo!" : "Bingos!"}</div>${balken}<p class="leise" style="margin:.5em 0 0">${abgehakt} von 24 Feldern</p>`
    : `<div class="zahl">${abgehakt}</div><div class="was">von 24 Feldern abgehakt</div>${balken}`;
  if (feiern && n > bisherigeBingos) jubeln();
  bisherigeBingos = n;
  return n;
}

function jubeln() {
  document.querySelector(".jubel")?.remove();
  const j = document.createElement("div");
  j.className = "jubel";
  j.innerHTML = `<div class="jubel-box"><img src="assets/emotes/Hype.png" alt=""><div>Bingo!</div></div>`;
  document.body.appendChild(j);
  setTimeout(() => j.remove(), 2500);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const farben = ["#f5a524", "#e8692a", "#f6e7cf", "#7cc576", "#e2533a"];
  for (let k = 0; k < 70; k++) {
    const c = document.createElement("span");
    c.className = "konfetti";
    c.style.cssText = `left:${Math.random() * 100}vw;background:${farben[k % farben.length]};--x:${(Math.random() - .5) * 200}px;--r:${Math.random() * 720}deg;animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4000);
  }
}

mitBestaetigung(document.getElementById("neu"), () => {
  stand = { code: neuerCode(), markiert: [] };
  history.replaceState(null, "", location.pathname + location.search.replace(/[?&]karte=[^&]*/, "").replace(/^&/, "?"));
  speichern(); zeichne();
}, () => stand.markiert.length > 0);
mitBestaetigung(document.getElementById("zuruecksetzen"), () => {
  stand.markiert = []; speichern(); zeichne();
}, () => stand.markiert.length > 0);
document.getElementById("drucken").addEventListener("click", () => window.print());

speichern();
zeichne();
