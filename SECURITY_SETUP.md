# API Key Güvenlik Kurulumu

## 🔒 Google'ın Güvenlik Uyarısı

Google diyor ki:
- ✅ API anahtarlarını Git'e commit etme
- ✅ İstemci tarafında (mobil/web) kullanma
- ✅ Sunucu tarafında kullan veya kısa ömürlü tokenlar kullan

## ⚠️ Mevcut Durum

Şu anda API key `app.json` dosyasında ve GitHub'da görünüyor. Bu güvenlik riski!

## ✅ Çözüm: Environment Variables

React Native'de en iyi yaklaşım environment variables kullanmak.

### Adım 1: .env Dosyası Oluştur

Proje root'unda `.env` dosyası oluştur:

```bash
# .env dosyası
GEMINI_API_KEY=YENİ_API_KEY_BURAYA
SUPABASE_URL=https://jblqkhgwitktbfeppume.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_KEY_HERE
```

### Adım 2: app.json'u Güncelle

`app.json` dosyasında environment variable kullan:

```json
"extra": {
  "geminiApiKey": process.env.GEMINI_API_KEY || ""
}
```

### Adım 3: .gitignore'a Ekle

`.env` dosyasını `.gitignore`'a ekle (zaten ekli).

### Adım 4: app.json.example Oluştur

`app.json.example` dosyası oluştur (API key olmadan) - ✅ Yapıldı

## 🚨 Şu An Yapılacaklar (Acil)

1. **Yeni API Key Oluştur**
   - Google AI Studio → Create API key
   - Eski key'i sil

2. **API Key Restrictions Ekle**
   - Google AI Studio → API key → Edit
   - **Application restrictions** ekle:
     - Android apps: Package name: `com.rhythm.app`
     - iOS apps: Bundle ID: `com.rhythm.app`
   - **API restrictions** ekle:
     - Sadece "Generative Language API" seç

3. **app.json'u Güncelle**
   - Yeni API key'i ekle
   - Ama GitHub'a commit etme (şimdilik)

4. **Gelecekte Backend Proxy Düşün**
   - En güvenli çözüm backend proxy
   - API key'i backend'de sakla
   - Mobil uygulama backend'e istek atsın

## 📝 Notlar

- React Native'de environment variables da bundle'a gömülüyor (tam güvenli değil)
- Ama en azından Git'te görünmüyor
- Production'da backend proxy kullanmak en güvenli

## 🔐 API Key Restrictions (Önemli!)

Google AI Studio'da API key'e restrictions ekle:

1. **Application restrictions:**
   - Android: Package name `com.rhythm.app`
   - iOS: Bundle ID `com.rhythm.app`

2. **API restrictions:**
   - Sadece "Generative Language API"

Bu sayede API key sızdırılsa bile sadece senin uygulandan kullanılabilir.

