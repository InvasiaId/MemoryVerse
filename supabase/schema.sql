-- MemoryVerse Supabase PostgreSQL Production Schema
-- Run in Supabase SQL Editor when connecting cloud persistence

create table if not exists public.memory_worlds (
  id text primary key,
  slug text unique not null,
  privacy_mode text not null default 'unlisted',
  unlock_at timestamptz,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_memory_worlds_created_at
  on public.memory_worlds (created_at desc);

alter table public.memory_worlds enable row level security;

-- Service role key in Next.js API routes handles PIN verification and Time Capsule redaction server-side
create policy "Service role full access"
  on public.memory_worlds
  for all
  using (auth.role() = 'service_role');
