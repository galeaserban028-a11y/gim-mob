-- Atelia Build — abonamente (rulează o singură dată în Supabase → SQL Editor)
-- Doar serverul (Cloudflare, cu cheia secretă) scrie aici; fiecare utilizator își poate citi doar propriul rând.
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('pro','at')),
  status text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  stripe_customer text,
  stripe_sub text unique,
  updated_at timestamptz default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists "citesc doar abonamentul meu" on public.subscriptions;
create policy "citesc doar abonamentul meu" on public.subscriptions for select using (auth.uid() = user_id);
-- fără politici de insert/update/delete pentru utilizatori: nimeni nu-și poate da singur Pro
