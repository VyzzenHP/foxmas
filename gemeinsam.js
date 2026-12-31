// Gemeinsame Helfer: Datum (mit Vorschau-Modus) und Atmosphäre

// Testen: ?reset löscht alles, was im Browser gespeichert ist (geöffnete Türchen, Quiz, Bingo, Rätsel).
if (new URLSearchParams(location.search).has("reset")) {
  Object.keys(localStorage).filter((k) => k.startsWith("foxmas-")).forEach((k) => localStorage.removeItem(k));
  const p = new URLSearchParams(location.search); p.delete("reset");
  history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
}

// Vorschau: ?tag=10 tut so, als wäre heute der 10. Dezember.
// Nur zum Testen (lokal und in der Versionen-Übersicht), auf der echten Seite ist das abgeschaltet.
const VORSCHAU_ERLAUBT = !location.hostname.endsWith("github.io");
function heutigerTag() {
  const p = VORSCHAU_ERLAUBT ? new URLSearchParams(location.search).get("tag") : null;
  if (p && /^\d{1,2}$/.test(p)) return { tag: Number(p), vorschau: true };
  const d = new Date();
  if (d.getFullYear() !== EVENT.jahr || d.getMonth() !== 11) {
    // vor Dezember: alles zu, nach dem Event: alles offen
    const vorher = d < new Date(EVENT.jahr, 11, 1);
    return { tag: vorher ? 0 : 31, vorschau: false };
  }
  return { tag: d.getDate(), vorschau: false };
}

function vorschauHinweis(h) {
  if (!h.vorschau) return;
  const el = document.createElement("div");
  el.className = "vorschau-hinweis";
  el.textContent = `Vorschau: ${h.tag}. Dezember`;
  document.body.appendChild(el);
}

// Bestätigung ohne Browser-Popup: erster Klick fragt nach, zweiter Klick führt aus.
// brauchtFrage() === false → sofort ausführen.
function mitBestaetigung(knopf, aktion, brauchtFrage = () => true) {
  const text = knopf.textContent;
  let timer = null;
  const zurueck = () => { knopf.textContent = text; knopf.classList.remove("nachfrage"); timer = null; };
  knopf.addEventListener("click", () => {
    if (timer || !brauchtFrage()) { clearTimeout(timer); zurueck(); aktion(); return; }
    knopf.textContent = "Sicher? Nochmal klicken";
    knopf.classList.add("nachfrage");
    timer = setTimeout(zurueck, 3500);
  });
}

function atmosphaere() {
  const atmo = document.getElementById("atmo");
  if (!atmo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 22; i++) {
    const g = document.createElement("span");
    g.className = "gluehwurm";
    g.style.cssText = `left:${r(0, 100)}%;top:${r(15, 100)}%;--d:${r(8, 16)}s;--v:-${r(0, 10)}s;--x:${r(-60, 60)}px;--y:${r(-50, 50)}px`;
    atmo.appendChild(g);
  }
  for (let i = 0; i < 28; i++) {
    const f = document.createElement("span");
    f.className = "flocke";
    f.textContent = "❄";
    f.style.cssText = `left:${r(0, 100)}%;font-size:${r(8, 16)}px;opacity:${r(.25, .7)};--x:${r(-80, 80)}px;animation-duration:${r(14, 30)}s;animation-delay:-${r(0, 30)}s`;
    atmo.appendChild(f);
  }
}

function lichterkette() {
  const k = document.querySelector(".lichterkette");
  if (!k) return;
  for (let i = 0; i < 28; i++) k.appendChild(Object.assign(document.createElement("span"), { className: "birne" }));
}

document.addEventListener("DOMContentLoaded", () => { atmosphaere(); lichterkette(); });
