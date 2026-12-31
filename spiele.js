// Spielecke: Fuchs-Memory und Plätzchen fangen. Bestwerte bleiben nur in diesem Browser.

const heute = heutigerTag();
if (heute.vorschau) document.getElementById("zurueck").href = "index.html" + location.search;
vorschauHinweis(heute);

const lies = (k, standard) => { try { return JSON.parse(localStorage.getItem(k)) ?? standard; } catch { return standard; } };
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const zeitText = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const main = document.querySelector("main.spiele");
const amPC = matchMedia("(min-width: 1000px) and (min-aspect-ratio: 5/4)");

// ---------------- Bestenliste (Cloudflare Worker, siehe Ordner bestenliste/) ----------------
// Ohne eingetragene Adresse (EVENT.bestenliste) bleibt die Bestenliste unsichtbar. Lokal zum Testen: wrangler dev auf Port 8787.
const Rangliste = (() => {
  const lokal = ["localhost", "127.0.0.1"].includes(location.hostname);
  const API = (EVENT.bestenliste || (lokal ? "http://127.0.0.1:8787" : "")).replace(/\/$/, "");
  const NAME = "foxmas-spielername";
  const bereich = document.getElementById("rangliste"), liste = document.getElementById("r-liste"), leer = document.getElementById("r-leer");
  const dlg = document.getElementById("eintragen"), form = document.getElementById("e-form"), feld = document.getElementById("e-name");
  const text = document.getElementById("e-text"), fehler = document.getElementById("e-fehler"), felder = document.getElementById("e-felder");
  const ok = document.getElementById("e-ok"), nein = document.getElementById("e-nein");
  let aktuell = null, offen = null;

  const anzeigeWert = (spiel, e) => spiel === "fang" ? `${e.wert} Punkte`
    : `${zeitText(e.wert)}${e.zuege ? ` <small>· ${e.zuege} Züge</small>` : ""}`;

  async function laden(spiel) {
    aktuell = spiel;
    if (!API) return;
    try {
      const r = await fetch(`${API}/bestenliste?spiel=${encodeURIComponent(spiel)}`);
      const d = await r.json();
      if (spiel !== aktuell) return;
      const ich = (lies(NAME, "") || "").toLowerCase();
      liste.replaceChildren(...d.liste.map((e) => {
        const li = document.createElement("li");
        if (ich && e.name.toLowerCase() === ich) li.className = "ich";
        const n = document.createElement("span"); n.className = "n"; n.textContent = e.name;
        const w = document.createElement("span"); w.className = "w"; w.innerHTML = anzeigeWert(spiel, { wert: Number(e.wert), zuege: Number(e.zuege) || 0 });
        li.append(n, w);
        return li;
      }));
      leer.hidden = d.liste.length > 0;
      bereich.hidden = false;
    } catch { bereich.hidden = true; }
  }

  // Nach einer geschafften Runde: Name eintragen anbieten
  function anbieten(spiel, wert, zuege, titel, beschreibung) {
    if (!API) return;
    offen = { spiel, wert, zuege };
    document.getElementById("e-titel").textContent = titel;
    text.textContent = beschreibung;
    fehler.textContent = "";
    felder.hidden = false; ok.hidden = false; ok.disabled = false;
    nein.textContent = "Nein danke";
    feld.value = lies(NAME, "") || "";
    dlg.showModal();
    if (!feld.value) feld.focus();
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!offen) return;
    const name = feld.value.trim();
    ok.disabled = true; fehler.textContent = "";
    try {
      const r = await fetch(`${API}/eintrag`, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...offen, name }) });
      const d = await r.json();
      if (!r.ok) { fehler.textContent = d.fehler || "Das hat leider nicht geklappt."; ok.disabled = false; return; }
      merke(NAME, name);
      text.textContent = d.platz ? `Du bist auf Platz ${d.platz} der Bestenliste! ${d.platz <= 3 ? "🎉" : "🦊"}` : "Eingetragen! 🦊";
      felder.hidden = true; ok.hidden = true; nein.textContent = "Schließen";
      offen = null;
      laden(aktuell);
    } catch {
      fehler.textContent = "Die Bestenliste ist gerade nicht erreichbar. Versuch es gleich nochmal.";
      ok.disabled = false;
    }
  });
  nein.addEventListener("click", () => { offen = null; dlg.close(); });
  return { laden, anbieten };
})();

