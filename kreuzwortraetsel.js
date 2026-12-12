// Kreuzworträtsel zum Ausfüllen im Browser (Wörter stehen in kreuzwort-daten.js)

const SPEICHER = "foxmas-kreuzwortraetsel";
const heute = heutigerTag();
const raetselTag = EVENT.raetselTag;
document.getElementById("tag-nr").textContent = raetselTag;
if (heute.vorschau) document.getElementById("zurueck").href = "index.html" + location.search;
vorschauHinweis(heute);

const bereich = document.getElementById("raetsel-bereich");

if (heute.tag < raetselTag) {
  bereich.innerHTML = `<div class="gesperrt"><img src="assets/emotes/WatchingYou.png" alt="">
    <p class="untertitel">Na, wer schummelt denn da? Das Rätsel gibt es ab dem ${raetselTag}. Dezember.</p></div>`;
} else {
  baueRaetsel();
}

function baueRaetsel() {
  const echte = RAETSEL_WOERTER, maxPos = RAETSEL_MAXPOS, spalten = RAETSEL_SPALTEN;
  const gespeichert = JSON.parse(localStorage.getItem(SPEICHER) || "{}");

  let gitter = `<div class="gitter" style="--spalten:${spalten}">`;
  let nr = 0;
  WOERTER.forEach((w, zi) => {
    if (w.luecke) { gitter += `<div class="zeile luecke"></div>`; return; }
    nr++;
    w.nr = nr;
    const start = maxPos - w.pos;
    gitter += `<div class="zeile" data-zeile="${zi}"><span class="nr" style="--y:${BRETT.zeilenY[zi]}">${nr}</span>`;
    for (let s = 0; s < spalten; s++) {
      const i = s - start;
      if (i < 0 || i >= w.wort.length) { gitter += `<span></span>`; continue; }
      const id = `${zi}-${i}`;
      const [bx, by] = BRETT.felder[id];
      gitter += `<input class="feld${i === w.pos ? " loesung" : ""}" maxlength="1" autocomplete="off" spellcheck="false"
        style="--x:${bx};--y:${by}" data-zeile="${zi}" data-i="${i}" data-spalte="${s}" value="${esc(gespeichert[id] || "")}"
        aria-label="Frage ${nr}, Buchstabe ${i + 1}${i === w.pos ? ", Lösungsfeld" : ""}">`;
    }
    gitter += `</div>`;
  });
  gitter += `</div>`;

  let lw = "";
  WOERTER.forEach((w, zi) => { lw += w.luecke ? `<span class="abstand"></span>` : `<span data-lw="${zi}"></span>`; });

  const lwHtml = (klasse) => `<div class="loesungswort ${klasse}"><h3>Lösungswort</h3><div class="lw">${lw}</div></div>`;
  const aktivHtml = (klasse) => `<p class="aktive-frage ${klasse}" data-aktiv>Tipp auf ein Feld oder eine Frage, um loszulegen.</p>`;
  const anleitung = `Trag die Antworten waagerecht ein. Die goldenen Felder ergeben von oben nach unten das Lösungswort.
      Dein Fortschritt wird automatisch in diesem Browser gespeichert.`;

  bereich.innerHTML = `
    <p class="anleitung nur-mobil">${anleitung}</p>
    <div class="raetsel">
      <div class="links">
        ${aktivHtml("nur-mobil")}
        <div class="gitter-box">
          ${gitter}
          ${lwHtml("nur-mobil")}
        </div>
      </div>
      <div class="fragen">
        ${aktivHtml("nur-pc")}
        <h2>Waagerecht</h2>
        <ol class="fragenliste">${echte.map((w) => `<li data-nr="${w.nr}"><span class="fnr">${w.nr}</span><span>${esc(w.frage)} <span class="laenge">(${w.wort.length})</span></span></li>`).join("")}</ol>
        ${lwHtml("nur-pc")}
        <p class="abgabe">Fertig? Gib dein Lösungswort im Discord ab. Unter allen richtigen Einsendungen wird der Gewinn verlost.</p>
        <div class="aktionen">
          ${EVENT.discord ? `<a class="knopf" href="${EVENT.discord}" target="_blank" rel="noopener">Im Discord abgeben</a>` : ""}
          <a class="knopf zweit" href="assets/kreuzwortraetsel-druck.png" target="_blank" rel="noopener">Zum Ausdrucken</a>
          <button class="knopf zweit" id="leeren">Alles löschen</button>
        </div>
        <p class="hinweis nur-pc">${anleitung}</p>
      </div>
    </div>`;

  const felder = [...bereich.querySelectorAll(".feld")];
  const feld = (zi, i) => bereich.querySelector(`.feld[data-zeile="${zi}"][data-i="${i}"]`);
  const zeilenIdx = WOERTER.map((w, i) => (w.luecke ? null : i)).filter((i) => i !== null);

  function speichern() {
    const daten = {};
    felder.forEach((f) => { if (f.value) daten[`${f.dataset.zeile}-${f.dataset.i}`] = f.value; });
    localStorage.setItem(SPEICHER, JSON.stringify(daten));
  }

  function loesungswortAktualisieren() {
    bereich.querySelectorAll("[data-lw]").forEach((s) => {
      const zi = Number(s.dataset.lw);
      s.textContent = feld(zi, WOERTER[zi].pos).value.toUpperCase();
    });
  }

  function markiereZeile(zi) {
    felder.forEach((f) => f.classList.toggle("aktiv-zeile", Number(f.dataset.zeile) === zi));
    bereich.querySelectorAll(".fragen li").forEach((li) => li.classList.toggle("aktiv", Number(li.dataset.nr) === WOERTER[zi].nr));
    bereich.querySelectorAll("[data-aktiv]").forEach((el) => el.innerHTML = `<strong>${WOERTER[zi].nr}.</strong> ${esc(WOERTER[zi].frage)} <span class="laenge">(${WOERTER[zi].wort.length})</span>`);
  }

  function nachbarZeile(zi, richtung, spalte) {
    let p = zeilenIdx.indexOf(zi) + richtung;
    while (p >= 0 && p < zeilenIdx.length) {
      const z = zeilenIdx[p];
      const f = bereich.querySelector(`.feld[data-zeile="${z}"][data-spalte="${spalte}"]`);
      if (f) return f;
      p += richtung;
    }
    return null;
  }

  felder.forEach((f) => {
    const zi = Number(f.dataset.zeile), i = Number(f.dataset.i);
    f.addEventListener("focus", () => { markiereZeile(zi); f.select(); });
    f.addEventListener("input", () => {
      f.value = f.value.replace(/[^a-zäöüß]/gi, "").slice(-1).toUpperCase();
      if (f.value) feld(zi, i + 1)?.focus();
      speichern(); loesungswortAktualisieren();
    });
    f.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !f.value) { feld(zi, i - 1)?.focus(); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { feld(zi, i - 1)?.focus(); e.preventDefault(); }
      else if (e.key === "ArrowRight") { feld(zi, i + 1)?.focus(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { nachbarZeile(zi, -1, f.dataset.spalte)?.focus(); e.preventDefault(); }
      else if (e.key === "ArrowDown" || e.key === "Enter") { nachbarZeile(zi, 1, f.dataset.spalte)?.focus(); e.preventDefault(); }
    });
  });

  bereich.querySelectorAll(".fragen li").forEach((li) => {
    li.addEventListener("click", () => {
      const zi = WOERTER.findIndex((w) => w.nr === Number(li.dataset.nr));
      const leer = [...Array(WOERTER[zi].wort.length).keys()].map((i) => feld(zi, i)).find((f) => !f.value);
      (leer || feld(zi, 0)).focus();
    });
  });

  mitBestaetigung(document.getElementById("leeren"), () => {
    felder.forEach((f) => { f.value = ""; });
    speichern(); loesungswortAktualisieren();
  });

  loesungswortAktualisieren();
}

function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
