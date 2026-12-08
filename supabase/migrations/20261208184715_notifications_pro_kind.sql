-- 'pro': the member was given Pro by an admin (shown as a welcome popup until read).
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind = any (array['round', 'hot', 'wrap', 'system', 'pro']));
