import { field, pixelRatio } from "./config.js";
import { Loading, Screen, Gameplay, events } from "./game.js";
import { audio } from "./audio.js";
import { save } from "./storage.js";
import { missions } from "./catalog.js";
import { icon, art } from "./icons.js";
import { Controls } from "./input.js";
import {
  shop,
  tasks,
  statistics,
  settings,
  results,
  controlsPanel,
  button,
} from "./panels.js";
const $ = (s) => document.querySelector(s),
  modal = $("#modal"),
  arena = $("#playfield");
const tiles = [
  ["Crew", "Choose your runner", "#ee839e"],
  ["Shop", "Gear & cosmetics", "#76b9fa"],
  ["Missions", "Earn coin rewards", "#7ad9a1"],
  ["Awards", "Your achievements", "#ffba54"],
  ["Stats", "Lifetime records", "#bd95fb"],
];
$("#tiles").innerHTML = tiles
  .map(
    ([name, sub, c]) =>
      '<button class="tile" data-act="' +
      name +
      '" style="--accent:' +
      c +
      '">' +
      (name === "Crew"
        ? '<img class="tile-art portrait" alt="" id="crew-avatar">'
        : art(name)) +
      '<span class="chev">' +
      icon("arrow", 16) +
      "</span><strong>" +
      name +
      "</strong><small>" +
      sub +
      "</small></button>",
  )
  .join("");
$(".playIcon").innerHTML = icon("play", 22);
$("#pin").innerHTML = icon("pin", 13);
$("#keyboard").innerHTML = icon("keyboard", 20);
$(".expand").innerHTML = icon("expand");
$('[aria-label="Settings"]').innerHTML = icon("settings");
function header() {
  const d = save.data;
  $("#crew-avatar").src = "assets/" + d.equipped.runner + ".webp";
  $("#best").innerHTML =
    icon("cup", 18) + "<small>BEST</small>" + d.stats.best.toLocaleString();
  $("#wallet").innerHTML = icon("coin", 19) + d.balance.toLocaleString();
  const b = $('[data-act="mute"]');
  b.innerHTML = icon(d.settings.mute ? "mute" : "sound");
  b.ariaLabel = d.settings.mute ? "Unmute audio" : "Mute audio";
  document.body.classList.toggle("reduced", d.settings.reduced);
}
header();
let game,
  current = "",
  category = "outfit",
  stack = [],
  lastRun,
  unlocks = [],
  toastTimer,
  animation = 0;
const play = () => game.scene.getScene("Gameplay");
function toast(s) {
  $("#toast").textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 1600);
}
const sceneFor = (name) =>
  ({
    Crew: "Shop",
    Awards: "Missions",
    Stats: "Statistics",
    Pause: "Pause",
    Results: "GameOver",
    Controls: "Settings",
    Reset: "Settings",
  })[name] || name;
