// Adventskalender: Holztürchen im Fuchszimmer, dahinter je ein Fuchs

const REIHENFOLGE = [14, 2, 3, 11, 17, 6, 21, 9, 7, 20, 13, 1, 15, 12, 24, 19, 8, 5, 22, 18, 10, 23, 16, 4];
const ART_NAME = {
  special: "Special Stream", normal: "Stream", kurz: "Kurzer Stream",
  off: "Kein Stream", evtl: "Eventuell Off Day",
};
const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

const heute = heutigerTag();
const GEOEFFNET_KEY = "foxmas-geoeffnet";
const geoeffnet = new Set(JSON.parse(localStorage.getItem(GEOEFFNET_KEY) || "[]"));

const emoteSrc = (name) => `assets/emotes/${name}.${name === "Cheer" ? "gif" : "png"}`;
const fuchsSrc = (name) => `assets/fuechse/${name}.webp`;
const DEKO = ["stechpalme", "schleife-rot", "stern", "kerze", "tannenzapfen", "glocke", "laterne", "mistel",
  "schleife-gruen", "zuckerstange", "kugel", "lebkuchen"];
const HAENGEND = new Set(["stern", "laterne", "mistel", "kugel"]);
// Jede Tür von Hand zusammengestellt: [Tür, Schneekappe, Verzierung, Position, Neigung der Deko]
// Türen: 1 rotbraun mit Delle · 2 Walnuss mit Z-Strebe (Scharniere links, Ring rechts) · 3 helle Eiche mit Astloch
//        4 verwittert (Riss oben rechts, Flicken) · 5 rot mit Herz · 6 dunkel mit Messing-Ecken
//        7 ungleiche Bretter · 8 mit Pfote
// Schnee: 1 dick · 2 angezuckert · 3 Eiszapfen · 4 links hoch · 5 rechts hoch · 6 Pfotenabdrücke · 7 Schneeball · 8 Überhang
// Position: links / rechts (liegende Deko) oder mitte (nur hängende Deko: stern, laterne, mistel, kugel)
const HANDGEBAUT = {
  14: [7, 1, "tannenzapfen", "rechts", 6],
  2:  [5, 2, "schleife-gruen", "rechts", 5],
  3:  [2, 3, "laterne", "mitte", 0],
  11: [3, 6, "schleife-rot", "links", -6],
  17: [4, 4, "kerze", "links", -3],
  6:  [6, 5, "kugel", "mitte", 0],
  21: [1, 8, "glocke", "rechts", 8],
  9:  [8, 7, "stechpalme", "links", -8],
  7:  [7, 2, "kugel", "rechts", 0],
  20: [2, 1, "mistel", "mitte", 0],
  13: [5, 3, "lebkuchen", "rechts", 10],
  1:  [3, 6, "zuckerstange", "links", -10],
  15: [4, 4, "schleife-gruen", "links", -5],
  12: [1, 5, "laterne", "rechts", 0],
  24: [6, 1, "stern", "mitte", 0],
  19: [8, 2, "kerze", "rechts", 4],
  8:  [2, 6, "schleife-rot", "rechts", 6],
  5:  [7, 7, "tannenzapfen", "links", -7],
  22: [3, 3, "glocke", "links", -8],
  18: [5, 7, "stechpalme", "rechts", 7],
  10: [4, 5, "laterne", "mitte", 0],
  23: [1, 4, "mistel", "rechts", 0],
  16: [8, 8, "lebkuchen", "rechts", 9],
  4:  [1, 2, "zuckerstange", "rechts", 9],
};
// Schnee auf der offenen Tür passt zur geschlossenen: gleiche Kappe, nie mehr Schnee.
// Bei Kappe 3 fällt beim Öffnen der mittlere Eiszapfen runter (danach Kappe 9 mit zwei Zapfen),
// bei Kappe 7 rollt der Schneeball runter (danach die dicke Kappe 1 ohne Ball).
const NISCHEN_SCHNEE = { 1: 1, 2: 2, 3: 9, 4: 4, 5: 5, 6: 6, 7: 1, 8: 8 };
const tuerBausteine = (nr) => {
  const [tuer, schnee, deko, seite, dekoDreh] = HANDGEBAUT[nr];
  return { tuer, schnee, deko, seite, dekoDreh, dekoGroesse: 100,
    schneeNische: NISCHEN_SCHNEE[schnee], dreh: [0.6, -0.4, 0.2, -0.8, 0.5, -0.2][nr % 6] };
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Die echte Seite bekommt nur die Tage bis heute (der Rest wird jede Nacht automatisch ergänzt)
const istFrei = (nr) => nr <= heute.tag && nr in TAGE;

// ---------------- Türchen ----------------
function baueKalender() {
  const k = document.getElementById("kalender");
  for (const nr of REIHENFOLGE) {
    const frei = istFrei(nr);
    const b = document.createElement("button");
    b.className = "tuer" + (frei ? "" : " zu") + (nr === heute.tag ? " heute" : "") + (frei && geoeffnet.has(nr) ? " offen" : "");
    b.dataset.tag = nr;
    b.setAttribute("aria-label", frei ? `Türchen ${nr} öffnen` : `Türchen ${nr}, noch verschlossen`);
    const t = tuerBausteine(nr);
    b.style.setProperty("--dreh", `${t.dreh}deg`);
    b.innerHTML = `
      <span class="nische">${TAGE[nr] ? `<img class="fuchs" src="${fuchsSrc(TAGE[nr].fuchs)}" alt="">` : ""}<img class="schnee s${t.schneeNische}" src="assets/bau/nische-schnee${t.schneeNische}.webp" alt=""></span>
      <span class="tuerblatt">
        <img class="holz" src="assets/bau/tuer${t.tuer}.webp" alt="">
        <img class="deko ${t.seite}${HAENGEND.has(t.deko) ? " haengend" : ""}" style="--deko-dreh:${t.dekoDreh}deg;--deko-groesse:${t.dekoGroesse / 100}" src="assets/bau/${t.deko}.webp" alt="">
        <span class="nummer">${nr}</span>
        <img class="schnee s${t.schnee}" src="assets/bau/schnee${t.schnee}.webp" alt="">
      </span>
      ${nr === heute.tag ? `<span class="heute-label">Heute</span>` : ""}`;
    b.addEventListener("click", () => oeffne(nr, b));
    k.appendChild(b);
  }
}

function oeffne(nr, b) {
  if (!istFrei(nr)) {
    const rest = nr - heute.tag;
    b.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 300 });
    b.title = rest <= 0 ? "Gleich geht's auf!" : rest === 1 ? "Morgen ist es so weit!" : `Noch ${rest} Tage`;
    return;
  }
  if (geoeffnet.has(nr)) { zeigeDialog(nr); return; }
  geoeffnet.add(nr);
  localStorage.setItem(GEOEFFNET_KEY, JSON.stringify([...geoeffnet]));
  b.classList.add("oeffnet");
  const ohneAnimation = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!ohneAnimation) schneeFaellt(b, tuerBausteine(nr).schnee);
  setTimeout(() => { b.classList.replace("oeffnet", "offen"); zeigeDialog(nr); }, ohneAnimation ? 0 : 750);
}

