import test from "node:test";
import assert from "node:assert/strict";
import { aisle, backWall, display, resolve, walk, windowItems, wrap } from "../components/house/plan.ts";
import type { Bay } from "../lib/house";

test("a link to an individual piece takes precedence over a category and stale IDs are safe", () => {
  const bays: Bay[] = ["curls", "straight"].map((id) => ({
    id,
    name: id,
    href: "/",
    items: ["short", "long"].map((size) => ({ id: id + size, title: size, caption: "", src: "", href: "/" })),
  }));
  assert.deepEqual(resolve(bays, "straightlong", "curls"), { bay: 1, item: 1 });
  assert.deepEqual(resolve(bays, "retired", "curls"), { bay: 0, item: 0 });
  assert.equal(resolve(bays, "retired", "retired"), null);
  assert.equal(resolve([]), null);
});

test("the active product stays on view with no duplicates on small or large shelves", () => {
  for (const count of [1, 2, 3, 5, 14, 20, 28, 62, 133]) {
    for (let i = 0; i < count; i++) {
      const slot = windowItems(count, i);
      assert.equal(new Set(slot).size, Math.min(3, count));
      assert.equal(slot[count > 2 ? 1 : 0], i);
      assert.ok(slot.every((j) => j >= 0 && j < count));
    }
    assert.equal(wrap(-1, count), count - 1);
    assert.equal(wrap(count, count), 0);
  }
});

test("the last wall is always beyond the final populated display", () => {
  for (const museum of [true, false])
    for (const n of [1, 2, 3, 7, 8, 20, 40]) {
      const centres = new Set<string>();
      for (let b = 0; b < n; b++) {
        const p = display(b, museum);
        assert.ok(p.z > backWall(n, museum) + 1.9);
        centres.add(p.x + " " + p.z);
      }
      assert.equal(centres.size, n);
    }
});

test("free walking cannot enter the island, a painting, the bench or a wall", () => {
  const shop = walk(0.1, 4.23, false, -9);
  assert.ok(shop.x >= 2.08);
  assert.deepEqual(walk(-19, -25, false, -9), { x: -3.28, z: -8.02 });
  assert.ok(walk(0, 3.12, true, -9).z > 3.5);
  assert.ok(walk(0, -1.14, true, -9).z > -0.4);
  assert.ok(walk(1, 30, true, -9).z < 10);
});

test("guided steps around the centre stay inside the free walk area", () => {
  for (const museum of [true, false]) {
    const rear = backWall(7, museum),
      stops = aisle(museum, rear);
    assert.equal(stops[0].z, 9.35);
    assert.ok(stops.at(-1)!.z < rear + 1.2);
    for (let i = 1; i < stops.length; i++)
      for (let sample = 0; sample <= 20; sample++) {
        const ratio = sample / 20;
        const x = stops[i - 1].x * (1 - ratio) + stops[i].x * ratio;
        const z = stops[i - 1].z * (1 - ratio) + stops[i].z * ratio;
        const p = walk(x, z, museum, rear);
        assert.ok(Math.hypot(p.x - x, p.z - z) < 0.001, "stop " + i + " " + x + " " + z);
      }
  }
});
