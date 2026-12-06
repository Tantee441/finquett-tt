-- Run the news pipeline every 15 minutes: Supabase pg_cron calls the app's cron route.
-- The bearer token is read from Vault (secret "cron_secret", same value as CRON_SECRET on Vercel).
create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.fq_call_cron(job text)
returns bigint
language sql
security definer
set search_path = public, extensions
as $$
  select net.http_get(
    url := 'https://app.finquett.com/api/cron/' || job,
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    timeout_milliseconds := 300000
  );
$$;
revoke all on function public.fq_call_cron(text) from public, anon, authenticated;

select cron.unschedule('finquett-tick') where exists (select 1 from cron.job where jobname = 'finquett-tick');
select cron.schedule('finquett-tick', '*/15 * * * *', $$select public.fq_call_cron('tick')$$);
