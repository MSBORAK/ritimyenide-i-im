# Magic Link Template Düzeltme - Adım Adım Rehber

## 🔴 Sorun
Email geliyor ama OTP kodu görünmüyor. Template'de `{{ .Token }}` değişkeni eksik veya yanlış yazılmış.

## ✅ Çözüm Adımları

### 1. Supabase Dashboard'a Git
- [Supabase Dashboard](https://app.supabase.com) → Projeni seç
- Sol menüden **Authentication** → **Email Templates** tıkla

### 2. Magic Link Template'ini Bul
- Template listesinde **"Magic Link"** template'ini bul
- Bu template `signInWithOtp` için kullanılıyor (normal giriş ve hesap bağlama)

### 3. Template'i Güncelle
**Subject (Konu):** Değiştirmene gerek yok, olduğu gibi bırak

**Body (İçerik):** Aşağıdaki HTML kodunu kopyala ve yapıştır:

```html
<h2>Giriş Kodu</h2>

<p>Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:</p>

<h1 style="font-size: 40px; letter-spacing: 12px; text-align: center; margin: 40px 0; color: #000; font-weight: bold;">
  {{ .Token }}
</h1>

<p style="text-align: center; font-size: 14px; color: #666;">
  Bu kod 60 saniye geçerlidir.
</p>

<p style="text-align: center; font-size: 14px; color: #666;">
  Bu kodu Rhythm uygulamasına girin.
</p>

<p>Veya aşağıdaki linke tıklayarak giriş yapabilirsiniz:</p>
<a href="{{ .ConfirmationURL }}">Giriş Yap</a>

<p style="color: #999; font-size: 11px; margin-top: 30px; text-align: center;">
  You're receiving this email because you signed up for an application powered by Supabase ⚡
</p>
```

### 4. ÖNEMLİ Kontroller
- ✅ `{{ .Token }}` mutlaka olmalı (boşluklar önemli: `{{ .Token }}`)
- ✅ `{{ .ConfirmationURL }}` magic link için (opsiyonel ama önerilir)
- ✅ Template'de hem kod hem link olmalı (kullanıcı tercih edebilsin)

### 5. Kaydet
- **"Save"** veya **"Update"** butonuna tıkla
- Başarılı mesajını gör

### 6. Test Et
1. Uygulamada normal giriş ekranından OTP iste
2. Email'ini kontrol et
3. **OTP kodu büyük ve belirgin şekilde görünmeli**

## 🎯 Beklenen Sonuç

Email'de şöyle görünmeli:
```
Giriş Kodu

Rhythm uygulamasına giriş yapmak için aşağıdaki kodu kullanın:

    1 2 3 4 5 6    (büyük, aralıklı, belirgin)

Bu kod 60 saniye geçerlidir.
Bu kodu Rhythm uygulamasına girin.

Veya aşağıdaki linke tıklayarak giriş yapabilirsiniz:
[Giriş Yap] (link)
```

## ⚠️ Yaygın Hatalar

1. **`{{.Token}}` yazmak** → ❌ Yanlış (noktadan sonra boşluk yok)
2. **`{{ Token }}` yazmak** → ❌ Yanlış (nokta eksik)
3. **`{{ .token }}` yazmak** → ❌ Yanlış (küçük harf)
4. **`{{ .Token }}` yazmak** → ✅ Doğru (nokta + boşluk + büyük T)

## 📝 Notlar

- Template bir kez güncellenir, sonra kalıcı olarak çalışır
- Normal giriş ve hesap bağlama için aynı template kullanılır
- SendGrid SMTP kullanıyorsan, template güncellemesi SendGrid üzerinden de çalışır

## 🔍 Hala Çalışmıyorsa

1. Template'i kaydettiğinden emin ol
2. Email'i spam klasöründe kontrol et
3. Yeni bir OTP iste (eski email'ler güncellenmez)
4. Supabase Dashboard'da "Test Email" gönder ve kontrol et

