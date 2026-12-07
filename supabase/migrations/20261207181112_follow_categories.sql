-- Members now follow the 8 big categories (news_categories.id) instead of the 46 sub-topics.
-- profiles.topics / pending_topics keep their column names but now hold category ids.
-- Convert each profile's sub-topics to the categories that contain them (order kept, no duplicates);
-- free members keep at most 3, by the order they first picked.
with conv as (
  select p.id,
    coalesce((
      select array_agg(cid order by pos) from (
        select coalesce(t.category_id, case when c.id is not null then x.v end) as cid, min(x.ord) as pos
        from unnest(p.topics) with ordinality as x(v, ord)
        left join public.topics t on t.name = x.v
        left join public.news_categories c on c.id = x.v
        group by 1
      ) s where cid is not null
    ), '{}') as cats,
    (
      select array_agg(cid order by pos) from (
        select coalesce(t.category_id, case when c.id is not null then x.v end) as cid, min(x.ord) as pos
        from unnest(p.pending_topics) with ordinality as x(v, ord)
        left join public.topics t on t.name = x.v
        left join public.news_categories c on c.id = x.v
        group by 1
      ) s where cid is not null
    ) as pend,
    exists (
      select 1 from public.subscriptions s
      where s.user_id = p.id and (
        (s.status in ('trialing', 'active') and s.current_period_end > now())
        or (s.status = 'past_due' and s.current_period_end + interval '3 days' > now()))
    ) as pro
  from public.profiles p
  where cardinality(p.topics) > 0 or p.pending_topics is not null
)
update public.profiles p
set topics = case when conv.pro then conv.cats else conv.cats[1:3] end,
    pending_topics = case when conv.pend is null then null when conv.pro then conv.pend else conv.pend[1:3] end
from conv
where conv.id = p.id;
