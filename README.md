# NÖBET

Daha çok İHA değil, daha akıllı nöbet.

Rüveyda Başboğa & Hiranur Doğan · Aerothon · Yapay Zekâ + Sürdürülebilir Havacılık

Bu ek prototip, sınırlı bir filonun orman gözetiminde risk ve kontrol süresini birlikte değerlendirmesini sınar. Yarışmanın ana teslimi proje fikridir. Türkiye il sınırları, arazi yüksekliği ve meteoroloji modeli girdileri kullanılır. Uydu fotoğrafı, doğrulanmış yangın tahmini, eğitilmiş yapay zekâ veya operasyonel uçuş güvencesi içermez.

## Kurulum

Node.js 26 ve npm ile doğrulandı. İlk kurulumda proje kökünde `npm ci` çalıştırın. Kurulu klasörde doğrudan `npm run dev -- --host 127.0.0.1` yeterlidir. Tarayıcıda http://127.0.0.1:5173/ adresini açın. Yazı tipi, harita ve kod yereldir. Kurulum sonrasında yalnız güncel hava isteği için internet gerekir.

- `npm test` motor testlerini çalıştırır.
- `npm run build` TypeScript denetimi yapar ve dist klasörüne üretim çıktısı yazar. Yerel önizleme için `npm exec vite preview` kullanılabilir.
- Sunucu 5173 portunda açıkken `node browser.mjs` kurulu Chrome üzerinde arayüzü sınar ve check.png oluşturur.

## Türkiye operasyonu

Türkiye görünümü 81 ilin tamamında eş zamanlı iki karşılaştırmalı deney çalıştırır. Her ilde yaklaşık 16 × 9 km boyutlu tek bir örnek saha bulunur. İller arasında görev aktarımı yoktur. Varsayılan olarak her yöntemin il başına üç, toplam 243 İHA’sı vardır. 11.664 km² nominal hücre alanı ülke yüzölçümünün tamamını temsil etmez. Haritadaki renkler il içindeki örnek sahayı özetler. İle tıklayarak detaylara geçin. Türkiye düğmesiyle aynı deneye dönün. İl seçmeden yerel bir sayfa açılırsa Ankara gösterilir.

Türkiye karşılaştırmasında tüm araçlar, hücreler ve tespitler bir arada değerlendirilir. CSV tüm il özetlerini, ulusal karşılaştırmayı ve seçili ilin ayrıntılarını içerir. Senaryo değişikliği tüm illeri sıfırlar. Ulusal rakamlar gerçek yangın veya gerçek İHA kayıtları değildir.

### Kaynaklar ve dönüşümler

