# Simülasyon - Yeşil Zemin

Bu proje, yeşil bir ekosistem üzerinde kendi içgüdülerine göre hareket eden ajanların sürü davranışını simüle eder. Ajanlar enerji kaynaklarına yönelir, akış alanına uyum sağlar ve dinamik şekilde gruplaşıp dağılır.

## Çalıştırma

1. `index.html` dosyasını tarayıcıda açın.
2. Üst soldaki panelden ajan sayısı, görüş menzili ve hız limitini ayarlayın.

## Simülasyonun Mantığı

- Ajanlar üç role ayrılır ve her rolün merak/çekingenlik seviyesi farklıdır.
- Her ajan, komşularına göre hizalanma (alignment), birleşme (cohesion) ve ayrışma (separation) kararları verir.
- **Saldırı yoktur.** Dotlar birbirlerine zarar vermez; yalnızca çekim/itme kuvvetleriyle etkileşirler.
- Ortam üç biyoma ayrılır: **su**, **ot**, **kurak**. Her biyomun enerji yenilenmesi ve hareket maliyeti farklıdır.
- Ajanlar bulundukları biyomdan enerji toplar; uygun biyomda kalmak enerji avantajı sağlar.
- Biyom taraması ve yönelimi güçlendirildi; ajanlar artık uygun biyoma daha kararlı yönelir.
- Arka plandaki akış alanı (flow field), ajanların hareketini yumuşatır ve düz çizgiler yerine organik eğriler üretir.
- Dönemsel **sinyal alanı** oluşur; meraklı ajanlar bu alana yönelerek sürüde yeni hareket desenleri oluşturur.
- **Mevsim ve rüzgar** çevresel etki olarak devrededir; biyom enerji yenilenmesini ve yönelimi değiştirir.
- Ajanların iç enerji, açlık ve dayanıklılık değerleri vardır; kararlar bu içgüdülerle değişir.
- Aynı role sahip ajanlar birbirine **daha fazla çekim** uygular; farklı rollerde hafif itme vardır.
- Ajanlar yakın çevrede **biyom taraması** yaparak daha uygun bölgeye yönelmeye çalışır.
- Mavi ajanlar kırmızıları **kovalar**, kırmızılar ise **kaçar**; bu etkileşim saldırı değildir, yönsel davranış farkıdır.

## Genetik ve Evrim Mantığı

- Her ajan bir **genom** taşır (merak, dayanıklılık, boyut, hizalanma/kohezyon/ayrışma eğilimleri).
- Genoma ek olarak **biyom uyumu genleri** bulunur: su/ot/kurak uyumu.
- Ajanlar bir biyomda uzun süre yaşadıkça genomları **yavaşça o biyoma uyumlanır**.
- Yeterli enerji birikince **üreme evresi** içinde üreme mümkündür; uygun şartlar yoksa üreme olmaz.
- Üremede **mutasyon** olabilir; bu da zamanla sürüde küçük farklılıkların ortaya çıkmasına yol açar.
- Enerjisi tükenen ajanlar zamanla sistemden elenir, böylece basit bir **doğal seçilim** oluşur.

## Üreme Evresi

- Üreme yalnızca belirli aralıklarda açılan **üreme penceresinde** mümkündür.
- Üreme için enerji yüksek, açlık düşük ve biyom enerjisi yeterli olmalıdır.
- Pencere başına **maksimum doğum sınırı** vardır, böylece çoğalma kaotik olmaz.

## İstatistik Popup

- Üst paneldeki `İstatistikler` butonu ile açıp kapatılır.
- Canlı nüfus, ortalama enerji/açlık/hız, rol dağılımı ve **gen ortalamaları** dinamik olarak güncellenir.
- Biyom dağılımı ve üreme evresi bilgisi de burada görünür.
- Loglar optimize edilmiş bir **ring buffer** içinde tutulur; popup sadece özet sayaçları ve son olayları gösterir.
- Gen aralıkları (min/max) ve sinyal alanı durumu canlı takip edilir.
- Mevsim seviyesi ve rüzgar vektörü de izlenir.

