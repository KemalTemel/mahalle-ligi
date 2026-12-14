# Mahalle Ligi

**[Maça başla / Play now](https://kemaltemel.github.io/mahalle-ligi/)** · [Telefon ekranı](docs/asi-mobil.jpg) · [Örnek lig](docs/lig.json)

Antakya’da hayalî bir mahalle takımını yönet. 14 maçta ilk ikiye gir, Ustalar Ligi’ne yüksel. Tek kişilik oyun tarayıcıda çalışır. Hesap, izleme ve sunucu tarafında kayıt yok.

**English** — A single-player 3D football manager set in Antakya. Pick a squad, change tactics during play and earn promotion. Build and share an eight-team league as JSON. Saves stay in your browser.

![İlk akşam, Asi kıyısında](docs/asi.jpg)

Depremden sonra Antakya’da yeniden buluşmanın bir yolunu arayan gençlerin kaptanısın. Çizgiyi tamamla ve takımı topla. Kazansan da kaybetsen de maçlardan sonra mahalle günlüğünden file, bank ve ışıkları kurabilirsin. Yeni mekânı maç sahası menüsünden seç. Giriş atlanabilir. Özel lig ve eski kayıtlar doğrudan oyuna açılır.

A fictional story of young people reconnecting through football after the earthquake. The three venues are imagined places, not reconstructions of present-day Antakya.

[Hikâye, görsel kaynaklar ve önce/sonra görüntüleri](docs/birlikte.md) · [Çarşı avlusu](docs/carsi.jpg) · [Yamaç ışıkları](docs/yamac.jpg)

## İlk maç

**Maça başla** ile sahaya çık. **Taktik** oyunu durdurur. İlk 11’den ve yedeklerden birer isim seçerek değişiklik yap. Maç başına üç hakkın var. Mevki dışı oyuncu 13 güç kaybeder. Pres hücumu artırır, enerjiyi hızla tüketir. Kontra savunmayı güçlendirir. Maç sonunda her oyun planının şut dengesini incele.

**Geniş** ile bütün sahayı, **Takip** ile topu izle. Üstteki 3D düğmesi kaliteyi değiştirir. Sistemindeki azaltılmış hareket ayarı desteklenir. Klavyede Tab ve Enter kullan. WebGL 2 gerekir.

Sekiz takım çift devre oynar. Galibiyet 3, beraberlik 1 puan. Eşitlikte averaj, atılan gol ve kayıt sırası geçerli. İlk iki takım altı yeni rakiple üst lige geçer. İlk sürümde transfer ve çevrim içi maç yok.

## Kendi ligini paylaş

**Lig kur** bölümünde sekiz ad yaz ve takımını seç. **JSON indir** ile paylaş. Dosyayı alan kişi **JSON içe aktar** ile önizleyip **Yeni lig başlat** ile kaydını değiştirebilir. Lig dosyası maç kayıtlarını içermez. Tarayıcı verilerini temizlemek ilerlemeyi siler.

[Sürüm 1 örneği](docs/lig.json) iki alan içerir. `version` tam olarak 1, `clubs` sekiz benzersiz metinden oluşan dizidir. Her ad 2–22 karakter, ilk karakter harf veya rakam olmalı. Boşluk ve tire de kullanılabilir. Türkçe büyük ve küçük harf farkı gözetilmez. UTF-8, en fazla 8 KB.

## Yerel çalıştırma / Run locally

Python 3 ile proje kökünde `python -m http.server 8000 --bind 127.0.0.1` çalıştırıp [yerel sayfayı](http://127.0.0.1:8000) aç. Derleme gerekmez. Node.js 22 ile `npm test` çalıştır.

Serve this folder over HTTP using the command above. No build or npm install required. Run `npm test` with Node.js 22. See [contributing](CONTRIBUTING.md).

## Lisans

Kod, özgün prosedürel 3D modeller, armalar, saha, ekran görüntüleri ve örnek lig [MIT](LICENSE) kapsamındadır. Yerel Three.js 0.180.0 [kendi MIT lisansıyla](vendor/LICENSE) dağıtılır. Kitaplık dosyaları npm paketinin build dizininden değişmeden alınmıştır.