// ---------------- Reiter ----------------
const reiter = { memory: document.getElementById("reiter-memory"), fang: document.getElementById("reiter-fang") };
function zeigeSpiel(name) {
  main.dataset.spiel = name;
  for (const [n, k] of Object.entries(reiter)) k.setAttribute("aria-selected", String(n === name));
  if (name === "fang") Fang.zeichnen(); else Fang.pause();
  Rangliste.laden(name === "fang" ? "fang" : `memory-${Memory.groesse()}`);
}
reiter.memory.addEventListener("click", () => zeigeSpiel("memory"));
reiter.fang.addEventListener("click", () => zeigeSpiel("fang"));

// ---------------- Fuchs-Memory ----------------
// Am PC 6x6 (18 Paare), am Handy 4x6 (12 Paare), damit die Emotes groß genug bleiben.
const Memory = (() => {
  const EMOTES = ["Hi", "Love", "Hype", "Comfy", "PresentForYou", "Eat", "Shy", "WatchingYou", "Cry", "Dance", "GG", "Sleep",
    "Lurk", "Noted", "Slurp", "Toxic", "Cheer", "Moneyyyyy"];
  const brett = document.getElementById("memory");
  const anzeige = { zuege: document.getElementById("m-zuege"), zeit: document.getElementById("m-zeit"),
    best: document.getElementById("m-best"), meldung: document.getElementById("m-meldung") };
  let offen = [], paare = 0, zuege = 0, start = 0, uhr = null, sperre = false, groesse = "";

  const bestKey = () => `foxmas-memory-best-${groesse}`;
  function bestAnzeigen() {
    const b = lies(bestKey(), null);
    anzeige.best.textContent = b ? zeitText(b.zeit) : "–";
    anzeige.best.title = b ? `${b.zuege} Züge` : "";
  }

  function neu() {
    clearInterval(uhr); uhr = null;
    const gross = amPC.matches;
    groesse = gross ? "6x6" : "4x6";
    const anzahl = gross ? 18 : 12;
    offen = []; paare = 0; zuege = 0; start = 0; sperre = false;
    anzeige.zuege.textContent = "0"; anzeige.zeit.textContent = "0:00"; anzeige.meldung.textContent = "";
    brett.classList.toggle("gross", gross);
    brett.style.setProperty("--spalten", gross ? 6 : 4);
    brett.style.setProperty("--zeilen", 6);
    const auswahl = [...EMOTES].sort(() => Math.random() - 0.5).slice(0, anzahl);
    const karten = [...auswahl, ...auswahl].sort(() => Math.random() - 0.5);
    brett.innerHTML = "";
    karten.forEach((emote) => {
      const k = document.createElement("button");
      k.className = "karte-m";
      k.dataset.emote = emote;
      k.setAttribute("aria-label", "Verdeckte Karte");
      k.innerHTML = `<span class="innen"><span class="seite rueck"></span><span class="seite vorn"><img src="assets/emotes/${emote}.png" alt=""></span></span>`;
      k.addEventListener("click", () => umdrehen(k));
      brett.appendChild(k);
    });
    bestAnzeigen();
    if (main.dataset.spiel !== "fang") Rangliste.laden(`memory-${groesse}`);
  }

  function umdrehen(k) {
    if (sperre || k.classList.contains("offen") || k.classList.contains("paar")) return;
    if (!uhr) {
      start = Date.now();
      uhr = setInterval(() => { anzeige.zeit.textContent = zeitText((Date.now() - start) / 1000); }, 250);
    }
    k.classList.add("offen");
    k.setAttribute("aria-label", k.dataset.emote);
    offen.push(k);
    if (offen.length < 2) return;
    zuege++;
    anzeige.zuege.textContent = zuege;
    const [a, b] = offen;
    offen = [];
    if (a.dataset.emote === b.dataset.emote) {
      a.classList.add("paar"); b.classList.add("paar");
      if (++paare === brett.children.length / 2) gewonnen();
    } else {
      sperre = true;
      setTimeout(() => {
        a.classList.remove("offen"); b.classList.remove("offen");
        a.setAttribute("aria-label", "Verdeckte Karte"); b.setAttribute("aria-label", "Verdeckte Karte");
        sperre = false;
      }, 900);
    }
  }

  function gewonnen() {
    clearInterval(uhr); uhr = null;
    const zeit = (Date.now() - start) / 1000;
    const alt = lies(bestKey(), null);
    const rekord = !alt || zeit < alt.zeit;
    if (rekord) merke(bestKey(), { zeit, zuege });
    anzeige.zeit.textContent = zeitText(zeit);
    anzeige.meldung.textContent = `Geschafft in ${zeitText(zeit)} mit ${zuege} Zügen! ${rekord ? "Neue Bestzeit! 🎉" : "🦊"}`;
    bestAnzeigen();
    Rangliste.anbieten(`memory-${groesse}`, Math.round(zeit * 10) / 10, zuege, "Geschafft!",
      `Alle Paare in ${zeitText(zeit)} mit ${zuege} Zügen${rekord ? " – neue Bestzeit!" : "."}`);
  }

  document.getElementById("m-neu").addEventListener("click", neu);
  // Wechselt man zwischen PC- und Handy-Größe, passt sich das Feld an (nur solange noch nicht gespielt wird)
  amPC.addEventListener("change", () => { if (!uhr) neu(); });
  neu();
  return { neu, groesse: () => groesse };
})();

