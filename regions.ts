import data from "./regions.json" with { type: "json" };
export type Region = {
  code: string;
  name: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
  path: string;
  height: (number | null)[];
};
export const regions: Region[] = data;
export function coordinates(id: number, x: number, y: number) {
  const r = regions[id];
  return [
    (r.lat + (4.5 - y) / 111.2).toFixed(5),
    (r.lon + (x - 8) / (111.32 * Math.cos((r.lat * Math.PI) / 180))).toFixed(5),
  ];
}
export function elevation(id: number, x: number, y: number) {
  return regions[id].height[Math.round(y * 4) * 65 + Math.round(x * 4)];
}
