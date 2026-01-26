# 📱 iPad'de Uygulamayı Test Et - Adım Adım

## 🚀 HIZLI BAŞLANGIÇ:

### ADIM 1: iPad Simulator'ı Aç

**Yöntem 1: Terminal'den (ÖNERİLEN)**
```bash
# Xcode'u aç ve iPad simulator'ı başlat
open -a Simulator

# Veya direkt iPad simulator'ı aç:
xcrun simctl boot "iPad Pro (12.9-inch) (6th generation)"
```

**Yöntem 2: Xcode'dan**
1. Xcode'u aç
2. Window → Devices and Simulators
3. Simulators sekmesine git
4. "+" butonuna tıkla (yoksa zaten listede var)
5. iPad Pro 12.9" seç
6. "Create" butonuna tıkla

### ADIM 2: Uygulamayı iPad'de Çalıştır

**Terminal'de:**
```bash
# Expo development server'ı başlat
npx expo start

# Sonra 'i' tuşuna bas (iOS simulator)
# iPad simulator'ı seç
```

**VEYA direkt iPad'de çalıştır:**
```bash
npx expo run:ios --device
# iPad simulator'ı seç
```

### ADIM 3: Kontrol Et

**Kontrol edilecek ekranlar:**
1. ✅ **Dashboard** - Ana ekran nasıl görünüyor?
2. ✅ **Günlük Yazma** - Form düzgün mü?
3. ✅ **Analytics** - Grafikler düzgün mü?
4. ✅ **Settings** - Menüler düzgün mü?
5. ✅ **Tab Navigation** - Alt menü düzgün mü?

**Dikkat edilecekler:**
- ✅ İçerik ortalanmış mı? (iPad için optimize edilmiş mi?)
- ✅ Font boyutları uygun mu?
- ✅ Butonlar tıklanabilir mi?
- ✅ Tab bar düzgün mü?
- ✅ Landscape modda çalışıyor mu?

## 🔍 SORUN TESPİTİ:

### Eğer içerik çok genişse:
- `getMaxContentWidth()` kullanılıyor mu?
- `getHorizontalPadding()` kullanılıyor mu?

### Eğer fontlar küçükse:
- iPad için özel font boyutları var mı?

### Eğer layout bozuksa:
- `isIPad()` kontrolü yapılıyor mu?
- Responsive design kullanılıyor mu?

## 📸 EKRAN GÖRÜNTÜSÜ AL:

**Simulator'da:**
- Cmd + S (ekran görüntüsü)
- Veya: Device → Screenshot

**Kayıt yeri:**
- Desktop'ta otomatik kaydedilir
- Format: PNG
- İsim: "Screen Shot [tarih] at [saat].png"

## 🎨 APP STORE İÇİN:

**Gerekli boyutlar:**
- iPad Pro 12.9": 2048 x 2732 px (Portrait)
- En az 1 adet gerekli

**Önerilen ekranlar:**
1. Dashboard (ana ekran)
2. Günlük yazma ekranı
3. Analytics/İstatistikler

## 💡 İPUÇLARI:

- **iPad simulator yavaşsa:** Daha küçük model seç (iPad Air)
- **Uygulama açılmıyorsa:** `npx expo start --clear` dene
- **Layout bozuksa:** `isIPad()` kontrolü ekle
