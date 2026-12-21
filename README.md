# Okul TV Kiosk Bilgi Ekranı

Build aracı gerektirmeyen, saf HTML5 / CSS3 / JavaScript ile geliştirilmiş okul koridoru bilgi ekranı ve yönetim paneli. Veriler Google Sheets üzerinden okunur, içerik ve tören komutları Google Apps Script Web App aracılığıyla yönetilir.

## Özellikler

- **1920×1080 Ölçeklenen L-Bar Ekran:** Her çözünürlüğe otomatik ölçeklenen ana slayt alanı, sağ yan panel ve alt kayan yazı şeridi (`SON DAKİKA`).
- **7 Aktif Slayt Kuralı:** Yayındaki duyurulardan ilk **7** aktif kayıt ekranda döner; kalan aktif kayıtlar yönetim panelinde `YEDEK` olarak listelenir.
- **Kinetik Kategori Jenerikleri:** Duyuru, Etkinlik, Sınav, Önemli, Spor, Genel Kültür, Proje & Yarışma ve Tebrikler kategorileri için animasyonlu geçiş katmanı.
- **Çoklu Medya, Otomatik Tam Ekran & Albüm Desteği:** Görsel, MP4/WebM video, YouTube ve HLS (`.m3u8`) yayınları. Tek görsel içeren duyurularda görsel ilk **10 saniye** haber metniyle birlikte gösterilir, ardından **4 saniye** otomatik tam ekran açılır (toplam 14 saniye; aynı görseli iki kez eklemek gerekmez).
- **Zengin Metin Editörü:** Yönetim panelinde kalın, italik, altı çizili, vurgu, madde/numaralı liste, alt satır ve biçim temizleme araçları; TV ekranında XSS korumalı zengin metin, alt bantta ise temiz düz metin gösterimi.
- **Ders Sayacı ve Nöbet Listesi:** İkili eğitim (sabahçı/öğlenci) ve **Tam Gün Eğitim** desteğiyle blok ders geri sayımı, haftalık nöbetçi öğretmen listesi ve günlük (tarih değiştiğinde otomatik sıfırlanan) nöbetçi öğrenci listesi.
- **Sadece Alt Bant Haber Desteği:** `Aktif: HAYIR` ve `Bant: EVET` olarak eklenen (ör. otomatik oluşturulan) haberler ana slaytları etkilemeden doğrudan `SON DAKİKA` alt bandında döner.
- **Uzaktan Tören Modu:** İstiklal Marşı / Saygı Duruşu videolarını YouTube üzerinden TV ekranında başlatma ve acil durdurma (`STOP`).
- **Hava Durumu, TV Logo Uyumluluğu ve Çevrimdışı Önbellek:** Open-Meteo üzerinden 81 il için güncel hava durumu, `AYARLAR` sayfasından TV'ye otomatik marka/logo senkronizasyonu (`referrerpolicy="no-referrer"`, mixed-content HTTPS yükseltme ve MEB/Fully Kiosk Browser için yedek yükleme) ve bağlantı kesintilerinde `localStorage` yedeği.

## Dosya Yapısı

- `index.html` — Ana TV bilgi ekranı arayüzü
- `app.js` — TV ekranı çalışma mantığı
- `style.css` — TV ekranı stilleri ve kinetik jenerik animasyonları
- `setup.html` — Yönetim paneli arayüzü
- `setup.js` — Yönetim paneli mantığı (auth, CRUD, dosya/YouTube yükleme, nöbet & tören)
- `setup.css` — Yönetim paneli stilleri (mobil uyumlu)

## Kurulum ve Kullanım

1. **Sihirli Kurulum (`?id=`):** TV ekranını `index.html?id=<GOOGLE_SHEET_ID>` adresiyle açın. Sistem `AYARLAR` sekmesindeki bilgileri otomatik çeker ve hafızaya alır.
2. **Demo Modu (`?demo`):** `index.html?demo` adresiyle Google Sheet bağlantısı olmadan örnek içerikle test edebilirsiniz.
3. **Yönetim Paneli:** `setup.html` sayfasını açarak bağlantı, içerik, nöbet/ders programı, tören modu ve sistem ayarlarını yönetin.

## Google Sheets Yapısı

- **`AYARLAR`** (`A`: Anahtar, `B`: Değer): `OkulAdi`, `Sifre`, `ScriptURL`, `Sehir`, `Enlem`, `Boylam`, `LogoURL`
- **`DUYURULAR`**: `Başlık`, `İçerik`, `Kategori`, `Tarih`, `Aktif` (`EVET`/`HAYIR`), `Bant` (`EVET`/`HAYIR`), `Görsel`, `Video`
- **`YAN_PANEL`** (`A1` hücresi): Eğitim türü (`egitimTuru`: `"ikili"` | `"tamgun"`), ders blokları (`sabahci`, `oglenci`), haftalık nöbetçi öğretmenler (`ogretmenler`), günlük nöbetçi öğrenciler (`ogrenciler`, `studentSaveDate`) ve tören video linkleri (`torenLink1`, `torenLink2`) içeren JSON nesnesi.

## Güvenlik Notu

Yönetim panelindeki şifre kontrolü (`setup.html` / `setup.js`) istemci tarafındadır ve tüm sekmeleri korur; ancak Google Sheets `AYARLAR` sayfası herkese açık okunabilir olduğu için `Sifre` ve `ScriptURL` değerleri doğrudan Sheet üzerinden görülebilir. Gerçek sunucu tarafı güvenlik için Google Apps Script Web App (`doPost`) içinde bir gizli anahtar / token doğrulaması eklenmesi veya Google hesabı tabanlı erişim kısıtlaması (`Execute as: Me`, `Who has access: Only myself / Anyone within domain`) kullanılması önerilir.
