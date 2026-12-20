import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const report = JSON.parse(readFileSync("study.json"));
const lines = readFileSync("public/deney.csv", "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) =>
    line
      .split(";")
      .map((v, i) => (i === 1 || i === 2 ? v : Number(v.replace(",", ".")))),
  );
assert.equal(lines.length, 420);
assert.equal(new Set(lines.map((v) => v.slice(0, 3).join("/"))).size, 420);
for (const row of lines) {
  assert.equal(row[3], 972);
  assert(row[8] > 0 && row[9] >= 12 - 1e-7);
  assert(Math.abs((row[4] / 972) * 100 - row[5]) < 1e-9);
  const twin = lines.find(
    (x) => x[0] === row[0] && x[1] === row[1] && x[2] !== row[2],
  );
  assert.deepEqual(row.slice(8), twin.slice(8));
}
for (const [m, group] of report.entries())
  for (const r of group) {
    const batch = lines.filter(
      (x) =>
        x[1] === r.name && x[2] === (m ? "Eş olasılıklı" : "Risk ağırlıklı"),
    );
    assert.equal(batch.length, 30);
    for (const [j, k] of [
      "hits",
      "rate",
      "delay",
      "capped",
      "cycles",
      "min",
      "wh",
      "km",
      "coverage",
    ].entries()) {
      const values = batch.map((x) => x[4 + j]),
        mean = values.reduce((a, b) => a + b) / 30;
      const sd = Math.sqrt(
        values.reduce((a, v) => a + (v - mean) ** 2, 0) / 29,
      );
      assert(Math.abs(mean - r[k][0]) < 1e-8 && Math.abs(sd - r[k][1]) < 1e-8);
    }
    console.log(
      m,
      r.name,
      ...["rate", "delay", "capped", "cycles", "min", "wh"].map((k) =>
        r[k].map((v) => v.toFixed(3)).join("±"),
      ),
      r.wins,
    );
  }
console.log("Minimum", Math.min(...lines.map((x) => x[9])));
