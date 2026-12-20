import { elevation, regions } from "./regions.ts";
export type Point = { x: number; y: number };
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v: number, max = 100) => Math.max(0, Math.min(max, v));
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export const bases = [
  { x: 3, y: 6 },
  { x: 9, y: 3 },
  { x: 12, y: 6 },
];
export const defaults = {
  temp: 32,
  region: 0,
  stamp: "",
  humidity: 34,
  wind: 21,
  dir: 70,
  rain: 1,
  dry: 68,
  count: 3,
  cap: 500,
  speed: 60,
  seed: 2026,
  scenario: 0,
};
export type Config = typeof defaults;
export const names = [
  "Normal hava koşulları",
  "Aşırı sıcak hava dalgası",
  "Uzun süreli kuraklık",
  "Şiddetli rüzgâr",
  "Eş zamanlı birden fazla yangın",
  "Sınırlı İHA kapasitesi",
];
export const presets = [
  {},
  { temp: 44, humidity: 16 },
  { dry: 98, rain: 0, humidity: 12 },
  { wind: 72 },
  { temp: 39, dry: 85 },
  { count: 1, cap: 350 },
];
export function terrain(seed: number, region = 0) {
  const r = random(seed + region * 99991);
  return Array.from({ length: 144 }, (_, i) => {
    const x = (i % 16) + 0.5,
      y = Math.floor(i / 16) + 0.5;
    return {
      x,
      y,
      id:
        regions[region].code +
        "-" +
        String.fromCharCode(65 + Math.floor(y)) +
        "-" +
        String(Math.ceil(x)).padStart(2, "0"),
      alt: elevation(region, x, y),
      offset: r() * 2 - 1,
      density: r() * 100,
      past: r() * 100,
      aspect:
        (360 +
          (Math.atan2(
            (elevation(region, x - 0.25, y) ?? 0) -
              (elevation(region, x + 0.25, y) ?? 0),
            (elevation(region, x, y + 0.25) ?? 0) -
              (elevation(region, x, y - 0.25) ?? 0),
          ) *
            180) /
            Math.PI) %
        360,
      age: Math.floor(r() * 1800),
    };
  });
}
export function risk(
  p: ReturnType<typeof terrain>[number],
  c: Config,
  t: number,
) {
  const k =
    p.offset + 0.24 * Math.sin(t / 900 + p.x) + 0.2 * Math.cos(t / 600 + p.y);
  const temp =
      c.temp +
      (c.stamp ? 1.5 : 8) * k -
      ((p.alt ?? 0) - (elevation(c.region, 8, 4.5) ?? p.alt ?? 0)) * 0.0065,
    humidity = clamp(c.humidity - (c.stamp ? 5 : 24) * k),
    wind = clamp(c.wind + (c.stamp ? 3 : 10) * k, 100),
    rain = clamp(c.rain - (c.stamp ? 0 : 2) * k, 50),
    dry = clamp(c.dry + 30 * k),
    dir = (c.dir + p.offset * 15 + 360) % 360;
  const parts = [
    20 * clamp((temp - 15) / 28, 1),
    0.16 * (100 - humidity),
    12 * clamp(wind / 55, 1),
    (2 * (1 + Math.cos(((dir - p.aspect) * Math.PI) / 180)) * wind) / 100,
    8 * clamp(1 - rain / 10, 1),
    0.1 * p.density,
    0.22 * dry,
    0.08 * p.past,
  ];
  return {
    ...p,
    temp,
    humidity,
    wind,
    dir,
    rain,
    dry,
    parts,
    risk: parts.reduce((a, b) => a + b, 0),
  };
}
export type Cell = ReturnType<typeof risk>;
export const debt = (last: number, time: number) => (time - last) / 60;
export const energy = (km: number, c: Config) =>
  km * (360 / c.speed + 0.0009 * c.speed ** 2);
export const feasible = (
  a: Point,
  b: Point,
  home: Point,
  left: number,
  c: Config,
) => energy(dist(a, b) + dist(b, home), c) + 0.12 * c.cap <= left;
export const maxMinutes = 60;
export const debtScore = (minutes: number) =>
  clamp((minutes * 100) / maxMinutes);
export const proximity = (km: number) =>
  clamp(100 * (1 - km / Math.hypot(16, 9)));
export const priority = (p: Pick<Cell, "risk">, minutes: number, km: number) =>
  0.6 * clamp(p.risk) + 0.3 * debtScore(minutes) + 0.1 * proximity(km);
export const tone = (n: number) =>
  n >= 75 ? "#ef4444" : n >= 55 ? "#ff913d" : n >= 35 ? "#ffd04e" : "#32da91";
