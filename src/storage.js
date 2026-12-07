import { inventory, missions, defaultStats } from "./catalog.js";
const key = "metro-rush.save.v1";
const defaults = () => ({
  version: 1,
  balance: 0,
  stats: { ...defaultStats },
  owned: ["jax", "original", "classic", "pack"],
  equipped: {
    runner: "jax",
    outfit: "original",
    board: "classic",
    accessory: "pack",
  },
  claimed: [],
  tutorial: false,
  settings: {
    master: 0.75,
    music: 0.4,
    effects: 0.8,
    mute: false,
    particles: true,
    shake: true,
    reduced:
      globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
      false,
    quality: "Auto",
  },
});
const safeNumber = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0;
export class Save {
  constructor(storage) {
    this.storage = storage;
    this.data = defaults();
    try {
      this.restore(JSON.parse(storage.getItem(key)));
    } catch {}
  }
  restore(s) {
    if (!s || s.version !== 1) return;
    const d = this.data;
    for (const k in d.stats)
      if (safeNumber(s.stats?.[k])) d.stats[k] = s.stats[k];
    if (safeNumber(s.balance)) d.balance = Math.floor(s.balance);
    for (const [cat, items] of Object.entries(inventory))
      for (const item of items) {
        if (
          Array.isArray(s.owned) &&
          s.owned.includes(item.id) &&
          !d.owned.includes(item.id)
        )
          d.owned.push(item.id);
        if (s.equipped?.[cat] === item.id && d.owned.includes(item.id))
          d.equipped[cat] = item.id;
      }
    for (const k in d.settings) {
      const v = s.settings?.[k];
      if (
        typeof v === typeof d.settings[k] &&
        (typeof v !== "number" || (safeNumber(v) && v <= 1)) &&
        (k !== "quality" || ["Auto", "High", "Low"].includes(v))
      )
        d.settings[k] = v;
    }
    d.claimed = missions
      .map((x) => x[0])
      .filter((k) => Array.isArray(s.claimed) && s.claimed.includes(k));
    d.tutorial = s.tutorial === true;
  }
  persist() {
    try {
      this.storage?.setItem(key, JSON.stringify(this.data));
    } catch {}
  }
  reset() {
    this.data = defaults();
    this.persist();
  }
  equip(cat, id) {
    const item = inventory[cat]?.find((i) => i.id === id);
    if (!item) return false;
    const d = this.data;
    if (!d.owned.includes(id)) {
      if (d.balance < item.price) return false;
      d.balance -= item.price;
      d.owned.push(id);
    }
    d.equipped[cat] = id;
    this.persist();
    return true;
  }
  claim(id) {
    const m = missions.find((x) => x[0] === id),
      d = this.data;
    if (!m || d.claimed.includes(id) || d.stats[m[3]] < m[4]) return false;
    d.claimed.push(id);
    d.balance += m[5];
    this.persist();
    return true;
  }
  settle(r) {
    if (r.settled) return;
    r.settled = true;
    const d = this.data,
      s = d.stats;
    const score = Math.floor(r.score);
    r.record = score > s.best;
    if (r.record && s.best > 0) s.records++;
    s.lastScore = score;
    s.best = Math.max(s.best, score);
    s.longest = Math.max(s.longest, Math.floor(r.distance));
    s.bestCoins = Math.max(s.bestCoins, r.coins);
    s.distance += Math.floor(r.distance);
    s.time += r.time;
    s.games++;
    s.lifetimeCoins += r.coins;
    d.balance += r.coins;
    for (const k of ["jumps", "slides", "powerups"]) s[k] += r[k];
    this.persist();
  }
}
let local;
try {
  local = globalThis.localStorage;
} catch {}
export const save = new Save(local);
