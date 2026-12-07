import { mkdir, writeFile } from "node:fs/promises";
import { runnerSvg, objectSvg } from "../src/sprites.js";
import { obstacles } from "../src/track.js";
import { powers } from "../src/catalog.js";
await mkdir("assets/sprites", { recursive: true });
for (const k of ["coin", ...Object.keys(obstacles), ...Object.keys(powers)])
  await writeFile("assets/sprites/" + k + ".svg", objectSvg(k));
for (let f = 0; f < 8; f++)
  await writeFile(
    "assets/sprites/jax-" + f + ".svg",
    runnerSvg({ runner: "jax", outfit: "original", accessory: "pack" }, f),
  );
