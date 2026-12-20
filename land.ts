import { random } from "./model";
import { regions } from "./regions";
let last = -1;
let cache: HTMLCanvasElement;
export function land(region: number) {
  if (cache && region === last) return cache;
  last = region;
  const heights = regions[region].height;
  function altitude(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = j * 65 + i;
    return (
      ((heights[k] ?? 0) * (1 - x + i) + (heights[k + 1] ?? 0) * (x - i)) *
        (1 - y + j) +
      ((heights[k + 65] ?? 0) * (1 - x + i) +
        (heights[k + 66] ?? 0) * (x - i)) *
        (y - j)
    );
  }
  const canvas = (cache = document.createElement("canvas")),
    w = (canvas.width = 1600),
    h = (canvas.height = 900);
  const g = canvas.getContext("2d")!,
    img = g.createImageData(w, h),
    r = random(52 + region * 431);
  const noise = Float32Array.from({ length: 262144 }, () => r() - 0.5);
  function n(x: number, y: number) {
    const a = Math.floor(x),
      b = Math.floor(y),
      i = (a + b * 511) & 262143;
    x -= a;
    y -= b;
    x *= x * (3 - 2 * x);
    y *= y * (3 - 2 * y);
    return (
      (noise[i] * (1 - x) + noise[(i + 1) & 262143] * x) * (1 - y) +
      (noise[(i + 511) & 262143] * (1 - x) + noise[(i + 512) & 262143] * x) * y
    );
  }
  const prev = new Float32Array(w);
  let left = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let z = 0;
      for (let d = 310; d > 1; d /= 2.08)
        z += Math.abs(n((x + y * 0.42) / d, (y - x * 0.26) / d)) * d ** 0.87;
      const alt = altitude(x / 25, y / 25);
      z = z * 0.49 + alt * 0.22;
      const l = alt <= 0 ? 0 : 2,
        v = n(x / 90, y / 90) + n(x / 18, y / 18) * 0.32 + r() * 0.2;
      const light = Math.max(
        0.3,
        Math.min(1.9, 1 + (z - left + z - prev[x]) * 0.31 + (r() - 0.5) * 0.48),
      );
      left = prev[x] = z;
      const [a, b, c] =
        l < 1
          ? [14, 64 + 24 * l, 87 + 24 * l]
          : l < 1.02
            ? [150, 153, 120]
            : alt > 2200 || v > 0.46
              ? [110, 108, 82]
              : v > 0.26
                ? [74, 94, 52]
                : [30 + 26 * v, 66 + 28 * v, 46 + 12 * v];
      const k = 4 * (x + y * w),
        m = l < 1 ? 0.94 + r() * 0.08 : light;
      img.data[k] = a * m;
      img.data[k + 1] = b * m;
      img.data[k + 2] = c * m;
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return canvas;
}
