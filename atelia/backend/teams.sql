-- Atelia Build — echipe + comenzi comune (rulează o singură dată în Supabase → SQL Editor)
-- Un atelier = o echipă. Cine are codul echipei intră și vede comenzile echipei. Nimeni din afară nu le vede.

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  code text not null unique,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text,
  joined_at timestamptz default now(),
  primary key (team_id, user_id)
);
create table if not exists public.orders (
  id text not null,
  team_id uuid not null references public.teams(id) on delete cascade,
  data text not null check (length(data) < 2000000),
  updated_by uuid default auth.uid(),
  updated_at timestamptz default now(),
  primary key (team_id, id)
);
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.orders enable row level security;

create or replace function public.is_team_member(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.team_members where team_id = t and user_id = auth.uid());
$$;
revoke all on function public.is_team_member(uuid) from public, anon;
grant execute on function public.is_team_member(uuid) to authenticated;

drop policy if exists "echipa - citire" on public.teams;
create policy "echipa - citire" on public.teams for select using (public.is_team_member(id));
drop policy if exists "echipa - redenumire" on public.teams;
create policy "echipa - redenumire" on public.teams for update using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "echipa - stergere" on public.teams;
create policy "echipa - stergere" on public.teams for delete using (owner = auth.uid());

drop policy if exists "membri - citire" on public.team_members;
create policy "membri - citire" on public.team_members for select using (public.is_team_member(team_id));
drop policy if exists "membri - plec singur" on public.team_members;
create policy "membri - plec singur" on public.team_members for delete using (user_id = auth.uid());

drop policy if exists "comenzi - citire" on public.orders;
create policy "comenzi - citire" on public.orders for select using (public.is_team_member(team_id));
drop policy if exists "comenzi - creare" on public.orders;
create policy "comenzi - creare" on public.orders for insert with check (public.is_team_member(team_id));
drop policy if exists "comenzi - editare" on public.orders;
create policy "comenzi - editare" on public.orders for update using (public.is_team_member(team_id)) with check (public.is_team_member(team_id));
drop policy if exists "comenzi - stergere" on public.orders;
create policy "comenzi - stergere" on public.orders for delete using (public.is_team_member(team_id));

-- creează echipa și intră în ea; întoarce id + cod (8 caractere 0-9 A-F)
create or replace function public.create_team(team_name text, member_name text)
returns json language plpgsql security definer set search_path = public as $$
declare t uuid; c text; i int := 0;
begin
  if auth.uid() is null then raise exception 'Trebuie să fii conectat'; end if;
  if (select count(*) from public.teams where owner = auth.uid()) >= 5 then raise exception 'Maxim 5 echipe pe cont'; end if;
  loop
    c := upper(substr(md5(random()::text || clock_timestamp()::text || auth.uid()::text), 1, 8));
    exit when not exists (select 1 from public.teams where code = c);
    i := i + 1; if i > 10 then raise exception 'Încearcă din nou'; end if;
  end loop;
  insert into public.teams(name, code, owner) values (left(trim(team_name), 80), c, auth.uid()) returning id into t;
  insert into public.team_members(team_id, user_id, name) values (t, auth.uid(), left(member_name, 80));
  return json_build_object('id', t, 'name', left(trim(team_name), 80), 'code', c);
end; $$;

-- intră într-o echipă cu codul primit de la patron
create or replace function public.join_team(team_code text, member_name text)
returns json language plpgsql security definer set search_path = public as $$
declare t public.teams;
begin
  if auth.uid() is null then raise exception 'Trebuie să fii conectat'; end if;
  select * into t from public.teams where code = upper(trim(team_code));
  if t.id is null then raise exception 'Cod de echipă greșit'; end if;
  if (select count(*) from public.team_members where team_id = t.id) >= 30 then raise exception 'Echipa e plină (30)'; end if;
  insert into public.team_members(team_id, user_id, name) values (t.id, auth.uid(), left(member_name, 80))
    on conflict (team_id, user_id) do update set name = excluded.name;
  return json_build_object('id', t.id, 'name', t.name, 'code', t.code);
end; $$;
revoke all on function public.create_team(text, text) from public, anon;
revoke all on function public.join_team(text, text) from public, anon;
grant execute on function public.create_team(text, text) to authenticated;
grant execute on function public.join_team(text, text) to authenticated;
