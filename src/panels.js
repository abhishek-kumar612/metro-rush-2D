import { inventory, missions } from "./catalog.js";
import { save } from "./storage.js";
import { icon } from "./icons.js";
import { runnerSvg, svgUrl } from "./sprites.js";
const button = (name, id, primary = false) =>
  '<button class="' +
  (primary ? "primary" : "secondary") +
  '" data-act="' +
  id +
  '">' +
  name +
  "</button>";
const metric = (v, k) =>
  '<div class="metric"><b>' + v + "</b><span>" + k + "</span></div>";
const descriptions = {
  runner: "Choose your runner for the next departure.",
  outfit: "Switch up your runner’s jacket.",
  board: "Pick a deck for the hoverboard power-up.",
  accessory: "Personalize your runner’s backpack.",
};
const categories = {
  runner: "Crew",
  outfit: "Outfits",
  board: "Boards",
  accessory: "Packs",
};
export function shop(cat, isCrew) {
  const d = save.data;
  return (
    (isCrew
      ? ""
      : '<div class="tabs">' +
        Object.entries(categories)
          .map(
            ([k, n]) =>
              '<button class="' +
              (cat === k ? "active" : "") +
              '" data-act="tab-' +
              k +
              '">' +
              n +
              "</button>",
          )
          .join("") +
        "</div>") +
    '<div class="row"><p class="description">' +
    descriptions[cat] +
    '</p><span class="resource">' +
    icon("coin", 16) +
    d.balance +
    '</span></div><div class="items">' +
    inventory[cat]
      .map((item) => {
        const owned = d.owned.includes(item.id),
          eq = d.equipped[cat] === item.id,
          can = owned || d.balance >= item.price;
        const e = { ...d.equipped, [cat]: item.id };
        let svg = runnerSvg(e, 0, cat !== "accessory");
        if (cat === "board")
          svg =
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 100"><g transform="rotate(25 45 50)" stroke="#242837" stroke-width="3"><rect x="32" y="9" width="28" height="80" rx="14" fill="' +
            item.color +
            '"/><path d="m49 25-13 27h9l-5 18 16-29h-10z" fill="#ffedaf"/><path d="M32 21h28m-29 54h30"/></g></svg>';
        return (
          '<div class="item"><img alt="' +
          item.name +
          ' preview" src="' +
          (cat === "runner" ? "assets/" + item.id + ".webp" : svgUrl(svg)) +
          '"><h3>' +
          item.name +
          '</h3><button class="secondary" data-act="buy-' +
          cat +
          "-" +
          item.id +
          '" ' +
          (!can || eq ? "disabled" : "") +
          ">" +
          (eq
            ? "✓ Equipped"
            : owned
              ? "Equip"
              : (can ? "Unlock · " : "Locked · ") + item.price + " coins") +
          "</button></div>"
        );
      })
      .join("") +
    "</div>"
  );
}
export function tasks(awards = false) {
  const d = save.data;
  return missions
    .map(([id, name, desc, k, max, reward]) => {
      const n = Math.min(max, Math.floor(d.stats[k])),
        done = n === max,
        claimed = d.claimed.includes(id);
      return (
        '<div class="mission"><div class="row"><h3>' +
        name +
        "</h3><small>" +
        (awards
          ? done
            ? "★ Unlocked"
            : "◇ Locked"
          : "+" + reward + " coins") +
        "</small></div><p>" +
        desc +
        '</p><progress value="' +
        n +
        '" max="' +
        max +
        '"></progress><div class="row"><span>' +
        n.toLocaleString() +
        " / " +
        max.toLocaleString() +
        "</span>" +
        (!awards
          ? claimed
            ? "Claimed ✓"
            : done
              ? button("Claim reward", "claim-" + id)
              : ""
          : "") +
        "</div></div>"
      );
    })
    .join("");
}
export function statistics() {
  const s = save.data.stats;
  return (
    '<div class="numbers">' +
    [
      [s.best, "High score"],
      [s.lastScore, "Last score"],
      [s.longest + " m", "Longest run"],
      [s.games, "Runs played"],
      [s.distance + " m", "Lifetime distance"],
      [
        Math.floor(s.time / 60) + "m " + Math.floor(s.time % 60) + "s",
        "Time on the rails",
      ],
      [s.lifetimeCoins, "Lifetime coins"],
      [s.bestCoins, "Most coins in one run"],
      [s.powerups, "Power-ups collected"],
      [s.records, "Records broken"],
    ]
      .map((a) => metric(...a))
      .join("") +
    "</div>"
  );
}
export function settings() {
  const s = save.data.settings;
  return (
    ["master", "music", "effects"]
      .map(
        (k) =>
          '<label class="setting">' +
          {
            master: "Master volume",
            music: "Music volume",
            effects: "Sound effects",
          }[k] +
          '<input type="range" aria-label="' +
          k +
          ' volume" data-setting="' +
          k +
          '" min="0" max="100" value="' +
          Math.round(s[k] * 100) +
          '"></label>',
      )
      .join("") +
    Object.entries({
      mute: "Mute audio",
      particles: "Particle effects",
      shake: "Screen shake",
      reduced: "Reduced motion",
    })
      .map(
        ([k, n]) =>
          '<label class="setting">' +
          n +
          '<input type="checkbox" data-setting="' +
          k +
          '" ' +
          (s[k] ? "checked" : "") +
          "></label>",
      )
      .join("") +
    '<label class="setting">Graphics quality<select data-setting="quality">' +
    ["Auto", "High", "Low"]
      .map(
        (k) =>
          "<option " +
          (s.quality === k ? "selected" : "") +
          ">" +
          k +
          "</option>",
      )
      .join("") +
    '</select></label><div class="actions">' +
    button("Controls guide", "Controls") +
    button("Reset progress", "Reset") +
    "</div>"
  );
}
export function results(r, unlocks) {
  return (
    '<p class="description">' +
    (r.record ? "★ New high score" : "Run complete") +
    '</p><div class="numbers">' +
    metric(
      '<span id="resultScore">' + Math.floor(r.score) + "</span>",
      "Final score",
    ) +
    metric(save.data.stats.best.toLocaleString(), "High score") +
    metric(Math.floor(r.distance) + " m", "Distance") +
    metric(r.coins, "Coins collected") +
    "</div>" +
    (unlocks.length
      ? "<p>Completed missions · " +
        unlocks.map((m) => m[1]).join(", ") +
        "</p>"
      : "") +
    '<div class="actions">' +
    button("Play again", "replay", true) +
    button("Home", "home") +
    "</div>"
  );
}
export const controlsPanel =
  '<div class="mission"><h3>Keyboard</h3><p>← / A and → / D change lanes. ↑ / W or Space jumps. ↓ / S slides. Esc or P pauses and resumes.</p><h3>Touch</h3><p>Swipe left or right to change lanes. Swipe up to jump or down to slide. Tap Ⅱ to pause.</p><h3>On the rails</h3><p>Jump striped barriers, slide beneath hanging signs, and switch lanes around trains. Gold coins unlock crew and gear in the shop. Pick up glowing tokens for temporary abilities.</p></div>';
export { button };
