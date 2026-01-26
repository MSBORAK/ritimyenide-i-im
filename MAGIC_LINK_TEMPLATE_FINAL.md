# 🎯 MAGIC LINK TEMPLATE'İNİ GÜNCELLE (OTP İÇİN)

## ÖNEMLİ BULGU:
Supabase'de **"Email OTP" template'i YOK!**
OTP kodları için **"Magic link" template'i kullanılıyor.**

## ADIM ADIM:

### 1. Magic Link Template'ini Aç
- Supabase Dashboard → Authentication → Email Templates
- **"Magic link"** template'ine tıkla

### 2. Subject'i Güncelle:
```
Rhythm - Giriş Kodu
```

### 3. Body'yi Tamamen Değiştir:

```html
<h2 style="color: #000; font-size: 24px; margin-bottom: 20px;">Giriş Kodu</h2>
<p style="color: #333; font-size: 16px; margin-bottom: 20px;">Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:</p>
<h1 style="font-size: 48px; letter-spacing: 12px; text-align: center; margin: 40px 0; color: #000; font-weight: bold; font-family: 'Courier New', monospace;">{{ .Token }}</h1>
<p style="text-align: center; font-size: 14px; color: #666; margin-bottom: 10px;">Bu kod 60 saniye geçerlidir.</p>
<p style="text-align: center; font-size: 14px; color: #666; margin-bottom: 30px;">Bu kodu Rhythm uygulamasına girin.</p>
<p style="text-align: center; margin-bottom: 20px;">
  <a href="{{ .ConfirmationURL }}" style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">Veya Buraya Tıklayın</a>
</p>
<p style="color: #999; font-size: 11px; margin-top: 30px; text-align: center;">You're receiving this email because you signed up for an application powered by Supabase ⚡</p>
```

### 4. ÖNEMLİ KONTROL:
- `{{ .Token }}` - Nokta ile Token arasında **BOŞLUK** olmalı!
- `{{ .ConfirmationURL }}` - Nokta ile ConfirmationURL arasında **BOŞLUK** olmalı!

### 5. Save Changes
- "Save changes" butonuna tıkla
- Başarılı mesajını bekle

### 6. Test Email Gönder
- Template sayfasında **"Simulator"** butonuna tıkla
- Email adresini gir
- Template'i seç: **"Magic link"**
- "Send test email" butonuna tıkla
- Email'i kontrol et
- **Kod görünüyor mu?**

## EĞER HALA ÇALIŞMIYORSA:

### Alternatif 1: En Basit Template
Template'i tamamen sil ve sadece şunu yapıştır:

```html
{{ .Token }}
```

### Alternatif 2: Supabase Support
- Supabase Dashboard → Support
- "Magic link template'inde {{ .Token }} görünmüyor" diye bildir

## BEKLENEN SONUÇ:
✅ Email gelecek
✅ Kod email'de görünecek (büyük, kalın, ortalanmış)
✅ Kodu uygulamaya girip giriş yapabileceksin
