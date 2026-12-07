import { themes } from "./catalog.js";
import { field } from "./config.js";
const { width: W, height: H, horizon: V } = field;
export const scaleAt = (z) => 21 / (Math.max(-6, z) + 21);
export function project(lane, z) {
  const s = scaleAt(z);
  return { x: W / 2 + lane * 150 * s, y: V + 369 * s, s };
}
const horizons = [0.456, 0.57, 0.57, 0.54, 0.55, 0.59];
export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.texture = scene.textures.createCanvas("moving-world", W, H);
    this.ctx = this.texture.context;
    this.image = scene.add.image(W / 2, H / 2, "moving-world").setDepth(-10);
    this.city = scene.textures.get("corridor").getSourceImage();
    this.ground = scene.textures.get("ground").getSourceImage();
    this.zones = [
      this.city,
      ...[1, 2, 3, 4, 5].map((i) =>
        scene.textures.get("zone" + i).getSourceImage(),
      ),
    ];
  }
  draw(run, low, reduced) {
    const c = this.ctx,
      d = run.distance,
      theme = run.theme;
    const blend = Math.min(1, (d % 450) / 45);
    const backdrop = (id, alpha) => {
      if (alpha <= 0) return;
      const im = this.zones[id],
        split = Math.floor(im.height * horizons[id]);
      c.globalAlpha = alpha;
      c.drawImage(im, 0, 0, im.width, split, 0, 0, W, V);
      c.drawImage(im, 0, split, im.width, im.height - split, 0, V, W, H - V);
    };
    if (d >= 450 && blend < 1) backdrop((theme + 5) % 6, 1);
    backdrop(theme, d < 450 ? 1 : blend);
    c.globalAlpha = 1;
    // The painted ballast strip contains three tracks. Sample it in perspective
    // while preserving the illustrated embankments outside the playable lanes.
    const step = low ? 4 : 2;
    for (let y = V + 14; y < H; y += step) {
      const s = (y - V) / 369,
        z = 21 / s - 21,
        sw = 450 * s,
        phase = (((z + d) % 12) + 12) % 12;
      const sy = (this.ground.height - 2) * (1 - phase / 12);
      c.drawImage(
        this.ground,
        0,
        sy,
        this.ground.width,
        2,
        (W - sw) / 2,
        y,
        sw,
        step + 0.4,
      );
    }
    if (theme === 5 || theme === 3) {
      c.fillStyle = theme === 5 ? "#17223588" : "#40267455";
      c.beginPath();
      c.moveTo(W / 2, V);
      c.lineTo(W / 2 - 305, H);
      c.lineTo(W / 2 + 305, H);
      c.fill();
    }
    for (let i = 7; i >= 0; i--) {
      const z = (i * 22 + 176 - (d % 176) + 176) % 176;
      if (z < 1 || i % 3 === 2) continue;
      const s = scaleAt(z);
      for (const side of [-1, 1]) {
        const x = W / 2 + side * 245 * s,
          y = V + 369 * s;
        if (x < -65 || x > W + 65) continue;
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        this.scenery(c, theme, (i + (side === 1 ? 1 : 0)) % 3, side);
        c.restore();
      }
    }
    if (d > 650 && !reduced && !low) {
      c.strokeStyle = "#fff8d82b";
      c.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = V + ((d * 3 + i * 115) % 460),
          x = (i % 2 ? 1 : -1) * (y - V) * 0.64;
        c.beginPath();
        c.moveTo(W / 2 + x, y);
        c.lineTo(W / 2 + x * 1.08, y + 18);
        c.stroke();
      }
    }
    this.texture.refresh();
  }
  scenery(c, t, i, side) {
    c.lineWidth = 3;
    c.strokeStyle = "#302d3d";
    if (t === 4 || (i === 2 && t !== 5)) {
      c.fillStyle = "#695142";
      c.fillRect(-5, -87, 10, 87);
      for (const [x, y, r] of [
        [-13, -78, 25],
        [10, -88, 23],
        [1, -114, 20],
      ]) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fillStyle = t === 4 ? "#55955a" : "#657859";
        c.fill();
        c.stroke();
      }
      return;
    }
    c.fillStyle = t === 5 ? "#586071" : "#5c535c";
    c.fillRect(-4, -140, 8, 140);
    c.fillStyle = "#b9a58d";
    c.fillRect(0, -140, 2, 140);
    if (i === 0) {
      c.fillStyle = "#2f3440";
      c.fillRect(-11, -145, 22, 36);
      for (const [y, col] of [
        [-137, "#ff8562"],
        [-119, "#e6b15e"],
      ]) {
        c.beginPath();
        c.arc(0, y, 5, 0, 7);
        c.fillStyle = col;
        c.fill();
      }
    } else {
      const wide = t === 1 || t === 5 ? 115 : 52;
      c.fillStyle = t === 3 ? "#93dbd5" : "#354357";
      c.fillRect(-wide / 2, -130, wide, 25);
      c.strokeRect(-wide / 2, -130, wide, 25);
      c.fillStyle = "#f3d781";
      c.font = "bold 9px sans-serif";
      c.textAlign = "center";
      c.fillText(
        t === 1
          ? "STATION"
          : t === 5
            ? "TUNNEL"
            : themes[t].split(" ")[0].toUpperCase(),
        0,
        -114,
      );
    }
  }
  destroy() {
    this.scene.textures.remove("moving-world");
  }
}
