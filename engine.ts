import {
  bases,
  terrain,
  random,
  risk,
  energy,
  feasible,
  priority,
  maxMinutes,
  debtScore,
  proximity,
  dist,
  debt,
  type Cell,
  type Config,
  type Point,
} from "./model.ts";
export const clock = (t: number) =>
  [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export const radius = 0.62;
export const sensed = (sensor: Point, fire: Point & { r: number }) =>
  dist(sensor, fire) <= radius + fire.r;
export type Fire = Point & { i: number; start: number; r: number };
type Detection = Point & {
  r: number;
  start: number;
  time: number;
  area: number;
  id: string;
  zone: string;
};
export type Rule =
  "fixed" | "risk" | "age" | "smart" | "noRisk" | "noDebt" | "noNear";
export function fleet(
  c: Config,
  cells: Cell[],
  smart: boolean,
  rule: Rule = smart ? "smart" : "fixed",
) {
  const order = cells
    .map((_, i) => i)
    .sort(
      (a, b) =>
        cells[a].y - cells[b].y ||
        (cells[a].x - cells[b].x) * (Math.floor(cells[a].y) % 2 ? -1 : 1),
    );
  return {
    smart,
    rule,
    last: cells.map((p) => -p.age),
    found: new Map<number, Detection>(),
    units: Array.from({ length: c.count }, (_, i) => {
      const home = bases[i % 3];
      return {
        ...home,
        home,
        id: "İHA-0" + (i + 1),
        left: c.cap,
        minLeft: c.cap,
        km: 0,
        used: 0,
        cycles: 0,
        overlap: new Set<number>(),
        repeat: 0,
        checks: 0,
        goal: -1,
        mode: "Görevde",
        reason: "",
        route: order.filter((_, j) => j % c.count === i),
        cursor: 0,
        trail: [] as Point[],
      };
    }),
  };
}
export type Fleet = ReturnType<typeof fleet>;
export function cellStatus(s: Simulation, i: number, f = s.smart) {
  const p = s.cells[i],
    age = debt(f.last[i], s.t),
    unit = f.units.find((u) => u.goal === i);
  const available = f.units.filter(
    (u) => u.mode === "Görevde" && feasible(u, p, u.home, u.left, s.c),
  );
  const nearest = unit ?? available.sort((a, b) => dist(a, p) - dist(b, p))[0];
  const km = nearest ? dist(nearest, p) : Infinity;
  return {
    age,
    points: debtScore(age),
    near: proximity(km),
    score: priority(p, age, km),
    unit: unit?.id,
    reference: nearest?.id,
    waiting: age >= maxMinutes && !unit,
    eligible: !!nearest,
  };
}
export function assign(
  {
    units,
    last,
    smart,
    rule,
  }: Pick<Fleet, "units" | "last" | "smart" | "rule">,
  cells: Cell[],
  c: Config,
  t: number,
) {
  const f = { units, last, smart };
  for (const u of f.units) {
    if (u.mode !== "Görevde" || u.goal >= 0) continue;
    let best = -Infinity,
      oldest = -1;
    const busy = new Set(f.units.map((v) => v.goal));
    for (let j = 0; j < (f.smart ? cells.length : u.route.length); j++) {
      const i = f.smart ? j : u.route[(u.cursor + j) % u.route.length],
        p = cells[i];
      if (
        busy.has(i) ||
        (!f.smart && dist(u, p) < 1e-6) ||
        !feasible(u, p, u.home, u.left, c) ||
        (f.smart && t - f.last[i] < 30)
      )
        continue;
      const age = debt(f.last[i], t),
        km = dist(u, p),
        score =
          rule === "risk"
            ? p.risk
            : rule === "age"
              ? age
              : priority(p, age, km) -
                (rule === "noRisk"
                  ? 0.6 * p.risk
                  : rule === "noDebt"
                    ? 0.3 * debtScore(age)
                    : rule === "noNear"
                      ? 0.1 * proximity(km)
                      : 0),
        late =
          rule !== "risk" && rule !== "age" && age >= maxMinutes ? age : -1;
      if (!f.smart || late > oldest || (late === oldest && score > best)) {
        oldest = late;
        best = score;
        u.goal = i;
        u.reason =
          rule === "risk"
            ? "En yüksek risk"
            : rule === "age"
              ? "En uzun bekleme"
              : f.smart
                ? [
                    late >= 0
                      ? "60 dk sınırı aşıldı, en eski uygun görev"
                      : "Uygun hedefler arasında en yüksek öncelik",
                    "Risk " + p.risk.toFixed(1),
                    "borç " +
                      debtScore(age).toFixed(1) +
                      " (" +
                      age.toFixed(1) +
                      " dk)",
                    "yakınlık " + proximity(km).toFixed(1),
                    "öncelik " + score.toFixed(1) + "/100",
                    "batarya %" +
                      ((100 * u.left) / c.cap).toFixed(0) +
                      ", görev ve dönüş için yeterli",
                  ].join(" · ")
                : "Sabit tarama sırası";
        if (!f.smart) {
          u.cursor = (u.cursor + j + 1) % u.route.length;
          break;
        }
      }
    }
    if (u.goal < 0) {
      u.mode = "Dönüş";
      u.reason = "Uygun hedef kalmadı. Üsse dönüş.";
    }
  }
}
export function patrol(
  f: Fleet,
  cells: Cell[],
  fires: Fire[],
  c: Config,
  t: number,
) {
  for (const u of f.units) {
    if (u.mode === "Şarjda") {
      u.left = Math.min(c.cap, u.left + c.cap / 900);
      if (u.left === c.cap) {
        u.cycles++;
        u.mode = "Görevde";
      }
      continue;
    }
    const target = cells[u.goal] ?? u.home,
      d = dist(u, target),
      km = Math.min(c.speed / 1800, d);
    if (t % 20 === 0) {
      u.trail.push({ x: u.x, y: u.y });
      if (u.trail.length > 32) u.trail.shift();
    }
    if (d) {
      u.x += ((target.x - u.x) * km) / d;
      u.y += ((target.y - u.y) * km) / d;
    }
    u.km += km;
    u.used += energy(km, c);
    u.left -= energy(km, c);
    u.minLeft = Math.min(u.minLeft, u.left);
    let redundant = true,
      visible = false;
    for (const i of u.overlap)
      if (dist(cells[i], u) > radius) u.overlap.delete(i);
    for (
      let y = Math.max(0, Math.ceil(u.y - radius - 0.5));
      y <= Math.min(8, u.y + radius - 0.5);
      y++
    )
      for (
        let x = Math.max(0, Math.ceil(u.x - radius - 0.5));
        x <= Math.min(15, u.x + radius - 0.5);
        x++
      ) {
        const i = y * 16 + x;
        if (dist(cells[i], u) > radius) continue;
        visible = true;
        if (f.last[i] >= 0 && t - f.last[i] > 2 && t - f.last[i] < 60)
          u.overlap.add(i);
        if (!u.overlap.has(i)) redundant = false;
        if (t - f.last[i] > 2 || f.last[i] < 0) u.checks++;
        f.last[i] = t;
      }
    if (visible && redundant) u.repeat += km;
    fires.forEach((fire, i) => {
      if (!f.found.has(i) && sensed(u, fire))
        f.found.set(i, {
          x: fire.x,
          y: fire.y,
          r: fire.r,
          start: fire.start,
          time: t,
          area: 100 * Math.PI * fire.r ** 2,
          id: u.id,
          zone: cells[fire.i].id,
        });
    });
    if (km === d) {
      if (u.goal < 0) {
        u.mode = "Şarjda";
        u.reason = "Enerji ikmali";
      }
      u.goal = -1;
    }
  }
  assign(f, cells, c, t);
}
function spread(
  fires: Fire[],
  cells: Cell[],
  c: Config,
  t: number,
  r: () => number,
) {
  if (
    (t === 10 && c.scenario === 4) ||
    (t % 60 === 0 &&
      r() < cells.reduce((s, p) => s + (p.risk / 100) ** 3, 0) / cells.length)
  ) {
    const pool = cells
      .map((p, i) => ({ i, w: r() ** (1 / Math.max(0.01, p.risk / 100) ** 3) }))
      .filter((p) => !fires.some((a) => a.i === p.i))
      .sort((a, b) => b.w - a.w);
    for (const { i } of pool.slice(0, t === 10 ? 4 : 1)) {
      const { x, y } = cells[i];
      fires.push({ i, x, y, start: t, r: 0.01 });
    }
  }
  grow(fires, cells);
}
export function grow(fires: Fire[], cells: Cell[]) {
  for (const a of fires) {
    const p = cells[a.i],
      dr = 0.00012 * (1 + p.wind / 25) * (1 + p.dry / 50),
      angle = (p.dir * Math.PI) / 180;
    a.r += dr;
    a.x += dr * 0.7 * Math.sin(angle);
    a.y -= dr * 0.7 * Math.cos(angle);
  }
}
export function capped(f: Fleet, fires: Fire[], t: number) {
  return (
    fires.reduce(
      (sum, a, i) => sum + (f.found.get(i)?.time ?? t) - a.start,
      0,
    ) /
    60 /
    fires.length
  );
}
export function metrics(f: Fleet, cells: Cell[], t: number, count: number) {
  const sum = (key: "km" | "used" | "cycles" | "repeat") =>
    f.units.reduce((a, b) => a + b[key], 0);
  const hits = [...f.found.values()],
    area = f.last.filter((n) => n >= 0).length,
    critical = cells.filter((p) => p.risk >= 75).length;
  return {
    "Ortalama tespit (dk)":
      hits.reduce((a, b) => a + b.time - b.start, 0) / 60 / hits.length,
    "Tespit edilen": hits.length,
    "Henüz tespit edilmemiş": count - hits.length,
    "Uçuş (km)": sum("km"),
    "Enerji (Wh)": sum("used"),
    "Kritik kontrol (%)":
      (100 *
        cells.filter(
          (p, i) => p.risk >= 75 && t - f.last[i] <= 900 && f.last[i] >= 0,
        ).length) /
      critical,
    "Kapsam (%)": (100 * area) / cells.length,
    "Ortalama borç (dk)":
      f.last.reduce((a, b) => a + debt(b, t), 0) / cells.length,
    "Tespitte ortalama alan (ha)":
      hits.reduce((a, b) => a + b.area, 0) / hits.length,
    "Tekrarlı uçuş (km)": sum("repeat"),
    "İHA başına Wh": sum("used") / f.units.length,
    "Alan (km²/Wh)": area / sum("used"),
    "Tam şarj sayısı": sum("cycles"),
    "Alan (km²/km)": area / sum("km"),
  };
}
export class Simulation {
  c: Config;
  t = 0;
  cells: Cell[];
  fires: Fire[] = [];
  smart: Fleet;
  fixed: Fleet;
  r: () => number;
  history: { zaman: string; NÖBET: number; Geleneksel: number }[] = [];
  constructor(c: Config) {
    this.c = { ...c };
    this.r = random(c.seed + 77 + c.region * 99991);
    this.cells = terrain(c.seed, c.region).map((p) => risk(p, c, 0));
    this.smart = fleet(c, this.cells, true);
    this.fixed = fleet(c, this.cells, false);
    for (const f of [this.smart, this.fixed]) assign(f, this.cells, c, 0);
    this.record();
  }
  record() {
    const avg = (f: Fleet) =>
      metrics(f, this.cells, this.t, this.fires.length)["Ortalama borç (dk)"];
    this.history.push({
      zaman: clock(this.t),
      NÖBET: avg(this.smart),
      Geleneksel: avg(this.fixed),
    });
    if (this.history.length > 180) this.history.shift();
  }
  step() {
    this.t += 2;
    if (this.t % 30 === 0)
      this.cells = this.cells.map((p) => risk(p, this.c, this.t));
    spread(this.fires, this.cells, this.c, this.t, this.r);
    for (const f of [this.smart, this.fixed])
      patrol(f, this.cells, this.fires, this.c, this.t);
    if (this.t % 60 === 0) this.record();
  }
}
