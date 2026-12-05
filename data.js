// ================================================================
//  FOXMAS – Inhalte des Adventskalenders
//  Hier kannst du alles anpassen, ohne den Rest anzufassen.
//
//  art:    "normal" | "kurz" | "special" | "off" | "evtl"
//  titel:  Was an dem Tag passiert
//  gewinn: Was es zu gewinnen gibt (null = "Wird im Stream verraten")
//  zeit:   optional, wann der Stream startet, z. B. "ab 16:30 Uhr"
//  link:   optional, Seite zum Gewinn (z. B. Produktseite mit Größentabelle)
//  quiz:   true = an diesem Tag läuft ein Quiz im Discord (geantwortet wird dort über den Bot, Lösungen stehen nur in discord/quizfragen.md)
//  frage:  die Quizfrage, erscheint im Tagesfenster (die echte Seite bekommt jeden Tag nur die Tage bis heute)
//  extra:  "kreuzwortraetsel" | "bingo"
//  emote:  Dateiname aus assets/emotes (ohne .png), erscheint im Tagesfenster
//  fuchs:  Bild hinter dem geöffneten Türchen (assets/fuechse):
//          schlafen, winken, keks, geschenk, haekeln, zocken, kakao, weihnachtsmuetze,
//          lesen, notizbuch, backen, kugel, schneeball, herz, auto, laterne
//
//  Gewinne: Off Days bekommen die kleinen Sachen, im Stream wird es
//  von Tag zu Tag größer, die Highlights kommen ganz zum Schluss.
// ================================================================

const EVENT = {
  jahr: 2026,
  twitch: "https://www.twitch.tv/sukinakitsune",
  discord: "https://discord.gg/A6fkSYETH",
  raetselTag: 10, // an diesem Tag wird das Kreuzworträtsel freigeschaltet
};

const TAGE = {
  1:  { art: "kurz",    titel: "Craftmas",                   zeit: "ab 16:30 Uhr", gewinn: "10 € Steam-, Xbox- oder PSN-Guthaben", emote: "Hi", fuchs: "winken" },
  2:  { art: "normal",  titel: "Valorant",                   zeit: "ab 17:30 Uhr", gewinn: "10 € Riot-Games-Guthaben", emote: "Comfy", fuchs: "laterne" },
  3:  { art: "off",     titel: "Foxmas-Quiz",                gewinn: "5 € Steam-, Xbox- oder PSN-Guthaben", emote: "Noted", fuchs: "lesen",
        quiz: true,
        frage: "In welchem Jahr wurde das Weihnachtslied „Stille Nacht, heilige Nacht“ erstmals öffentlich aufgeführt?" },
  4:  { art: "normal",  titel: "Craftmas 3.0",               zeit: "ab ca. 21:00 Uhr", gewinn: "Jutebeutel mit Fuchs-Schlüsselanhänger", emote: "Hype", fuchs: "herz" },
  5:  { art: "normal",  titel: "Rocket League",              zeit: "ab 12:00 Uhr", gewinn: "Arm Sleeve „Liquid“ Grau-Schwarz, Größe L", link: "https://nyfter.com/en/products/nyfter-gaming-arm-sleeve-liquid?variant=44735215501578", emote: "Raid", fuchs: "auto" },
};
