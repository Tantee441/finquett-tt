-- Server-side failures worth a look (e.g. Ask AI provider errors). Service role only.
create table if not exists public.app_errors (
  id bigint generated always as identity primary key,
  source text not null,
  message text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);
alter table public.app_errors enable row level security;
create index if not exists app_errors_created_idx on public.app_errors (created_at desc);