## Kısa Log Çıkarmak (Debug)

- `js/config.js` içinde `debugLogging: true` yap.
- Dosyaya yazmak için `debugFileLogging: true` yap.
- Log sunucusunu başlat: `npm start` (varsayılan port `5050`).
- Konsolda her birkaç saniyede tek satırlık özet çıkar:
  - `SIM pop=... E=... H=... S=... Bio(w/g/a)=... Repro=... B=... Season=... Wind=...`
- Dosyaya yazılan loglar `logs/` klasörüne düşer ve GitHub’a gitmez (`.gitignore` ile hariç).

## NPM Paketleri

- Bu projede AI için özel bir NPM paketi gerekmiyor.
- Log sunucusu için `express` kullanılır.

## Veriler Ne İşe Yarar?

- **Dengeleme:** Enerji, açlık ve hareket maliyetleri arasındaki dengeyi test etmek.
- **Evrim takibi:** Gen ortalamaları ve min/max aralıkları ile adaptasyon yönünü görmek.
- **Biyom analizi:** Hangi biyomda hangi ajanların daha uzun süre yaşadığını incelemek.
- **Üreme kontrolü:** Üreme penceresi ve doğum sayılarıyla popülasyon dalgalanmasını izlemek.
- **Performans:** Log özetleri ile simülasyonun yoğun anlarını tespit etmek.
- **Çevresel etki:** Mevsim ve rüzgarın davranışları nasıl değiştirdiğini anlamak.

## ROG Strix G16 (16GB RAM, 8GB VRAM) için önerilen konfigürasyon

Bu donanım için akıcı bir deneyim ve yüksek görsel yoğunluk hedefiyle aşağıdaki ayarlar önerilir:

- Ajan sayısı: `220-360`
- Görüş menzili: `80-120`
- Hız limiti: `1.8-2.6`

Eğer daha fazla yoğunluk isterseniz `agentCount` üst sınırını `600` olarak bıraktım. Tarayıcı performansına göre bu değeri artırıp azaltabilirsiniz.

## Dosyalar

- `index.html`: Arayüz ve canvas
- `style.css`: Yeşil atmosfer ve tipografi
- `js/main.js`: Uygulama giriş noktası ve ana döngü
- `js/config.js`: Ayarlar ve roller
- `js/state.js`: Global durum
- `js/agents.js`: Ajan davranışları, içgüdüler ve üreme
- `js/genetics.js`: Genom ve mutasyon mantığı
- `js/biomes.js`: Biyom üretimi, enerji ve renkleri
- `js/flow.js`: Akış alanı ve arka plan çizgileri
- `js/render.js`: Çizim katmanı
- `js/ui.js`: Kontroller
- `js/stats.js`: İstatistik hesaplama ve formatlama
- `js/logs.js`: Optimize log (ring buffer)

## Notlar

- Simülasyon CPU ağırlıklı çalışır. Eğer çok yoğunluk isterseniz ajan sayısını artırırken görüş menzilini biraz düşürmek daha dengeli performans verir.
- Üst panelden `Duraklat` ile simülasyonu dondurabilir, `Sıfırla` ile yeniden başlatabilirsiniz.
- Mavi dotlar: Araştırmacı ajanlar. Daha meraklı ve hareketlidir.
- Amber dotlar: Toplayıcılar. Dengeli hız ve kararlar.
- Kırmızı dotlar: Çekinceli ajanlar. Daha temkinli hareket eder.
- Su biyomu: Enerjisi yüksek, hareket maliyeti orta.
- Ot biyomu: Dengeli enerji, düşük maliyet.
- Kurak biyom: Enerjisi düşük, hareket maliyeti yüksek.
- Sinyal alanı: Zaman zaman oluşan keşif noktası; meraklı ajanları cezbederek hareket çeşitliliği sağlar.
- İnce yeşil çizgiler: Ortamın akış alanını gösterir. Ajanlar bu akışla uyumlanır ama tamamen teslim olmaz.
