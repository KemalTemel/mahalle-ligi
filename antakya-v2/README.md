# Mahalle Ligi · Antakya V2

[Canlı oyun](https://kemaltemel.github.io/mahalle-ligi/antakya-v2/) · [Karşılaştırma](karsilastirma.gif) · [Şut ve kurtarış](kurtaris.gif)

A standalone preview of articulated football players and a pitch-level match camera. All scenes and characters are fictional.

## Oynama

Girişi geçebilir veya gençlerle takımı kurabilirsin. Maça başla düğmesiyle saha hizasında maç özetleri açılır. Kamera düğmesi geçeceğin açıyı gösterir. Takip, Geniş ve Yakın arasında dolaşır. Oyuncu ve top hareketlerini görmek için 1× hız önerilir. Azaltılmış hareket sistem ayarı açıkken pozisyonlar sabit karelerle gösterilir. Her pozisyon maçın üç dakikasını temsil eder. Pozisyonlar arasında kamera kesmesi vardır.

Bu sürümün kaydı `mahalle-ligi-antakya-v2-v1` anahtarında tutulur. Ana oyun ve ilk önizlemedeki kayıtlar ayrı kalır. Lig atölyesi sürüm 1 JSON dosyalarını kabul eder.

## Hareket ve görüntüler

- `rig.js` her oyuncu için ortak geometrileri eklem matrisleriyle yerleştirir. İki parçalı bacakta kalça ve ayak bileği konumlarından diz çözülür. Yürüme mesafesi, ağırlık aktarımı, dirsek hareketleri, kaleci uzanışı ve baş yönü çalışma anında hesaplanır.
- `motion.js` iki top sürme dokunuşu ve bir vuruş tanımlar. Top, şut veya pas yoluna vuruşta girer. Olayın sonucunu `game.js` belirler. `app.js` pozisyon tamamlanınca sonucu puana ve kayda aktarır.
- Karşılaştırma iki bağımsız maçın oyun görüntüsünü yan yana gösterir. Solda ilk önizleme, sağda V2 yer alır. Kurtarış ayrı bir V2 maçından alınmıştır. Chrome görüntüleri kontrollü tarayıcı saatiyle yaklaşık 67 ms aralıklarla yakalanıp FFmpeg ile 15 kare/sn GIF olarak kodlandı. GIF’ler cihaz performansını ölçmez.
- Metinler, model, hareketler, mekân geometrileri ve görüntüler bu proje için üretildi ve [MIT](LICENSE) lisansı altındadır. [Three.js](vendor/LICENSE) kendi MIT lisansıyla dahildir. Haricî model veya hareket paketi kullanılmadı.

## Antakya

Depremden sonra sporla buluşan gençlerin öyküsü kurmacadır. Taş kıyı, köprü, avlu ve yamaç sahaları günümüzün belgesel tasviri değildir. Coğrafya ve yer adları için Hatay Büyükşehir Belediyesi [Antakya Kalesi ve Surları](https://hatay.bel.tr/gezi-rehberleri/antakya-kalesi-ve-surlari) ve [Uzun Çarşı ve Asi’ye değinen haber](https://hatay.bel.tr/haberler/bakan-kurum--hatay-in-hemserisi-olmaktan-gurur-duyuyorum) referans alındı.

## Çalıştırma

Depo kökünde `python -m http.server 8000 --bind 127.0.0.1` çalıştırıp [önizlemeyi](http://127.0.0.1:8000/antakya-v2/) aç. Node.js 22 ile `node --test game.test.js antakya-v2/motion.test.js` çalıştır.
