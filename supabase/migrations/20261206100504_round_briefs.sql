-- Round lead line ("Daily Brief") written by the pipeline for each 06:00 / 18:00 round.
create table public.round_briefs (
  round_date date not null,
  round_slot text not null check (round_slot in ('06:00','18:00')),
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now(),
  primary key (round_date, round_slot)
);
alter table public.round_briefs enable row level security;
revoke all on public.round_briefs from anon, authenticated;

-- Profile pictures. Public read; uploads go through the server (service role).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/png','image/jpeg'])
on conflict (id) do nothing;
