import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.BROWSER_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1.5,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
  await page.locator("#loading").waitFor({ state: "hidden" });
  // Seed a completed run in this disposable browser profile to exercise the real shop.
  await page.evaluate(async () => {
    const { save } = await import("/src/storage.js");
    save.settle({
      coins: 500,
      score: 1200,
      distance: 1050,
      time: 60,
      jumps: 4,
      slides: 2,
      powerups: 5,
    });
  });
  const click = (a) =>
    page
      .locator('[data-act="' + a + '"]:visible')
      .last()
      .click();
  await click("Crew");
  await click("buy-runner-nova");
  await click("back");
  await click("Shop");
  await click("buy-outfit-mint");
  await click("tab-board");
  await click("buy-board-pulse");
  await click("tab-accessory");
  await click("buy-accessory-bolt");
  await click("back");
  await click("Missions");
  await click("claim-pocket");
  assert.equal(await page.locator('[data-act="claim-pocket"]').count(), 0);
  await click("back");
  await click("Awards");
  assert.ok((await page.getByText("★ Unlocked").count()) >= 3);
  await click("back");
  await click("Settings");
  await page.locator('[data-setting="music"]').fill("18");
  await page.locator('[data-setting="reduced"]').check();
  await click("back");
  await page.reload();
  await page.locator("#loading").waitFor({ state: "hidden" });
  await page.evaluate(async () => {
    const { Gameplay } = await import("/src/game.js");
    const init = Gameplay.prototype.create;
    Gameplay.prototype.create = function () {
      init.call(this);
      window.testScene = this;
    };
  });
  const data = await page.evaluate(
    async () => (await import("/src/storage.js")).save.data,
  );
  assert.equal(data.balance, 130);
  assert.equal(data.equipped.runner, "nova");
  assert.equal(data.settings.music, 0.18);
  await click("play");
  await page.getByText("Move left", { exact: true }).waitFor();
  for (const key of ["a", "ArrowRight", "w", "s"])
    await page.keyboard.press(key);
  await page.getByText("Jump the barricade", { exact: true }).waitFor();
  await page.waitForFunction(() =>
    window.testScene.run.objects.some(
      (o) => o.live && o.type === "barrier" && o.z < 9 && o.z > 3,
    ),
  );
  await page.keyboard.press("ArrowUp");
  await page.getByText("Pick up the shield", { exact: true }).waitFor();
  await page.waitForFunction(() => !window.testScene.run.practice);
  await page.keyboard.press("Escape");
  await page.getByRole("heading", { name: "Run paused" }).waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.getByRole("heading", { name: "Run paused" }).waitFor();
  await click("resume");
  await page.waitForFunction(() =>
    window.testScene.player.texture.key.startsWith("nova-mint-bolt"),
  );
  const timing = await page.evaluate(async () => {
    const scene = window.testScene;
    scene.run.nextWave = Infinity;
    const samples = [];
    for (let i = 0; i < 6; i++) {
      scene.run.distance = 450 * i + 50;
      await new Promise((done) => setTimeout(done, 300));
      if (scene.run.theme !== i) throw Error("Missing environment " + i);
      samples.push(
        scene.environment.ctx.getImageData(170, 120, 1, 1).data.join(","),
      );
    }
    const times = [];
    let last = performance.now();
    for (let i = 0; i < 180; i++) {
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      times.push(now - last);
      last = now;
    }
    times.sort((a, b) => a - b);
    return {
      unique: new Set(samples).size,
      median: times[90],
      p95: times[171],
    };
  });
  assert.equal(timing.unique, 6);
  await click("Pause");
  await click("home");
  await click("Settings");
  await click("Reset");
  await click("confirm-reset");
  await click("back");
  await click("Crew");
  assert.ok(await page.locator('[data-act="buy-runner-nova"]').isDisabled());
  assert.deepEqual(errors, []);
  console.log(
    "Tutorial, inputs, purchases, rewards, saved gear, settings, six rendered environments and reset passed.",
    timing,
  );
} finally {
  await browser.close();
}
