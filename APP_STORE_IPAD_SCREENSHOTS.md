# 📱 APP STORE - iPad Ekran Görüntüleri Rehberi

## ✅ İYİ HABER:
Uygulamanız zaten iPad desteğine sahip! (`supportsTablet: true`)

## 📐 GEREKLİ BOYUTLAR:

### iPad Pro 12.9" (6. nesil ve üzeri):
- **Portrait (Dikey):** 2048 x 2732 px
- **Landscape (Yatay):** 2732 x 2048 px

### iPad Pro 11" (3. nesil ve üzeri):
- **Portrait (Dikey):** 1668 x 2388 px
- **Landscape (Yatay):** 2388 x 1668 px

### iPad Air / iPad (10. nesil ve üzeri):
- **Portrait (Dikey):** 1640 x 2360 px
- **Landscape (Yatay):** 2360 x 1640 px

## 🎯 APP STORE GEREKSİNİMLERİ:

Apple App Store **en az 1 iPad ekran görüntüsü** istiyor. Önerilen:
- **Minimum:** 1 adet (Portrait veya Landscape)
- **Önerilen:** 2-3 adet (farklı ekranlar)

## 📸 EKRAN GÖRÜNTÜSÜ ALMA YÖNTEMLERİ:

### YÖNTEM 1: Simulator Kullan (ÖNERİLEN)

1. **iPad Simulator'ı aç:**
   ```bash
   # Terminal'de:
   npx expo run:ios --device
   # veya Xcode'dan iPad simulator seç
   ```

2. **iPad modeli seç:**
   - Xcode → Window → Devices and Simulators
   - iPad Pro 12.9" veya iPad Air seç

3. **Uygulamayı çalıştır:**
   ```bash
   npx expo start
   # Sonra 'i' tuşuna bas (iOS simulator)
   # iPad simulator'ı seç
   ```

4. **Ekran görüntüsü al:**
   - Cmd + S (Simulator'da ekran görüntüsü)
   - Veya: Device → Screenshot

5. **Ekranları seç:**
   - Dashboard
   - Günlük yazma ekranı
   - Analytics/İstatistikler
   - Settings

### YÖNTEM 2: Gerçek iPad Kullan

1. **iPad'e uygulamayı yükle:**
   ```bash
   npx expo run:ios --device
   ```

2. **Ekran görüntüsü al:**
   - iPad'de: Power + Volume Up (aynı anda)
   - Fotoğraflar uygulamasında bulunur

3. **Boyutları kontrol et:**
   - Fotoğraflar → Bilgi → Boyut kontrolü

### YÖNTEM 3: Fastlane Screenshots (Gelişmiş)

```bash
# Fastlane kurulumu (opsiyonel)
gem install fastlane

# Screenshot komutu
fastlane snapshot
```

## 🎨 EKRAN GÖRÜNTÜSÜ İPUÇLARI:

1. **En iyi ekranlar:**
   - ✅ Dashboard (ana ekran)
   - ✅ Günlük yazma ekranı
   - ✅ Analytics/İstatistikler
   - ✅ Settings (ayarlar)

2. **Dikkat edilecekler:**
   - ✅ Status bar'ı göster (saat, batarya)
   - ✅ Gerçek içerik göster (boş ekran değil)
   - ✅ Güzel renkler ve temalar kullan
   - ✅ iPad'in büyük ekranını göster

3. **Kaçınılacaklar:**
   - ❌ Boş ekranlar
   - ❌ Hata mesajları
   - ❌ Loading ekranları
   - ❌ Kişisel bilgiler (email, isim)

## 📋 APP STORE CONNECT'E YÜKLEME:

1. **App Store Connect'e git:**
   - https://appstoreconnect.apple.com
   - Uygulamanızı seçin

2. **Screenshots bölümüne git:**
   - App Information → Screenshots
   - iPad Pro 12.9" seç

3. **Ekran görüntülerini yükle:**
   - Drag & drop ile yükle
   - Sıralamayı ayarla (en iyi ekran ilk)

4. **Kaydet ve gözden geçir:**
   - Preview'da kontrol et
   - Tüm cihazlarda görünümü kontrol et

## 🚀 HIZLI BAŞLANGIÇ:

```bash
# 1. iPad Simulator'ı aç
npx expo run:ios

# 2. Xcode'da iPad modeli seç
# Window → Devices and Simulators → iPad Pro 12.9"

# 3. Uygulamayı çalıştır
npx expo start

# 4. Ekran görüntüleri al
# Cmd + S (Simulator'da)
```

## 💡 NOTLAR:

- **Minimum boyut:** 2048 x 2732 px (iPad Pro 12.9")
- **Format:** PNG veya JPEG
- **Maksimum dosya boyutu:** 500 MB
- **En az 1 adet gerekli**

## ✅ KONTROL LİSTESİ:

- [ ] iPad Simulator açıldı
- [ ] Uygulama iPad'de çalışıyor
- [ ] Dashboard ekran görüntüsü alındı
- [ ] Günlük yazma ekran görüntüsü alındı
- [ ] Analytics ekran görüntüsü alındı (opsiyonel)
- [ ] Boyutlar kontrol edildi (2048 x 2732 px)
- [ ] App Store Connect'e yüklendi
