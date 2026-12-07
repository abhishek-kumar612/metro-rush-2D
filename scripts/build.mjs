import { cp, mkdir } from "node:fs/promises";
await mkdir("dist", { recursive: true });
for (const p of ["index.html", "style.css", "src", "assets"])
  await cp(p, "dist/" + p, { recursive: true });
console.log("Static game ready in dist/");
