import test from "node:test";
import assert from "node:assert/strict";
import { Simulation, metrics } from "./engine.ts";
import {
  defaults,
  terrain,
  risk,
  debt,
  energy,
  feasible,
  dist,
} from "./model.ts";
test("Risk sınırları ve açıklama toplamı", () => {
  const cells = terrain(123);
  assert.ok(cells.length >= 100);
  for (const p of cells) {
    const a = risk(p, defaults, 0),
      b = risk(p, { ...defaults, temp: 46, humidity: 0 }, 0);
    assert.ok(a.risk >= 0 && b.risk >= a.risk && b.risk <= 100);
    assert.equal(
      b.parts.reduce((a, b) => a + b),
      b.risk,
    );
  }
});
test("Borç artar ve gözlemde sıfırlanır", () => {
  assert.equal(debt(20, 140), 2);
  const s = new Simulation(defaults);
  for (let i = 0; i < 50; i++) s.step();
  assert.ok(s.smart.last.some((t) => debt(t, s.t) === 0));
});
test("Dönüş rezervi korunur ve şarj tamamlanır", () => {
  const s = new Simulation({ ...defaults, cap: 350 });
  assert.equal(
    feasible({ x: 1, y: 1 }, { x: 7, y: 5 }, { x: 1, y: 1 }, 45, s.c),
    false,
  );
  for (let i = 0; i < 2300; i++) {
    s.step();
    for (const f of [s.fixed, s.smart]) {
      const goals = f.units.map((u) => u.goal).filter((x) => x >= 0);
      assert.equal(new Set(goals).size, goals.length);
      for (const u of f.units)
        assert.ok(
          u.left - energy(dist(u, u.home), s.c) >= 0.12 * s.c.cap - 1e-6,
        );
    }
  }
  assert.ok(s.smart.units.some((u) => u.cycles > 0));
});
test("Ortak yangınlar, aynı tohum ve yangınlardan bağımsız kararlar", () => {
  const a = new Simulation({ ...defaults, scenario: 4 }),
    b = new Simulation(a.c),
    c = new Simulation(defaults);
  for (let i = 0; i < 480; i++) {
    a.step();
    b.step();
    c.step();
  }
  assert.deepEqual(a.fires, b.fires);
  assert.deepEqual(a.smart.units, c.smart.units);
  assert.ok(a.fires.length >= 4);
  for (const f of [a.smart, a.fixed]) {
    const m = metrics(f, a.cells, a.t, a.fires.length);
    assert.equal(
      m["Tespit edilen"] + m["Henüz tespit edilmemiş"],
      a.fires.length,
    );
    assert.equal(
      m["Uçuş (km)"],
      f.units.reduce((x, u) => x + u.km, 0),
    );
  }
  assert.notDeepEqual(
    a.fixed.units.map((u) => u.goal),
    a.smart.units.map((u) => u.goal),
  );
});

import { buildCountry, stepCountry, compareNation } from "./country.ts";
import { regions, coordinates } from "./regions.ts";
import weather from "./weather.json" with { type: "json" };
test("81 farklı il ve 11.664 coğrafi hücre eş zamanlı çalışır", () => {
  const world = buildCountry(defaults, weather);
  assert.equal(weather.length, 81);
  assert.equal(new Set(regions.map((p) => p.name)).size, 81);
  assert.equal(
    new Set(world.flatMap((s) => s.cells.map((p) => p.id))).size,
    11664,
  );
  for (let i = 0; i < 31; i++) stepCountry(world);
  for (const [i, s] of world.entries()) {
    assert.equal(s.t, 62);
    assert.equal(s.c.region, i);
    assert.equal(s.c.temp, weather[i].temp);
    assert.ok(s.cells.every((p) => p.alt > 0 && Number.isFinite(p.risk)));
    assert.ok(s.smart.units.every((u) => u.km > 0));
    const [lat, lon] = coordinates(i, 8, 4.5).map(Number);
    assert.equal(lat, regions[i].lat);
    assert.equal(lon, regions[i].lon);
  }
  const rows = compareNation(world);
  assert.equal(
    rows[1][2],
    world.reduce((n, v) => n + v.smart.found.size, 0),
  );
  assert.equal(
    rows[1][1] + rows[2][1],
    world.reduce((n, v) => n + v.fires.length, 0),
  );
});

import { priority, proximity, debtScore } from "./model.ts";
import { assign, sensed, cellStatus } from "./engine.ts";
test("Üç bileşen normalize edilir, pil yalnızca uygunluğu belirler", () => {
  assert.equal(priority({ risk: 80 }, 30, 0), 73);
  assert.equal(proximity(100), 0);
  assert.equal(debtScore(180), 100);
  assert.ok(proximity(1) > proximity(2));
});
test("Süre sınırı ve batarya kısıtı, atama borcu silmez", () => {
  const s = new Simulation({ ...defaults, count: 1 }),
    f = s.smart,
    u = f.units[0];
  u.goal = -1;
  f.last[10] = -4000;
  s.cells[10].risk = 0;
  assign(f, s.cells, s.c, 0);
  assert.equal(u.goal, 10);
  assert.equal(f.last[10], -4000);
  u.goal = -1;
  u.left = 5;
  assign(f, s.cells, s.c, 0);
  assert.equal(u.goal, -1);
  assert.equal(cellStatus(s, 10).waiting, true);
});
test("Yangın yalnız sensör kesişiminde operasyon kaydına girer", () => {
  const s = new Simulation({ ...defaults, count: 1 }),
    u = s.smart.units[0];
  const fire = { i: 0, x: 15, y: 8, r: 0.01, start: 0 };
  s.fires.push(fire);
  s.step();
  assert.equal(s.smart.found.size, 0);
  fire.x = u.x;
  fire.y = u.y;
  assert.ok(sensed(u, fire));
  s.step();
  assert.equal(s.smart.found.get(0).time, 4);
  const r = s.smart.found.get(0).r;
  s.step();
  assert.equal(s.smart.found.get(0).r, r);
});

import { capped, fleet } from "./engine.ts";
test("Tüm olaylarda tespit edilmeyene kalan süre eklenir", () => {
  const f = new Simulation(defaults).smart;
  f.found.set(0, { time: 90 });
  assert.equal(capped(f, [{ start: 30 }, { start: 60 }], 240), 2);
  assert.ok(Number.isNaN(capped(f, [], 240)));
});
test("Yalnız risk ve yalnız borç farklı uygun hedefleri seçer", () => {
  const c = { ...defaults, count: 1 },
    s = new Simulation(c);
  s.cells.forEach((p, i) => {
    p.risk = i === 0 ? 100 : 0;
    p.age = i === 1 ? 4000 : 90;
  });
  for (const [rule, i] of [
    ["risk", 0],
    ["age", 1],
    ["smart", 1],
  ]) {
    const f = fleet(c, s.cells, true, rule);
    assign(f, s.cells, c, 0);
    assert.equal(f.units[0].goal, i);
  }
});

test("Sabit filo bulunduğu hedefe kilitlenmeden şarj olur ve döner", () => {
  const s = new Simulation(defaults);
  for (let i = 0; i < 7200; i++) s.step();
  for (const u of s.fixed.units) {
    assert.ok(u.cycles >= 2);
    assert.ok(u.km > 100);
    assert.ok(u.minLeft >= 0.12 * s.c.cap - 1e-6);
  }
});
