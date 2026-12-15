-- Ejecutar una sola vez en el SQL Editor del proyecto de Supabase.
-- Cada cuenta solo puede leer y escribir su propio estado.
create table if not exists public.planner_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.planner_state enable row level security;
grant select, insert, update on public.planner_state to authenticated;
revoke all on public.planner_state from anon;
drop policy if exists "Read own planner" on public.planner_state;
create policy "Read own planner" on public.planner_state for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own planner" on public.planner_state;
create policy "Create own planner" on public.planner_state for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own planner" on public.planner_state;
create policy "Update own planner" on public.planner_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
