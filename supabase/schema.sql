create table if not exists public.students (
  id text primary key,
  name text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.students enable row level security;

revoke all on table public.students from anon, authenticated;
grant select, insert, update, delete on table public.students to service_role;
