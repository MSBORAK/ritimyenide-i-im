# API Key Sorunu Çözümü

## 🔴 Sorun
API anahtarın "publicly exposed" (herkese açık) olarak tespit edilmiş. Bu yüzden Google API key'i devre dışı bırakmış olabilir.

## ✅ Çözüm Adımları

### 1. Yeni API Key Oluştur
1. Google AI Studio'da → **"Create API key"** butonuna tıkla
2. Proje seç: `journal` (gen-lang-client-0165288052)
3. Yeni API key oluştur
4. **ÖNEMLİ:** API key'i kopyala (bir daha gösterilmeyecek!)

### 2. Eski API Key'i Sil/Kısıtla
1. Eski API key'i (`...OY2Q`) bul
2. Üç nokta menüsünden → **"Delete"** veya **"Restrict"**
3. Eğer silmiyorsan, en azından kısıtla:
   - **"Restrict key"** → Sadece belirli IP'lerden erişime izin ver
   - Veya **"Delete"** → Tamamen sil

### 3. app.json'u Güncelle
Yeni API key'i `app.json` dosyasına ekle:

```json
"geminiApiKey": "YENİ_API_KEY_BURAYA"
```

### 4. Uygulamayı Yeniden Başlat
```bash
expo start --clear
```

## 🔒 Güvenlik İçin Öneriler

### Gelecekte API Key'i Güvenli Tutmak İçin:

1. **Environment Variable Kullan** (Önerilen):
   - `.env` dosyası oluştur
   - API key'i oraya koy
   - `.env` dosyasını `.gitignore`'a ekle
   - `app.json`'da `process.env.GEMINI_API_KEY` kullan

2. **app.json'u .gitignore'a Ekle** (Alternatif):
   - `.gitignore` dosyasına `app.json` ekle
   - `app.json.example` oluştur (API key olmadan)
   - Her geliştirici kendi `app.json`'unu oluştursun

3. **GitHub'da Public Repo Kullanıyorsan**:
   - API key'leri asla commit etme
   - Environment variables kullan
   - GitHub Secrets kullan (CI/CD için)

## 📝 Şu An Yapılacaklar

1. ✅ Yeni API key oluştur
2. ✅ app.json'u güncelle
3. ✅ Uygulamayı test et
4. ✅ Eski API key'i sil/kısıtla

## ⚠️ Önemli Notlar

- API key'ler GitHub'da görünürse Google otomatik olarak devre dışı bırakır
- Yeni API key oluşturduktan sonra eski key'i mutlaka sil
- API key'i kimseyle paylaşma
- Production'da environment variables kullan