- [geoBoundaries gbOpen Türkiye ADM1](https://www.geoboundaries.org/api/current/gbOpen/TUR/ADM1/) 2021, © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright). Sağlayıcı metadatasında [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) olarak belirtilen sadeleştirilmiş sınırlar tr.geojson ve source.json ile saklanır. Dönüştürülmüş sınır geometrileri aynı koşullarla paylaşılır. İl içi merkezler kıyı ve sınırlardan uzak noktalar aranarak seçildi. Eşdikdörtgen projeksiyon ve yerel km dönüşümü yaklaşık değerlerdir. Noktalar resmî üs veya il merkezi değildir.
- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) üzerinden Terrarium z10 sayısal yükselti verileri her sahada 250 m aralıkla örneklendi. geodata.py dosyası Python ve Pillow ile regions.json üretir. Yeniden üretim normal kurulumda gerekmez. Rakım hücre sıcaklığını merkezden her 100 m yükselişte 0,65 °C düşürür. Komşu yüksekliklerden bakı hesaplanır. Arazi gölgelendirmesi yükseklik ve prosedürel dokuyu birleştirir. Bitki örtüsü, geçmiş yangın, kuruluk ve üsler simülasyon girdileridir. Su ve orman sınıflandırması doğrulanmamıştır.
- [Open-Meteo](https://open-meteo.com/en/docs) hava modeli verileri, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). weather.json dosyası 20 Aralık 2026 16.00 TSİ başlangıç kopyasıdır. Türkiye görünümündeki güncelleme düğmesi 81 saha için sıcaklık, bağıl nem, 10 m rüzgâr hızı ve yönü ile son model aralığındaki yağışı alır. Meteorolojik geliş yönü 180° çevrilerek yayılım yönüne dönüştürülür. Gerçek zamanlı sensör akışı yoktur. Deney süresince başlangıç değerleri etrafına sentetik yerel değişimler eklenir. Güncelleme başarısızsa önceki deney devam eder. Sentetik senaryo ve demo çevrimdışıdır.

## Jüri akışı

Canlı Operasyon Merkezi üzerinden bir uçuşu izleyin. Risk ve Gözetim Analizi içinde bir hücre seçip borç katmanına geçin. Demo düğmesi eş koşullardaki iki filoyu yan yana çalıştırır. Çıkış ile Sonuçlar ve Sürdürülebilirlik sayfasına geçerek performansı ve gözlemci günlüğünü inceleyin. Operasyon haritalarında yalnızca ilk tespit anındaki sensör kaydı gösterilir. Türkiye özeti ve deney sonuçları gözlemci bilgileridir. Eğitimli bir model yoktur. Gerçek hava ve yangın kayıtlarıyla Random Forest veya XGBoost eğitimi gelecekteki bir hedeftir.

## Sunum ve deney

Demo düğmesi 2026 tohumu ile 120× hızda dört eş zamanlı yangın başlatan jüri görünümünü açar. Her ilde ilk yangınlar deneyin 10. saniyesinde başlar. Jüri sunum modu mevcut deneyi korur. Çıkış düğmesi kontrolleri geri getirir. Yeni senaryo ve sıfırlama eski kayıtları siler. Önce CSV indirin. Yenileme sonrası kayıt tutulmaz.

Aynı tohum, ayarlar ve simülasyon süresini kullanın. İki yöntem her zaman birlikte yürür. Sabit 2 saniyelik adım duvar saatinden bağımsızdır. Tarayıcı yükü ve arka plan sekmeleri oynatma hızını etkileyebilir. Harita ve grafik kamera simgeleri PNG üretir. Harita üstündeki seçim menüsünden katman değişir. Hücreye tıklayarak koordinat, rakım ve risk bileşenlerini inceleyin.

## Model

- Her sahada 144 adet 1 km² hücre vardır. İHA üsleri H işaretiyle gösterilir.
- model.ts içinde tohumlu doğrusal eşlenik üreteç yerel özellikleri ve 0–30 dakika arası başlangıç borcunu belirler. Çevre 30 saniyede bir değişir. Risk, 0–1 aralığına kırpılan bileşenlerin ağırlıklı toplamıdır. Sıcaklık 15–43 °C arasında 20, nem eksikliği 16, rüzgâr 0–55 km/sa arasında 12, yönün arazi bakısıyla kosinüs uyumu rüzgârla ölçeklenerek 4, 0–10 mm aralığında yağış eksikliği 8, örtü 10, kuruluk 22 ve geçmiş sıklık endeksi 8 puan getirir. Eşikler 35, 55 ve 75'tir. Puanlar deney tasarımı varsayımlarıdır.
- engine.ts içinde sabit yöntem satırları dönüşümlü tarar. Sıra araçlar arasında döngüsel paylaştırılır. Enerjisi yetmeyen hedefler atlanır. NÖBET her atamada diğer araçların hedeflerini ve son 30 saniyede görülen merkezleri eler. Öncelik = 0,60 × risk + 0,30 × borç + 0,10 × yakınlık. Her terim 0–100 aralığındadır. Borç 60 dakikada 100 olur. Yakınlık saha köşegeni boyunca doğrusal olarak 100’den sıfıra iner. Batarya bir uygunluk koşuludur. 60 dakikadan itibaren en uzun bekleyen uygun hücre önce atanır. Bekleme süresi sınırsız artar ve kamera hücre merkezini gördüğünde sıfırlanır. Katsayılar ve sınır deneyseldir. Belirli sürede kapsama garantisi yoktur.
- Her iki yöntem doğrusal uçuş, 620 m yarıçaplı disk kamera ve aynı enerji modeliyle çalışır. v km/sa için varsayılan güç 360 + 0,0009 × v³ W'tır. Hedefe ve üsse toplam enerjiye %12 kapasite rezervi eklenir. Uygun hedef kalmayınca üsse dönülür. Doğrusal şarjda boş batarya 15 dakikada dolar. Rüzgârın uçuş enerjisine etkisi, engeller, haberleşme, çarpışma ve batarya eskimesi modellenmez.
- Her ilde dakikada bir yangın denemesi yapılır. Olasılık hücrelerin (risk/100)³ ortalamasıdır. Aynı ağırlıklarla daha önce tutuşmamış merkezler arasından örneklenir. Demo ayrıca dört eş zamanlı başlangıç ekler. Başlangıç yarıçapı 10 m'dir. Yarıçap her adımda 0,12 × (1 + rüzgâr/25) × (1 + kuruluk/50) metre büyür. Merkez büyümenin %70'i kadar rüzgâr yönüne kayar. Kuzey 0°, doğu 90° kabul edilir. Diskler su, sınır veya söndürme müdahalesiyle durmaz. Bu nedenle özellikle uzun deneylerde alan tahminleri sınırlıdır.
- Yangınlar yalnızca gözlemci ve tespit modülüne açıktır. Kamera ile disk ilk kesiştiğinde süre ve πr² alanı kaydedilir. Görüş engeli ve yanlış alarm yoktur. Tespit ortalamaları yalnızca bulunan yangınları içerir. Bulunmayan sayısını da karşılaştırın.

## Yorumlama

Fark NÖBET eksi gelenekseldir. Tanımsız oranlar çizgiyle gösterilir. Kapsam benzersiz ziyaret edilen merkezlerin payıdır. Kritik kontrol, o anda kritik olan merkezlerden deney içinde son 15 dakikada görülenlerin oranıdır. Alan verimi bu benzersiz hücre alanını Wh veya km değerine böler. Tekrarlı uçuş, bir dakikadan kısa arayla yeniden girilen merkezlerin görüşte olduğu ve yeni merkez taranmayan mesafeyi gereksiz uçuş için yaklaşık gösterge olarak kullanır. Dönüş enerjisi dahildir. Tam şarj sayısı tamamlanan ikmalleri sayar. Karbon hesabı yapılmaz.

Sonuçlar senaryoya bağlıdır. Yöntem üstünlüğü için önceden belirlenen eşit sürelerde çok sayıda tohumla tekrarlama ve gerçek saha verileriyle doğrulama gerekir.

## Dört saatlik ulusal deney

Varsayılan giriş 81 saha özetidir. Sonuçlar ekranı 30 tohumlu sabit referans çalışmasını canlı ölçümlerden ayrı gösterir. Yeniden üretmek için npm run study, ardından node study-pages.mjs ve npm run build çalıştırın. Ham veri public/deney.csv içindedir. Yöntem, varsayımlar ve standart sapmalar public/nobet-inceleme.md dosyasındadır.
