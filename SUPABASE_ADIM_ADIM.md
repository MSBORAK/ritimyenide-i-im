# 🎯 SUPABASE MAGIC LINK TEMPLATE'İNİ GÜNCELLE - ADIM ADIM

## SORUN:
OTP kodu email'de görünmüyor çünkü Magic Link template'i yanlış.

## ÇÖZÜM:
Magic Link template'ini güncelle.

---

## ADIM 1: SUPABASE'E GİR
1. Supabase Dashboard'u aç (zaten açıksın)
2. Sol menüden **"Authentication"** tıkla
3. Üstteki **"Email Templates"** sekmesine tıkla

## ADIM 2: MAGIC LINK TEMPLATE'İNİ AÇ
- Listede **"Magic link"** yazan yere tıkla
- Açılan sayfada 2 kutu göreceksin:
  - **Subject** (Başlık)
  - **Body** (İçerik)

## ADIM 3: SUBJECT'İ DEĞİŞTİR
**Subject** kutusuna şunu yaz:
```
Rhythm - Giriş Kodu
```

## ADIM 4: BODY'Yİ DEĞİŞTİR
**Body** kutusundaki TÜM içeriği sil ve şunu yapıştır:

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

## ADIM 5: KAYDET
- Sayfanın altında **"Save changes"** butonuna tıkla
- Başarılı mesajını bekle

## ADIM 6: TEST ET
1. Sayfanın sağ altında **"Simulator"** butonuna tıkla
2. Email adresini gir (kendi email'in)
3. Template seç: **"Magic link"**
4. **"Send test email"** butonuna tıkla
5. Email'ini kontrol et
6. **Kod görünüyor mu?** (Büyük, kalın, ortalanmış sayılar)

---

## ÖNEMLİ NOTLAR:
- `{{ .Token }}` yazarken nokta ile Token arasında **BOŞLUK** olmalı
- `{{ .ConfirmationURL }}` yazarken de nokta ile ConfirmationURL arasında **BOŞLUK** olmalı
- Eğer "Save changes" çalışmıyorsa, Body'yi tekrar kontrol et (boş olmamalı)

## SONUÇ:
✅ Template güncellendi
✅ Test email gönderildi
✅ Kod email'de görünüyor
✅ Uygulamada giriş yapabilirsin
