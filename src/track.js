import { powers } from "./catalog.js";
export const horizon = 150;
export const obstacles = {
  train: "block",
  express: "block",
  barrier: "low",
  works: "low",
  cone: "low",
  crate: "low",
  fence: "low",
  sign: "high",
  signal: "block",
  tunnel: "high",
  roller: "block",
  gap: "low",
};
export const speedAt = (d) => Math.min(46, 19 + 27 * (1 - Math.exp(-d / 1700)));
export function makeWave(run, random = Math.random) {
  const safe = Math.max(
    -1,
    Math.min(1, run.safe + (random() < 0.55 ? 0 : random() < 0.5 ? -1 : 1)),
  );
  run.safe = safe;
  const lanes = [-1, 0, 1].filter((l) => l !== safe);
  if (random() < 0.5) lanes.reverse();
  const types = Object.keys(obstacles);
  const count = random() < Math.min(0.83, 0.24 + run.distance / 3500) ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const type =
      random() < Math.min(0.22, run.distance / 11000)
        ? "express"
        : types[Math.floor(random() * types.length)];
    run.spawn(type, lanes[i], horizon);
  }
  const pattern = Math.floor(random() * 7),
    n = pattern === 6 ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    let lane = safe,
      y = 0;
    if (pattern === 1)
      lane += Math.sin(f * Math.PI) * 0.38 * (safe === 1 ? -1 : 1);
    if (pattern === 2) lane += Math.sin(f * 2 * Math.PI) * 0.48;
    if (pattern === 3) y = Math.sin(f * Math.PI) * 1.05;
    if (pattern === 4) lane = lanes[0] + (safe - lanes[0]) * f;
    if (pattern === 5) {
      lane = lanes[0];
      y = 0.85 + Math.sin(f * Math.PI) * 0.25;
    }
    run.spawn(
      "coin",
      Math.max(-1, Math.min(1, lane)),
      horizon + 4 + i * 2.1,
      y,
    );
  }
  if (random() < 0.34) {
    let pick = random() * 100;
    const type =
      Object.keys(powers).find((k) => (pick -= powers[k].weight) < 0) || "mega";
    run.spawn(type, safe, horizon + 24);
  }
  return (
    Math.max(1.22, 2.05 - run.distance / 5200) * speedAt(run.distance) + 13
  );
}
