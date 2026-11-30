-- Atelia Build — panou de admin (rulează o singură dată în Supabase → SQL Editor)
-- Adminul e recunoscut după e-mailul contului (verificat de Supabase la logare).

create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce(lower(auth.jwt() ->> 'email') in ('galeaserban028@gmail.com'), false)
$$;

-- 1) contul tău: planul Atelier, activ pentru totdeauna (fără legătură cu Stripe, deci nu expiră și nu se anulează)
insert into public.subscriptions (user_id, plan, status, current_period_end, cancel_at_period_end, stripe_customer, stripe_sub, updated_at)
select id, 'at', 'active', '2099-12-31', false, null, null, now() from auth.users where lower(email) = 'galeaserban028@gmail.com'
on conflict (user_id) do update set plan = 'at', status = 'active', current_period_end = '2099-12-31',
  cancel_at_period_end = false, stripe_sub = null, updated_at = now();

-- 2) setări publice ale aplicației (anunț afișat tuturor etc.): oricine citește, doar adminul scrie
create table if not exists public.app_settings (key text primary key, value jsonb, updated_at timestamptz default now());
alter table public.app_settings enable row level security;
drop policy if exists "oricine citeste setarile" on public.app_settings;
create policy "oricine citeste setarile" on public.app_settings for select using (true);
drop policy if exists "adminul scrie setarile" on public.app_settings;
create policy "adminul scrie setarile" on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

-- 3) statistici
create or replace function public.admin_stats() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'doar adminul'; end if;
  select jsonb_build_object(
    'users', (select count(*) from auth.users),
    'users7', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'users30', (select count(*) from auth.users where created_at > now() - interval '30 days'),
    'confirmed', (select count(*) from auth.users where email_confirmed_at is not null),
    'active7', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'projects', (select count(*) from public.projects),
    'pro', (select count(*) from public.subscriptions where plan = 'pro' and status in ('active','trialing','past_due') and current_period_end > now() and stripe_sub is not null),
    'at', (select count(*) from public.subscriptions where plan = 'at' and status in ('active','trialing','past_due') and current_period_end > now() and stripe_sub is not null),
    'gift', (select count(*) from public.subscriptions where stripe_sub is null and current_period_end > now()),
    'canceling', (select count(*) from public.subscriptions where cancel_at_period_end and current_period_end > now()),
    'roles', (select coalesce(jsonb_object_agg(role, n), '{}'::jsonb) from (select coalesce(role, '?') role, count(*) n from public.profiles group by 1) x),
    'signups', (select coalesce(jsonb_agg(jsonb_build_array(d, n) order by d), '[]'::jsonb) from (
       select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') d, count(*) n from auth.users where created_at > now() - interval '30 days' group by 1) s)
  ) into r;
  return r;
end $$;

-- 4) lista de utilizatori (cu căutare)
create or replace function public.admin_users(q text default '')
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, confirmed boolean, name text, company text, role text, phone text,
  plan text, status text, period_end timestamptz, paid boolean, projects bigint)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.is_admin() then raise exception 'doar adminul'; end if;
  return query
  select u.id, u.email::text, u.created_at, u.last_sign_in_at, u.email_confirmed_at is not null, p.name, p.company, p.role, p.phone,
    s.plan, s.status, s.current_period_end, s.stripe_sub is not null, (select count(*) from public.projects pr where pr.owner = u.id)
  from auth.users u left join public.profiles p on p.id = u.id left join public.subscriptions s on s.user_id = u.id
  where q = '' or u.email ilike '%' || q || '%' or coalesce(p.name, '') ilike '%' || q || '%' or coalesce(p.company, '') ilike '%' || q || '%'
  order by u.created_at desc limit 500;
end $$;

-- 5) dai / scoți manual un plan (cadou, parteneri, testeri). plan null = scoate
create or replace function public.admin_set_plan(uid uuid, p text, until timestamptz)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'doar adminul'; end if;
  if p is null then delete from public.subscriptions where user_id = uid and stripe_sub is null; return; end if;
  insert into public.subscriptions (user_id, plan, status, current_period_end, cancel_at_period_end, stripe_sub, updated_at)
  values (uid, p, 'active', until, false, null, now())
  on conflict (user_id) do update set plan = excluded.plan, status = 'active', current_period_end = excluded.current_period_end, stripe_sub = null, updated_at = now();
end $$;

revoke all on function public.admin_stats() from anon;
revoke all on function public.admin_users(text) from anon;
revoke all on function public.admin_set_plan(uuid, text, timestamptz) from anon;
