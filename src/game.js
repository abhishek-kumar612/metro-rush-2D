import { pixelRatio } from "./config.js";
import { Run } from "./run.js";
import { obstacles } from "./track.js";
import { powers, inventory, themes } from "./catalog.js";
import { runnerSvg, svgUrl } from "./sprites.js";
import { Environment, project } from "./environment.js";
import { save } from "./storage.js";
import { audio } from "./audio.js";
export const events = new EventTarget();
const send = (name, detail) =>
  events.dispatchEvent(new CustomEvent(name, { detail }));
const $ = (s) => document.querySelector(s);
export class Loading extends Phaser.Scene {
  constructor() {
    super("Loading");
  }
  preload() {
    const box = $(".loader");
    this.load.on("progress", (n) => {
      box.querySelector("progress").value = n * 100;
      box.querySelector("span").textContent =
        "Loading the line · " + Math.round(n * 100) + "%";
    });
    this.load.on("loaderror", () => {
      this.failed = true;
      box.querySelector("span").innerHTML =
        'Couldn’t load the artwork. <a href="./">Retry</a>';
    });
    this.load.image("cover", "assets/metro-cover.webp");
    this.load.image("corridor", "assets/corridor.webp");
    for (let i = 1; i < 6; i++)
      this.load.image("zone" + i, "assets/zone-" + i + ".webp");
    this.load.image("ground", "assets/track.webp");
    for (const id of [
      "coin",
      ...Object.keys(obstacles),
      ...Object.keys(powers),
    ])
      this.load.svg(id, "assets/sprites/" + id + ".svg", {
        width: 150,
        height: 180,
      });
    for (let i = 0; i < 8; i++)
      this.load.svg("jax" + i, "assets/sprites/jax-" + i + ".svg", {
        width: 135,
        height: 180,
      });
  }
  create() {
    if (this.failed) {
      $(".loader span").innerHTML =
        'Artwork unavailable. <a href="./">Retry</a>';
      return;
    }
    $("#loading").hidden = true;
    this.scene.start("Menu");
  }
}
export class Screen extends Phaser.Scene {
  constructor(key) {
    super(key);
  }
  create() {
    send("screen", this.sys.settings.key);
  }
}
const tutorial = [
  "Move left",
  "Move right",
  "Jump",
  "Slide",
  "Collect a coin",
  "Jump the barricade",
  "Pick up the shield",
];
const hints = [
  "← or A · Swipe left",
  "→ or D · Swipe right",
  "↑, W or Space · Swipe up",
  "↓ or S · Swipe down",
  "Follow the gold coin on your rail",
  "Jump as the striped barrier reaches you",
  "Stay in the shield’s lane",
];
export class Gameplay extends Phaser.Scene {
  constructor() {
    super("Gameplay");
  }
  create() {
    this.mode = "ready";
    this.cameras.main.setOrigin(0, 0).setZoom(pixelRatio);
    this.bonusTime = 0;
    this.run = new Run((t, v) => this.effect(t, v), !save.data.tutorial);
    if (!this.run.practice) this.startCoins();
    this.step = 0;
    this.count = 3;
    this.digit = 4;
    this.clock = 0;
    this.hudAt = 0;
    this.drawAt = 0;
    this.slow = 0;
    this.endDelay = 0;
    this.notice = 0;
    this.lastTheme = 0;
    this.environment = new Environment(this);
    this.world = this.run.objects.map(() =>
      this.add.image(0, 0, "coin").setOrigin(0.5, 1).setVisible(false),
    );
    this.shadow = this.add
      .ellipse(243, 735, 67, 13, 0x201b2a, 0.53)
      .setDepth(740);
    this.player = this.add
      .image(243, 735, "jax0")
      .setOrigin(0.5, 1)
      .setDepth(741);
    const deckColor = Phaser.Display.Color.HexStringToColor(
      inventory.board.find((x) => x.id === save.data.equipped.board).color,
    ).color;
    this.board = this.add
      .container(243, 732, [
        this.add.ellipse(0, 5, 83, 11, 0x60f3df, 0.42),
        this.add.ellipse(0, 0, 84, 15, deckColor).setStrokeStyle(3, 0x29283c),
        this.add.ellipse(-26, -2, 14, 4, 0xffe6af),
        this.add.ellipse(26, -2, 14, 4, 0xffe6af),
      ])
      .setVisible(false)
      .setDepth(740.5);
    this.aura = this.add
      .ellipse(243, 685, 96, 124, 0x64ebcf, 0.14)
      .setStrokeStyle(3, 0x8ff7d9, 0.85)
      .setVisible(false)
      .setDepth(740.8);
    this.bonus = this.add
      .text(0, 0, "", {
        fontFamily: "Cond, sans-serif",
        fontSize: "22px",
        color: "#ffe994",
        stroke: "#332638",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(901)
      .setVisible(false);
    this.particles = Array.from({ length: 40 }, () => ({
      sprite: this.add
        .circle(0, 0, 3, 0xffdb78)
        .setDepth(890)
        .setVisible(false),
      life: 0,
    }));
    this.keys = Array.from({ length: 8 }, (_, i) => "jax" + i);
    this.loadLook();
    this.environment.draw(this.run, false, false);
    $("#arena").hidden = false;
    $("#home").inert = true;
    $("header").inert = true;
    $("#hud").innerHTML =
      '<div class="hud-box"><small>SCORE</small><b id="score"></b></div><div class="hud-box"><small>COINS</small><b id="coins"></b></div><div class="hud-box"><small>DISTANCE</small><b id="distance"></b></div><button aria-label="Pause game" data-act="Pause">Ⅱ</button><div class="buffs"></div>';
    this.updateHud();
    this.announce("3");
    audio.fx("count");
    this.events.once("shutdown", () => {
      this.environment.destroy();
      audio.stop();
      $("#arena").hidden = true;
      $("#home").inert = false;
      $("header").inert = false;
      $("#lesson").innerHTML = "";
      $("#announcement").textContent = "";
      this.mode = "off";
    });
  }
  startCoins() {
    for (let i = 0; i < 7; i++) this.run.spawn("coin", 0, 22 + i * 3);
  }
  async loadLook() {
    const e = save.data.equipped;
    if (e.runner === "jax" && e.outfit === "original" && e.accessory === "pack")
      return;
    const run = this.run;
    const frames = await Promise.all(
      Array.from({ length: 8 }, async (_, i) => {
        const key = [e.runner, e.outfit, e.accessory, i].join("-");
        if (!this.textures.exists(key)) {
          const im = new Image(135, 180);
          im.src = svgUrl(runnerSvg(e, i));
          await im.decode();
          if (!this.textures.exists(key)) this.textures.addImage(key, im);
        }
        return key;
      }),
    ).catch(() => null);
    if (this.run === run && frames) this.keys = frames;
  }
  announce(s, sec = 0) {
    $("#announcement").textContent = s;
    this.notice = sec;
  }
  lesson() {
    if (!this.run.practice) return;
    $("#lesson").innerHTML =
      "<b>" +
      tutorial[this.step] +
      "</b>" +
      hints[this.step] +
      '<br><button data-act="skip">Skip training</button>';
    if (this.step >= 4) {
      for (const o of this.run.objects) o.live = false;
      this.run.spawn(
        ["coin", "barrier", "shield"][this.step - 4],
        this.run.lane,
        30,
      );
    }
  }
  nextLesson() {
    if (++this.step >= tutorial.length) this.finishLesson();
    else this.lesson();
  }
  finishLesson() {
    if (!this.run.practice) return;
    save.data.tutorial = true;
    save.persist();
    this.run = new Run((t, v) => this.effect(t, v));
    this.startCoins();
    this.world.forEach((s) => s.setVisible(false));
    $("#lesson").innerHTML = "";
    this.announce("GO!", 0.75);
  }
  action(a) {
    if (this.mode !== "running") return;
    const ok = this.run.action(a);
    if (
      ok &&
      this.run.practice &&
      ["left", "right", "jump", "slide"][this.step] === a
    )
      this.nextLesson();
  }
  effect(t, v) {
    if (t === "power") {
      audio.fx(v);
      this.announce(powers[v].name, 0.8);
      this.burst(12, powers[v].color);
      if (this.run.practice && this.step === 6) this.nextLesson();
    } else if (t === "coin") {
      audio.fx("coin");
      this.burst(6, "#ffd359");
      this.bonus
        .setText("+10")
        .setPosition(this.player.x + 26, this.player.y - 85);
      this.bonusTime = 0.35;
      if (this.run.practice && this.step === 4) this.nextLesson();
    } else if (t === "clear" && this.run.practice && this.step === 5)
      this.nextLesson();
    else if (t === "crash") {
      audio.fx("crash");
      audio.stop();
      this.mode = "ending";
      this.endDelay = 0.65;
      this.burst(15, "#ffa477");
      if (save.data.settings.shake && !save.data.settings.reduced)
        this.cameras.main.shake(190, 0.009);
    } else if (t === "warning") {
      audio.fx("warning");
      audio.fx("train");
      this.announce("Express approaching", 0.8);
    } else if (t === "milestone") {
      audio.fx("claim");
      this.burst(16, "#f9d261");
      this.announce(v + " m · +100", 1);
    } else if (t === "expire") {
      this.burst(5, powers[v].color);
      this.announce(powers[v].name + " ended", 0.7);
      audio.fx("expire");
    } else {
      audio.fx(t);
      if (t === "land") this.burst(4, "#d0b49c");
    }
  }
  burst(n, color) {
    if (!save.data.settings.particles || save.data.settings.reduced) return;
    for (const p of this.particles) {
      if (p.life > 0) continue;
      p.life = 0.3 + Math.random() * 0.3;
      p.vx = (Math.random() - 0.5) * 150;
      p.vy = -20 - Math.random() * 130;
      p.sprite
        .setPosition(this.player.x, this.player.y - (n === 4 ? 2 : 37))
        .setFillStyle(Phaser.Display.Color.HexStringToColor(color).color)
        .setVisible(true);
      if (--n === 0) break;
    }
  }
  pause() {
    if (!["ready", "running"].includes(this.mode)) return;
    this.beforePause = this.mode;
    this.mode = "paused";
    audio.stop();
    send("pause");
  }
  resume() {
    if (this.mode !== "paused") return;
    this.mode = this.beforePause;
    if (this.mode === "running") audio.start();
  }
  updateHud() {
    const r = this.run;
    $("#score").textContent = Math.floor(r.score).toLocaleString();
    $("#coins").textContent = r.coins;
    $("#distance").textContent = Math.floor(r.distance) + " m";
    $(".buffs").innerHTML =
      "<span>×" +
      (r.active.double ? 2 : 1) +
      "</span>" +
      Object.entries(r.active)
        .map(
          ([k, v]) =>
            '<span style="color:' +
            powers[k].color +
            '">' +
            powers[k].name +
            " " +
            Math.ceil(v) +
            "s</span>",
        )
        .join("");
  }
  update(_, ms) {
    if (!this.run || ["off", "paused", "over"].includes(this.mode)) return;
    const dt = Math.min(0.066, ms / 1000);
    this.clock += dt;
    if (this.mode === "ending") {
      this.endDelay -= dt;
      this.player.angle += dt * 65;
      this.player.alpha = Math.max(0.3, this.endDelay + 0.25);
      if (this.endDelay <= 0) {
        this.mode = "over";
        send("over", this.run);
      }
      return;
    }
    if (this.mode === "ready") {
      this.count -= dt;
      const digit = Math.ceil(this.count);
      if (digit > 0 && digit !== this.digit) {
        this.digit = digit;
        this.announce(String(digit));
        if (digit !== 3) audio.fx("count");
      }
      if (this.count <= 0) {
        this.mode = "running";
        audio.start();
        audio.fx("go");
        this.announce("GO!", 0.6);
        if (this.run.practice) this.lesson();
      }
    } else {
      let left = dt;
      while (left > 0 && this.mode === "running") {
        const step = Math.min(left, 1 / 100);
        this.run.tick(step);
        left -= step;
      }
      if (
        this.run.practice &&
        this.step >= 4 &&
        !this.run.objects.some((o) => o.live)
      )
        this.lesson();
    }
    const r = this.run,
      opts = save.data.settings;
    if (r.theme !== this.lastTheme) {
      this.lastTheme = r.theme;
      this.announce(themes[r.theme], 1.2);
    }
    if (this.bonusTime > 0) {
      this.bonusTime -= dt;
      this.bonus.y -= opts.reduced ? 0 : dt * 48;
      this.bonus
        .setVisible(this.bonusTime > 0)
        .setAlpha(Math.min(1, this.bonusTime * 6));
    }
    if (this.notice > 0 && (this.notice -= dt) <= 0) this.announce("");
    this.slow = Math.max(0, Math.min(150, this.slow + (ms > 26 ? 2 : -0.2)));
    const low =
      opts.quality === "Low" || (opts.quality === "Auto" && this.slow > 70);
    if (this.clock >= this.drawAt) {
      this.environment.draw(r, low, opts.reduced);
      this.drawAt = this.clock + (low ? 0.05 : 0.032);
    }
    for (let i = 0; i < r.objects.length; i++) {
      const o = r.objects[i],
        s = this.world[i];
      if (!o.live) {
        if (s.visible) s.setVisible(false);
        continue;
      }
      const p = project(o.lane, o.z),
        pickup = o.type === "coin" || powers[o.type];
      let w = pickup
        ? 65
        : o.type === "train" || o.type === "express"
          ? 135
          : 103;
      let h = pickup
        ? 76
        : o.type === "train" || o.type === "express"
          ? 202
          : 125;
      if (s.texture.key !== o.type) s.setTexture(o.type);
      s.setVisible(true)
        .setPosition(p.x, p.y - (pickup ? 17 + o.y * 70 : 0) * p.s)
        .setDisplaySize(
          w *
            p.s *
            (o.type === "coin"
              ? 0.7 + 0.3 * Math.abs(Math.cos(this.clock * 4 + o.z * 0.05))
              : 1),
          h * p.s,
        )
        .setDepth(p.y);
    }
    const p = project(r.x, 0),
      slide = r.slide > 0,
      bob = opts.reduced
        ? 0
        : Math.sin(this.clock * (this.mode === "ready" ? 4 : 20)) *
          (this.mode === "ready" ? 1.2 : 2.3);
    this.player
      .setTexture(
        this.keys[
          this.mode === "ready"
            ? 0
            : slide
              ? 2
              : r.jump
                ? 5
                : Math.floor(this.clock * 13) % 8
        ],
      )
      .setDisplaySize(slide ? 100 : 96, slide ? 64 : r.landing ? 110 : 127)
      .setPosition(p.x, p.y - r.air * 68 + bob - (r.active.board ? 8 : 0))
      .setAngle(
        (r.lane - r.x) * 18 +
          (slide ? -13 : 0) +
          (r.stumble ? Math.sin(this.clock * 44) * 17 : 0) +
          (r.celebrate ? Math.sin(this.clock * 20) * 8 : 0),
      )
      .setAlpha(r.grace && Math.sin(this.clock * 26) > 0 ? 0.55 : 1);
    this.shadow.setPosition(p.x, p.y).setScale(1 - r.air * 0.22);
    this.board
      .setVisible(!!r.active.board)
      .setPosition(p.x, this.player.y + 2)
      .setAngle(Math.sin(this.clock * 5) * 5);
    this.aura
      .setVisible(!!r.active.shield || r.pulse > 0)
      .setAlpha(
        r.active.shield ? Math.min(1, r.active.shield * 2) : r.pulse * 2,
      )
      .setPosition(p.x, this.player.y - 48);
    if (
      !low &&
      this.mode === "running" &&
      !opts.reduced &&
      !r.jump &&
      Math.floor(this.clock * 9) !== Math.floor((this.clock - dt) * 9)
    )
      this.burst(1, "#ab8b77");
    for (const puff of this.particles) {
      if (puff.life <= 0) continue;
      puff.life -= dt;
      puff.vy += 240 * dt;
      puff.sprite.x += puff.vx * dt;
      puff.sprite.y += puff.vy * dt;
      puff.sprite
        .setAlpha(Math.min(1, puff.life * 3))
        .setVisible(puff.life > 0);
    }
    if (this.clock > this.hudAt) {
      this.updateHud();
      this.hudAt = this.clock + 0.08;
    }
  }
}
