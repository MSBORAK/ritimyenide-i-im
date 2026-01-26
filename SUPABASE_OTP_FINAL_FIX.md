# 🚨 ACİL ÇÖZÜM - SUPABASE OTP SORUNU

## Sorun
OTP kodu email'de görünmüyor. Magic Link template'i güncellendi ama hala çalışmıyor.

## ÇÖZÜM 1: Email OTP Template'ini Kontrol Et

Supabase'de **İKİ FARKLI TEMPLATE** var:
1. **Magic Link** - Link için
2. **Email OTP** veya **OTP** - Kod için

### Adımlar:
1. Supabase Dashboard → Authentication → Email Templates
2. **"Email OTP"** veya **"OTP"** template'ini bul
3. Eğer yoksa, **"Magic Link"** template'ini kullan
4. Şu template'i yapıştır:

```html
<h2>Giriş Kodu</h2>
<p>Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:</p>
<h1 style="font-size: 42px; letter-spacing: 10px; text-align: center; margin: 40px 0; color: #000; font-weight: bold; font-family: monospace;">{{ .Token }}</h1>
<p style="text-align: center; font-size: 14px; color: #666;">Bu kod 60 saniye geçerlidir.</p>
<p style="text-align: center; font-size: 14px; color: #666;">Bu kodu Rhythm uygulamasına girin.</p>
<p>Veya aşağıdaki linke tıklayarak giriş yapabilirsiniz:</p>
<a href="{{ .ConfirmationURL }}">Giriş Yap</a>
<p style="color: #999; font-size: 11px; margin-top: 30px; text-align: center;">You're receiving this email because you signed up for an application powered by Supabase ⚡</p>
```

## ÇÖZÜM 2: Supabase Settings Kontrolü

1. Authentication → Settings
2. **"Enable email confirmations"** açık mı?
3. **"Enable email change confirmations"** açık mı?
4. **"Enable phone confirmations"** kapalı olmalı (email kullanıyorsak)

## ÇÖZÜM 3: Email Provider Kontrolü

1. Authentication → Settings → Email
2. **"SMTP Settings"** kontrol et
3. Custom SMTP kullanıyorsan, ayarları kontrol et
4. Default Supabase email kullanıyorsan, rate limit kontrol et

## ÇÖZÜM 4: Test Email Gönder

1. Supabase Dashboard → Authentication → Email Templates
2. **"Test Email"** butonuna tıkla
3. Email adresini gir
4. Template'i seç (Magic Link veya Email OTP)
5. Test email gönder
6. Email'de token görünüyor mu?

## ÇÖZÜM 5: Template Variable Kontrolü

Supabase'de template variable'ları şöyle olmalı:
- `{{ .Token }}` - OTP kodu için
- `{{ .ConfirmationURL }}` - Link için
- `{{ .Email }}` - Email adresi için

**ÖNEMLİ:** Nokta ile Token arasında BOŞLUK olmalı: `{{ .Token }}`

## ÇÖZÜM 6: Template'i Tamamen Değiştir

Eğer hiçbiri çalışmıyorsa, template'i tamamen sil ve şunu yapıştır:

```html
<!DOCTYPE html>
<html>
<body>
<h2>Giriş Kodu</h2>
<p>Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:</p>
<h1>{{ .Token }}</h1>
<p>Bu kod 60 saniye geçerlidir.</p>
<p>Bu kodu Rhythm uygulamasına girin.</p>
<p>Veya aşağıdaki linke tıklayarak giriş yapabilirsiniz:</p>
<a href="{{ .ConfirmationURL }}">Giriş Yap</a>
</body>
</html>
```

## HIZLI TEST

1. Template'i güncelle
2. Save changes
3. Uygulamada yeni kod iste
4. Email'i kontrol et
5. Kod görünmüyorsa → Browser console'u aç (Cmd+Option+I)
6. Network tab'ında email gönderimini kontrol et
