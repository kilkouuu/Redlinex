-- Выполни в Supabase SQL Editor.
-- Row Level Security гарантирует, что пользователь читает/меняет только свою строку.
create table if not exists public.redline_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.redline_data enable row level security;
create policy "Users can read own Redline data"
on public.redline_data for select to authenticated
using (auth.uid() = user_id);
create policy "Users can insert own Redline data"
on public.redline_data for insert to authenticated
with check (auth.uid() = user_id);
create policy "Users can update own Redline data"
on public.redline_data for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
