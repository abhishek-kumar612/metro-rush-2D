import { save } from "./storage.js";
const cues = {
  click: [400, 530, 0.055],
  coin: [1080, 1630, 0.09],
  jump: [230, 640, 0.17],
  land: [130, 55, 0.08],
  slide: [310, 60, 0.13],
  left: [270, 190, 0.055],
  right: [240, 320, 0.055],
  warning: [560, 370, 0.26],
  train: [120, 42, 0.45],
  crash: [160, 36, 0.4],
  stumble: [180, 65, 0.2],
  expire: [790, 390, 0.18],
  purchase: [430, 930, 0.24],
  claim: [520, 1300, 0.28],
  record: [650, 1600, 0.38],
  over: [280, 75, 0.42],
  count: [410, 410, 0.1],
  go: [610, 1200, 0.2],
  magnet: [320, 820, 0.2],
  board: [250, 990, 0.3],
  double: [580, 1160, 0.22],
  mega: [770, 1560, 0.28],
  sneakers: [440, 880, 0.18],
  shield: [380, 760, 0.33],
};
export class AudioBus {
  unlock() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.mix();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    } catch {}
  }
  mix() {
    if (this.ctx)
      this.master.gain.setTargetAtTime(
        save.data.settings.mute ? 0 : save.data.settings.master * 0.32,
        this.ctx.currentTime,
        0.025,
      );
  }
  tone(f, end, duration, level, type = "sine", at = 0) {
    if (!this.ctx || this.ctx.state !== "running" || !level) return;
    const t = this.ctx.currentTime + at,
      o = this.ctx.createOscillator(),
      g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.002, level), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    o.connect(g);
    g.connect(this.master);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
    o.start(t);
    o.stop(t + duration + 0.01);
  }
  fx(name) {
    const c = cues[name];
    if (c)
      this.tone(
        ...c,
        save.data.settings.effects * 0.52,
        ["crash", "train", "slide"].includes(name) ? "sawtooth" : "triangle",
      );
  }
  start() {
    this.stop();
    let beat = 0;
    const bass = [130.81, 130.81, 103.83, 116.54],
      lead = [
        523, 0, 622, 698, 0, 622, 466, 0, 523, 698, 784, 0, 622, 0, 466, 392,
      ];
    this.loop = setInterval(() => {
      const vol = save.data.settings.music,
        n = lead[beat % 16];
      if (n) this.tone(n, n, 0.105, vol * 0.24, "triangle");
      if (beat % 2 === 0) {
        const f = bass[Math.floor(beat / 8) % 4];
        this.tone(f, f, 0.19, vol * 0.52);
        this.tone(115, 42, 0.08, vol * 0.48);
      }
      beat++;
    }, 145);
  }
  stop() {
    clearInterval(this.loop);
  }
}
export const audio = new AudioBus();
