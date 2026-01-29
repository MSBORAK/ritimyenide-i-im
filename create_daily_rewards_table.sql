-- Daily Rewards tablosu
-- Kullanıcının her gün açtığı kartları ve ödülleri takip eder

create table if not exists public.daily_rewards (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  reward_date date not null default current_date,
  reward_type text not null check (reward_type in ('quote', 'micro_task', 'reflection', 'xp', 'badge')),
  content text not null, -- AI tarafından üretilen mesaj veya görev içeriği
  is_opened boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Bir kullanıcı her gün için sadece 1 kayıt oluşturabilir
  unique(user_id, reward_date)
);

-- RLS (Row Level Security) Politikaları
alter table public.daily_rewards enable row level security;

-- Kullanıcı sadece kendi ödüllerini görebilir
create policy "Users can view their own rewards"
  on public.daily_rewards for select
  using (auth.uid() = user_id);

-- Kullanıcı kendi ödüllerini ekleyebilir (Backend/Service üzerinden)
create policy "Users can insert their own rewards"
  on public.daily_rewards for insert
  with check (auth.uid() = user_id);

-- Kullanıcı kendi ödül durumunu güncelleyebilir (Kartı açtı olarak işaretlemek için)
create policy "Users can update their own rewards"
  on public.daily_rewards for update
  using (auth.uid() = user_id);
