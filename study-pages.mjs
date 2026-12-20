import fs from "node:fs";
const report = JSON.parse(fs.readFileSync("study.json"));
const fmt = (x) => x.toFixed(2).replace(".", ",");
const pair = (a) => a.map(fmt).join(" ± ");
const intro =
  "81 örnek saha · 30 tohum · 4 saat · Her koşuda 243 İHA ve 972 yangın. Değerler 30 ulusal toplamın veya oranın ortalaması ± örnek standart sapmasıdır.";
const note =
  "Tespit ortalaması yalnız bulunan olayları içerir. Zor olayları da bulan bir yöntemin ortalaması uzayabilir. Tüm olaylar ölçüsünde bulunmayan yangınlara başlangıçtan deney sonuna kadar geçen süre yazılır. Düşük süre daha iyidir. NÖBET, sabit rotadan yaklaşık %0,56 fazla enerji tüketti. Deney enerji tasarrufunu göstermedi.";
const methods =
  "Aynı risk puanıyla hem yangın yeri seçmek hem de rota planlamak avantaj yaratabilir. Bu yüzden eş olasılıklı konumlarla ikinci bir deney yaptık. Canlı demo risk ağırlıklıdır. İki deneyde de sensör, 620 m ile yangın yarıçapının toplamı kadar mesafede küçük yangınları bile kesin algılar. Bu iyimser varsayım saha verileriyle doğrulanmadı.";
const summary = report.map(
  (d) =>
    "NÖBET − sabit rota farkı " +
    pair(d[0].difference) +
    " dk. NÖBET " +
    d[0].wins +
    "/30 koşuda daha kısa süre kaydetti. Dört ana yöntemde en düşük ortalama " +
    d.slice(0, 4).sort((a, b) => a.capped[0] - b.capped[0])[0].name +
    " yönteminde.",
);
const title = (i) => (i ? "Riskten bağımsız konum" : "Risk ağırlıklı konum");
const table = (i) =>
  "<table><caption>" +
  title(i) +
  "</caption><thead><tr><th>Yöntem</th><th>Tüm olaylar (dk)</th><th>Tespit (%)</th><th>Şarj sayısı</th></tr></thead><tbody>" +
  report[i]
    .slice(0, 4)
    .map(
      (r) =>
        "<tr><th>" +
        r.name +
        "</th><td>" +
        pair(r.capped) +
        "</td><td>" +
        pair(r.rate) +
        "</td><td>" +
        pair(r.cycles) +
        "</td></tr>",
    )
    .join("") +
  "</tbody></table><p>" +
  summary[i] +
  "</p>";
const result =
  "<section><h2>81 saha · Karşılaştırmalı deney</h2><p>" +
  intro +
  "</p>" +
  table(1) +
  table(0) +
  "<p>" +
  note +
  "</p><p>" +
  methods +
  '</p><a href="/deney.csv">420 satırlık deney verisi (CSV)</a></section>';
function change(file, fn) {
  fs.writeFileSync(file, fn(fs.readFileSync(file, "utf8")));
}
for (const f of ["index.html", "public/proje-inceleme.html"])
  change(f, (s) =>
    s
      .replace(
        /<section><h2>(Ankara örnek sahası|81 saha · Karşılaştırmalı deney)[\s\S]*?<\/section>/,
        result,
      )
      .replace(
        "Yapay Zekâ Destekli İHA Gözetim ve Görev Planlama Sistemi",
        "Akıllı İHA Gözetimi ve Görev Planlama · Karar Destek Prototipi",
      )
      .replace(
        "İlk görüntü başlangıç senaryosundan, diğerleri çoklu yangın demosundan alınmıştır. Son dört ekran aynı duraklatılmış anı gösterir.",
        "Türkiye özeti ve deney sonuçları ülke ölçeğindedir. Yerel ekranlar Ankara örnek sahasında işleyişi gösterir.",
      )
      .replace(
        "Ankara sahasının haritası, üç İHA’nın batarya göstergeleri ve çevre koşulları",
        "Türkiye haritası ve 81 sahanın toplam göstergeleri",
      )
      .replace(
        "Ankara ve 81 saha için uçuş, enerji, tespit ve gözetim sonuçları ile borç grafiği",
        "81 sahada 30 tohumlu dört saatlik yöntem karşılaştırması",
      )
      .replace(
        "Ankara örnek sahasında geleneksel tarama ile NÖBET rotalarının yan yana gösterimi",
        "Türkiye genelindeki örnek sahaların yöntem karşılaştırması",
      )
      .replace(
        'og:image" content="https://nobet-aerothon-turkiye.genuinefir4.chatgpt.site/screenshots/karsilastirma.png',
        'og:image" content="https://nobet-aerothon-turkiye.genuinefir4.chatgpt.site/screenshots/sonuclar.png',
      ),
  );
