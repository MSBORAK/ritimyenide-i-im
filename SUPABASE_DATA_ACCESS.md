# Supabase Veri Erişimi - Güvenlik ve Gizlilik

## 🔒 Mevcut Güvenlik Durumu

### ✅ Row Level Security (RLS) Aktif
Tüm tablolarda RLS aktif ve her kullanıcı **sadece kendi verilerini** görebilir:

```sql
-- Örnek: Diary entries
CREATE POLICY "Users can view own diary entries" 
ON public.diary_entries
FOR SELECT 
USING (auth.uid() = user_id);
```

Bu demek oluyor ki:
- ✅ Normal kullanıcılar sadece kendi günlüklerini görebilir
- ✅ Normal kullanıcılar sadece kendi görevlerini görebilir
- ✅ Normal kullanıcılar sadece kendi hedeflerini görebilir
- ✅ Başka kullanıcıların verilerine erişemezler

## 👨‍💼 Admin Erişimi

### Supabase Dashboard'dan Erişim
**Evet, admin olarak tüm verileri görebilirsin:**

1. **Supabase Dashboard** → **Table Editor**
2. Herhangi bir tabloya tıkla (örn: `diary_entries`)
3. **Tüm kullanıcıların verilerini** görebilirsin

### Service Role Key ile Erişim
Service role key kullanarak da tüm verileri görebilirsin (kod üzerinden).

## ⚠️ Önemli Güvenlik Notları

### 1. GDPR ve Gizlilik
- Kullanıcıların verilerine admin erişimi **GDPR** açısından sorunlu olabilir
- Kullanıcıların **haberi olmalı** (Privacy Policy'de belirtilmeli)
- Verileri **sadece gerekli durumlarda** görüntüle

### 2. Production'da Dikkat
- Service role key'i **asla** client-side kodda kullanma
- Admin erişimini **sınırla** (sadece gerekli kişiler)
- **Log tut** (kim ne zaman hangi veriyi görüntüledi)

### 3. Veri Gizliliği
- Kullanıcıların günlükleri **çok kişisel** olabilir
- Admin olarak bile **dikkatli** ol
- Verileri **asla** üçüncü taraflarla paylaşma

## 📊 Hangi Verileri Görebilirsin?

### Supabase Dashboard'dan:
- ✅ **Tüm kullanıcıların günlükleri** (`diary_entries`)
- ✅ **Tüm kullanıcıların görevleri** (`daily_tasks`)
- ✅ **Tüm kullanıcıların hedefleri** (`dreams_goals` tablosu varsa)
- ✅ **Tüm kullanıcıların hatırlatıcıları** (`reminders`)
- ✅ **Tüm kullanıcıların profil bilgileri** (`users`)
- ✅ **Tüm kullanıcıların ayarları** (`settings`)

### Normal Kullanıcılar:
- ❌ Sadece **kendi verilerini** görebilir
- ❌ Başka kullanıcıların verilerine **erişemez**

## 🔐 Güvenlik Önerileri

### 1. Admin Erişimini Kısıtla
```sql
-- Sadece belirli admin kullanıcıları için policy ekle
CREATE POLICY "Admins can view all data"
ON public.diary_entries
FOR SELECT
USING (
  auth.uid() = user_id OR 
  auth.jwt() ->> 'role' = 'admin'
);
```

### 2. Audit Log Ekle
```sql
-- Kim ne zaman hangi veriyi görüntüledi kaydet
CREATE TABLE admin_access_logs (
  id UUID PRIMARY KEY,
  admin_id UUID,
  table_name TEXT,
  action TEXT,
  accessed_at TIMESTAMP DEFAULT NOW()
);
```

### 3. Privacy Policy Güncelle
Privacy Policy'de belirt:
- Admin'lerin verilere erişebileceği
- Verilerin nasıl korunduğu
- Verilerin kimlerle paylaşıldığı (hiç kimseyle)

## 📝 Sonuç

**Şu anki durum:**
- ✅ Normal kullanıcılar sadece kendi verilerini görebilir (RLS sayesinde)
- ✅ Admin olarak Supabase Dashboard'dan tüm verileri görebilirsin
- ⚠️ Bu production'da gizlilik riski olabilir

**Öneriler:**
1. Privacy Policy'yi güncelle (admin erişimi belirt)
2. Admin erişimini sınırla (sadece gerekli durumlarda)
3. Audit log ekle (kim ne zaman erişti)
4. Verileri dikkatli kullan (GDPR uyumlu)

## 🎯 Şimdi Ne Yapmalı?

1. **Privacy Policy'yi kontrol et** - Admin erişimi belirtiliyor mu?
2. **Supabase Dashboard'u kullan** - Gerekirse verileri görüntüle
3. **Dikkatli ol** - Kullanıcı verileri çok kişisel olabilir
4. **GDPR uyumlu ol** - Verileri sadece gerekli durumlarda görüntüle

