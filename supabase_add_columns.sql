-- Supabase reminders tablosuna eksik kolonları ekle
-- Bu SQL'i Supabase SQL Editor'da çalıştırın

-- 0. time kolonu (eğer yoksa) - EN ÖNEMLİSİ!
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'time'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN time TIME NOT NULL DEFAULT '09:00:00';
    END IF;
END $$;

-- 1. repeat_type kolonu (eğer yoksa)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'repeat_type'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN repeat_type TEXT CHECK (repeat_type IN ('daily', 'weekly', 'monthly', 'once', 'hourly')) DEFAULT 'daily';
    END IF;
END $$;

-- 2. reminder_type kolonu (eğer yoksa)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'reminder_type'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN reminder_type TEXT CHECK (reminder_type IN ('today', 'scheduled')) DEFAULT 'today';
    END IF;
END $$;

-- 3. date kolonu (eğer yoksa)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'date'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN date DATE;
    END IF;
END $$;

-- 4. linked_task_id kolonu (eğer yoksa)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'linked_task_id'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN linked_task_id UUID REFERENCES public.daily_tasks(id) ON DELETE SET NULL;
    END IF;
END $$;

-- 5. is_task_reminder kolonu (eğer yoksa)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'is_task_reminder'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN is_task_reminder BOOLEAN DEFAULT FALSE;
    END IF;
END $$;

-- 6. start_date ve end_date kolonları (eğer yoksa) - date range için
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'start_date'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN start_date DATE;
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'reminders' 
        AND column_name = 'end_date'
    ) THEN
        ALTER TABLE public.reminders 
        ADD COLUMN end_date DATE;
    END IF;
END $$;

-- Kontrol için sorgu
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'reminders'
ORDER BY ordinal_position;

