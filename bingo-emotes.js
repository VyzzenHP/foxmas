// Welches Emote als Stempel erscheint, wenn man ein Bingo-Feld abhakt.
// Gute Momente jubeln, Pech ist traurig/salzig, Teammate-Chaos bekommt das passende Gesicht.
// Achtung bei "GET …": "GET A HEADSHOT KILL" macht man selbst (gut), "GET WALL-BANGED", "GET CLUTCHED",
// "GET RUN-AND-GUNNED" passieren einem (schlecht).
// Fehlt ein Begriff hier, nimmt die Karte "Hype".
const BINGO_EMOTE = {
  // ---- große Momente ----
  "ACE": "Hype", "TEAM ACE": "Cheer", "ACE WITH CLASSIC": "Hype",
  "WIN OVERTIME": "GG", "WIN EVERY ROUND": "Cheer", "WIN 3 ROUNDS IN A ROW": "Dance",
  "WIN 2 ROUNDS IN A ROW": "Dance", "WIN A ROUND": "GG", "WIN PISTOL ROUND": "GG", "WIN 1V1": "Hype",
  "WIN MATCH WITH POSITIVE K/D": "GG", "WIN MATCH WITH NEGATIVE K/D": "Shy", "WIN ROUND WITHOUT WALKING": "Dance",
  "WIN ATTACK WITHOUT PLANTING": "GG", "CLUTCH A ROUND": "Hype",
  "TOP FRAG HALF": "Hype", "TOP FRAG MATCH": "Cheer", "TOP FRAG ROUND": "Hype", "TRIPLE DOUBLE SCORE": "Hype",
  // ---- Kills ----
  "GET FIRST BLOOD": "Hype", "GET LAST KILL IN A ROUND": "GG", "GET 2 KILLS IN A ROUND": "Hype",
  "GET 3 KILLS IN A ROUND": "Hype", "GET 10 KILLS": "GG", "GET 20 KILLS": "Hype", "GET 30 KILLS": "Cheer",
  "GET A WALL-BANG KILL": "WatchingYou", "GET A FLICK-SHOT KILL": "Hype", "GET A HEADSHOT KILL": "Hype",
  "GET A ONE-TAP KILL": "Hype", "GET A PISTOL KILL": "GG", "GET A SHERIFF KILL": "Hype",
  "GET A MARSHAL KILL": "Hype", "GET AN OPERATOR KILL": "Hype",
  "GET 1 KILL WITH MARSHAL": "GG", "GET 1 KILL WITH OPERATOR": "GG",
  "KILL THROUGH SMOKE": "WatchingYou", "KILL WITH AN ULT": "Hype", "KILL WITH AN ABILITY": "Dance",
  "KILL WITH ENEMY WEAPON": "NoU", "KILL WITH ODIN OR ARES": "Dance", "KILL WITH WEAPON ALT FIRE": "Hype",
  "RUN-AND-GUN KILL": "Dance", "DEAL 150 DAMAGE WITHOUT A KILL": "Salty",
  // ---- Pech & Tode ----
  "LOSE 1V1": "Cry", "LOSE A MATCH": "Cry", "LOSE A ROUND": "Salty", "LOSE 2 ROUNDS IN A ROW": "Salty",
  "LOSE 3 ROUNDS IN A ROW": "Cry", "LOSE PISTOL ROUND": "Salty", "WIN THE HALF BUT LOSE MATCH": "Cry",
  "DIE FROM SHOTGUN": "Cry", "DIE TO ABILITY": "Facepalm", "DIE TO EXPLOSIVE": "Facepalm", "DIE TO SPIKE": "Facepalm",
  "GET AIM PUNCHED": "Angry", "GET KILLED BY A FLICK-SHOT": "Salty", "GET KILLED WHILE PLANTING": "Cry",
  "GET KILLED THROUGH SMOKE": "Salty", "GET KILLED BY HEADSHOT": "Cry", "GET RUN-AND-GUNNED": "Salty",
  "GET TEAM-FLASHED": "Angry", "GET WALL-BANGED": "Salty", "GET FLASHED 3 TIMES": "Facepalm",
  "WHIFF EVERY SHOT": "Trash", "WASTE ULT": "Facepalm",
  // ---- Spike ----
  "PLANT SPIKE": "GG", "PLANT SPIKE IN THE OPEN": "Pleaseeee", "SURVIVE SPIKE": "Hype",
  "DEFUSE WITH ENEMIES ALIVE": "Hype", "DEFUSE HALF THE SPIKE": "Facepalm", "FAKE A DEFUSE": "NoU",
  "FAKE A PLANT": "NoU", "GIVE DEFUSE TO TEAMMATE": "PresentForYou",
  // ---- Überleben ----
  "SURVIVE 3 ROUNDS": "Comfy", "SURVIVE ROUND WITH 50HP": "Hype", "SURVIVE ULT": "Hype",
  // ---- Geld & Kauf ----
  "SPEND OVER 5,000 CREDS": "Moneyyyyy", "BUYOUT WITH NO ARMOR": "Moneyyyyy", "UPGRADE WEAPON": "Moneyyyyy",
  "CLASSIC ONLY ON BUY-ROUND": "Pleaseeee", "BUY TEAMMATE AN OPERATOR": "PresentForYou",
  "TEAMMATE BUYS YOU OPERATOR": "Love", "TEAMMATE FULL-BUYS 2ND ROUND": "Facepalm",
  "PICK UP ENEMY WEAPON": "NoU",
  // ---- lieb sein ----
  "COMPLIMENT TEAMMATE": "Love", "COMPLIMENT ENEMY PLAYER": "Hug", "ENCOURAGE TEAM 3 ROUNDS": "PatPat",
  "APOLOGIZE FOR BAD PLAY": "Shy", "BE CHILL 3 ROUNDS": "Comfy", "REVIVE TEAMMATE": "Hug", "REVIVE KAY/O": "Hug",
  "GET CARRIED": "Shy", "GET CLUTCHED": "Cry", "GET COACHED": "Noted", "WARM UP BEFORE MATCH": "Noted",
  "TELL A KNOCK-KNOCK JOKE": "Shy", "TALK IN A DIFFERENT ACCENT 1 ROUND": "Dance",
  "WALK AN ENTIRE ROUND": "Lurk", "BHOP TO SITE": "Dance", "DESTROY RAZE ROOMBA": "Hype",
  "QUEUE THE PREVIOUS MAP": "Facepalm",
  // ---- Teammate-Chaos ----
  "REPORT TOXIC PLAYER": "Ban", "HACK-USATION": "WatchingYou",
  "TEAMMATE AFK A WHOLE ROUND": "Sleep", "TEAMMATE DISCONNECT": "Sleep", "TEAMMATE NETWORK PROBLEMS": "Sleep",
  "TEAMMATE ASKS ABOUT RANK": "WatchingYou", "TEAMMATE INSTA-LOCKS": "Angry", "TEAMMATE STEALS AGENT": "Angry",
  "TEAMMATE TAKES YOUR SPOT": "NoU", "TEAMMATE SAYS \"UWU\" 3 ROUNDS": "Shy",
  "STOMPY TEAMMATE": "Facepalm", "TALKATIVE TEAMMATE": "Noted",
  "TERRIBLE TEAM CALL": "Facepalm", "TERRIBLE TEAM MIC": "Toxic", "TERRIBLE TEAM SMOKE": "Facepalm",
  "TERRIBLE TEAM RUSH": "Facepalm", "TERRIBLE TEAM ROTATION": "Facepalm", "TERRIBLE TEAM WALL": "Facepalm",
  "WHOLE TEAM OVER-ROTATES": "Facepalm",
};
