// Card definitions for Tidebinder: four suits told apart by colour AND shape,
// each card a small decision — strike, guard, mend, draw, or feed the chain.
export const SUITS = {
  ember: { name: "Ember", glyph: "▲", color: "#ff7a45", deep: "#7a2410", beats: "gale" },
  gale:  { name: "Gale",  glyph: "◆", color: "#ffd166", deep: "#7a5a10", beats: "root" },
  root:  { name: "Root",  glyph: "■", color: "#7ee08a", deep: "#1e5c2a", beats: "tide" },
  tide:  { name: "Tide",  glyph: "●", color: "#4cc9f0", deep: "#144a63", beats: "ember" },
};

export const CARDS = {
  spark:   { name: "Spark Jab",    suit: "ember", cost: 1, kind: "strike", power: 6,  text: "Strike for 6." },
  cinder:  { name: "Cinder Arc",   suit: "ember", cost: 2, kind: "strike", power: 11, text: "Strike for 11." },
  pyre:    { name: "Pyre Oath",    suit: "ember", cost: 3, kind: "strike", power: 17, text: "Strike for 17. Burn 2 of your shield." },
  gust:    { name: "Gust Cut",     suit: "gale",  cost: 1, kind: "strike", power: 5,  text: "Strike for 5. Draw 1 if chained." },
  cyclone: { name: "Cyclone Waltz",suit: "gale",  cost: 2, kind: "strike", power: 8,  text: "Strike for 8. Gain 1 energy." },
  zephyr:  { name: "Zephyr Veil",  suit: "gale",  cost: 1, kind: "guard",  power: 7,  text: "Gain 7 shield." },
  thorn:   { name: "Thorn Riposte",suit: "root",  cost: 1, kind: "guard",  power: 6,  text: "Gain 6 shield. Strike back 3." },
  oak:     { name: "Oakheart",     suit: "root",  cost: 2, kind: "guard",  power: 13, text: "Gain 13 shield." },
  bloom:   { name: "Bloom Mending",suit: "root",  cost: 2, kind: "mend",   power: 9,  text: "Mend 9 life." },
  wave:    { name: "Wave Lash",    suit: "tide",  cost: 1, kind: "strike", power: 6,  text: "Strike for 6." },
  undertow:{ name: "Undertow",     suit: "tide",  cost: 2, kind: "drain",  power: 8,  text: "Strike for 8. Mend half the damage." },
  moonwell:{ name: "Moonwell",     suit: "tide",  cost: 1, kind: "draw",   power: 2,  text: "Draw 2 cards." },
  surge:   { name: "Surge Sigil",  suit: "tide",  cost: 0, kind: "energy", power: 1,  text: "Gain 1 energy. Draw 1 if chained." },
  quake:   { name: "Quake Verse",  suit: "root",  cost: 3, kind: "strike", power: 15, text: "Strike for 15. Gain 5 shield." },
  storm:   { name: "Storm Herald", suit: "gale",  cost: 3, kind: "strike", power: 14, text: "Strike for 14. Draw 1." },
  deluge:  { name: "Deluge Crown", suit: "tide",  cost: 3, kind: "strike", power: 16, text: "Strike for 16. Mend 4." },
};

export const STARTER_DECK = [
  "spark", "spark", "cinder", "gust", "gust", "zephyr",
  "thorn", "oak", "bloom", "wave", "wave", "undertow",
  "moonwell", "surge", "spark", "wave",
];

export const REWARD_POOL = ["pyre", "cyclone", "quake", "storm", "deluge", "cinder", "oak", "undertow"];

export const FOES = [
  { name: "Mira the Ferryman", title: "Keeper of the First Crossing", hp: 36, suit: "tide",
    deck: ["wave", "wave", "zephyr", "moonwell", "gust", "thorn", "wave", "bloom"],
    taunt: "The river always collects its fare." },
  { name: "Bram Thornmantle", title: "Warden of the Sunken Orchard", hp: 48, suit: "root",
    deck: ["thorn", "oak", "quake", "wave", "bloom", "thorn", "cinder", "oak"],
    taunt: "Roots remember every debt." },
  { name: "Captain Vex", title: "Sovereign of the Drowned Court", hp: 60, suit: "ember",
    deck: ["cinder", "pyre", "storm", "cyclone", "undertow", "cinder", "zephyr", "pyre"],
    taunt: "Kneel, or be carried out with the tide." },
];

export function suitAdvantage(attackSuit, defenderSuit) {
  return SUITS[attackSuit]?.beats === defenderSuit;
}
