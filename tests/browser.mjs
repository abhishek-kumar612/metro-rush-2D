import { chromium, firefox, webkit } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const executablePath =
  process.env.BROWSER_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const mobile = process.argv.includes("--mobile");
const engine = process.env.TEST_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch(
  engine === "chromium"
    ? {
        executablePath,
        headless: true,
        args: ["--disable-gpu", "--autoplay-policy=no-user-gesture-required"],
      }
    : { headless: true },
);
try {
  const context = await browser.newContext({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    hasTouch: mobile,
    ...(engine === "firefox" ? {} : { isMobile: mobile }),
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("dialog", (d) => d.dismiss());
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
  await page.locator("#loading").waitFor({ state: "hidden" });
  await page.evaluate(() => document.fonts.ready);
  await mkdir("test-results", { recursive: true });
  const shot = (n) =>
      page.screenshot({
        path:
          "test-results/" +
          engine +
          "-" +
          (mobile ? "mobile-" : "desktop-") +
          n +
          ".png",
      }),
    click = (a) =>
      page
        .locator('[data-act="' + a + '"]:visible')
        .last()
        .click();
  await shot("home");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  for (const id of [
    "Crew",
    "Shop",
    "Missions",
    "Awards",
    "Stats",
    "Settings",
    "Controls",
  ]) {
    await click(id);
    assert.ok(await page.locator("dialog").isVisible());
    if (id === "Shop") {
      await click("tab-board");
      assert.equal(await page.locator(".item").count(), 3);
    }
    if (id === "Settings") {
      await page.locator('[data-setting="quality"]').selectOption("High");
      await click("Reset");
      await click("back");
    }
    await click("back");
  }
  await click("play");
  await page.getByText("Move left", { exact: true }).waitFor();
  const area = await page.locator("#playfield").boundingBox();
  async function swipe(dx, dy) {
    const cdp = await context.newCDPSession(page),
      x = area.x + area.width * 0.5,
      y = area.y + area.height * 0.5;
    for (const [type, points] of [
      ["touchStart", [{ x, y }]],
      ["touchMove", [{ x: x + dx, y: y + dy }]],
      ["touchEnd", []],
    ])
      await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
    await cdp.detach();
  }
  const moves = [
    ["ArrowLeft", -75, 0],
    ["KeyD", 75, 0],
    ["Space", 0, -85],
    ["ArrowDown", 0, 85],
  ];
  for (const [key, x, y] of moves) {
    if (mobile) await swipe(x, y);
    else await page.keyboard.press(key.replace("Key", ""));
    await page.waitForTimeout(100);
  }
  await page.getByText("Collect a coin", { exact: true }).waitFor();
  await click("skip");
  await page.waitForTimeout(1300);
  await shot("run");
  await click("Pause");
  const score = await page.locator("#score").textContent();
  await page.waitForTimeout(350);
  assert.equal(await page.locator("#score").textContent(), score);
  await click("Settings");
  await click("back");
  await click("resume");
  await page.keyboard.press("p");
  await page.getByText("Run paused").waitFor();
  await page.keyboard.press("p");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await click("Pause");
  await click("replay");
  await page.waitForTimeout(3400);
  assert.ok(await page.locator("#arena").isVisible());
  await click("Pause");
  await click("home");
  await page.reload();
  await page.locator("#loading").waitFor({ state: "hidden" });
  await click("Stats");
  assert.ok(
    Number(
      await page
        .locator(".metric")
        .filter({ hasText: "Runs played" })
        .locator("b")
        .textContent(),
    ) >= 1,
  );
  await click("back");
  await click("play");
  await page
    .getByRole("heading", { name: "End of the line" })
    .waitFor({ timeout: 110000 });
  await shot("results");
  await click("home");
  // Repeated starts and stops must leave a single canvas and HUD.
  for (let i = 0; i < 4; i++) {
    await click("play");
    await click("Pause");
    await click("home");
  }
  assert.equal(await page.locator("#canvas canvas").count(), 1);
  assert.deepEqual(errors, []);
  await page.route("**/assets/corridor.webp", (r) => r.abort());
  await page.reload();
  await page.getByRole("link", { name: "Retry" }).waitFor();
  console.log(
    (mobile ? "Touch" : "Desktop") +
      " flow passed in " +
      (engine === "chromium" ? executablePath : engine),
  );
} finally {
  await browser.close();
}
