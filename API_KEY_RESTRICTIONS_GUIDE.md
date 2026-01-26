# API Key Restrictions Ekleme Rehberi

## 📍 Adım Adım

### 1. API Key'e Tıkla
- Google AI Studio → **API Keys** sayfasında
- Yeni oluşturduğun API key'e tıkla (`...eAIE` - dailyapp projesi)
- Veya üç nokta menüsünden → **"Edit"** veya **"Restrict key"** seç

### 2. "Edit" Sayfasına Git
- API key detay sayfasında
- Sağ üstte **"Edit"** butonuna tıkla
- Veya direkt **"Restrict key"** butonuna tıkla

### 3. Application Restrictions Ekle
**"Application restrictions"** bölümünde:

#### Android Apps için:
1. **"Android apps"** seçeneğini işaretle
2. **"Add an item"** butonuna tıkla
3. **Package name** gir: `com.rhythm.app`
4. **SHA-1 certificate fingerprint** (opsiyonel, şimdilik boş bırakabilirsin)

#### iOS Apps için:
1. **"iOS apps"** seçeneğini işaretle
2. **"Add an item"** butonuna tıkla
3. **Bundle ID** gir: `com.rhythm.app`

**VEYA** (daha kolay):
- **"None"** seçeneğini bırakabilirsin (şimdilik)
- Ama production'da mutlaka ekle!

### 4. API Restrictions Ekle
**"API restrictions"** bölümünde:

1. **"Restrict key"** seçeneğini işaretle
2. **"Select APIs"** listesinden:
   - ✅ **"Generative Language API"** seç
   - ❌ Diğerlerini kaldır (varsa)

### 5. Kaydet
- **"Save"** butonuna tıkla
- Değişiklikler birkaç dakika içinde aktif olur

## 🔍 Alternatif Yol (Eğer "Edit" Bulamazsan)

1. API key'in yanındaki **üç nokta (⋮)** menüsüne tıkla
2. **"Restrict key"** veya **"Edit"** seçeneğini bul
3. Yukarıdaki adımları takip et

## ⚠️ Önemli Notlar

- **Application restrictions** şimdilik opsiyonel (test için)
- Ama **API restrictions** mutlaka ekle!
- Sadece "Generative Language API" seçili olmalı
- Değişiklikler 5-10 dakika içinde aktif olur

## 📸 Görsel Yardım

Eğer hala bulamıyorsan:
1. API key'in **tam adına** tıkla (sadece `...eAIE` değil, tam key)
2. Veya **"View API key"** butonuna tıkla
3. Sonra **"Edit"** veya **"Restrict"** seçeneğini bul

## 🎯 Şimdilik Yapılacaklar

1. ✅ Yeni API key oluşturuldu (`...eAIE`)
2. ⏳ API restrictions ekle (en azından bu)
3. ⏳ Eski API key'i sil (`...OY2Q` - Warning olan)

**Not:** Application restrictions şimdilik opsiyonel, ama API restrictions mutlaka ekle!

