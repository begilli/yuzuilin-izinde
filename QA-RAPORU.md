# QA Raporu — Yüzyılın İzinde 1.1.0

Tarih: 30 Aralık 2026 · Denenen sürüm: `6e9d1a9` · Ortam: Linux'ta başsız Chrome (dokunma, ekran boyutu ve Android köprüsü taklit), tarayıcısız oyun simülasyonu ve Android 11 öykünücüsü

## Sonuç

420 otomatik denetimin hepsi geçti. Düzeltmelerden önceki sürümde (1.0.0) o günkü 403 denetimin 265'i geçmiş, 138'i kalmıştı; o 138'in hepsi düzeldi, eskiden çalışan hiçbir şey bozulmadı. Son küçük düzeltmelerden bir önceki sürümde (`51b945b`) uzun koşu ve daha çok ekran boyutuyla yapılan ek turda da (238 denetim) kalan olmadı.

Bu sonuç gerçek telefon ya da tablette alınmadı. "Denenmeyenler" bölümü o yüzden önemli.

## Ne denendi

| Konu | Nasıl | Sonuç |
|---|---|---|
| Bütün yolculuk | 105 olay ve 2029'a kadar gelecek, tarayıcıda çizilerek | Hata yok; JavaScript belleği 5–6 MB'ta sabit |
| Uzun koşu | 3,5 saatlik simülasyon | Olaylar sırayla ve birer kez; yıl hiç geri gitmiyor; son olaya 135,9 dakika |
| Fizik | 20–240 Hz ve düzensiz kareler | Dokunuş ≈134, basılı ≈160, çift zıplama ≈277 birim; hız her ekranda aynı |
| Parkur | 3 ekran, çok sayıda tohum | Okuma molasında engel yok; desenler arası yaklaşık 1,5 sn'nin altına inmiyor; çözücü 30 tohumda (6.000 sn) geçilemeyen düzen bulmadı |
| Ekranlar | 13 boyut (320×568 – 1920×1080, yatay ve dikey) | Menü, eğitim, duraklatma, oyun sonu, bildirim taşmıyor; düğmelere basılabiliyor |
| Durum geçişleri | Çift basış, solarken basış, ölürken duraklatma, eğitimin her adımında geçme | Geçti |
| Girdi | Gerçek dokunma olayları, iki parmak, fare, klavye | Geçti |
| Kayıt | Depolama yok, dolu ya da bozuk; 17 bozuk değer | Oyun her durumda açılıyor |
| Ses | Duraklatma, sekme değişimi, sessizlik, ses desteği yok | Geçti (durum ölçülerek; dinlenmedi) |
| Android köprüsü | Taklit Capacitor ve Play Games ile geri tuşu, arka plan, skor gönderme | Geçti |
| Paket | `www` ve `_site` çıktıları açılıp oynandı | Eksik dosya ve dış istek yok |
| Android derlemesi | Deneme APK'sı bu ortamda derlendi; içindeki oyun dosyaları bu sürümle birebir aynı | Derlendi |
| Android öykünücüsü | Android 11, sistem WebView 83: kurulum, üstüne güncelleme, açılış, eğitim, dokunma, geri tuşu, rekor, gizlilik sayfası | Geçti; öykünücü çok yavaş olduğundan akıcılık ve ses ölçülemedi |

## 1.1.0'da düzelen başlıca hatalar

- "Duraklat → Menü" ile çıkınca rekor kaybolmuyor.
- Eğitimde yönerge beklerken zaman tam duruyor; eğitim biter bitmez engel gelmiyor.
- Android'de skor artık liderlik tablosuna iletilebiliyor (önceden her skor reddediliyordu).
- Tablette ve büyük ekranda oyunun adı kesilmiyor; dikey telefonda menü sığıyor.
- 1920–1950 arasında at arabası kendi çizimiyle geliyor; gece çukurları seçiliyor.
- 1980 dönemi 1979 yazısıyla açılmıyor; 2026'dan sonra çarpınca dev yıl rakamı kaybolmuyor.
- Görüntü kalitesi bir kez düşünce sonsuza dek düşük kalmıyor.
- İki parmakla oynarken zıplama kesilmiyor; duraklatmada müzik başlamıyor; oyun sonu ekranı yanlışlıkla atlanmıyor.
- Eğitim yönergesi oyuncunun kullandığı girdiyi anlatıyor: kalemli tabletlerde (S Pen) dokunarak oynayana artık "Boşluk tuşuna bas" demiyor.
- Havada duran yapılar, taşan panolar, dönem adlarındaki i/İ ve bazı tarih bilgileri düzeltildi.
- Son turda: kilitli dönem bildirimi hiçbir düğmenin üstüne binmiyor ve okunuyor; fıstık çamlarının tacı gövdeye değiyor; 2005 panosundaki "TL" çerçeveden ayrıldı; ışık sayısı da binlik ayraçla yazılıyor ("1.964").

## Bilinen küçük kusurlar

- 30 kareye sınırlı ekranda ilk koşunun başında yaklaşık 12 saniye düşük kalite görünür.

## Denenmeyenler

- **Gerçek telefon ve tablet:** akıcılık, ısınma, dokunma hissi, titreşim, çentikli ekran.
- **Safari ve Firefox;** WebView 83'ten eski sürümler.
- **Gerçek Play Games:** oturum açma, skorun tabloda görünmesi. Kimlikler henüz girilmedi.
- **Ses:** kulakla dinlenmedi.
- **GitHub Actions:** iş akışları GitHub'da çalıştırılmadı.
- **İmzalı sürüm (`.aab`).**

## Gerçek cihazda elle denenecekler

1. S24 ve tablette 10 dakika oyun: akıcı mı, ısınınca ne oluyor, sesler dengeli mi.
2. Eğitim baştan sona; bir yönergede 20 saniye bekle.
3. Koşarken bildirim panelini indir, uygulamadan çık, geri dön: oyun duraklatılmış olmalı.
4. Duraklat → Menü: "En uzak koşun" güncellenmeli.
5. Menüde "Gizlilik" → geri tuşu: oyuna dönmeli.
6. Gece sahnesinde (ör. 1997) çukur rahat görülüyor mu.
7. Play Games kimlikleri girilince: giriş, bir koşu, skorun tabloda görünmesi.