function jumpScreen(name) {
  const wanted = sceneFor(name);
  for (const id of [
    "Menu",
    "Shop",
    "Missions",
    "Statistics",
    "Settings",
    "Pause",
    "GameOver",
  ])
    if (id !== wanted && game.scene.isActive(id)) game.scene.stop(id);
  if (!game.scene.isActive(wanted)) game.scene.start(wanted);
}
function panel(name, push = true) {
  if (push && current && current !== name) stack.push(current);
  current = name;
  jumpScreen(name);
  const title =
    {
      Crew: "Runner crew",
      Stats: "Statistics",
      Results: "End of the line",
      Reset: "Reset progress?",
      Awards: "Achievements",
      Pause: "Run paused",
      Controls: "Controls guide",
    }[name] || name;
  const content =
    name === "Crew"
      ? shop("runner", true)
      : name === "Shop"
        ? shop(category, false)
        : name === "Missions"
          ? tasks()
          : name === "Awards"
            ? tasks(true)
            : name === "Stats"
              ? statistics()
              : name === "Settings"
                ? settings()
                : name === "Controls"
                  ? controlsPanel
                  : name === "Pause"
                    ? '<div class="actions">' +
                      button("Resume", "resume", true) +
                      button("Restart", "replay") +
                      button("Settings", "Settings") +
                      button("Return home", "home") +
                      "</div>"
                    : name === "Reset"
                      ? '<p>This clears your coins, purchases, missions, settings, and records on this device.</p><div class="actions">' +
                        button("Keep progress", "back") +
                        button("Reset all data", "confirm-reset") +
                        "</div>"
                      : results(lastRun, unlocks);
  $("#panel").innerHTML =
    '<div class="subhead"><h2>' +
    title +
    '</h2><button class="xbtn" aria-label="Close" data-act="back">' +
    icon("close", 18) +
    "</button></div>" +
    content;
  if (!modal.open) modal.showModal();
  if (name === "Results" && !save.data.settings.reduced) {
    const start = performance.now(),
      node = $("#resultScore");
    function count(now) {
      if (!node.isConnected) return;
      const f = Math.min(1, (now - start) / 650);
      node.textContent = Math.floor(
        lastRun.score * (1 - (1 - f) ** 3),
      ).toLocaleString();
      if (f < 1) animation = requestAnimationFrame(count);
    }
    animation = requestAnimationFrame(count);
    if (lastRun.record) {
      for (let i = 0; i < 26; i++) {
        const b = document.createElement("i");
        b.className = "confetti";
        b.style.cssText =
          "left:" +
          Math.random() * 100 +
          "%;background:" +
          ["#ffcd54", "#79dbc0", "#f0849d"][i % 3] +
          ";animation-delay:" +
          Math.random() * 0.3 +
          "s";
        $("#panel").append(b);
        b.addEventListener("animationend", () => b.remove(), { once: true });
      }
    }
  }
}
function clear() {
  cancelAnimationFrame(animation);
  if (modal.open) modal.close();
  stack = [];
  current = "";
}
function settle() {
  const p = play();
  if (
    game.scene.isActive("Gameplay") &&
    p.run &&
    !p.run.practice &&
    p.run.time > 0
  )
    save.settle(p.run);
  header();
}
function leave() {
  settle();
  clear();
  if (game.scene.isActive("Gameplay")) game.scene.stop("Gameplay");
  jumpScreen("Menu");
}
function launch() {
  leave();
  game.scene.stop("Menu");
  game.scene.start("Gameplay");
  document.activeElement?.blur();
}
function back() {
  if (stack.length) {
    panel(stack.pop(), false);
    return;
  }
  if (current === "Pause") {
    clear();
    game.scene.stop("Pause");
    play().resume();
  } else if (current === "Results") {
    leave();
  } else {
    clear();
    jumpScreen("Menu");
  }
}
function act(a) {
  audio.unlock();
  if (a !== "mute") audio.fx("click");
  if (a === "play" || a === "replay") return launch();
  if (a === "home") return leave();
  if (a === "back" || a === "resume") return back();
  if (a === "Pause") return play().pause();
  if (a === "skip") return play().finishLesson();
  if (a === "mute") {
    save.data.settings.mute = !save.data.settings.mute;
    save.persist();
    audio.mix();
    return header();
  }
  if (a === "expand") {
    const task = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.();
    task?.catch(() => toast("Fullscreen is unavailable in this browser"));
    return;
  }
  if (a.startsWith("tab-")) {
    category = a.slice(4);
    return panel("Shop", false);
  }
  if (a.startsWith("buy-")) {
    const [, cat, id] = a.split("-");
    if (save.equip(cat, id)) {
      audio.fx("purchase");
      header();
      panel(current, false);
    }
    return;
  }
  if (a.startsWith("claim-")) {
    if (save.claim(a.slice(6))) {
      audio.fx("claim");
      header();
      panel("Missions", false);
    }
    return;
  }
  if (a === "confirm-reset") {
    leave();
    save.reset();
    audio.mix();
    header();
    panel("Settings");
    return;
  }
  if (a === "Shop") category = "outfit";
  panel(a);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (b && !b.disabled) act(b.dataset.act);
});
document.addEventListener("input", (e) => {
  const b = e.target,
    k = b.dataset.setting;
  if (!k) return;
  save.data.settings[k] =
    b.type === "range"
      ? Number(b.value) / 100
      : b.type === "checkbox"
        ? b.checked
        : b.value;
  save.persist();
  audio.mix();
  header();
});
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  back();
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) back();
});
events.addEventListener("pause", () => {
  stack = [];
  panel("Pause", false);
});
events.addEventListener("over", (e) => {
  lastRun = e.detail;
  const before = missions.filter((m) => save.data.stats[m[3]] < m[4]);
  save.settle(lastRun);
  unlocks = before.filter((m) => save.data.stats[m[3]] >= m[4]);
  audio.fx(lastRun.record ? "record" : "over");
  header();
  panel("Results", false);
});
game = new Phaser.Game({
  type: Phaser.CANVAS,
  width: Math.round(field.width * pixelRatio),
  height: Math.round(field.height * pixelRatio),
  parent: "canvas",
  backgroundColor: "#26222d",
  banner: false,
  audio: { noAudio: true },
  render: { antialias: true, roundPixels: false },
  fps: { target: 60 },
  scene: [
    Loading,
    new Screen("Menu"),
    Gameplay,
    ...["Shop", "Missions", "Statistics", "Settings", "Pause", "GameOver"].map(
      (k) => new Screen(k),
    ),
  ],
});
new Controls(
  arena,
  (a) => {
    if (a === "pause") {
      if (current === "Pause") back();
      else if (!current) play().pause();
    } else play().action(a);
  },
  () => game.scene.isActive("Gameplay"),
);
window.addEventListener("blur", () => {
  if (game.scene.isActive("Gameplay")) play().pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && game.scene.isActive("Gameplay")) play().pause();
});
window.addEventListener("pagehide", (e) => {
  if (game.scene.isActive("Gameplay")) {
    play().pause();
    if (!e.persisted) settle();
  }
});
if (!document.documentElement.requestFullscreen) $(".expand").hidden = true;
