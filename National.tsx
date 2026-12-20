import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Maximize,
  CloudSun,
  MapPinned,
  ChevronRight,
} from "lucide-react";
import { regions } from "./regions";
import { summary } from "./country";
import { clock, type Simulation } from "./engine";
import { tone } from "./model";
import { save } from "./Map";
const shapes = regions.map((p) => new Path2D(p.path));
export function National({
  world,
  select,
  update,
  message,
}: {
  world: Simulation[];
  select: (id: number) => void;
  update: () => void;
  message: string;
}) {
  const [layer, set] = useState(0),
    [hover, point] = useState(-1);
  const ref = useRef<HTMLCanvasElement>(null),
    box = useRef<HTMLDivElement>(null);
  const names = [
    "Ortalama risk",
    "Gözetim borcu",
    "Gözetim kapsamı",
    "Tespit bekleyen",
  ];
  const rows = world.map((s, i) => {
    const v = summary(s);
    return {
      ...v,
      i,
      value: [v.risk, v.debt, v.coverage, v.fires - v.found][layer],
    };
  });
  const totals = rows.reduce(
    (a, r) => ({
      fires: a.fires + r.fires,
      found: a.found + r.found,
      coverage: a.coverage + r.coverage,
      energy: a.energy + r.energy,
    }),
    { fires: 0, found: 0, coverage: 0, energy: 0 },
  );
  const c = world[0].c;
  const color = (v: number) => tone([v, v * 2.5, 100 - v, v * 35][layer]);
  const label = (v: number) =>
    v.toFixed(layer === 3 ? 0 : 1) + [" puan", " dk", "%", " yangın"][layer];
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#0a1829";
    g.fillRect(0, 0, 1780, 850);
    g.strokeStyle = "#16283d";
    g.lineWidth = 1;
    for (let x = 0; x < 1780; x += 86) g.strokeRect(x, 0, 86, 850);
    for (let y = 0; y < 850; y += 111) g.strokeRect(0, y, 1780, 111);
    g.textAlign = "center";
    g.font = "italic 25px Inter Variable, sans-serif";
    g.fillStyle = "#5c82a4";
    g.fillText("K A R A D E N İ Z", 890, 53);
    g.fillText("A K D E N İ Z", 490, 796);
    for (const { i, value } of rows) {
      const shape = shapes[i];
      g.fillStyle = color(value) + (i === hover ? "e0" : "86");
      g.fill(shape, "evenodd");
      g.strokeStyle = "#091929";
      g.lineWidth = 2;
      g.stroke(shape);
    }
    if (hover >= 0) {
      g.strokeStyle = "#fff";
      g.lineWidth = 4;
      g.stroke(shapes[hover]);
    }
    for (const p of regions) {
      g.fillStyle = "white";
      g.font = "bold 20px Inter Variable, sans-serif";
      g.strokeStyle = "#102030bb";
      g.lineWidth = 4;
      g.strokeText(p.code, p.x, p.y + 7);
      g.fillText(p.code, p.x, p.y + 7);
    }
    g.textAlign = "left";
    g.font = "600 21px Inter Variable, sans-serif";
    g.fillStyle = "#d4e4f4";
    g.fillText(
      "NÖBET   /   Türkiye   •   " +
        names[layer] +
        "   •   " +
        clock(world[0].t),
      30,
      838,
    );
    g.textAlign = "right";
    g.fillText(
      "81 örnek saha   •   geoBoundaries 2021 / © OpenStreetMap katkıcıları",
      1750,
      838,
    );
  });
  function hit(
    e:
      | React.PointerEvent<HTMLCanvasElement>
      | React.MouseEvent<HTMLCanvasElement>,
  ) {
    const rect = e.currentTarget.getBoundingClientRect(),
      g = e.currentTarget.getContext("2d")!;
    return shapes.findIndex((path) =>
      g.isPointInPath(
        path,
        ((e.clientX - rect.left) * 1780) / rect.width,
        ((e.clientY - rect.top) * 850) / rect.height,
        "evenodd",
      ),
    );
  }
  const ranking = [...rows].sort((a, b) =>
    layer === 2 ? a.value - b.value : b.value - a.value,
  );
  const current = hover >= 0 ? rows[hover] : ranking[0];
  return (
    <>
      <section className="summary nationalStats">
        {[
          "Saha / İHA",
          "Örneklenen alan",
          "Saha kapsamı",
          "Tespit / Yangın",
          "Enerji",
        ].map((name, i) => (
          <div key={name}>
            {name}
            <strong>
              {
                [
                  "81 / " + 81 * c.count,
                  "11.664 km²",
                  "%" + (totals.coverage / 81).toFixed(1),
                  totals.found + " / " + totals.fires,
                  (totals.energy / 1000).toFixed(2) + " kWh",
                ][i]
              }
            </strong>
          </div>
        ))}
      </section>
      <section className="map national" ref={box}>
        <h3>
          <MapPinned />
          Türkiye · 81 il · Gözlemci
          <span className="grow" />
          <select
            aria-label="Türkiye katmanı"
            value={layer}
            onChange={(e) => set(+e.target.value)}
          >
            {names.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
          <button
            title="Türkiye PNG"
            onClick={() => save(ref.current!.toDataURL(), "Türkiye.png")}
          >
            <Camera />
          </button>
          <button
            title="Türkiye tam ekran"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : box.current!.requestFullscreen()
            }
          >
            <Maximize />
          </button>
        </h3>
        <div className="stage">
          <canvas
            ref={ref}
            width="1780"
            height="850"
            onPointerMove={(e) => point(hit(e))}
            onPointerLeave={() => point(-1)}
            onClick={(e) => {
              const i = hit(e);
              if (i >= 0) {
                if (document.fullscreenElement) void document.exitFullscreen();
                select(i);
              }
            }}
          />
        </div>
        <footer>
          <b>
            {regions[current.i].name} · {label(current.value)}
          </b>
          <span className="grow" />
          {[
            ["0–35", "35–55", "55–75", "75+"],
            ["<14 dk", "14–22", "22–30", "30+"],
            [">65%", "45–65%", "25–45%", "≤25%"],
            ["0", "1", "2", "3+"],
          ][layer].map((v, i) => (
            <span key={v}>
              <i style={{ background: tone([0, 35, 55, 75][i]) }} />
              {v}
            </span>
          ))}
        </footer>
      </section>
      <section>
        <h3>
          <CloudSun />
          Meteoroloji ve saha kapsamı
          <span className="grow" />
          <button disabled={message === "Veri alınıyor…"} onClick={update}>
            Güncel havayla yeni deney
          </button>
        </h3>
        <article>
          {message ||
            (c.stamp
              ? "Open-Meteo · " +
                c.stamp.replace("T", " ") +
                " TSİ · Hava modeli anlık görüntüsü"
              : "Sentetik hava senaryosu")}
          <br />
          Her ilde 16 × 9 km büyüklüğünde bir örnek saha ve {c.count} İHA
          çalışıyor. Renkler sahaları temsil eder. İl geneli için yangın tahmini
          değildir. Bir ile tıklayarak yerel uçuşları açın.
        </article>
      </section>
      <section>
        <h3>{names[layer]} · İl sıralaması</h3>
        <div className="ranking">
          {ranking.map((r) => (
            <button key={r.i} onClick={() => select(r.i)}>
              <i style={{ background: color(r.value) }} />
              {regions[r.i].name}
              <span className="grow" />
              {label(r.value)}
              <ChevronRight />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
