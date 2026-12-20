import { cellStatus } from "./engine";
import { debtScore } from "./model";
import { regions, coordinates } from "./regions";
import { useState, useRef, useEffect } from "react";
import {
  Plus,
  Minus,
  Maximize,
  Camera,
  X,
  LocateFixed,
  Layers,
} from "lucide-react";
import { bases, tone, debt, clamp } from "./model";
import { clock, radius, type Fleet, type Simulation } from "./engine";
import { land } from "./land";
export function save(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = "NÖBET-" + name;
  a.click();
}
export function MapPanel({
  s,
  f,
  layer = 0,
  observer = false,
  title = "Operasyon haritası",
}: {
  s: Simulation;
  f: Fleet;
  layer?: number;
  observer?: boolean;
  title?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    box = useRef<HTMLDivElement>(null);
  const [z, zoom] = useState(1),
    [pan, move] = useState([0, 0]),
    [idx, pick] = useState(-1),
    [mode, set] = useState(layer);
  const drag = useRef<number[]>([]);
  const p = s.cells[idx],
    state = p ? cellStatus(s, idx, f) : null;
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(z, 0, 0, z, 800 * (1 - z) + pan[0], 450 * (1 - z) + pan[1]);
    g.drawImage(land(s.c.region), 0, 0);
    g.fillStyle = "#06152238";
    g.fillRect(0, 0, 1600, 900);
    function circle(
      x: number,
      y: number,
      r: number,
      color: string | CanvasGradient,
      stroke = "transparent",
    ) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = stroke;
      g.lineWidth = 3;
      g.stroke();
    }
    function label(
      x: number,
      y: number,
      t: string,
      color = "white",
      size = 25,
    ) {
      g.textAlign = "center";
      g.font = "600 " + size + "px Inter Variable, sans-serif";
      g.lineWidth = 6;
      g.strokeStyle = "#061421cc";
      g.strokeText(t, x, y);
      g.fillStyle = color;
      g.fillText(t, x, y);
    }
    s.cells.forEach((c, i) => {
      const x = c.x * 100,
        y = c.y * 100,
        v = mode === 2 ? debtScore(debt(f.last[i], s.t)) : c.risk,
        col = tone(v);
      if (mode || v >= 75) {
        const r = mode ? 77 : 100,
          gr = g.createRadialGradient(x, y, 4, x, y, r);
        gr.addColorStop(0, col + "be");
        gr.addColorStop(1, col + "00");
        circle(x, y, r, gr);
        if (mode) {
          g.strokeStyle = "#ffffff30";
          g.lineWidth = 1;
          g.strokeRect(x - 50, y - 50, 100, 100);
          label(x, y + 7, v.toFixed(0), "white", 21);
        } else circle(x, y, 8, col, "#fff9");
      }
      if (i === idx) {
        g.strokeStyle = "white";
        g.lineWidth = 4;
        g.strokeRect(x - 50, y - 50, 100, 100);
      }
    });

    for (const u of f.units) {
      const target = s.cells[u.goal] ?? u.home;
      g.beginPath();
      for (const a of [...u.trail, u, target]) g.lineTo(a.x * 100, a.y * 100);
      g.strokeStyle = "#47ffdf";
      g.shadowBlur = 10;
      g.shadowColor = "#00dfbe";
      g.lineWidth = 4;
      g.setLineDash([14, 10]);
      g.lineDashOffset = -s.t / 2;
      g.stroke();
      g.setLineDash([]);
      g.shadowBlur = 0;
    }
    for (const b of bases) {
      circle(b.x * 100, b.y * 100, 21, "#10213d", "#72aeff");
      label(b.x * 100, b.y * 100 + 9, "H", "#a2cdff");
    }
    if (observer)
      s.fires.forEach((a) => {
        circle(a.x * 100, a.y * 100, a.r * 100, "#ff531788", "#ff5733");
        circle(
          s.cells[a.i].x * 100,
          s.cells[a.i].y * 100,
          9,
          "#ff5733",
          "white",
        );
        label(a.x * 100, a.y * 100 - 22, "Yangın", "#ffad88", 21);
      });
    else
      f.found.forEach((a) => {
        circle(a.x * 100, a.y * 100, a.r * 100, "#ff531788", "#ff5733");
        circle(a.x * 100, a.y * 100, 9, "#ff5733", "white");
        label(a.x * 100, a.y * 100 - 22, "Tespit", "#ffad88", 21);
      });
    for (const u of f.units) {
      const x = u.x * 100,
        y = u.y * 100,
        a = s.cells[u.goal] ?? u.home;
      circle(x, y, radius * 100, "#00efc729", "#00f5cb99");
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(a.y - u.y, a.x - u.x) + Math.PI / 2);
      const icon = new Path2D("M0 -33 L26 23 L0 12 L-26 23 Z");
      g.strokeStyle = "#003e39";
      g.lineWidth = 6;
      g.stroke(icon);
      g.fillStyle = "#48ffe0";
      g.fill(icon);
      g.restore();
      label(x, y < 90 ? y + 59 : y - 43, u.id, "#74ffe4", 26);
    }
    g.resetTransform();
    label(1510, 66, "K ↑");
    label(
      800,
      882,
      (observer ? "GÖZLEMCİ" : f.smart ? "NÖBET" : "GELENEKSEL") +
        "   /   " +
        regions[s.c.region].name +
        "   •   MODELLENMİŞ ÖRTÜ   •   " +
        ["Arazi", "Risk", "Borç / 100"][mode] +
        "   •   " +
        clock(s.t),
      "#e1edf7",
      20,
    );
  });
  const change = (n: number) => {
    zoom(1 + clamp(n - 1, 4));
    move([0, 0]);
  };
  return (
    <section ref={box} className="map">
      <h3>
        <Layers />
        {title}
        <span className="grow" />
        <select
          aria-label="Katman"
          value={mode}
          onChange={(e) => set(+e.target.value)}
        >
          {["Arazi", "Risk", "Borç"].map((a, i) => (
            <option value={i} key={i}>
              {a}
            </option>
          ))}
        </select>
        <button
          title="Harita PNG"
          onClick={() => save(ref.current!.toDataURL(), title + ".png")}
        >
          <Camera />
        </button>
        <button
          title="Tam ekran"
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
          width="1600"
          height="900"
          onWheel={(e) => change(z - Math.sign(e.deltaY) * 0.5)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = [e.clientX, e.clientY, ...pan];
          }}
          onPointerMove={(e) => {
            if (!drag.current.length) return;
            const [x, y, a, b] = drag.current,
              k = 800 * (z - 1),
              l = 450 * (z - 1);
            move([
              clamp(
                a + ((e.clientX - x) * 1600) / e.currentTarget.clientWidth + k,
                2 * k,
              ) - k,
              clamp(
                b + ((e.clientY - y) * 900) / e.currentTarget.clientHeight + l,
                2 * l,
              ) - l,
            ]);
          }}
          onPointerUp={(e) => {
            const [a, b] = drag.current;
            drag.current = [];
            if (Math.hypot(a - e.clientX, b - e.clientY) > 5) return;
            const rect = e.currentTarget.getBoundingClientRect(),
              x =
                8 +
                (((e.clientX - rect.left) * 1600) / rect.width - 800 - pan[0]) /
                  z /
                  100,
              y =
                4.5 +
                (((e.clientY - rect.top) * 900) / rect.height - 450 - pan[1]) /
                  z /
                  100;
            pick(
              s.cells.findIndex(
                (c) => Math.abs(c.x - x) <= 0.5 && Math.abs(c.y - y) <= 0.5,
              ),
            );
          }}
        />
        <div className="tools">
          <button title="Yaklaş" onClick={() => change(z + 0.5)}>
            <Plus />
          </button>
          <button title="Uzaklaş" onClick={() => change(z - 0.5)}>
            <Minus />
          </button>
          <button title="Merkezle" onClick={() => change(1)}>
            <LocateFixed />
          </button>
        </div>
        {p && (
          <div className="pop">
            <button title="Kapat" onClick={() => pick(-1)}>
              <X />
            </button>
            <b>
              {p.id} · Risk {p.risk.toFixed(1)}
            </b>
            <p>
              {coordinates(s.c.region, p.x, p.y).join(", ")} · {p.alt ?? "—"} m
              <br />
              Son kontrol{" "}
              {f.last[idx] < 0 ? "deney öncesi" : clock(f.last[idx])} · Geçen
              süre {debt(f.last[idx], s.t).toFixed(1)} dk
              {state && (
                <>
                  <br />
                  Borç {state.points.toFixed(1)} · Yakınlık{" "}
                  {state.near.toFixed(1)} · Öncelik {state.score.toFixed(1)}
                  <br />
                  Atama {state.unit ?? "yok"} · Referans{" "}
                  {state.reference ?? "uygun araç yok"}
                  {state.waiting && <b> · Bekleyen kritik görev</b>}
                </>
              )}
            </p>
            {[
              "Sıcaklık °C",
              "Nem %",
              "Rüzgâr km/sa",
              "Yön °",
              "Yağış mm",
              "Örtü %",
              "Kuruluk %",
              "Geçmiş endeksi",
            ].map((a, i) => (
              <div key={i}>
                {a}{" "}
                {[
                  p.temp,
                  p.humidity,
                  p.wind,
                  p.dir,
                  p.rain,
                  p.density,
                  p.dry,
                  p.past,
                ][i].toFixed(1)}
                <span>+{p.parts[i].toFixed(1)} puan</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <footer>
        {(mode === 2
          ? ["<35", "35–55", "55–75", "≥75"]
          : ["Düşük", "Orta", "Yüksek", "Kritik"]
        ).map((a, i) => (
          <span key={i}>
            <i style={{ background: tone([0, 40, 60, 80][i]) }} />
            {a}
          </span>
        ))}
        <span className="grow" />
        {mode === 0
          ? "Kritik odaklar"
          : mode === 1
            ? "Risk puanı"
            : "Borç / 100"}
      </footer>
    </section>
  );
}
