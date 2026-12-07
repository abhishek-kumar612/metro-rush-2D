import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.js";
import { makeWave, speedAt, obstacles } from "../src/track.js";
import { Save } from "../src/storage.js";
import { powers } from "../src/catalog.js";
const storage = () => {
  let raw = "";
  return { getItem: () => raw, setItem: (_, v) => (raw = v) };
};
const quiet = () => {
  const r = new Run();
  r.nextWave = Infinity;
  return r;
};
const step = (r, t) => {
  for (let i = 0; i < Math.round(t * 120); i++) r.tick(1 / 120);
};
test("lane limits, easing, airborne lane change, landing and slide recovery", () => {
  const r = quiet();
  r.action("left");
  assert.equal(r.action("left"), false);
  step(r, 0.04);
  assert.ok(r.x < 0 && r.x > -1);
  r.action("jump");
  r.action("right");
  step(r, 0.4);
  assert.ok(r.air > 1 && Math.abs(r.x) < 0.01);
  step(r, 0.5);
  assert.equal(r.jump, 0);
  r.action("slide");
  step(r, 1);
  assert.equal(r.slide, 0);
});
test("10,000 rows preserve a reachable adjacent safe lane at capped speed", () => {
  const r = quiet();
  for (let i = 0; i < 10000; i++) {
    r.distance = i;
    const prev = r.safe;
    r.objects.forEach((o) => (o.live = false));
    const spacing = makeWave(r);
    assert.ok(Math.abs(r.safe - prev) <= 1);
    assert.ok(
      !r.objects.some((o) => o.live && obstacles[o.type] && o.lane === r.safe),
    );
    assert.ok(spacing / speedAt(i) > 1.2);
    assert.ok(speedAt(i) <= 46);
  }
});
test("low, overhead and full-height collisions", () => {
  for (const [type, action, dead] of [
    ["crate", "jump", false],
    ["sign", "slide", false],
    ["train", "jump", true],
    ["crate", "slide", true],
    ["train", "right", false],
  ]) {
    const r = quiet();
    r.spawn(type, 0, 6);
    r.action(action);
    step(r, 0.4);
    assert.equal(r.dead, dead, type);
  }
});
test("coin deduplication, magnet, shield and hoverboard", () => {
  const r = quiet();
  r.spawn("coin", 0, 2);
  step(r, 0.3);
  assert.equal(r.coins, 1);
  r.activate("magnet");
  r.spawn("coin", -1, 8);
  step(r, 0.8);
  assert.equal(r.coins, 2);
  r.activate("shield");
  r.activate("board");
  assert.ok(!r.active.shield);
  r.spawn("train", 0, 0.1);
  step(r, 0.1);
  assert.ok(!r.dead && !r.active.board);
  step(r, 2);
  r.spawn("train", 0, 0.1);
  step(r, 0.1);
  assert.ok(r.dead);
});
test("every pickup, expiry, jump boost and multiplier", () => {
  for (const [id, p] of Object.entries(powers)) {
    const r = quiet();
    r.spawn(id, 0, 0.01);
    step(r, 0.05);
    assert.equal(r.powerups, 1);
    if (id === "mega") assert.equal(r.coins, 20);
    else {
      assert.ok(r.active[id]);
      if (id === "sneakers") {
        r.action("jump");
        step(r, 0.48);
        assert.ok(r.air > 1.8);
      }
      step(r, p.duration + 0.2);
      assert.equal(r.active[id], undefined);
    }
  }
  const a = quiet(),
    b = quiet();
  b.activate("double");
  step(a, 1);
  step(b, 1);
  assert.ok(Math.abs(2 * a.score - b.score) < 0.01);
});
test("long-run score and distance stable at 30 and 120 fps", () => {
  const a = quiet(),
    b = quiet();
  for (let i = 0; i < 30 * 1800; i++) a.tick(1 / 30);
  step(b, 1800);
  assert.ok(Math.abs(a.distance - b.distance) < 1);
  assert.ok(Math.abs(a.score - b.score) < 8);
});
test("validated persistence, insufficient funds, atomic purchases, records and one-time rewards", () => {
  const mem = storage(),
    s = new Save(mem),
    r = quiet();
  assert.equal(s.equip("runner", "nova"), false);
  Object.assign(r, { coins: 130, score: 1270, distance: 900, time: 45 });
  s.settle(r);
  s.settle(r);
  assert.equal(s.data.balance, 130);
  assert.ok(s.equip("runner", "nova"));
  assert.ok(s.equip("runner", "nova"));
  assert.equal(s.data.balance, 10);
  assert.ok(s.claim("pocket"));
  assert.equal(s.claim("pocket"), false);
  assert.deepEqual(new Save(mem).data, s.data);
  s.reset();
  assert.equal(new Save(mem).data.balance, 0);
  mem.setItem("", "!invalid");
  assert.equal(new Save(mem).data.stats.best, 0);
  new Save({
    getItem() {
      throw Error();
    },
    setItem() {
      throw Error();
    },
  }).persist();
});