const doc = [
  "## Ulusal deney",
  intro,
  note,
  methods,
  "study.mjs, 2026–2055 tohumlarını kullanır. Her tohumda 81 saha tek bir gözlemdir. Normal sentetik hava, saha başına üç İHA, 500 Wh, 60 km/sa ve %12 rezerv kullanılır. Her sahada 10. dakikadan başlayarak 20 dakika arayla 12 yangın başlar. Aynı hücre tekrar seçilebilir. Konum ağırlıkları bir deneyde R³, diğerinde sabittir. Konum seçimleri farklı, saatler aynıdır. Bu kontrollü düzen canlı simülasyondaki dakika başına rastgele olay sıklığından ayrılır. Yangın bilgisi uçuşları etkilemediği için aynı rotalar iki olay kümesi için yeniden kullanılır. Yayılımda yerel hava ve kuruluk etkilidir.",
  "Yalnız risk en büyük R değerine, yalnız borç en uzun geçen süreye gider. Her iki yöntemde 30 saniye yeniden ziyaret filtresi geçerlidir. Üç ek koşulda NÖBET puanından bir terim çıkarılır, ağırlıklar yeniden ölçeklenmez ve 60 dakika kuralı korunur. Bu nedenle borç terimini kaldırmak yaş kuralını kaldırmaz. Sabit rotada aracın zaten üzerinde olduğu hedef atlanır. Böylece rezerv eşiğine yakınken aynı noktaya tekrar tekrar atanmaz. Tüm olaylar ölçüsü geç başlayan yangınları daha az cezalandırır. Tespit oranı ile birlikte yorumlanmalıdır. Şarj sayısı tam doluma ulaşan ikmal sayısıdır. Pil sütunu her koşunun tüm araçlarındaki en düşük yüzdelerin özetidir.",
  ...[1, 0].flatMap((i) => [
    "### " + title(i),
    summary[i],
    [
      "Yöntem | Tüm olaylar dk | Tespit % | Bulunanlar dk | Şarj | En düşük pil % | Enerji kWh",
      "---|---|---|---|---|---|---",
      ...report[i].map((r) =>
        [
          r.name,
          ...[r.capped, r.rate, r.delay, r.cycles, r.min, r.wh].map(pair),
        ].join(" | "),
      ),
    ].join("\n"),
  ]),
  "NÖBET ortalama 359,94 kWh, sabit rota 357,94 kWh tüketti. Yakınlık terimini çıkarınca her iki senaryoda ortalama tüm olaylar süresi kısaldı. 60 dakika kuralı varken her katsayının ayrı katkı sağladığı iddia edilemez. Örnek standart sapma koşular arası değişkenliği gösterir. Farkların standart sapması eşleştirilmiş tohum farklarından hesaplanmıştır. Bu sonuçlar tek bir senaryo ailesine aittir. Gerçek yangın performansı veya istatistiksel anlamlılık iddiası taşımaz.",
].join("\n\n");
change("public/nobet-inceleme.md", (s) =>
  s
    .replace(
      "Yapay Zekâ Destekli İHA Gözetim ve Görev Planlama Sistemi",
      "Akıllı İHA Gözetimi ve Görev Planlama · Karar Destek Prototipi",
    )
    .replace(
      /(Ankara, tohum 2026|## Ulusal deney)[\s\S]*?npm test ile \d+\/\d+/,
      doc + "\n\nnpm test ile 11/11",
    )
    .replace("npm test ile 8/8", "npm test ile 11/11"),
);