// Beim Aufmachen rieselt der Schnee von der Tür, bei drei Eiszapfen fällt einer mit runter
function schneeFaellt(b, kappe) {
  const r = (a, z) => a + Math.random() * (z - a);
  const fall = document.createElement("span");
  fall.className = "schneefall";
  for (let i = 0; i < 18; i++) {
    const k = document.createElement("span");
    k.className = "krume";
    const g = r(3.5, 8);
    k.style.cssText = `left:${r(4, 92)}%;top:${r(-5, 5)}%;width:${g}cqw;height:${g}cqw;--x:${r(-14, 14)}cqw;--y:${r(70, 120)}cqw;--d:${r(.7, 1.2)}s;--v:${r(0, .3)}s`;
    fall.appendChild(k);
  }
  if (kappe === 3) {
    const z = document.createElement("span");
    z.className = "zapfen";
    z.style.cssText = `left:${r(46, 50)}%;--dreh:${r(-40, 40)}deg`;
    fall.appendChild(z);
  }
  if (kappe === 7) {
    const k = document.createElement("span");
    k.className = "schneekugel";
    fall.appendChild(k);
  }
  b.appendChild(fall);
  setTimeout(() => fall.remove(), 1900);
}

// ---------------- Quiz ----------------
// Die Frage steht im Tagesfenster, geantwortet wird im Discord über den Knopf des Foxmas-Bots.
const discordKnopf = (text) => EVENT.discord
  ? `<a class="knopf" href="${EVENT.discord}" target="_blank" rel="noopener">${text}</a>`
  : "";