// ---------------- Plätzchen fangen ----------------
const Fang = (() => {
  let hintergrund = null;
  const BEST = "foxmas-fang-best";
  const DAUER = 60, LEBEN = 3;
  const canvas = document.getElementById("fang");
  const ctx = canvas.getContext("2d");
  // Am PC Breitformat, am Handy Hochformat
  let W = 960, H = 640;
  function formatSetzen() {
    [W, H] = amPC.matches ? [960, 640] : [600, 820];
    canvas.width = W; canvas.height = H;
    hintergrund = null;
    korbX = zielX = W / 2;
  }
  const ueber = document.getElementById("f-ueber");
  const anzeige = { punkte: document.getElementById("f-punkte"), zeit: document.getElementById("f-zeit"), best: document.getElementById("f-best") };
  const bild = (src) => Object.assign(new Image(), { src });
  const B = {
    raum: bild("assets/zimmer-hintergrund.jpg"), fuchs: bild("assets/spiele/korbfuchs.webp"), kohle: bild("assets/spiele/kohle.webp"),
    lebkuchen: bild("assets/bau/lebkuchen.webp"), zuckerstange: bild("assets/bau/zuckerstange.webp"), stern: bild("assets/bau/stern.webp"),
  };
  const SORTEN = [
    { art: "lebkuchen", punkte: 10, groesse: 66, anteil: 0.48 },
    { art: "zuckerstange", punkte: 5, groesse: 44, anteil: 0.3 },
    { art: "stern", punkte: 25, groesse: 56, anteil: 0.08 },
    { art: "kohle", punkte: 0, groesse: 58, anteil: 0.14 },
  ];
  // Korb-Fuchs: 208x300 Bild, Korböffnung bei 47–88 % der Breite und 53 % der Höhe
  const FUCHS_H = 210, FUCHS_B = FUCHS_H * 208 / 300;
  const KORB_L = 0.466, KORB_R = 0.875, KORB_O = 0.535;
  const KORB_MITTE = (KORB_L + KORB_R) / 2, KORB_HALB = (KORB_R - KORB_L) / 2 * FUCHS_B;
  // Fangbereich: etwas breiter als der Korb und bis tief in den Korb hinein, damit man noch seitlich "reinrutschen" kann
  const FANG_HALB = KORB_HALB * 1.2, FANG_OBEN = -14, FANG_UNTEN = 70;

  let laeuft = false, pausiert = false, letzte = 0, rest = DAUER, punkte = 0, leben = LEBEN;
  let korbX = W / 2, zielX = W / 2, dinge = [], bisNeu = 0, funken = [], tasten = { l: false, r: false }, wackeln = 0;

  function hintergrundBauen() {
    // Leas Zimmer, abgedunkelt und leicht unscharf, damit die fallenden Sachen gut zu sehen sind
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.filter = "blur(3px) brightness(0.55) saturate(1.1)";
    const s = Math.max(W / B.raum.width, H / B.raum.height);
    x.drawImage(B.raum, (W - B.raum.width * s) / 2, (H - B.raum.height * s) / 2, B.raum.width * s, B.raum.height * s);
    x.filter = "none";
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(20,11,7,.35)"); g.addColorStop(0.7, "rgba(20,11,7,0)"); g.addColorStop(1, "rgba(20,11,7,.45)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    hintergrund = c;
  }

  function sorte() {
    let z = Math.random();
    for (const s of SORTEN) { if ((z -= s.anteil) < 0) return s; }
    return SORTEN[0];
  }

  function anzeigen() {
    anzeige.punkte.textContent = punkte;
    anzeige.zeit.textContent = Math.ceil(Math.max(0, rest));
    const b = lies(BEST, 0);
    anzeige.best.textContent = b || "–";
  }

  function start() {
    laeuft = true; pausiert = false; rest = DAUER; punkte = 0; leben = LEBEN;
    dinge = []; funken = []; bisNeu = 0.3; korbX = zielX = W / 2;
    ueber.hidden = true;
    anzeigen();
    letzte = performance.now();
    requestAnimationFrame(schritt);
  }

  function ende() {
    laeuft = false;
    const alt = lies(BEST, 0);
    const rekord = punkte > alt;
    if (rekord) merke(BEST, punkte);
    anzeigen();
    document.getElementById("f-titel").textContent = leben > 0 ? "Zeit um!" : "Oh nein, Kohle!";
    document.getElementById("f-text").textContent = `${punkte} Punkte${rekord ? " · Neuer Rekord! 🎉" : ` · Rekord: ${Math.max(alt, punkte)}`}`;
    document.getElementById("f-start").textContent = "Nochmal";
    ueber.hidden = false;
    if (punkte >= 5) Rangliste.anbieten("fang", punkte, null, leben > 0 ? "Zeit um!" : "Oh nein, Kohle!",
      `Du hast ${punkte} Punkte gefangen${rekord ? " – neuer Rekord!" : "."}`);
  }

  function pause() { if (laeuft) pausiert = true; }
  function weiter() { if (laeuft && pausiert && main.dataset.spiel === "fang") { pausiert = false; letzte = performance.now(); requestAnimationFrame(schritt); } }

  function schritt(t) {
    if (!laeuft || pausiert) return;
    const dt = Math.min(0.05, (t - letzte) / 1000);
    letzte = t;
    rest -= dt;
    const fortschritt = 1 - Math.max(0, rest) / DAUER;

    if (tasten.l) zielX -= 800 * dt;
    if (tasten.r) zielX += 800 * dt;
    zielX = Math.max(KORB_HALB, Math.min(W - KORB_HALB, zielX));
    korbX += (zielX - korbX) * Math.min(1, dt * 14);

    bisNeu -= dt;
    if (bisNeu <= 0) {
      const s = sorte();
      dinge.push({ ...s, x: 50 + Math.random() * (W - 100), y: -50, v: 190 + fortschritt * 260 + Math.random() * 70,
        dreh: Math.random() * 6, dv: (Math.random() - 0.5) * 3 });
      bisNeu = 0.7 - fortschritt * 0.38 + Math.random() * 0.25;
    }

    // Fangen: das Teil ist im Fangbereich rund um die Korböffnung
    const korbY = H - FUCHS_H + KORB_O * FUCHS_H;
    for (const d of dinge) {
      d.y += d.v * dt; d.dreh += d.dv * dt;
      if (!d.weg && d.y >= korbY + FANG_OBEN && d.y <= korbY + FANG_UNTEN && Math.abs(d.x - korbX) < FANG_HALB) {
        d.weg = true;
        if (d.art === "kohle") {
          leben--; wackeln = 0.4;
          funken.push({ x: d.x, y: korbY - 20, text: "Autsch!", farbe: "#ff8a7a", t: 0 });
        } else {
          punkte += d.punkte;
          funken.push({ x: d.x, y: korbY - 20, text: `+${d.punkte}`, farbe: "#ffd27a", t: 0 });
        }
      }
    }
    dinge = dinge.filter((d) => !d.weg && d.y < H + 60);
    funken.forEach((f) => { f.t += dt; f.y -= 60 * dt; });
    funken = funken.filter((f) => f.t < 0.8);
    wackeln = Math.max(0, wackeln - dt);

    zeichnen();
    anzeigen();
    if (rest <= 0 || leben <= 0) { ende(); return; }
    requestAnimationFrame(schritt);
  }

  function zeichnen() {
    if (!hintergrund && B.raum.complete && B.raum.naturalWidth) hintergrundBauen();
    if (hintergrund) ctx.drawImage(hintergrund, 0, 0); else { ctx.fillStyle = "#2a170d"; ctx.fillRect(0, 0, W, H); }

    // erst der Fuchs, dann die fallenden Sachen davor: so sieht man sie bis in den Korb fallen
    const wx = wackeln ? Math.sin(wackeln * 60) * 7 : 0;
    if (B.fuchs.complete) ctx.drawImage(B.fuchs, korbX - KORB_MITTE * FUCHS_B + wx, H - FUCHS_H, FUCHS_B, FUCHS_H);

    for (const d of dinge) {
      const b = B[d.art];
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(Math.sin(d.dreh) * 0.5);
      if (b.complete) {
        const h = d.groesse * (b.naturalHeight / b.naturalWidth || 1);
        ctx.drawImage(b, -d.groesse / 2, -h / 2, d.groesse, h);
      }
      ctx.restore();
    }

    ctx.font = "800 30px Nunito, sans-serif"; ctx.textAlign = "center";
    for (const f of funken) {
      ctx.globalAlpha = 1 - f.t / 0.8;
      ctx.strokeStyle = "rgba(20,11,7,.8)"; ctx.lineWidth = 5; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.farbe; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // Leben oben rechts
    ctx.font = "34px sans-serif"; ctx.textAlign = "right";
    for (let i = 0; i < LEBEN; i++) {
      ctx.globalAlpha = i < leben ? 1 : 0.25;
      ctx.fillText("❤️", W - 18 - i * 44, 50);
    }
    ctx.globalAlpha = 1;
  }

  // Steuerung
  const nachX = (e) => { const r = canvas.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * W; };
  canvas.addEventListener("pointermove", (e) => { zielX = nachX(e); });
  canvas.addEventListener("pointerdown", (e) => { zielX = nachX(e); canvas.setPointerCapture(e.pointerId); });
  addEventListener("keydown", (e) => {
    if (main.dataset.spiel !== "fang") return;
    if (["ArrowLeft", "a", "A"].includes(e.key)) { tasten.l = true; e.preventDefault(); }
    if (["ArrowRight", "d", "D"].includes(e.key)) { tasten.r = true; e.preventDefault(); }
  });
  addEventListener("keyup", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) tasten.l = false;
    if (["ArrowRight", "d", "D"].includes(e.key)) tasten.r = false;
  });
  document.addEventListener("visibilitychange", () => { document.hidden ? pause() : weiter(); });
  document.getElementById("f-start").addEventListener("click", start);
  reiter.fang.addEventListener("click", weiter);

  formatSetzen();
  amPC.addEventListener("change", () => { if (!laeuft) { formatSetzen(); zeichnen(); } });
  Promise.all(Object.values(B).map((b) => b.decode().catch(() => {}))).then(() => { anzeigen(); zeichnen(); });
  return { pause, zeichnen };
})();

if (new URLSearchParams(location.search).get("spiel") === "fang") zeigeSpiel("fang");
