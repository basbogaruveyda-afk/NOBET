import { Study, LiveSummary } from "./Study.tsx";
import { capped } from "./engine";
import { National } from "./National";
import { regions, coordinates } from "./regions";
import {
  buildCountry,
  stepCountry,
  weatherNow,
  summary,
  compareNation,
} from "./country";
import snapshot from "./weather.json";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Radio,
  MapPinned,
  Drone,
  Timer,
  Columns2,
  ChartSpline,
  BookOpen,
  Users,
  Presentation,
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Download,
  Flame,
  ScanLine,
  Wind,
  Droplets,
  ThermometerSun,
  Camera,
  ChevronRight,
  Activity,
  MapPin,
  AlarmClock,
  Menu,
  CloudSun,
  X,
  Radar,
} from "lucide-react";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { toPng } from "html-to-image";
import { Simulation, clock, metrics, cellStatus, type Fleet } from "./engine";
import { defaults, presets, names, debt, tone, type Config } from "./model";
import { MapPanel, save } from "./Map";
import "@fontsource-variable/inter";
import "./style.css";
const pages = [
  "Canlı Operasyon Merkezi",
  "Risk ve Gözetim Analizi",
  "Karşılaştırmalı Simülasyon",
  "Sonuçlar ve Sürdürülebilirlik",
];
const icons = [LayoutDashboard, MapPinned, Columns2, ChartSpline];
const fields: [keyof Config, string, number, number][] = [
  ["temp", "Sıcaklık (°C)", 5, 50],
  ["humidity", "Nem (%)", 0, 100],
  ["wind", "Rüzgâr (km/sa)", 0, 90],
  ["dir", "Yön (°)", 0, 359],
  ["rain", "Yağış (mm)", 0, 30],
  ["dry", "Kuruluk (%)", 0, 100],
  ["count", "İHA sayısı", 1, 8],
  ["cap", "Batarya (Wh)", 350, 1000],
  ["speed", "Hız (km/sa)", 45, 100],
];
const fmt = (x: number) => (Number.isFinite(x) ? +x.toFixed(3) : "—");
const identity = (
  <div className="identity">
    <strong>NÖBET</strong> · Daha çok İHA değil, daha akıllı nöbet.
    <p>Akıllı İHA Gözetimi ve Görev Planlama · Karar Destek Prototipi</p>Yapay
    Zekâ + Sürdürülebilir Havacılık · Rüveyda Başboğa & Hiranur Doğan
  </div>
);
function App() {
  const [world, reset] = useState(() => buildCountry(defaults, snapshot)),
    [region, choose] = useState(5),
    [national, overview] = useState(true),
    [info, panel] = useState(0),
    [expanded, expand] = useState(false),
    [message, notify] = useState(""),
    [page, go] = useState(0),
    [run, start] = useState(true),
    [rate, speed] = useState(30),
    [, draw] = useState(0),
    [jury, show] = useState(false),
    [open, edit] = useState(false),
    [draft, set] = useState(defaults),
    [menu, toggle] = useState(false);
  const s = world[region],
    country = page === 0 && national;
  function select(id: number) {
    choose(id);
    overview(false);
    go(0);
    toggle(false);
    window.scrollTo(0, 0);
  }
  async function update() {
    notify("Veri alınıyor…");
    try {
      const data = await weatherNow();
      if (latest.current !== world) return;
      reset(
        buildCountry(
          {
            ...defaults,
            count: s.c.count,
            cap: s.c.cap,
            speed: s.c.speed,
            seed: s.c.seed,
          },
          data,
        ),
      );
      start(true);
      notify("");
    } catch {
      if (latest.current !== world) return;
      notify("Hava verisi alınamadı. Mevcut deney korundu. " + s.c.stamp);
    }
  }
  const latest = useRef(world);
  latest.current = world;
  const chart = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!run) return;
    let remainder = 0;
    const id = setInterval(() => {
      remainder += rate;
      while (remainder >= 20) {
        stepCountry(world);
        remainder -= 20;
      }
      draw(s.t);
    }, 100);
    return () => clearInterval(id);
  }, [world, run, rate]);
  const f = s.smart,
    c = s.c,
    calc = (v: Fleet) => ({
      ...metrics(v, s.cells, s.t, s.fires.length),
      "Tüm olaylar (dk)": capped(v, s.fires, s.t),
    }),
    a = calc(s.fixed),
    b = calc(f);
  const rows = (Object.keys(a) as (keyof typeof a)[]).map((k) => [
    k,
    fmt(a[k]),
    fmt(b[k]),
    fmt(b[k] - a[k]),
  ]);
  const order =
    page === 1
      ? s.cells
          .map((p, i) => ({ ...p, ...cellStatus(s, i) }))
          .sort(
            (a, b) =>
              Number(b.waiting) - Number(a.waiting) ||
              (a.waiting ? b.age - a.age : b.score - a.score),
          )
      : [];
  const alerts = [...f.found.values()].sort((a, b) => b.time - a.time);
  function download() {
    const data = [
      ["NÖBET", regions[region].name, c.stamp || names[c.scenario], clock(s.t)],
      [
        "Türkiye",
        "İl",
        "Enlem",
        "Boylam",
        "Hava zamanı",
        "Sıcaklık",
        "Nem",
        "Rüzgâr",
        "Yayılım yönü",
        "Yağış",
        "Risk",
        "Borç",
        "Kapsam",
        "Yangın",
        "NÖBET tespit",
        "Sabit tespit",
        "NÖBET Wh",
        "Sabit Wh",
      ],
      ...world.map((v, i) => {
        const r = summary(v),
          p = regions[i];
        return [
          p.code,
          p.name,
          p.lat,
          p.lon,
          v.c.stamp || "Sentetik",
          v.c.temp,
          v.c.humidity,
          v.c.wind,
          v.c.dir,
          v.c.rain,
          r.risk,
          r.debt,
          r.coverage,
          r.fires,
          r.found,
          v.fixed.found.size,
          r.energy,
          v.fixed.units.reduce((a, u) => a + u.used, 0),
        ];
      }),
      ["Türkiye geneli", "Geleneksel", "NÖBET", "Fark"],
      ...compareNation(world),
      ["Yerel ayrıntılar", regions[region].name],
      ["Tohum", c.seed],
      ...fields.map(([k, l]) => [l, c[k]]),
      ["Gösterge", "Geleneksel", "NÖBET", "Fark"],
      ...rows,
      [
        "Yöntem",
        "Bölge",
        "Başlangıç",
        "Tespit",
        "İHA",
        "Gecikme (sn)",
        "Alan (ha)",
      ],
      ...[s.fixed, f].flatMap((v) =>
        s.fires.map((fire, i) => {
          const h = v.found.get(i);
          return [
            v.smart ? "NÖBET" : "Geleneksel",
            s.cells[fire.i].id,
            clock(fire.start),
            h ? clock(h.time) : "—",
            h?.id,
            h && h.time - h.start,
            h?.area,
          ];
        }),
      ),
    ];
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + data.map((row) => row.join(";")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    save(url, "canli-deney.csv");
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function demo() {
    panel(0);
    overview(false);
    reset(buildCountry({ ...defaults, ...presets[4], scenario: 4 }));
    notify("");
    speed(120);
    start(true);
    go(2);
    show(true);
    toggle(false);
  }
  const controls = (
    <div className="row controls">
      <button
        title="Yeni senaryo oluştur"
        onClick={() => {
          set(
            c.stamp
              ? {
                  ...defaults,
                  count: c.count,
                  speed: c.speed,
                  cap: c.cap,
                  seed: c.seed,
                }
              : { ...c },
          );
          edit(true);
        }}
      >
        <SlidersHorizontal />
        Senaryo
      </button>
      <button
        title="Sıfırla"
        onClick={() => {
          notify("");
          reset(world.map((v) => new Simulation(v.c)));
          start(false);
        }}
      >
        <RotateCcw />
      </button>
      <select
        aria-label="Simülasyon hızı"
        value={rate}
        onChange={(e) => speed(+e.target.value)}
      >
        {[1, 10, 30, 60, 120, 300, 600].map((v) => (
          <option key={v} value={v}>
            {v}×
          </option>
        ))}
      </select>
      <button className="primary" onClick={() => start(!run)}>
        {run ? <Pause /> : <Play />}
        {run ? "Duraklat" : s.t ? "Devam et" : "Başlat"}
      </button>
    </div>
  );
  const cards = (
    <div className="cards">
      {[Drone, ScanLine, Flame, AlarmClock].map((Icon, i) => (
        <section
          key={i}
          style={
            {
              "--accent": ["#00d9b5", "#62abff", "#ff7555", "#b29aff"][i],
            } as React.CSSProperties
          }
        >
          <div className="badge">
            <Icon />
          </div>
          <div>
            <small>
              {
                [
                  "Aktif İHA",
                  "Gözetim kapsamı",
                  "Kritik bölge",
                  "Ort. gözetim borcu",
                ][i]
              }
            </small>
            <strong>
              {
                [
                  f.units.filter((u) => u.mode !== "Şarjda").length,
                  "%" + b["Kapsam (%)"].toFixed(1),
                  s.cells.filter((p) => p.risk >= 75).length,
                  b["Ortalama borç (dk)"].toFixed(1),
                ][i]
              }{" "}
              <small>
                {["/ " + c.count, "", "/ " + s.cells.length, "dk"][i]}
              </small>
            </strong>
          </div>
        </section>
      ))}
    </div>
  );
  const fleet = (
    <section>
      <h3>
        <Drone />
        İHA filosu
        <span className="grow" />
        {
          <button onClick={() => expand(!expanded)}>
            {expanded ? "Daralt" : "Ayrıntılar"}
            <ChevronRight />
          </button>
        }
      </h3>
      {f.units.map((u) => (
        <article key={u.id}>
          <div className="row">
            <Drone />
            <b>{u.id}</b>
            <span className="grow" />
            <em>{u.mode}</em>
          </div>
          <div className="row">
            <small>{s.cells[u.goal]?.id ?? "Üs"}</small>
            <meter min="0" max={c.cap} value={u.left} />
            <small>%{Math.round((100 * u.left) / c.cap)}</small>
          </div>
          {expanded && (
            <>
              <p>
                Konum {coordinates(region, u.x, u.y).join(", ")} ·{" "}
                {u.mode === "Şarjda" ? 0 : c.speed} km/sa ·{" "}
                {Math.floor((u.left * 60) / (360 + 0.0009 * c.speed ** 3))} dk
                kaldı
              </p>
              <p>
                {u.km.toFixed(1)} km · {u.checks} kontrol · {u.used.toFixed(1)}{" "}
                Wh · {u.cycles} şarj
              </p>
              {u.reason}
            </>
          )}
        </article>
      ))}
    </section>
  );
  const weather = (
    <section>
      <h3>
        <CloudSun />
        Çevre koşulları
      </h3>
      <div className="weather">
        {[ThermometerSun, Droplets, Wind].map((I, i) => (
          <div key={i}>
            <I />
            <b>{[c.temp + "°C", "%" + c.humidity, c.wind + " km/sa"][i]}</b>
            <small>{["Sıcaklık", "Nem", "Rüzgâr"][i]}</small>
          </div>
        ))}
      </div>
    </section>
  );
  const graph = (
    <section>
      <h3>
        <ChartSpline />
        Ortalama gözetim borcu (dk)
        <span className="grow" />
        <button
          title="Grafik PNG"
          onClick={async () =>
            save(
              await toPng(chart.current!, { backgroundColor: "#111e2e" }),
              "borç.png",
            )
          }
        >
          <Camera />
        </button>
      </h3>
      <div ref={chart} className="chart">
        Borç (dk) · <b>NÖBET</b> / Geleneksel
        <ResponsiveContainer width="100%" height={210}>
          <LineChart data={s.history.slice()}>
            <CartesianGrid stroke="#25364b" />
            <XAxis dataKey="zaman" minTickGap={35} />
            <YAxis width={40} />
            <Tooltip
              contentStyle={{ background: "#080f1c" }}
              formatter={(v) => fmt(Number(v))}
            />
            {["Geleneksel", "NÖBET"].map((k, i) => (
              <Line
                key={k}
                dataKey={k}
                stroke={i ? "#00d9b5" : "#91a8ce"}
                strokeWidth={2}
                isAnimationActive={false}
                dot={s.history.length < 3}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
  const table = (
    <section>
      <h3>
        <Activity />
        {regions[region].name} · Deney sonuçları
        <span className="grow" />
        <button onClick={download}>
          <Download />
          CSV
        </button>
      </h3>
      <table>
        <thead>
          <tr>
            {["Gösterge", "Geleneksel", "NÖBET", "Fark"].map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((x, j) => (
                <td key={j}>{x}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
  const log = (
    <section>
      <h3>
        <Radio />
        Atamalar ve tespitler
        <span className="grow" />
        <small>{alerts.length} tespit</small>
      </h3>
      {alerts.map((h) => (
        <article key={h.zone}>
          {clock(h.time)} · {h.id} · {h.zone} yangını · Başlangıç{" "}
          {clock(h.start)} · {h.time - h.start} sn · {h.area.toFixed(2)} ha
        </article>
      ))}
      {f.units.map((u) => (
        <article key={u.id}>
          <b>
            {u.id} → {s.cells[u.goal]?.id ?? "Üs"}
          </b>
          　{u.reason}
        </article>
      ))}
    </section>
  );
  return (
    <div className={jury ? "jury" : ""}>
      {!jury && (
        <aside className={menu ? "visible" : ""}>
          <div className="brand">
            <img src="/logo.svg" alt="" />
            NÖBET
          </div>
          {pages.map((name, i) => {
            const Icon = icons[i];
            return (
              <React.Fragment key={i}>
                {i === 0 && <h5>AEROTHON</h5>}
                <button
                  className={page === i ? "active" : ""}
                  onClick={() => {
                    go(i);
                    overview(i === 0);
                    toggle(false);
                  }}
                >
                  <Icon />
                  {name}
                </button>
              </React.Fragment>
            );
          })}
          <div className="grow" />
          <button
            onClick={() => {
              panel(7);
              toggle(false);
            }}
          >
            <BookOpen />
            Sistem metodolojisi
          </button>
          <button
            onClick={() => {
              panel(8);
              toggle(false);
            }}
          >
            <Users />
            Proje ve ekip
          </button>
          <div className="radar" />
          <h5>AEROTHON · PROTOTİP</h5>
        </aside>
      )}
      <main>
        <header>
          {!jury ? (
            <>
              <button className="mobile" onClick={() => toggle(!menu)}>
                <Menu />
              </button>
              <span className="status">
                <i />
                {run ? "Sistem aktif" : "Beklemede"}
              </span>
              <MapPin />
              <select
                aria-label="Görev ili"
                value={country ? -1 : region}
                onChange={(e) => {
                  const i = +e.target.value;
                  if (i === -1) {
                    go(0);
                    overview(true);
                  } else if (country) select(i);
                  else choose(i);
                }}
              >
                <option value={-1}>Türkiye · 81 il</option>
                {regions.map((p, i) => (
                  <option key={p.code} value={i}>
                    {p.code} · {p.name}
                  </option>
                ))}
              </select>
              {!country && (
                <button
                  onClick={() => {
                    overview(true);
                    go(0);
                  }}
                >
                  Türkiye
                </button>
              )}
              <span className="grow" />
              <button title="Sonuçları dışa aktar" onClick={download}>
                <Download />
                CSV
              </button>
              <button
                onClick={() => {
                  go(2);
                  show(true);
                }}
              >
                <Presentation />
                Jüri sunum modu
              </button>
              <button className="demo" onClick={demo}>
                <Play />
                Demo
              </button>
            </>
          ) : (
            <>
              {identity}
              <span className="grow" />
              <button onClick={() => show(false)}>
                <X />
                Çıkış
              </button>
            </>
          )}
        </header>
        <div className="body" key={page + "-" + region}>
          <div className="row heading">
            <div>
              <h1>{country ? "Türkiye Operasyon Merkezi" : pages[page]}</h1>
              <small>
                {!country && page !== 3 && regions[region].name + " · "}
                {page === 3
                  ? "Referans deney ayrı hesaplanmıştır · Canlı koşu"
                  : c.stamp
                    ? "Open-Meteo " + c.stamp.replace("T", " ") + " TSİ"
                    : names[c.scenario] + " · Sentetik hava"}{" "}
                · Simülasyon · Tohum {c.seed}
              </small>
            </div>
            <span className="grow" />
            <b className="time">{clock(s.t)}</b>
            {!jury && controls}
          </div>
          {page === 3 && <Study />}
          {page === 2 && <LiveSummary world={world} />}
          {country && (
            <section className="studyIntro">
              <b>Akıllı görev planlama · 81 örnek saha</b>
              <button onClick={() => go(3)}>30 tohumlu deney sonuçları</button>
            </section>
          )}
          {country && (
            <National
              world={world}
              select={select}
              update={update}
              message={message}
            />
          )}
          {(country || page === 3) && (
            <section className="nationalTable">
              <h3>
                <Columns2 />
                Canlı deney · Türkiye geneli · 81 saha
              </h3>
              <table>
                <thead>
                  <tr>
                    {["Gösterge", "Geleneksel", "NÖBET", "Fark"].map((k) => (
                      <th key={k}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {compareNation(world).map((row, i) => (
                    <tr key={i}>
                      {row.map((v, j) => (
                        <td key={j}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {country && identity}
          {!country && alerts[0] && s.t - alerts[0].time < 180 && (
            <div className="alert" role="alert">
              Yangın tespiti · {alerts[0].zone} · {alerts[0].id} ·{" "}
              {clock(alerts[0].time)}
            </div>
          )}
          {!country && page === 0 && cards}
          {!country && page === 0 && (
            <>
              <div className="grid">
                <MapPanel s={s} f={f} />
                <div className="stack">
                  {fleet}
                  {weather}
                </div>
              </div>
              <div className="split">
                {log}
                {graph}
              </div>
              <button onClick={() => go(2)}>
                <Columns2 />
                Sistemleri karşılaştır
              </button>
              {identity}
            </>
          )}

          {page === 1 && (
            <>
              <section className="explain">
                <b>Öncelik = 0,60 × risk + 0,30 × borç + 0,10 × yakınlık</b>
                <p>
                  Deneysel katsayılar · Tüm puanlar 0–100. Batarya, görev ve
                  güvenli dönüş için yeterli olmalı. 60 dk sınırını geçen en
                  eski uygun görev önce seçilir.
                </p>
                Risk göreceli bir puandır. Hücreye dokunarak katkıları
                inceleyin.
              </section>
              <div className="grid">
                <MapPanel s={s} f={f} layer={1} />
                <div className="stack">
                  {weather}
                  <section>
                    <h3>
                      <Timer />
                      Bekleyen kritik görev ·{" "}
                      {order.filter((p) => p.waiting).length}
                    </h3>
                    <article>
                      Hücre merkezini kamera gördüğünde borç sıfırlanır. Atama
                      tek başına yeterli değildir.
                    </article>
                    {order
                      .filter((p) => p.waiting)
                      .slice(0, 4)
                      .map((p) => (
                        <article key={p.id}>
                          {p.id} · {p.age.toFixed(1)} dk ·{" "}
                          {p.eligible ? "Sırada" : "Uygun araç yok"}
                        </article>
                      ))}
                  </section>
                </div>
              </div>
              {log}
              <section>
                <h3>
                  <Radar />
                  Görev öncelikleri · Şu an
                </h3>
                <article>
                  Atanmış araç veya en yakın uygun araç esas alınır. Uygun araç
                  yoksa yakınlık sıfırdır. Operasyon akışı atama anındaki
                  puanları gösterir.
                </article>
                <div className="list">
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Hücre",
                          "Risk",
                          "Geçen dk",
                          "Borç",
                          "Yakınlık",
                          "Öncelik",
                          "Atanan İHA",
                        ].map((k) => (
                          <th key={k}>{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {order.map((p) => (
                        <tr key={p.id}>
                          <td style={{ color: tone(p.risk) }}>{p.id}</td>
                          {[p.risk, p.age, p.points, p.near, p.score].map(
                            (n, i) => (
                              <td key={i}>{n.toFixed(1)}</td>
                            ),
                          )}
                          <td>
                            {p.unit ?? (p.waiting ? "Kritik · bekliyor" : "—")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
          {page === 2 && (
            <>
              <section className="explain">
                Aynı hava, yangınlar, araç sayısı ve batarya. Solda sabit
                tarama, sağda risk ve gözetim borcuna göre görev paylaşımı.
                Haritalar seçili sahadaki tespitleri gösterir.
              </section>
              <div className="split">
                {[s.fixed, f].map((v, i) => (
                  <div key={i}>
                    <MapPanel s={s} f={v} title={i ? "NÖBET" : "Geleneksel"} />
                    <section className="summary">
                      {["Tespit", "Kapsam", "Enerji"].map((k, j) => (
                        <div key={j}>
                          {k}
                          <strong>
                            {
                              [
                                v.found.size,
                                "%" + calc(v)["Kapsam (%)"].toFixed(1),
                                calc(v)["Enerji (Wh)"].toFixed(1) + " Wh",
                              ][j]
                            }
                          </strong>
                        </div>
                      ))}
                    </section>
                  </div>
                ))}
              </div>
              {table}
              {graph}
            </>
          )}
          {page === 3 && (
            <>
              <h3>{regions[region].name} · Yerel canlı sonuçlar</h3>
              <div className="cards results">
                {[0, 3, 4, 6].map((i) => (
                  <section key={i}>
                    <div>
                      <small>{rows[i][0]}</small>
                      <strong>{rows[i][2]}</strong>NÖBET · Geleneksel{" "}
                      {rows[i][1]}
                    </div>
                  </section>
                ))}
              </div>
              {graph}
              <details>
                <summary>Simülasyon gerçeği · Yangın günlüğü</summary>
                <MapPanel
                  s={s}
                  f={f}
                  observer
                  title="Gözlemci · Tüm yangınlar"
                />
                <section style={{ overflowX: "auto" }}>
                  <h3>
                    <Flame />
                    Yangın günlüğü · Gözlemci görünümü
                  </h3>
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Bölge",
                          "Başlangıç",
                          "Güncel alan",
                          "Geleneksel",
                          "NÖBET",
                        ].map((k) => (
                          <th key={k}>{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.fires
                        .map((a, i) => (
                          <tr key={i}>
                            <td>{s.cells[a.i].id}</td>
                            <td>{clock(a.start)}</td>
                            <td>{(Math.PI * a.r * a.r * 100).toFixed(2)} ha</td>
                            {[s.fixed, f].map((v) => {
                              const h = v.found.get(i);
                              return (
                                <td key={String(v.smart)}>
                                  {h
                                    ? clock(h.time) +
                                      " · " +
                                      h.id +
                                      " · " +
                                      (h.time - h.start) +
                                      " sn · " +
                                      h.area.toFixed(2) +
                                      " ha"
                                    : "Tespit bekleniyor"}
                                </td>
                              );
                            })}
                          </tr>
                        ))
                        .reverse()}
                    </tbody>
                  </table>
                  {!s.fires.length && (
                    <article>Henüz yangın başlamadı.</article>
                  )}
                </section>
              </details>
              {table}
            </>
          )}
          {info !== 0 && (
            <div className="shade">
              <div className="info">
                <button onClick={() => panel(0)}>
                  <X />
                  Kapat
                </button>
                {info === 7 && (
                  <section className="copy">
                    <h2>NÖBET nasıl çalışır?</h2>Çevresel Veriler → Yangın Risk
                    Tahmini → Gözetim Borcu → Görev Optimizasyonu → İHA Gözetimi
                    → Erken Yangın Tespiti
                    <p>
                      Mevcut prototip açıklanabilir ağırlıklı risk modeli ve
                      dinamik görev optimizasyonu kullanır. Yangın söndürme
                      görevi yoktur.
                    </p>
                    <p>
                      Hedeflenen nihai sistemde gerçek meteorolojik veriler ve
                      geçmiş yangın kayıtlarıyla Random Forest veya XGBoost
                      eğitilmesi planlanıyor.
                    </p>
                    <h2>Sensör varsayımı</h2>620 m görüş diski yangın diskiyle
                    kesiştiğinde küçük bir yangın bile kesin tespit edilir. Bu
                    iyimser kabul mesafe, duman ve görüş engellerini hesaba
                    katmaz. Canlı üreteç risk puanını kullanır. Bağımsız konum
                    deneyi bu ortak varsayımı sınar.<h2>Türkiye modeli</h2>81
                    ilin her birinde il sınırları içinde seçilmiş 144 km² örnek
                    alan izlenir. Rakım Mapzen verisine dayanır. Yerel sıcaklık
                    merkezden her 100 m yükselişte 0,65 °C düşürülür. Örtü,
                    kuruluk, geçmiş yangınlar, üsler ve uçuşlar sentetiktir.
                    Hava modeli anlık görüntüsü deney boyunca sabit bir
                    başlangıç koşuludur. Anlık güncelleme için Türkiye ekranında
                    meteoroloji düğmesini kullanın. Kaynaklar: geoBoundaries
                    2021 / © OpenStreetMap katkıcıları, Mapzen Terrain Tiles ve
                    Open-Meteo. <h2>Açıklanabilir risk</h2>Gerçek verilerle
                    eğitilmiş bir model yoktur. Sıcaklık, düşük nem, rüzgâr
                    hızı, yön ile yamaç uyumu, yağış eksikliği, örtü, kuruluk ve
                    geçmiş sıklık sırasıyla en çok 20, 16, 12, 4, 8, 10, 22 ve 8
                    puan getirir. Hücreye dokunarak katkıları inceleyin. Risk
                    bir olasılık değildir.
                    <h2>Gözetim borcu</h2>Geçen süre 60 dakikada 100 borç
                    puanına ulaşır. Süre sayacı devam eder. Görüş yarıçapı 620 m
                    olan basitleştirilmiş optik sensör hücre merkezini
                    gördüğünde borç sıfırlanır. Yakınlık sıfır mesafede 100,
                    saha köşegeni kadar mesafede 0 olur. Deneysel öncelik = 0,60
                    × risk + 0,30 × borç + 0,10 × yakınlık. Sınırdan sonra en
                    eski uygun görev öne geçer. Dönüş için %12 yedek korunur.
                    <h2>Ortak deney</h2>Sabit sıra ile dinamik atama aynı
                    yangınları paylaşır. Sonuçlardaki gözlemci günlüğü tüm
                    yangınları gösterir. Planlayıcı yangınlara erişemez. Tespit
                    için kamera ile yangın diskinin kesişmesi gerekir. Fark
                    NÖBET eksi geleneksel değerdir. Çizgi, tanımsız ölçümü
                    gösterir. Kritik kontrol son 15 dakikayı, kapsam deney
                    boyunca ziyaret edilen merkezleri ölçer. Tekrarlı uçuş son
                    dakika içinde kontrol edilmiş merkezler üzerindeki mesafe
                    tahminidir.
                  </section>
                )}
                {info === 8 && (
                  <section className="copy">
                    <img width="100" src="/logo.svg" alt="NÖBET logosu" />
                    <p>
                      <a
                        style={{ color: "var(--mint)" }}
                        href="/proje-inceleme.html"
                        target="_blank"
                        rel="noopener"
                      >
                        Proje incelemesi ve ekran görüntüleri
                      </a>
                    </p>
                    {identity}
                    <h2>Aerothon</h2>Geniş ormanlarda sınırlı uçuş süresini
                    nasıl paylaşabiliriz? NÖBET, çevresel risk ile son
                    kontrolden bu yana geçen süreyi birlikte değerlendirerek İHA
                    görevlerini planlar. Yangının zamanını veya konumunu kesin
                    olarak tahmin etmez.
                    <p>
                      Yarışma teslimi proje fikridir. Bu ek simülasyon,
                      yaklaşımı modellenen koşullarda sınamak için
                      hazırlanmıştır.
                    </p>
                    <button onClick={demo}>
                      <Play />
                      Demoyu başlat
                    </button>
                  </section>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      {open && (
        <div className="shade">
          <section className="dialog">
            <h3>
              Yeni senaryo
              <span className="grow" />
              <button title="Kapat" onClick={() => edit(false)}>
                <X />
              </button>
            </h3>
            <select
              aria-label="Hazır senaryo"
              value={draft.scenario}
              onChange={(e) => {
                const scenario = +e.target.value;
                set({
                  ...defaults,
                  ...presets[scenario],
                  scenario,
                  seed: draft.seed,
                });
              }}
            >
              {names.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
            <article>
              Ayarlar 81 ilin tümüne uygulanır. İHA sayısı il başınadır. Yeni
              deney kayıtları sıfırlar ve sentetik hava kullanır.
            </article>
            {fields.map(([k, l, min, max]) => (
              <label key={k}>
                {l}
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={draft[k]}
                  onChange={(e) => set({ ...draft, [k]: +e.target.value })}
                />
                {draft[k]}
              </label>
            ))}
            <label>
              Rastgelelik tohumu
              <input
                type="number"
                value={draft.seed}
                onChange={(e) =>
                  set({
                    ...draft,
                    seed: Math.abs(Math.trunc(+e.target.value)) >>> 0,
                  })
                }
              />
            </label>
            <button
              className="primary"
              onClick={() => {
                reset(buildCountry(draft));
                notify("");
                start(true);
                edit(false);
              }}
            >
              Yeni deneyi başlat
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
