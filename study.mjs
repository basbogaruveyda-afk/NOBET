import {
  Worker,
  isMainThread,
  workerData,
  parentPort,
} from "node:worker_threads";
import { writeFileSync } from "node:fs";
import { defaults, random, risk, terrain } from "./model.ts";
import { fleet, assign, patrol, grow } from "./engine.ts";
const rules = ["fixed", "risk", "age", "smart", "noRisk", "noDebt", "noNear"];
const seconds = 14400,
  n = 30;
function run(seed) {
  const rows = rules.map((rule) =>
    [0, 1].map((model) => ({
      seed,
      rule,
      model,
      hits: 0,
      events: 0,
      delay: 0,
      capped: 0,
      cycles: 0,
      min: 100,
      wh: 0,
      km: 0,
      coverage: 0,
    })),
  );
  for (let region = 0; region < 81; region++) {
    const c = { ...defaults, seed, region };
    let cells = terrain(seed, region).map((p) => risk(p, c, 0));
    const fleets = rules.map((rule) => fleet(c, cells, rule !== "fixed", rule));
    for (const f of fleets) assign(f, cells, c, 0);
    const fires = [];
    // Two independent draws per ignition time, shared across all patrols.
    // Neither detections nor fires affect assignment, so reuse flight paths.
    const rand = random(
      Math.imul(seed + region * 99991, 0x9e3779b1) ^ 0x4361df25,
    );
    for (let t = 2; t <= seconds; t += 2) {
      if (t % 30 === 0) cells = cells.map((p) => risk(p, c, t));
      if (t % 1200 === 600) {
        const w = cells.map((p) => (p.risk / 100) ** 3);
        let k = rand() * w.reduce((a, b) => a + b, 0),
          j = 0;
        while (j < w.length - 1 && k >= w[j]) k -= w[j++];
        for (const i of [j, Math.floor(rand() * cells.length)]) {
          const { x, y } = cells[i];
          fires.push({ x, y, i, start: t, r: 0.01 });
        }
      }
      grow(fires, cells);
      for (const f of fleets) patrol(f, cells, fires, c, t);
    }
    fleets.forEach((f, q) => {
      fires.forEach((a, i) => {
        const r = rows[q][i % 2],
          h = f.found.get(i);
        r.events++;
        if (h) {
          r.hits++;
          r.delay += h.time - a.start;
        }
        r.capped += (h?.time ?? seconds) - a.start;
      });
      for (const r of rows[q]) {
        r.coverage += f.last.filter((t) => t >= 0).length;
        for (const u of f.units) {
          r.wh += u.used;
          r.km += u.km;
          r.cycles += u.cycles;
          r.min = Math.min(r.min, (100 * u.minLeft) / c.cap);
        }
      }
    });
  }
  return rows
    .flat()
    .map((r) => ({
      ...r,
      delay: r.delay / 60 / r.hits,
      capped: r.capped / 60 / r.events,
      coverage: (100 * r.coverage) / 11664,
      rate: (100 * r.hits) / r.events,
      wh: r.wh / 1000,
    }));
}
if (!isMainThread) {
  for (let i = workerData; i < n; i += 6) parentPort.postMessage(run(2026 + i));
} else {
  const data = [];
  await Promise.all(
    Array.from(
      { length: 6 },
      (_, i) =>
        new Promise((resolve, reject) => {
          const w = new Worker(new URL(import.meta.url), { workerData: i });
          w.on("message", (rows) => {
            data.push(...rows);
            console.log("Tohum", rows[0].seed);
          });
          w.on("error", reject);
          w.on("exit", (code) =>
            code ? reject(Error(String(code))) : resolve(),
          );
        }),
    ),
  );
  writeFileSync("study-raw.json", JSON.stringify(data));
  data.sort((a, b) => a.seed - b.seed);
  if (
    data.length !== 420 ||
    data.some(
      (r) =>
        r.min < 11.99999 ||
        r.events !== 972 ||
        !r.cycles ||
        !Number.isFinite(r.delay),
    )
  )
    throw Error("Deney kontrolü başarısız");
  const labels = [
    "Sabit rota",
    "Yalnız risk",
    "Yalnız borç",
    "NÖBET",
    "Risksiz puan",
    "Borçsuz puan",
    "Yakınlıksız puan",
  ];
  const keys = [
    "hits",
    "rate",
    "delay",
    "capped",
    "cycles",
    "min",
    "wh",
    "km",
    "coverage",
  ];
  function stats(arr) {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const sd = Math.sqrt(
      arr.reduce((a, b) => a + (b - mean) ** 2, 0) / (arr.length - 1),
    );
    return [mean, sd];
  }
  const report = [0, 1].map((model) =>
    rules.map((rule, i) => {
      const group = data.filter((x) => x.rule === rule && x.model === model);
      const ref = data.filter((x) => x.rule === "smart" && x.model === model);
      return {
        name: labels[i],
        ...Object.fromEntries(
          keys.map((k) => [k, stats(group.map((r) => r[k]))]),
        ),
        difference: stats(group.map((r, i) => ref[i].capped - r.capped)),
        wins: group.filter((r, i) => ref[i].capped < r.capped).length,
      };
    }),
  );
  writeFileSync("study.json", JSON.stringify(report));
  writeFileSync(
    "public/deney.csv",
    "\ufeffTohum;Yöntem;Konum;Yangın;Tespit;Tespit oranı (%);Tespit (dk);Tüm olaylar (dk);Şarj;En düşük pil (%);Enerji (kWh);Uçuş (km);Kapsam (%)\r\n" +
      data
        .map((r) =>
          [
            r.seed,
            labels[rules.indexOf(r.rule)],
            r.model ? "Eş olasılıklı" : "Risk ağırlıklı",
            r.events,
            ...keys.map((k) => String(r[k]).replace(".", ",")),
          ].join(";"),
        )
        .join("\r\n"),
  );
}
