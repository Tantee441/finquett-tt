alter table public.tickets add column if not exists replies jsonb not null default '[]';
alter table public.subscriptions drop constraint if exists subscriptions_store_check;
alter table public.subscriptions add constraint subscriptions_store_check check (store in ('stripe','app_store','play_store','manual'));

create or replace function public.admin_revoke_sessions(p_user uuid) returns void
language sql security definer set search_path = '' as $$
  delete from auth.sessions where user_id = p_user;
  delete from auth.refresh_tokens where user_id = p_user::text;
$$;
revoke all on function public.admin_revoke_sessions(uuid) from public, anon, authenticated;