function quizHtml(t) {
  return `
    <div class="karte quiz mitmachen">
      <h3>Frage des Tages</h3>
      ${t.frage ? `<p class="quizfrage">${esc(t.frage)}</p>` : `<p>Die Frage gibt es heute im Discord.</p>`}
      ${discordKnopf("Antwort im Discord abgeben")}
      <p class="leise" style="margin-top:8px">Unter allen richtigen Antworten wird der Gewinn verlost.</p>
    </div>`;
}

// ---------------- Stream: Twitch-Player im Tagesfenster ----------------
// Nur an der Tür des heutigen Tages an Stream-Tagen. Die Karte bleibt unsichtbar, bis Twitch meldet, dass Lea live ist.
// Startet stumm, damit niemand erschrickt.
function playerHtml() {
  return `
      <div class="karte" id="live-karte" hidden>
        <h3>🔴 Jetzt live auf Twitch</h3>
        <div class="player" id="twitch-player"></div>
      </div>`;
}

function playerStarten() {
  const box = document.getElementById("twitch-player");
  if (!box) return;
  const karte = document.getElementById("live-karte");
  const los = () => {
    if (!box.isConnected) return; // Fenster schon wieder zu
    const kanal = EVENT.twitch.split("/").filter(Boolean).pop();
    const p = new Twitch.Player(box, { channel: kanal, parent: [location.hostname], muted: true, autoplay: true, width: "100%", height: "100%" });
    p.addEventListener(Twitch.Player.ONLINE, () => { karte.hidden = false; });
    p.addEventListener(Twitch.Player.OFFLINE, () => { karte.hidden = true; });
  };
  if (window.Twitch && Twitch.Player) { los(); return; }
  const skript = document.createElement("script");
  skript.src = "https://player.twitch.tv/js/embed/v1.js";
  skript.onload = los;
  document.head.appendChild(skript);
}

