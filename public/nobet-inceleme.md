# NÖBET • Aerothon teknik incelemesi

Daha çok İHA değil, daha akıllı nöbet.

Akıllı İHA Gözetimi ve Görev Planlama · Karar Destek Prototipi

Yapay Zekâ + Sürdürülebilir Havacılık · Rüveyda Başboğa ve Hiranur Doğan

[Simülasyon](https://nobet-aerothon-turkiye.genuinefir4.chatgpt.site/) · [Ekran görüntüleri ve deney sonuçları](https://nobet-aerothon-turkiye.genuinefir4.chatgpt.site/proje-inceleme.html)

## Çalışan prototip

Sınırlı batarya ve araç sayısıyla orman gözetimi için sabit tarama ve dinamik görev paylaşımı karşılaştırılır. Amaç riskli bölgeleri izlemek, erken tespit ve enerji verimliliğini ölçmektir. Yangın söndürme veya gerçek hava aracı kontrolü yapılmaz.

React, TypeScript ve Vite kullanılır. main.tsx dört ekranı, Map.tsx ve National.tsx Canvas haritalarını, Recharts zaman serisini sunar. Lucide React simgeleri kullanılır. Demo, senaryo, tohum, hız, il seçimi, jüri görünümü, PNG ve CSV dışa aktarma vardır. HTML özetini React açıldığında canlı arayüz değiştirir. Statik inceleme betik gerektirmez.

country.ts her ilde tek 16 × 9 km örnek alan için engine.ts içindeki Simulation sınıfını çalıştırır. 81 × 144 hücre, yöntem başına varsayılan 243 araç vardır. İller arası araç paylaşımı yoktur. Ulusal ölçümler hücreler, araçlar ve tespitler birleştirilerek hesaplanır. İl poligonları tüm ilde ölçüm yapıldığı anlamına gelmez.

## Veriler ve göreceli risk

İl geometrileri geoBoundaries 2021 / © OpenStreetMap katkıcıları, yükseklikler Mapzen Terrain Tiles, hava girdileri Open-Meteo model anlık görüntüsü veya sentetik senaryodur. Güncel hava isteğe bağlıdır. Doku, örtü, geçmiş sıklık, kuruluk, üsler ve olaylar simülasyona aittir. model.ts ile yerel sıcaklığa merkezden yükseklik farkı başına −0,0065 °C/m düzeltme ve zamansal değişim uygulanır.

Her 30 simülasyon saniyesinde risk aşağıdaki terimlerin toplamıdır. K(x) değeri [0,1] aralığına kırpar. T sıcaklık (°C), H nem (%), V hız (km/sa), θ yayılım yönü ile yamaç bakısı farkı (radyan), P yağış (mm), D örtü, U kuruluk, F geçmiş endeksi (son üçü 0–100).

    R = 20 K((T−15)/28) + 0,16(100−H) + 12 K(V/55)
        + 2(1+cos θ)V/100 + 8 K(1−P/10) + 0,10D + 0,22U + 0,08F

35, 55 ve 75 puanda risk sınıfı değişir. Bu değerler yangın olasılığına kalibre edilmemiştir.

## Gözetim borcu ve görev seçimi

Zaman adımı 2 saniyedir. Başlangıçta tohumlu rastgele üretici her hücreye 0–30 dakika önceki bir son kontrol atar. t ve son kontrol saniye cinsindendir. d araçtan merkeze km uzaklıktır.

    dakika = (t − son kontrol) / 60
    borç = 100 K(dakika / 60)
    yakınlık = 100 K(1 − d / √337)
    öncelik = 0,60 R + 0,30 borç + 0,10 yakınlık

Gözetimsiz süre sınırsız ilerler. Haritadaki borç puanı 100'de doyar. Ortalama borç grafiği dakikayı gösterir. Hücre merkezi 0,62 km görüş alanına girdiğinde son kontrol yenilenir. Atama borcu silmez.

Sabit yöntem satır yönünü değiştirerek sıralanmış merkezleri araçlara döngüsel dağıtır. NÖBET diğer araçların hedeflerini ve son 30 saniyede görülen merkezleri eler. Uygun adaylardan en yüksek puanlı olan seçilir. 60 dakikayı dolduranlar varsa önce en uzun bekleyen seçilir. Atama açgözlüdür, küresel optimum ve zaman garantisi yoktur.

## Enerji ve sensör

v km/sa hızında L km için tüketim E = L × (360/v + 0,0009v²) Wh alınır. Hedefe ve oradan üsse tahmini tüketim artı toplam kapasitenin %12’si eldeki enerjiyi aşamaz. Hedef kalmayınca araç döner. Şarj hızı tam kapasite / 900 saniyedir.

Her sahada her dakika olay eşiği hücrelerin (R/100)³ ortalamasıdır. Aynı ağırlıklarla henüz tutuşmamış bir merkez seçilir. Çoklu yangın demosu ayrıca 10. saniyede dört olay başlatır. İlk yarıçap 10 m, adım başına artış 0,12 × (1 + V/25) × (1 + U/50) metredir. Merkez artışın %70’i kadar rüzgâr yönünde kayar.

Her iki yöntem aynı olayları paylaşır. Atama fonksiyonu olay listesini almaz. Sensör merkezi ile yangın merkezi arasındaki uzaklık ≤ 0,62 km + yangın yarıçapı ise ilk tespit kaydedilir. Tespit alanı 100πr² hektardır (r km). Haritalar ilk tespit anını, sonuçlardaki gözlemci günlüğü gerçek simülasyon durumunu gösterir.

## Ölçüm ve doğrulama

Kapsam en az bir kez görülen merkezlerin payı, kritik kontrol mevcut kritik merkezler içinde son 15 dakikada görülenlerin payıdır. Alan verimi farklı ziyaret edilmiş hücre sayısı × 1 km² bölü Wh veya km olarak alınır. Tekrarlı mesafe bir dakika içinde tekrar girilen ve yeni merkez görülmeyen uçuşların yaklaşık toplamıdır. Karbon tasarrufu hesaplanmaz. Fark NÖBET eksi geleneksel değerdir. Tespit ortalamalarına bulunmayan yangınlar girmez.

## Ulusal deney

81 örnek saha · 30 tohum · 4 saat · Her koşuda 243 İHA ve 972 yangın. Değerler 30 ulusal toplamın veya oranın ortalaması ± örnek standart sapmasıdır.

Tespit ortalaması yalnız bulunan olayları içerir. Zor olayları da bulan bir yöntemin ortalaması uzayabilir. Tüm olaylar ölçüsünde bulunmayan yangınlara başlangıçtan deney sonuna kadar geçen süre yazılır. Düşük süre daha iyidir. NÖBET, sabit rotadan yaklaşık %0,56 fazla enerji tüketti. Deney enerji tasarrufunu göstermedi.

Aynı risk puanıyla hem yangın yeri seçmek hem de rota planlamak avantaj yaratabilir. Bu yüzden eş olasılıklı konumlarla ikinci bir deney yaptık. Canlı demo risk ağırlıklıdır. İki deneyde de sensör, 620 m ile yangın yarıçapının toplamı kadar mesafede küçük yangınları bile kesin algılar. Bu iyimser varsayım saha verileriyle doğrulanmadı.

study.mjs, 2026–2055 tohumlarını kullanır. Her tohumda 81 saha tek bir gözlemdir. Normal sentetik hava, saha başına üç İHA, 500 Wh, 60 km/sa ve %12 rezerv kullanılır. Her sahada 10. dakikadan başlayarak 20 dakika arayla 12 yangın başlar. Aynı hücre tekrar seçilebilir. Konum ağırlıkları bir deneyde R³, diğerinde sabittir. Konum seçimleri farklı, saatler aynıdır. Bu kontrollü düzen canlı simülasyondaki dakika başına rastgele olay sıklığından ayrılır. Yangın bilgisi uçuşları etkilemediği için aynı rotalar iki olay kümesi için yeniden kullanılır. Yayılımda yerel hava ve kuruluk etkilidir.

Yalnız risk en büyük R değerine, yalnız borç en uzun geçen süreye gider. Her iki yöntemde 30 saniye yeniden ziyaret filtresi geçerlidir. Üç ek koşulda NÖBET puanından bir terim çıkarılır, ağırlıklar yeniden ölçeklenmez ve 60 dakika kuralı korunur. Bu nedenle borç terimini kaldırmak yaş kuralını kaldırmaz. Sabit rotada aracın zaten üzerinde olduğu hedef atlanır. Böylece rezerv eşiğine yakınken aynı noktaya tekrar tekrar atanmaz. Tüm olaylar ölçüsü geç başlayan yangınları daha az cezalandırır. Tespit oranı ile birlikte yorumlanmalıdır. Şarj sayısı tam doluma ulaşan ikmal sayısıdır. Pil sütunu her koşunun tüm araçlarındaki en düşük yüzdelerin özetidir.

### Riskten bağımsız konum

NÖBET − sabit rota farkı -14,10 ± 1,51 dk. NÖBET 30/30 koşuda daha kısa süre kaydetti. Dört ana yöntemde en düşük ortalama Yalnız borç yönteminde.

Yöntem | Tüm olaylar dk | Tespit % | Bulunanlar dk | Şarj | En düşük pil % | Enerji kWh
---|---|---|---|---|---|---
Sabit rota | 48,15 ± 1,24 | 75,03 ± 0,81 | 43,26 ± 1,17 | 729,00 ± 0,00 | 12,11 ± 0,00 | 357,94 ± 0,00
Yalnız risk | 48,46 ± 1,43 | 73,40 ± 1,15 | 41,70 ± 1,27 | 729,00 ± 0,00 | 12,00 ± 0,00 | 360,13 ± 0,05
Yalnız borç | 33,78 ± 0,70 | 82,30 ± 0,80 | 33,38 ± 0,88 | 729,00 ± 0,00 | 12,00 ± 0,00 | 360,18 ± 0,04
NÖBET | 34,05 ± 0,71 | 81,86 ± 0,84 | 33,54 ± 0,93 | 729,00 ± 0,00 | 12,00 ± 0,00 | 359,94 ± 0,04
Risksiz puan | 34,29 ± 0,73 | 82,01 ± 1,09 | 33,77 ± 0,98 | 729,00 ± 0,00 | 12,00 ± 0,00 | 359,58 ± 0,03
Borçsuz puan | 34,20 ± 0,74 | 82,75 ± 0,84 | 34,15 ± 0,86 | 729,00 ± 0,00 | 12,00 ± 0,00 | 359,85 ± 0,03
Yakınlıksız puan | 33,72 ± 0,73 | 81,82 ± 0,67 | 33,10 ± 0,93 | 729,00 ± 0,00 | 12,00 ± 0,00 | 360,17 ± 0,03

### Risk ağırlıklı konum

NÖBET − sabit rota farkı -12,41 ± 1,39 dk. NÖBET 30/30 koşuda daha kısa süre kaydetti. Dört ana yöntemde en düşük ortalama Yalnız borç yönteminde.

Yöntem | Tüm olaylar dk | Tespit % | Bulunanlar dk | Şarj | En düşük pil % | Enerji kWh
---|---|---|---|---|---|---
Sabit rota | 45,22 ± 1,31 | 77,51 ± 1,13 | 42,07 ± 1,32 | 729,00 ± 0,00 | 12,11 ± 0,00 | 357,94 ± 0,00
Yalnız risk | 43,08 ± 1,33 | 77,07 ± 1,26 | 37,85 ± 1,06 | 729,00 ± 0,00 | 12,00 ± 0,00 | 360,13 ± 0,05
Yalnız borç | 32,77 ± 0,68 | 82,61 ± 0,89 | 32,31 ± 0,80 | 729,00 ± 0,00 | 12,00 ± 0,00 | 360,18 ± 0,04
NÖBET | 32,81 ± 0,74 | 82,77 ± 0,98 | 32,39 ± 0,81 | 729,00 ± 0,00 | 12,00 ± 0,00 | 359,94 ± 0,04
Risksiz puan | 33,26 ± 0,74 | 82,64 ± 1,15 | 32,85 ± 0,84 | 729,00 ± 0,00 | 12,00 ± 0,00 | 359,58 ± 0,03
Borçsuz puan | 32,80 ± 0,77 | 83,49 ± 0,74 | 32,75 ± 0,94 | 729,00 ± 0,00 | 12,00 ± 0,00 | 359,85 ± 0,03
Yakınlıksız puan | 32,58 ± 0,93 | 82,79 ± 1,08 | 32,12 ± 0,92 | 729,00 ± 0,00 | 12,00 ± 0,00 | 360,17 ± 0,03

NÖBET ortalama 359,94 kWh, sabit rota 357,94 kWh tüketti. Yakınlık terimini çıkarınca her iki senaryoda ortalama tüm olaylar süresi kısaldı. 60 dakika kuralı varken her katsayının ayrı katkı sağladığı iddia edilemez. Örnek standart sapma koşular arası değişkenliği gösterir. Farkların standart sapması eşleştirilmiş tohum farklarından hesaplanmıştır. Bu sonuçlar tek bir senaryo ailesine aittir. Gerçek yangın performansı veya istatistiksel anlamlılık iddiası taşımaz.

npm test ile 11/11 test geçti. Kontroller risk sınırları ve katkıları, gözetim sıfırlama, rezerv ve şarj, ortak olaylar ve gizli yangından bağımsız karar, 81 il eşzamanlılığı, puan normalizasyonu, gecikmiş görevler ve sensör kesişimini kapsar. Bunlar saha doğrulaması sağlamaz.

## Sınırlılıklar ve hedefler

Kamera görüş engeli, yanlış alarm, yangının su ve sınırlarla etkileşimi, rüzgârın uçuş gücüne etkisi, çarpışma ve gerçek hava sahası kısıtları modellenmez. Katsayılar deneysel varsayımlardır. Eğitilmiş bir model bulunmuyor. Gerçek hava ve geçmiş yangın kayıtlarıyla Random Forest veya XGBoost eğitimi ve bağımsız saha doğrulaması ileri aşama hedefleridir.
