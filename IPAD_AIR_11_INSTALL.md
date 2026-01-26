# 📱 iPad Air 11" - Uygulama Yükleme Rehberi

## 🚀 ADIM ADIM:

### ADIM 1: iPad Air 11" Simulator'ı Aç

**Yöntem 1: Terminal'den (ÖNERİLEN)**
```bash
# Simulator'ı aç
open -a Simulator

# Veya direkt iPad Air 11" simulator'ı başlat:
xcrun simctl boot "iPad Air (5th generation)"
```

**Yöntem 2: Xcode'dan**
1. Xcode'u aç
2. Window → Devices and Simulators (Cmd + Shift + 2)
3. Simulators sekmesine git
4. Sol üstteki "+" butonuna tıkla
5. Device Type: iPad Air (5th generation) seç
6. OS Version: En son iOS sürümünü seç
7. "Create" butonuna tıkla
8. Oluşturulan simulator'a çift tıkla (açılır)

### ADIM 2: Expo Development Server'ı Başlat

**Terminal'de:**
```bash
cd /Users/mervesudeborak/Desktop/daily
npx expo start
```

**Beklenen çıktı:**
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
│ i │ open iOS simulator
│ w │ open web

› Press r │ reload app
│ m │ toggle menu
```

### ADIM 3: iPad Simulator'da Aç

**Terminal'de 'i' tuşuna bas:**
```bash
# Terminal'de 'i' tuşuna bas
i
```

**VEYA manuel olarak:**
1. Terminal'de çıkan QR kodun altında "i │ open iOS simulator" yazıyor
2. 'i' tuşuna bas
3. Simulator listesi açılır
4. "iPad Air (5th generation)" seç
5. Enter'a bas

### ADIM 4: Uygulama Yükleniyor

**Beklenen:**
- Simulator açılır
- Expo Go veya development build yüklenir
- Uygulama otomatik açılır
- "Rhythm" uygulaması görünür

**Eğer uygulama açılmazsa:**
```bash
# Simulator'da manuel olarak aç:
# 1. Simulator'da Home butonuna bas
# 2. Expo Go uygulamasını bul
# 3. Aç ve QR kodunu tara
```

## 🔧 ALTERNATİF YÖNTEM: Direkt Build

**Eğer Expo Go çalışmıyorsa:**
```bash
# Development build yap:
npx expo run:ios

# Simulator seçimi:
# 1. "Choose a simulator" ekranı açılır
# 2. "iPad Air (5th generation)" seç
# 3. Enter'a bas
```

## 📐 iPad Air 11" ÖZELLİKLERİ:

- **Ekran boyutu:** 10.9 inç
- **Çözünürlük:** 2360 x 1640 px (Portrait)
- **Aspect Ratio:** 4:3
- **iOS:** En son sürüm

## ✅ KONTROL LİSTESİ:

- [ ] Simulator açıldı
- [ ] iPad Air 11" seçildi
- [ ] Expo server başlatıldı (`npx expo start`)
- [ ] 'i' tuşuna basıldı
- [ ] Uygulama yüklendi
- [ ] Uygulama açıldı

## 🐛 SORUN GİDERME:

### Simulator açılmıyor:
```bash
# Simulator'ı resetle:
xcrun simctl shutdown all
xcrun simctl erase "iPad Air (5th generation)"
open -a Simulator
```

### Uygulama yüklenmiyor:
```bash
# Cache'i temizle:
npx expo start --clear

# Veya:
rm -rf node_modules
npm install
npx expo start
```

### Simulator çok yavaş:
- Daha küçük model seç (iPad mini)
- Veya gerçek iPad kullan

## 💡 İPUÇLARI:

- **İlk açılış:** Biraz yavaş olabilir (normal)
- **Hot reload:** Kod değişikliklerinde otomatik yenilenir
- **Ekran görüntüsü:** Cmd + S (Desktop'a kaydedilir)
