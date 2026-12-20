import { Simulation, metrics, type Fleet } from "./engine.ts";
import { type Config } from "./model.ts";
import { regions } from "./regions.ts";
export type Weather = Pick<
  Config,
  "temp" | "humidity" | "wind" | "dir" | "rain" | "stamp"
>;
export function buildCountry(config: Config, weather?: Weather[]) {
  return regions.map(
    (_, region) =>
      new Simulation({ ...config, region, stamp: "", ...weather?.[region] }),
  );
}
export function stepCountry(world: Simulation[]) {
  for (const s of world) s.step();
}
export function summary(s: Simulation) {
  const f = s.smart,
    n = s.cells.length;
  return {
    risk: s.cells.reduce((a, p) => a + p.risk, 0) / n,
    coverage: (f.last.filter((t) => t >= 0).length / n) * 100,
    debt: f.last.reduce((a, t) => a + s.t - t, 0) / 60 / n,
    found: f.found.size,
    fires: s.fires.length,
    energy: f.units.reduce((a, u) => a + u.used, 0),
  };
}
export async function weatherNow() {
  const all: Weather[] = [];
  for (let i = 0; i < regions.length; i += 27) {
    const batch = regions.slice(i, i + 27);
    const query =
      "latitude=" +
      batch.map((p) => p.lat).join(",") +
      "&longitude=" +
      batch.map((p) => p.lon).join(",") +
      "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation&timezone=Europe%2FIstanbul";
    const res = await fetch("https://api.open-meteo.com/v1/forecast?" + query, {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw Error("Meteoroloji servisi " + res.status);
    const rows = await res.json();
    if (rows.length !== batch.length) throw Error("Eksik hava verisi");
    for (const [j, row] of rows.entries()) {
      const {
        temperature_2m: temp,
        relative_humidity_2m: humidity,
        wind_speed_10m: wind,
        wind_direction_10m: from,
        precipitation: rain,
        time: stamp,
      } = row.current;
      if (
        ![temp, humidity, wind, from, rain].every(Number.isFinite) ||
        !stamp ||
        Math.abs(row.latitude - batch[j].lat) > 0.35 ||
        Math.abs(row.longitude - batch[j].lon) > 0.35
      )
        throw Error("Geçersiz hava verisi");
      all.push({ temp, humidity, wind, dir: (from + 180) % 360, rain, stamp });
    }
  }
  return all;
}

export function compareNation(world: Simulation[]) {
  const cells = world.flatMap((v) => v.cells),
    count = world.reduce((a, v) => a + v.fires.length, 0);
  function compute(key: "smart" | "fixed") {
    const group = world.map((v) => v[key]);
    const merged: Fleet = {
      smart: key === "smart",
      rule: key,
      units: group.flatMap((f) => f.units),
      last: group.flatMap((f) => f.last),
      found: new Map(),
    };
    for (const f of group)
      for (const h of f.found.values()) merged.found.set(merged.found.size, h);
    const total = world.reduce(
      (a, s) =>
        a +
        s.fires.reduce(
          (b, h, i) => b + (s[key].found.get(i)?.time ?? s.t) - h.start,
          0,
        ),
      0,
    );
    return {
      ...metrics(merged, cells, world[0].t, count),
      "Tüm olaylar (dk)": total / 60 / count,
    };
  }
  const a = compute("fixed"),
    b = compute("smart");
  const format = (n: number) => (Number.isFinite(n) ? +n.toFixed(3) : "—");
  return (Object.keys(a) as (keyof typeof a)[]).map((k) => [
    k,
    format(a[k]),
    format(b[k]),
    format(b[k] - a[k]),
  ]);
}
