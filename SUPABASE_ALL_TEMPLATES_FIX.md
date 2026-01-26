# 🚨 TÜM SUPABASE TEMPLATE'LERİNİ GÜNCELLE

## ÖNEMLİ: Supabase'de BİRDEN FAZLA TEMPLATE VAR!

Supabase'de şu template'ler olabilir:
1. **Magic Link** ✅ (Bunu güncelledik)
2. **Email OTP** veya **OTP** ⚠️ (BUNU DA GÜNCELLEMELİSİN!)
3. **Confirm signup** (varsa)
4. **Change email address** (varsa)

## ADIM ADIM ÇÖZÜM:

### 1. TÜM TEMPLATE'LERİ BUL
- Supabase Dashboard → Authentication → Email Templates
- **TÜM template'leri listele:**
  - Magic Link ✅
  - Email OTP ⚠️ (BUNU BUL!)
  - OTP ⚠️ (BUNU BUL!)
  - Diğerleri

### 2. "Email OTP" veya "OTP" TEMPLATE'İNİ BUL
- Eğer varsa, onu düzenle
- Eğer yoksa, Magic Link template'i kullanılıyor demektir

### 3. TEMPLATE'İ GÜNCELLE

**Subject:**
```
Rhythm - Giriş Kodu
```

**Body (EN BASİT VERSİYON - KESİN ÇALIŞIR):**
```html
<h2>Giriş Kodu</h2>
<p>Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:</p>
<h1 style="font-size: 42px; letter-spacing: 10px; text-align: center; margin: 40px 0; color: #000; font-weight: bold;">{{ .Token }}</h1>
<p style="text-align: center;">Bu kod 60 saniye geçerlidir.</p>
<p style="text-align: center;">Bu kodu Rhythm uygulamasına girin.</p>
<a href="{{ .ConfirmationURL }}">Veya buraya tıklayın</a>
```

### 4. TEST EMAIL GÖNDER
- Supabase Dashboard → Authentication → Email Templates
- **"Test Email"** butonuna tıkla
- Email adresini gir
- Template'i seç (Email OTP veya Magic Link)
- **"Send test email"** butonuna tıkla
- Email'i kontrol et
- **Kod görünüyor mu?**

### 5. EĞER HALA ÇALIŞMIYORSA:

**Alternatif 1: Magic Link Kullan**
- Uygulamada Magic Link'e tıklama özelliği ekle
- Email'deki linke tıklayarak giriş yap

**Alternatif 2: Supabase Support'a Sor**
- Supabase Dashboard → Support
- Template sorununu bildir

**Alternatif 3: Custom SMTP Kullan**
- SendGrid veya başka bir email provider kullan
- Kendi template'ini oluştur

## HIZLI KONTROL:

1. ✅ Magic Link template'i güncellendi mi?
2. ⚠️ Email OTP template'i var mı? Güncellendi mi?
3. ⚠️ Test email gönderildi mi? Kod görünüyor mu?
4. ⚠️ Browser console'da hata var mı?

## EN BASİT ÇÖZÜM:

Template'i tamamen sil ve şunu yapıştır:

```html
{{ .Token }}
```

Sadece bu! Eğer bu bile çalışmıyorsa, Supabase'de başka bir sorun var demektir.
