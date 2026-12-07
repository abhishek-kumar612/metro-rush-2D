export const crew = [
  ["jax", "Jax", 0, "#ffae34", "#b84445", "#ac6747", "cap"],
  ["nova", "Nova", 120, "#a884ff", "#392d68", "#704739", "puffs"],
  ["finn", "Finn", 180, "#56d6b5", "#ff9245", "#c68b67", "beanie"],
  ["zuri", "Zuri", 240, "#ff7497", "#31acaa", "#81503d", "braids"],
  ["atlas", "Atlas", 320, "#6da9fa", "#f4cb65", "#ba8868", "visor"],
];
export const inventory = {
  runner: crew.map(([id, name, price, color]) => ({ id, name, price, color })),
  outfit: [
    { id: "original", name: "Original jacket", price: 0 },
    { id: "mint", name: "Mint varsity", price: 85, color: "#43d2a6" },
    { id: "rose", name: "Cherry bomber", price: 110, color: "#f76786" },
  ],
  board: [
    { id: "classic", name: "Street deck", price: 0, color: "#ffc84e" },
    { id: "pulse", name: "Pulse deck", price: 150, color: "#b491ff" },
    { id: "wave", name: "Tidal deck", price: 200, color: "#48e3da" },
  ],
  accessory: [
    { id: "pack", name: "Courier pack", price: 0, color: "#ca5657" },
    { id: "bolt", name: "Bolt pack", price: 75, color: "#f4b32f" },
    { id: "orbit", name: "Orbit pack", price: 95, color: "#8e73db" },
  ],
};
export const powers = {
  magnet: {
    name: "Coin magnet",
    icon: "magnet",
    color: "#ef7997",
    duration: 9,
    weight: 25,
  },
  shield: {
    name: "Shield",
    icon: "shield",
    color: "#60dec1",
    duration: 18,
    weight: 22,
  },
  double: {
    name: "Double score",
    icon: "double",
    color: "#c79bff",
    duration: 9,
    weight: 20,
  },
  sneakers: {
    name: "Super sneakers",
    icon: "shoe",
    color: "#78baff",
    duration: 11,
    weight: 15,
  },
  board: {
    name: "Hoverboard",
    icon: "board",
    color: "#ff9a68",
    duration: 10,
    weight: 13,
  },
  mega: {
    name: "Mega coin",
    icon: "coin",
    color: "#ffd457",
    duration: 0,
    weight: 5,
  },
};
export const missions = [
  [
    "pocket",
    "Pocket change",
    "Collect 100 coins in one run",
    "bestCoins",
    100,
    60,
  ],
  [
    "mile",
    "Going the distance",
    "Travel 1,000 m in one run",
    "longest",
    1000,
    100,
  ],
  ["jump", "Clear the tracks", "Jump over 20 obstacles", "jumps", 20, 60],
  ["slide", "Under the wire", "Slide under 15 obstacles", "slides", 15, 60],
  ["power", "Power trip", "Activate 5 power-ups", "powerups", 5, 50],
  ["score", "Five figures", "Reach a score of 10,000", "best", 10000, 150],
  ["runs", "Regular rider", "Play 10 games", "games", 10, 75],
  ["record", "Personal best", "Beat an existing high score", "records", 1, 40],
];
export const themes = [
  "Downtown Metro",
  "Railway Station",
  "Sunset Works",
  "Neon City",
  "Greenway Park",
  "Underground",
];
export const defaultStats = {
  best: 0,
  lastScore: 0,
  longest: 0,
  distance: 0,
  lifetimeCoins: 0,
  games: 0,
  time: 0,
  bestCoins: 0,
  jumps: 0,
  slides: 0,
  powerups: 0,
  records: 0,
};