// ---------------- Dialog ----------------
function zeigeDialog(nr) {
  const t = TAGE[nr];
  const datum = new Date(EVENT.jahr, 11, nr);
  let html = `
    <button class="dlg-zu" aria-label="Schließen" onclick="this.closest('dialog').close()">×</button>
    <div class="dlg-kopf art-${t.art}">
      <img src="${emoteSrc(t.emote)}" alt="">
      <div>
        <p class="dlg-datum">${WOCHENTAGE[datum.getDay()]}, ${nr}. Dezember</p>
        <h2 class="dlg-titel" id="dlg-titel">${esc(t.titel)}</h2>
        <span class="badge">${ART_NAME[t.art]}</span>
      </div>
    </div>`;

  const stream = ["normal", "kurz", "special"].includes(t.art);
  if (stream) {
    html += `
      <div class="karte">
        <h3>Heute im Stream</h3>
        <p>${esc(t.titel)}${t.art === "kurz" ? " (kurzer Stream)" : ""}${t.zeit ? ` · <strong style="color:var(--bernstein)">${esc(t.zeit)}</strong>` : ""}</p>
        <p style="margin-top:8px">Mitmachen: Schreib im Stream <strong style="color:var(--bernstein)">!ticket</strong> in den Chat, dann bist du bei der Verlosung dabei.</p>
        <a class="knopf" href="${EVENT.twitch}" target="_blank" rel="noopener">Zum Stream</a>
      </div>`;
  }

  if ("gewinn" in t) {
    html += `
      <div class="karte gewinn">
        <h3>Heute zu gewinnen</h3>
        ${t.gewinn ? `<p class="gewinn-name">${esc(t.gewinn)}</p>` : `<p class="leise">Wird im Stream verraten …</p>`}
        ${t.link ? `<p style="margin-top:6px"><a href="${esc(t.link)}" target="_blank" rel="noopener">Ansehen und Größentabelle ↗</a></p>` : ""}
        ${stream || t.quiz ? "" : `<p class="leise" style="margin-top:6px">Wie du mitmachst, erfährst du im Discord.</p>`}
      </div>`;
  }

  if (stream && nr === heute.tag) html += playerHtml();

  if (t.extra === "bingo") {
    html += `
      <div class="karte">
        <h3>Spiel mit: Valorant-Bingo</h3>
        <p>Hol dir deine eigene Bingo-Karte und hak ab, was im Stream passiert. Nur zum Spaß, ohne Gewinn.</p>
        <a class="knopf zweit" href="bingo.html${heute.vorschau ? location.search : ""}">Zur Bingo-Karte</a>
      </div>`;
  }

  if (t.art === "off" || t.art === "evtl") {
    html += `
      <div class="karte">
        <h3>Heute kein Stream</h3>
        <p>${t.art === "evtl" ? "Heute gibt es eventuell keinen Stream. Schau im Discord vorbei, dort erfährst du es zuerst." : "Lea macht heute Pause. Damit dir nicht langweilig wird, gibt es etwas zum Knobeln."}</p>
        <a class="knopf zweit" href="spiele.html${heute.vorschau ? location.search : ""}">🎮 Zur Spielecke</a>
      </div>`;
  }

  if (t.quiz) html += quizHtml(t);

  if (t.extra === "kreuzwortraetsel") {
    html += `
      <div class="karte">
        <h3>Das große Kreuzworträtsel</h3>
        <p>14 Fragen rund um Weihnachten. Löse es direkt am Computer oder druck es aus und löse es per Hand.</p>
        <a class="knopf" href="kreuzwortraetsel.html${heute.vorschau ? location.search : ""}">Rätsel lösen</a>
      </div>`;
  }

  if (EVENT.discord) {
    html += `<p style="text-align:center;margin:16px 0 0;font-size:.9rem"><a href="${EVENT.discord}" target="_blank" rel="noopener">Diskutier mit im Discord</a></p>`;
  }

  const inhalt = document.getElementById("dlg-inhalt");
  inhalt.innerHTML = html;
  playerStarten();
  document.getElementById("dialog").showModal();
}

// ---------------- Start ----------------
document.getElementById("dialog").addEventListener("click", (e) => {
  if (e.target.id === "dialog") e.target.close(); // Klick auf den Hintergrund
});
// Beim Schließen: Stream-Player entfernen, sonst läuft der Ton weiter
document.getElementById("dialog").addEventListener("close", () => {
  document.querySelectorAll("#dlg-inhalt .player").forEach((p) => p.remove());
});
document.getElementById("twitch-link").href = EVENT.twitch;
if (EVENT.discord) document.getElementById("discord-link").href = EVENT.discord;
else document.getElementById("discord-wrap").remove();

baueKalender();
// Links zur Spielecke behalten im Vorschau-Modus den Tag bei
if (heute.vorschau) document.querySelectorAll('a[href="spiele.html"]').forEach((a) => { a.href += location.search; });

// Gedankenblase am Spielecke-Fuchs: kurz nach dem Öffnen der Seite, danach etwa alle 30 Sekunden für ein paar Sekunden
(() => {
  const blase = document.querySelector(".spiel-fuchs .denk");
  if (!blase || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const zeigen = () => {
    blase.classList.add("zeigen");
    setTimeout(() => blase.classList.remove("zeigen"), 5000);
  };
  setTimeout(zeigen, 1500);
  setInterval(zeigen, 30000);
})();
vorschauHinweis(heute);
