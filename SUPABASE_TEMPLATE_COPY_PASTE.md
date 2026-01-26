# 📋 SUPABASE TEMPLATE - KOPYALA YAPIŞTIR

## Şu Template'i Kopyala ve Supabase'e Yapıştır:

```html
<h2>Giriş Kodu</h2>
<p>Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:</p>
<h1 style="font-size: 40px; letter-spacing: 12px; text-align: center; margin: 40px 0; color: #000; font-weight: bold;">{{ .Token }}</h1>
<p style="text-align: center; font-size: 14px; color: #666;">Bu kod 60 saniye geçerlidir.</p>
<p style="text-align: center; font-size: 14px; color: #666;">Bu kodu Rhythm uygulamasına girin.</p>
<p>Veya aşağıdaki linke tıklayarak giriş yapabilirsiniz:</p>
<a href="{{ .ConfirmationURL }}">Giriş Yap</a>
<p style="color: #999; font-size: 11px; margin-top: 30px; text-align: center;">You're receiving this email because you signed up for an application powered by Supabase ⚡</p>
```

## 🔴 ÖNEMLİ FARKLAR:

**YANLIŞ:** `{{.Token }}` (boşluk yok)
**DOĞRU:** `{{ .Token }}` (nokta ile Token arasında BOŞLUK var)

**YANLIŞ:** `{{.ConfirmationURL }}`
**DOĞRU:** `{{ .ConfirmationURL }}`

## Adımlar:

1. Yukarıdaki template'i kopyala
2. Supabase'deki tüm mevcut template'i sil
3. Yeni template'i yapıştır
4. "Save changes" butonuna tıkla
5. Yeni bir kod iste (eski email'ler güncellenmez)
