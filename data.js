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
  bestenliste: "https://foxmas-bestenliste.foxmas.workers.dev", // globale Bestenliste der Spielecke (Ordner bestenliste/)
};

const TAGE = {
  1:  { art: "kurz",    titel: "Craftmas",                   zeit: "ab 16:30 Uhr", gewinn: "10 € Steam-, Xbox- oder PSN-Guthaben", emote: "Hi", fuchs: "winken" },
  2:  { art: "normal",  titel: "Valorant",                   zeit: "ab 17:30 Uhr", gewinn: "10 € Riot-Games-Guthaben", emote: "Comfy", fuchs: "laterne" },
  3:  { art: "off",     titel: "Foxmas-Quiz",                gewinn: "5 € Steam-, Xbox- oder PSN-Guthaben", emote: "Noted", fuchs: "lesen",
        quiz: true,
        frage: "In welchem Jahr wurde das Weihnachtslied „Stille Nacht, heilige Nacht“ erstmals öffentlich aufgeführt?" },
  4:  { art: "normal",  titel: "Craftmas 3.0",               zeit: "ab ca. 21:00 Uhr", gewinn: "Jutebeutel mit Fuchs-Schlüsselanhänger", emote: "Hype", fuchs: "herz" },
  5:  { art: "normal",  titel: "Rocket League",              zeit: "ab 12:00 Uhr", gewinn: "Arm Sleeve „Liquid“ Grau-Schwarz, Größe L", link: "https://nyfter.com/en/products/nyfter-gaming-arm-sleeve-liquid?variant=44735215501578", emote: "Raid", fuchs: "auto" },
  6:  { art: "off",     titel: "Foxmas-Quiz",                gewinn: "Discord Nitro", emote: "Eat", fuchs: "kakao",
        quiz: true,
        frage: "Nicht jeder isst zu Weihnachten Würstchen mit Kartoffelsalat. Wir schauen einmal nach Japan: Was ist dort seit einer Werbekampagne für viele das Weihnachtsessen?" },
  7:  { art: "normal",  titel: "Craftmas 3.0",               zeit: "ab 17:30 Uhr", gewinn: "Manga", emote: "Comfy", fuchs: "zocken" },
  8:  { art: "normal",  titel: "Craftmas 3.0",               zeit: "ab 16:30 Uhr", gewinn: "Minecraft Fox Light", emote: "Hype", fuchs: "winken" },
  9:  { art: "normal",  titel: "Valorant Bingo",             zeit: "ab 17:30 Uhr", extra: "bingo", gewinn: "Arm Sleeve „Sakura“ Weiß, Größe M", link: "https://nyfter.com/en/products/nyfter-gaming-arm-sleeve-sakura?variant=44735285657866", emote: "Dance", fuchs: "schneeball" },
  10: { art: "off",     titel: "Das große Kreuzworträtsel",  gewinn: "10 € Steam-, Xbox- oder PSN-Guthaben", emote: "Noted", fuchs: "notizbuch", extra: "kreuzwortraetsel" },
  11: { art: "normal",  titel: "Craftmas 3.0",               zeit: "ab 13:30 Uhr", gewinn: "Manga", emote: "Hug", fuchs: "kugel" },
  12: { art: "off",     titel: "Day Off",                    gewinn: "5 € Steam-, Xbox- oder PSN-Guthaben", emote: "Sleep", fuchs: "schlafen" },
  13: { art: "special", titel: "Kekse backen",               zeit: "ab 17:30 Uhr", gewinn: "Asia-Candy-Box", emote: "Eat", fuchs: "backen" },
  14: { art: "kurz",    titel: "Craftmas 3.0",               zeit: "ab 17:00 Uhr", gewinn: "Discord Nitro", emote: "Noted", fuchs: "keks" },
  15: { art: "normal",  titel: "Rocket League",              zeit: "ab 16:30 Uhr", gewinn: "20 € Steam-, Xbox- oder PSN-Guthaben", emote: "Raid", fuchs: "auto" },
  16: { art: "special", titel: "Valorant Agent Challenge",   zeit: "ab 17:30 Uhr", gewinn: "Arm Sleeve „Sakura“ Schwarz, Größe L", link: "https://nyfter.com/en/products/nyfter-gaming-arm-sleeve-sakura?variant=44735285854474", emote: "Toxic", fuchs: "zocken" },
  17: { art: "off",     titel: "Foxmas-Quiz",                gewinn: "Glücksfuchs", emote: "WatchingYou", fuchs: "lesen",
        quiz: true }, // Frage folgt
  18: { art: "special", titel: "Valorant Agent Challenge",   zeit: "ab 14:00 Uhr", gewinn: "Ramen-Bowl", emote: "Hype", fuchs: "winken" },
  19: { art: "normal",  titel: "Craftmas 3.0",               zeit: "ab 19:00 Uhr", gewinn: "Arm Sleeve „Sakura“ Weiß, Größe XL", link: "https://nyfter.com/en/products/nyfter-gaming-arm-sleeve-sakura?variant=44735285920010", emote: "Slurp", fuchs: "laterne" },
  20: { art: "special", titel: "Rocket League Customs",      zeit: "ab 13:00 Uhr", gewinn: "10 € Riot-Games-Guthaben", emote: "Raid", fuchs: "auto" },
  21: { art: "special", titel: "Valorant Agent Challenge",   zeit: "ab 17:00 Uhr", gewinn: "20 € Riot-Games-Guthaben", emote: "Toxic", fuchs: "zocken" },
  22: { art: "special", titel: "Valorant Customs",           zeit: "ab 16:00 Uhr", gewinn: "Mauspad", emote: "GG", fuchs: "geschenk" },
  23: { art: "special", titel: "Valorant Agent Challenge",   zeit: "ab 16:00 Uhr", gewinn: "Stream Deck (klein)", emote: "Cheer", fuchs: "herz" },
  24: { art: "special", titel: "Valorant Agent Challenge",   zeit: "ab 10:00 Uhr", gewinn: "Tastatur", emote: "PresentForYou", fuchs: "weihnachtsmuetze" },
};
