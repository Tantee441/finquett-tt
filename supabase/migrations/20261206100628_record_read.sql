-- Count a story view once per member (news_reads) and bump the per-channel counter.
create or replace function public.record_read(p_user uuid, p_news text, p_channel text default 'web')
returns void language plpgsql security definer set search_path = public as $$
declare fresh boolean;
begin
  insert into news_reads (user_id, news_id) values (p_user, p_news)
  on conflict (user_id, news_id) do update set read_at = now()
  returning (xmax = 0) into fresh;
  if fresh then
    if p_channel = 'app' then
      update news_items set views_app = views_app + 1 where id = p_news;
    else
      update news_items set views_web = views_web + 1 where id = p_news;
    end if;
  end if;
end $$;
revoke all on function public.record_read(uuid, text, text) from public, anon, authenticated;
