const PPT=require('pptxgenjs'),QR=require('qrcode'),fs=require('fs'),Zip=require('jszip')
const ppt=new PPT()
ppt.layout='LAYOUT_WIDE'
ppt.author='Rüveyda Başboğa ve Hiranur Doğan'
ppt.title='NÖBET | Burdur Aerothon'
ppt.subject='Akıllı İHA gözetimi ve görev planlama'
const W=13.333,H=7.5,T='00D9B5',F='F1F5F9',M='B6C9DC',L='2A4258',B='080F1C',A='FFAC68',P='112236',url='https://nobet-aerothon-turkiye.genuinefir4.chatgpt.site/'
const crop={}
let s,n=0
function text(v,x,y,w,h,size=17,color=F,bold=false,extra={}){
s.addText(v,{x,y,w,h,margin:0,fontFace:'Arial',fontSize:size,color,bold,align:'left',valign:'middle',paraSpaceAfter:0,breakLine:false,lang:'tr-TR',...extra})}
function rect(x,y,w,h,c){s.addShape('rect',{x,y,w,h,line:{transparency:100},fill:{color:c}})}
function line(y,x=.65,w=12){rect(x,y,w,.012,L)}
function tag(t,x,y,w,c=T){text(t,x,y,w,.29,11,c,true,{charSpacing:1.6})}
function pic(id,x,y,w,r,alt){
const h=w*r[3]/r[2]
crop[n]??=[]
crop[n].push(r)
s.addImage({path:'public/screenshots/'+id+'.png',x,y,w,h,altText:alt,objectName:'capture'+crop[n].length})
return h}
function logo(x,y,w){s.addImage({path:'sunum-araclari/logo.png',x,y,w,h:w,altText:'NÖBET radarı'})}
function slide(section,title,note){
s=ppt.addSlide();n++;s.background={color:B}
logo(.6,.32,.43);tag('NÖBET',1.15,.39,1.4,F);tag(section,2.58,.39,8.8)
text(String(n).padStart(2,'0')+'   /   10',11.1,.38,1.55,.3,11,M,true,{align:'right'})
line(.92);line(6.94);text('BURDUR AEROTHON     /     Yapay Zekâ + Sürdürülebilir Havacılık',.65,7.02,9,.25,10,M)
text('NÖBET     •     FİKİR PROTOTİPİ',9.2,7.02,3.45,.25,10,M,false,{align:'right'})
if(title)text(title,.65,1.15,12.1,.67,30,F,true)
s.addNotes(note)}
function item(x,y,w,t,d){text(t,x,y,w,.36,18,F,true);text(d,x,y+.44,w,.75,15,M,false,{valign:'top'})}
function num(x,y,k,t,d,w=3.6){tag(k,x,y,w);text(t,x,y+.42,w,.78,24,F,true);text(d,x,y+1.36,w,1.45,16,M,false,{valign:'top'})}
async function build(){
slide('BURDUR AEROTHON','', 'Bir İHA bir sonraki uçuşunda nereye gitmeli? NÖBET, yangın riski ile gözden kaçan bölgeleri aynı kararda buluşturuyor.')
pic('canli-iha',6.53,1.28,6.13,[136,104,216,163],'Üç İHA’nın temsili arazi üzerindeki uçuş yolları')
text('NÖBET',.62,1.49,5.9,1.18,70,F,true)
text('Daha çok İHA değil,\ndaha akıllı nöbet.',.68,2.88,5.8,1.23,31,T,true)
text('Orman yangınlarının erken tespiti için akıllı İHA gözetimi ve görev planlama',.68,4.51,5.43,1.05,18,M)
tag('RÜVEYDA BAŞBOĞA   /   HİRANUR DOĞAN',.68,6.22,6,F)
text('NÖBET simülasyonundan uçuş görünümü',6.53,6.2,6,.3,12,M)
slide('PROJE EKİBİ','NÖBET ekibi','İki kişilik ekibimizin ortak çalışma alanları uçuş planlama, simülasyon ve deney değerlendirmesi. Burada kişisel unvan veya uzmanlık iddiası yerine proje görevlerini gösteriyoruz.')
for(const [i,name] of ['Rüveyda Başboğa','Hiranur Doğan'].entries()){
const x=.68+6.18*i
rect(x,2.21,5.77,1.4,P);rect(x,2.21,.065,1.4,T)
text(name,x+.26,2.32,5.3,.61,25,F,true);text('Proje ekibi üyesi',x+.26,2.99,5,.31,15,M)}
tag('ORTAK GÖREVLER VE ÇALIŞMA ALANLARI',.68,4.07,11)
item(.68,4.73,3.68,'Görev planlama','İHA rotalarını, batarya sınırını ve güvenli dönüş koşulunu tanımlamak.')
item(4.81,4.73,3.67,'Simülasyon','Yangın, sensör ve gözetim senaryolarını birlikte modellemek.')
item(8.94,4.73,3.68,'Deney ve analiz','Yöntemleri aynı koşullarda sınamak ve sonuçları yorumlamak.')
slide('PROBLEM VE İHTİYAÇ','Sıradaki uçuş hangi bölgeye yapılmalı?','Bir bölge sıcak ve kuru olabilir. Bir başka bölge ise bir saattir görülmemiş olabilir. Sabit tarama sırası bu iki bilgiyi birlikte değerlendirmiyor. Harita örnek sahaları gösteriyor.')
pic('operasyon',5.6,2.33,7.06,[88,126,400,191],'Türkiye’deki 81 örnek sahayı gösteren operasyon haritası')
item(.67,2.23,4.57,'Sabit rota','Hava koşulları değişse de planlanan ziyaret sırası aynı kalır.')
item(.67,3.72,4.57,'Sınırlı batarya','Her uçuş için hem göreve hem de üsse dönüşe yetecek enerji gerekir.')
item(.67,5.21,4.57,'Gözden kaçan alanlar','Sadece yüksek riske odaklanan bir filo, başka bölgeleri uzun süre atlayabilir.')
text('Simülasyon kapsamı  •  Her ilde bir adet 16 × 9 km örnek saha',5.6,5.95,7,.55,13,M)
slide('ÇÖZÜM ÖNERİSİ','Risk ve bekleme süresi aynı kararda buluşuyor','Risk puanı kalibre edilmiş bir yangın olasılığı değildir. Sekiz çevresel bileşenin ağırlıklı toplamıdır. Atama borcu silmez. Yalnızca sensörün hücre merkezini görmesi borcu sıfırlar.')
for(const [i,id] of ['risk','borc'].entries()){
const x=.66+6.15*i
tag(i?'02    GÖZETİM BORCU':'01    YANGIN RİSKİ',x,1.98,5.9)
pic(id,x,2.4,5.84,[88,134,290,162],i?'Aynı andaki gözetim borcu':'Göreceli risk puanları')
text(i?'Kamera hücre merkezini gördüğünde borç sıfırlanır.':'Sıcaklık, nem, rüzgâr ve örtü gibi girdiler riski belirler.',x,5.8,5.85,.55,14,M)}
text('Aynı saha ve aynı an  •  Renkler her haritada farklı bir ölçüyü gösterir.',.66,6.48,12,.26,12,T)
slide('HEDEF KİTLE VE KULLANIM ALANLARI','Kararı kim, ne zaman kullanır?','Hedef kullanıcılar olası pilot paydaşlarıdır. Kurumlarla anlaşma veya operasyonel kullanım iddiası yoktur. Sistem uçuş emri vermez ve yangın söndürmez.')
const uses=[['Uçuş öncesi','Orman gözetim birimleri','Günlük devriyede riskli ve uzun süredir gözlenmeyen bölgeleri birlikte belirler.'],['Uçuş sırasında','İHA görev operatörleri','Sıradaki hedefi, görev gerekçesini ve dönüş için kalan enerjiyi kontrol eder.'],['Tespit sonrası','Koordinasyon merkezleri','Sensörün bildirdiği konumu ve zamanı inceleyip saha doğrulamasını başlatır.']]
uses.forEach(([a,b,c],i)=>{let y=2.13+i*1.35;line(y);text(a,.7,y+.2,2.45,.82,16,T,true);text(b,3.23,y+.18,3.68,.88,18,F,true);text(c,7.1,y+.13,5.45,.98,15,M)})
line(6.18);text('Kullanım alanı  •  Sivil havacılıkta orman devriyesi, uçuş planlama ve erken uyarı',.68,6.36,12,.36,15,F)
slide('YENİLİKÇİLİK VE REKABET AVANTAJI','Gözetim borcu, uçuş önceliğini değiştirir','Katsayılar deneysel. Örneğin eşit uzaklıkta, riski 80 ve borcu 10 olan hedef 51 puan, riski 60 ve borcu 80 olan hedef 60 puan alır. İkisine de aynı yakınlık katkısı eklenir. Önce batarya yeterliliği aranır.')
;[['%60','Yangın riski','Çevresel koşulların göreceli puanı'],['%30','Gözetim borcu','Son kontrolden beri geçen süre'],['%10','Yakınlık','İHA ile hedef arasındaki mesafe']].forEach(([a,b,c],i)=>{let x=.68+i*4.08;text(a,x,2.04,3.85,.85,43,T,true);text(b,x,3.04,3.8,.42,20,F,true);text(c,x,3.56,3.74,.78,15,M,false,{valign:'top'})})
line(4.55);item(.69,4.95,5.65,'60 dakika bekleme sınırı','Sınırı aşan uygun hedefler varsa en uzun bekleyen hücre önce seçilir.')
item(6.91,4.95,5.65,'%12 batarya rezervi','Gidiş ve dönüş sonrası bu rezerv kalmayacaksa İHA göreve atanmaz.')
text('Ağırlıklar deneysel. Prototip açıklanabilir bir karar kuralı kullanıyor.',.69,6.39,12,.3,13,A)
slide('UYGULANABİLİRLİK VE İŞ MODELİ','İlk adım, Burdur’da kontrollü bir pilot','Önerimiz, bir gözetim birimiyle önce geçmiş uçuş kayıtlarını kullanmak. Ardından gerekli izinlerle kontrollü uçuşa geçilebilir. Donanım ve uçuş saati maliyetleri ölçülmeden bütçe veya gelir taahhüdü vermiyoruz.')
num(.68,2.25,'01   /   KAYNAKLAR','Pilot ortaklığı','Bir gözetim birimi, mevcut İHA ve kamera, uçuş kayıtları ve operatör desteği.')
num(4.77,2.25,'02   /   MALİYET','Saha doğrulaması','Uçuş saati, sensör entegrasyonu, veri hazırlığı ve personel zamanı ölçülecek.')
num(8.86,2.25,'03   /   GELİR SEÇENEĞİ','Kurumsal kullanım','Pilot başarılı olursa kurulum, eğitim ve bakım hizmetleri değerlendirilecek.')
rect(.67,5.73,11.98,.82,P);text('Pilot kararı için ölçütler     /     Tespit süresi, yanlış alarm, uçuş güvenliği ve görev başına maliyet',.9,5.84,11.56,.55,15,F,true)
slide('YARATILAN ETKİ VE KATMA DEĞER','Sabit rotaya göre ortalama bekleme 14,10 dk azaldı','Konumlar riskten bağımsız seçildi. 2026–2055 arasındaki 30 tohumda her yöntem aynı olayları gördü. NÖBET eksi sabit rota farkı −14,10 ± 1,51 dakika. Risk ağırlıklı ikinci senaryoda fark −12,41 ± 1,39 dakika. Yalnız borç yöntemi iki senaryoda da az farkla önde. Bu bulgular saha sonucu veya istatistiksel üstünlük kanıtı değildir.')
text('81 saha   /   243 İHA   /   4 saat   /   30 tohum   /   Koşu başına 972 yangın   /   Riskten bağımsız konumlar',.67,1.95,12,.42,14,M)
tag('TÜM OLAYLARDA BEKLEME  ·  DK',.67,2.65,6);tag('TESPİT',6.62,2.65,1.3)
const data=JSON.parse(fs.readFileSync('study.json'))[1]
const fmt=v=>v.toFixed(2).replace('.',',')
data.slice(0,4).forEach((r,i)=>{const y=3.13+i*.62,c=i===3?T:'80A6C8';text(r.name,.67,y,1.56,.38,15,i===3?T:F,true);rect(2.31,y+.07,2.62,.21,L);rect(2.31,y+.07,2.62*r.capped[0]/50,.21,c);text(fmt(r.capped[0])+' ± '+fmt(r.capped[1]),5.08,y,1.5,.38,13,F,true);text('%'+fmt(r.rate[0]),6.65,y,1.13,.38,14,c,true)})
rect(8,2.62,4.63,3.07,P);text('Sonuçları nasıl okumalı?',8.22,2.83,4.2,.45,18,T,true)
text('En kısa süreyi yalnız borç yöntemi verdi. NÖBET sabit rotadan %0,56 fazla enerji tüketti.',8.22,3.37,4.1,1.02,14,F)
text('Erken uyarı, ekiplerin yerleşimleri ve ormanları korumak için zaman kazanmasını sağlayabilir. Saha etkisi henüz ölçülmedi.',8.22,4.49,4.1,1.06,13,M)
text('Bulunamayan olaylarda deney sonuna kadar geçen süreyi saydık. Yalnız tespit edilenlerin ortalaması, farklı olay kümelerini karşılaştırabilir. Değerler 30 koşunun ortalaması ± örnek standart sapmasıdır.',.67,5.94,12,.72,13,M)
slide('PROTOTİP VE DEMO','Aynı yangınlar, iki farklı uçuş planı','Demoyu açın. Sol ve sağ haritada aynı olayın iki filo tarafından farklı zamanlarda görülebildiğini gösterin. Ardından Sonuçlar ve Sürdürülebilirlik ekranında riskten bağımsız konum seçimini açın. Yerel ekran, ulusal deneyden ayrı bir gösterimdir.')
pic('karsilastirma',.66,2.11,8.04,[88,131,400,171],'Sabit rota ve NÖBET ekranları')
text('Ankara örnek sahası  •  Solda sabit rota, sağda NÖBET',.66,5.72,8,.42,14,M)
item(9.03,2.14,3.62,'1   Hedefi seç','Risk ve bekleme puanlarının rotayı nasıl değiştirdiğini izle.')
item(9.03,3.6,3.62,'2   Tespiti gözle','Planlayıcı, yangının yerini sensör görmeden bilemez.')
item(9.03,5.05,3.62,'3   Sonucu kıyasla','81 saha için süre, tespit oranı ve enerjiye birlikte bak.')
text('Canlı demoyu aç  ↗',.66,6.25,5,.38,16,T,true,{hyperlink:{url,color:T}})
slide('SONUÇ VE GELECEK VİZYONU','Bir sonraki sınav sahada','İlk pilotta tespit mesafesi ve yanlış alarm oranını ölçmek istiyoruz. Başarı ölçütümüz, daha uzun süre gözden kaçan bölgeleri azaltırken güvenli dönüşü korumak. Burdur’da kontrollü pilot için veri ve operasyon ortaklığı arıyoruz.')
item(.69,2.08,8.15,'Bugün  /  Açıklanabilir karar desteği','Simülasyon, bekleme süresini hesaba katmanın değerini gösteriyor. Prototipte eğitilmiş bir yapay zekâ modeli yok.')
item(.69,3.46,8.15,'Pilot  /  Gerçek sensör performansı','Model, 620 m görüş alanına giren yangını kesin algılıyor. Bu iyimser varsayımı mesafe, duman ve yanlış alarm verileriyle sınayacağız.')
item(.69,4.95,8.15,'Sonraki adım  /  Bölgesel doğrulama','Geçmiş yangın ve hava kayıtlarıyla bir risk modeli eğitip farklı bölgelerde yalnız borç ve sabit rota yöntemleriyle karşılaştıracağız.')
const qr=await QR.toDataURL(url,{width:700,margin:3,errorCorrectionLevel:'M'})
s.addImage({data:qr,x:9.48,y:2.27,w:2.85,h:2.85,altText:'NÖBET canlı uygulama bağlantısı',hyperlink:{url}})
text('Simülasyonu aç',9.23,5.32,3.35,.46,17,T,true,{align:'center',hyperlink:{url}})
text('Daha çok İHA değil, daha akıllı nöbet.',.68,6.35,9,.4,19,T,true)
text('Deney verisi  ↗',9.3,6.34,3.2,.4,14,M,true,{align:'center',hyperlink:{url:url+'deney.csv'}})
const z=await Zip.loadAsync(await ppt.write({outputType:'nodebuffer'}))
for(const [i,rs] of Object.entries(crop)){
const path='ppt/slides/slide'+i+'.xml'
let xml=await z.file(path).async('string'),j=0
xml=xml.replace(/<p:pic>[\s\S]*?<\/p:pic>/g,m=>{
if(!m.includes('name="capture'))return m
const [x,y,w,h]=rs[j++],v=[x/500,y/328.25,1-(x+w)/500,1-(y+h)/328.25].map(t=>Math.round(t*1e5))
return m.replace(/<a:srcRect[^>]*\/>/,'').replace('<a:stretch>',`<a:srcRect l="${v[0]}" t="${v[1]}" r="${v[2]}" b="${v[3]}"/><a:stretch>`)})
if(j!==rs.length)throw Error(i)
z.file(path,xml)}
fs.writeFileSync('NOBET-Burdur-Aerothon.pptx',await z.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
build()
