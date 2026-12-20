import { useState } from "react";
import report from "./study.json";
import { compareNation } from "./country";
import type { Simulation } from "./engine";
const fmt = (n: number) =>
  n.toLocaleString("tr-TR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
const pair = (v: number[]) => fmt(v[0]) + " ± " + fmt(v[1]);
const note =
  "Yalnız tespit edilenlerin ortalaması farklı olay kümelerini karşılaştırabilir. Daha zor olayları da bulan bir yöntemin ortalaması uzayabilir.";
export function LiveSummary({ world }: { world: Simulation[] }) {
  const rows = compareNation(world);
  return (
    <section className="liveStudy">
      <b>81 saha · Canlı toplam</b>
      {[1, 2, 14].map((i) => (
        <div key={i}>
          <small>{rows[i][0]}</small>
          <p>
            Sabit <strong>{rows[i][1]}</strong>　NÖBET{" "}
            <strong>{rows[i][2]}</strong>
          </p>
        </div>
      ))}
      <small>
        Tüm olaylar için bulunamayanlarda şu ana kadar geçen süre kullanılır.{" "}
        {note}
      </small>
    </section>
  );
}
export function Study() {
  const [model, set] = useState(1);
  const [measure, metric] = useState<"capped" | "rate" | "wh" | "cycles">(
    "capped",
  );
  const unit = { capped: "dk", rate: "%", wh: "kWh", cycles: "şarj" }[measure];
  const data = report[model],
    best = [...data.slice(0, 4)].sort((a, b) => a.capped[0] - b.capped[0])[0];
  return (
    <section className="study">
      <h3>
        81 saha · Dört saatlik deney
        <span className="grow" />
        <select
          aria-label="Yangın konumu"
          value={model}
          onChange={(e) => set(+e.target.value)}
        >
          <option value="1">Riskten bağımsız konum</option>
          <option value="0">Risk ağırlıklı konum</option>
        </select>
        <a href="/deney.csv" download>
          CSV indir
        </a>
      </h3>
      <article>
        Akıllı görev planlama · Eğitilmiş model yok · 30 tohum · Her koşuda 243
        İHA ve 972 yangın · Önceden hesaplanmış sonuçlar · Ortalama ± örnek
        standart sapma
      </article>
      <div className="measures">
        {(["capped", "rate", "wh", "cycles"] as const).map((k, i) => (
          <button
            key={k}
            aria-pressed={k === measure}
            onClick={() => metric(k)}
          >
            {["Tüm olaylarda süre", "Tespit oranı", "Enerji", "Şarj"][i]}
          </button>
        ))}
      </div>
      <div className="bars">
        {data.slice(0, 4).map((r) => (
          <div key={r.name}>
            <b>{r.name}</b>
            <span>
              <i
                style={{
                  width:
                    (100 * r[measure][0]) /
                      Math.max(...report.flat().map((v) => v[measure][0])) +
                    "%",
                }}
              />
            </span>
            {fmt(r[measure][0])} {unit}
          </div>
        ))}
      </div>
      <article>
        <b>Tüm olaylarda en kısa ortalama süre · {best.name}</b>
        <p>
          Yangın başlangıcından tespit anına kadar geçen süreyi ölçtük.
          Bulunmayanlar için deney bitimine kadar geçen süreyi kullandık. Sürede
          düşük değer daha iyi. Geç başlayan olaylara daha az ceza yazılır.{" "}
          {note}
        </p>
        NÖBET − sabit rota farkı {pair(data[0].difference)} dk. NÖBET, 30
        eşleştirilmiş koşunun {data[0].wins} tanesinde daha kısa süre kaydetti.
      </article>
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              {[
                "Yöntem",
                "Tüm olaylar (dk)",
                "Tespit (%)",
                "Bulunanlar (dk)",
                "Şarj sayısı",
                "En düşük pil (%)",
                "Enerji (kWh)",
              ].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                {[r.capped, r.rate, r.delay, r.cycles, r.min, r.wh].map(
                  (v, i) => (
                    <td key={i}>{pair(v)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <article>
        Şarj sayısı, filonun tamamladığı ikmalleri gösterir. En düşük pil, koşu
        boyunca görülen en düşük seviyedir. Rezerv eşiği %12’dir. NÖBET’in sabit rotaya göre enerji farkı %{fmt(100*(data[3].wh[0]/data[0].wh[0]-1))}. Bu deney enerji tasarrufu göstermedi. Son üç satırda
        yalnızca ilgili puan terimi kaldırıldı. 60 dakika bekleme kuralı bu
        üçünde korundu. Yalnız risk ve yalnız borç kendi ölçütlerini izler.
        <p>
          Risk ağırlıklı yer seçimi aynı puanı kullanan planlayıcıyı
          kayırabilir. Bağımsız deneyde tüm hücrelerin seçilme şansı eşittir.
          Yayılım yine yerel hava ve kuruluğa bağlıdır. Sensör kesişmesi 10 m
          yarıçaplı bir yangında bile kesin tespit sayılır. Bu iyimser varsayım
          saha verileriyle doğrulanmadı.
        </p>
        <a href="/proje-inceleme.html" target="_blank" rel="noopener">
          Deney yöntemi ve sınırlar
        </a>
      </article>
    </section>
  );
}
