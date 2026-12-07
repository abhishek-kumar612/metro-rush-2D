import { makeWave, obstacles, speedAt } from "./track.js";
import { powers } from "./catalog.js";
export class Run {
  constructor(emit = () => {}, practice = false) {
    Object.assign(this, {
      emit,
      practice,
      distance: 0,
      time: 0,
      score: 0,
      coins: 0,
      jumps: 0,
      slides: 0,
      powerups: 0,
      lane: 0,
      x: 0,
      jump: 0,
      air: 0,
      jumpDuration: 0.82,
      jumpHeight: 1.35,
      slide: 0,
      safe: 0,
      nextWave: 0,
      dead: false,
      grace: 0,
      pulse: 0,
      landing: 0,
      stumble: 0,
      celebrate: 0,
      theme: 0,
      milestone: 0,
      active: {},
      objects: Array.from({ length: 120 }, () => ({ live: false })),
    });
  }
  spawn(type, lane, z, y = 0) {
    const o = this.objects.find((o) => !o.live);
    if (o)
      Object.assign(o, {
        type,
        lane,
        z,
        y,
        live: true,
        warned: false,
        checked: false,
      });
  }
  action(a) {
    if (this.dead) return false;
    if (a === "left" || a === "right") {
      const next = Math.max(
        -1,
        Math.min(1, this.lane + (a === "left" ? -1 : 1)),
      );
      if (next === this.lane) return false;
      this.lane = next;
    } else if (a === "jump") {
      if (this.jump) return false;
      this.slide = 0;
      this.jumpHeight = this.active.sneakers ? 2 : 1.35;
      this.jumpDuration = this.active.sneakers ? 1.04 : 0.82;
      this.jump = this.jumpDuration;
    } else if (a === "slide") {
      this.jump = 0;
      this.air = 0;
      this.slide = 0.79;
    } else return false;
    this.emit(a);
    return true;
  }
  activate(type) {
    this.powerups++;
    if (type === "mega") {
      this.coins += 20;
      this.score += 100;
    } else {
      if (type === "shield") delete this.active.board;
      if (type === "board") delete this.active.shield;
      this.active[type] = powers[type].duration;
    }
    this.pulse = 0.4;
    this.emit("power", type);
  }
  hit() {
    if (this.grace > 0) return;
    if (this.active.shield || this.active.board) {
      delete this.active.shield;
      delete this.active.board;
      this.grace = 1.5;
      this.stumble = 0.35;
      this.emit("stumble");
    } else if (!this.practice) {
      this.dead = true;
      this.emit("crash");
    }
  }
  tick(dt) {
    if (this.dead) return;
    const speed = speedAt(this.distance),
      travel = speed * dt;
    this.distance += travel;
    this.time += dt;
    this.score += (travel * 7 + dt * 3) * (this.active.double ? 2 : 1);
    this.x += (this.lane - this.x) * (1 - Math.exp(-17 * dt));
    this.grace = Math.max(0, this.grace - dt);
    this.slide = Math.max(0, this.slide - dt);
    this.pulse = Math.max(0, this.pulse - dt);
    this.landing = Math.max(0, this.landing - dt);
    this.stumble = Math.max(0, this.stumble - dt);
    this.celebrate = Math.max(0, this.celebrate - dt);
    if (this.jump) {
      this.jump = Math.max(0, this.jump - dt);
      this.air =
        Math.sin((Math.PI * this.jump) / this.jumpDuration) * this.jumpHeight;
      if (!this.jump) {
        this.landing = 0.13;
        this.emit("land");
      }
    }
    for (const k in this.active) {
      this.active[k] -= dt;
      if (this.active[k] <= 0) {
        delete this.active[k];
        this.emit("expire", k);
      }
    }
    if (!this.practice) {
      this.nextWave -= travel;
      if (this.nextWave <= 0) this.nextWave += makeWave(this);
      const mark = Math.floor(this.distance / 500);
      if (mark > this.milestone) {
        this.milestone = mark;
        this.celebrate = 0.7;
        this.score += 100;
        this.emit("milestone", mark * 500);
      }
      this.theme = Math.floor(this.distance / 450) % 6;
    }
    for (const o of this.objects) {
      if (!o.live) continue;
      const prev = o.z;
      o.z -= travel * (o.type === "express" ? 1.18 : 1);
      if (o.z < -9) {
        o.live = false;
        continue;
      }
      if (o.type === "express" && o.z < 65 && !o.warned) {
        o.warned = true;
        this.emit("warning");
      }
      const dx = Math.abs(o.lane - this.x);
      if (o.type === "coin") {
        const magnet = this.active.magnet && o.z < 18 && o.z > -3;
        if (magnet) {
          o.lane += (this.x - o.lane) * Math.min(1, dt * 12);
          o.y += (this.air - o.y) * Math.min(1, dt * 12);
        }
        if (
          o.z < 2.5 &&
          o.z > -2.5 &&
          (magnet || (dx < 0.49 && Math.abs(o.y - this.air) < 0.75))
        ) {
          o.live = false;
          this.coins++;
          this.score += 10;
          this.pulse = 0.16;
          this.emit("coin");
        }
        continue;
      }
      if (prev >= 0 && o.z <= 0 && !o.checked) {
        o.checked = true;
        if (dx > 0.47) continue;
        if (powers[o.type]) {
          o.live = false;
          this.activate(o.type);
          continue;
        }
        const kind = obstacles[o.type];
        if (kind === "low" && this.air > 0.53) {
          this.jumps++;
          this.emit("clear");
        } else if (kind === "high" && this.slide > 0) {
          this.slides++;
          this.emit("clear");
        } else this.hit();
        if (this.dead) break;
      }
    }
  }
}
