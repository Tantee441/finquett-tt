-- FINQUETT backend schema.
-- Access model: Row Level Security is ON for every table and there are no policies for
-- the anon/authenticated roles. All reads and writes go through the Next.js server with
-- the service-role key, which applies the business rules (plan gating, free-topic limit,
-- admin permissions). A leaked anon key therefore exposes nothing.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- helpers
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------- reference data
create table public.news_categories (
  id text primary key,
  name text not null,                 -- English group name from data/topics.json
  name_th text not null,
  description text not null default '',
  slots text[] not null default '{06:00,18:00}',  -- Asia/Bangkok HH:mm
  require_review boolean not null default false,
  enabled boolean not null default true,
  sort int not null default 0
);

create table public.topics (
  id text primary key,
  category_id text not null references public.news_categories(id) on update cascade,
  name text not null unique,          -- the label the app shows, e.g. "Central Banking"
  name_th text,
  enabled boolean not null default true,
  sort int not null default 0
);

-- ---------------------------------------------------------------- members
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  phone text,
  name text not null default '',
  nickname text not null default '',
  avatar_url text,
  birth_date date,
  language text not null default 'th' check (language in ('th','en')),
  dark_mode boolean not null default false,
  topics text[] not null default '{}',
  pending_topics text[],              -- free plan: applied at the next 06:00 round
  pending_from timestamptz,
  registered boolean not null default false,   -- finished /signup
  status text not null default 'active' check (status in ('active','suspended')),
  platform text not null default 'web' check (platform in ('web','ios','android')),
  notes text not null default '',
  trial_used boolean not null default false,
  stripe_customer_id text unique,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create index profiles_created_idx on public.profiles (created_at desc);

-- A profile row for every new auth user (Google, Apple, phone OTP).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, phone, name, avatar_url)
  values (
    new.id,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  insert into public.notification_prefs (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

-- ---------------------------------------------------------------- news
create table public.news_sources (
  id text primary key,
  name text not null,
  kind text not null default 'สำนักข่าว',
  url text not null default '',        -- homepage
  feed_url text,                       -- RSS/Atom feed the fetcher reads
  lang text not null default 'en' check (lang in ('th','en')),
  default_category_id text references public.news_categories(id),
  status text not null default 'ok' check (status in ('ok','error','paused','blocked')),
  last_fetch_at timestamptz,
  last_error text,
  require_review boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.news_items (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  source_id text references public.news_sources(id) on delete set null,
  source_url text not null default '',
  dedupe_key text unique,              -- normalized source URL
  original_title text not null default '',
  original_body text not null default '',
  original_lang text not null default 'en' check (original_lang in ('th','en')),
  image_url text,
  category_id text references public.news_categories(id),
  topic text,                          -- main topic, shown as the category label in the app
  topics text[] not null default '{}',
  headline text not null default '',
  teaser text not null default '',
  summary jsonb not null default '[]',     -- [{text, refs:[n]}]
  key_points jsonb not null default '[]',  -- [string]
  sources jsonb not null default '[]',     -- [{ref,name,title,meta,url,logoUrl}]
  pro jsonb,                               -- {facts, analysis, timeline}; never sent to free users
  art text not null default 'bank' check (art in ('bank','line','globe','bars','shield','coins')),
  importance smallint not null default 2 check (importance between 1 and 3),
  realtime boolean not null default false, -- "สำคัญมาก" pushed outside the rounds (Pro)
  translated_from text,
  read_minutes smallint not null default 3,
  status text not null default 'fetched'
    check (status in ('fetched','summarized','scheduled','published','summary_failed','needs_review','hidden')),
  round_date date,                     -- Bangkok calendar day of the round
  round_slot text check (round_slot in ('06:00','18:00')),
  fetched_at timestamptz not null default now(),
  summarized_at timestamptz,
  scheduled_for timestamptz,
  published_at timestamptz,
  channels text[] not null default '{web,app}',
  views_web int not null default 0,
  views_app int not null default 0,
  push_opens int not null default 0,
  model text,
  auto_scheduled boolean not null default true,
  pinned boolean not null default false,
  flagged boolean not null default false,
  flag_reason text,
  summary_error text,
  draft_summary text not null default '',
  draft_points jsonb not null default '[]',
  is_demo boolean not null default false,  -- sample content seeded for the first launch
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger news_items_touch before update on public.news_items for each row execute function public.touch_updated_at();
create index news_published_idx on public.news_items (round_date desc, round_slot desc, importance desc) where status = 'published';
create index news_status_idx on public.news_items (status, fetched_at desc);
create index news_topic_idx on public.news_items (topic);
create index news_topics_gin on public.news_items using gin (topics);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  news_id text not null references public.news_items(id) on delete cascade,
  channel text not null check (channel in ('web','app','push')),
  published_at timestamptz not null default now(),
  views int not null default 0,
  status text not null default 'sent' check (status in ('sent','failed'))
);
create index publications_news_idx on public.publications (news_id);

create table public.news_likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  news_id text not null references public.news_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, news_id)
);
create table public.news_saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  news_id text not null references public.news_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, news_id)
);
create table public.news_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  news_id text not null references public.news_items(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, news_id)
);
create table public.story_feedback (
  user_id uuid not null references public.profiles(id) on delete cascade,
  news_id text not null references public.news_items(id) on delete cascade,
  helpful boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, news_id)
);

create table public.wraps (
  id uuid primary key default gen_random_uuid(),
  period text not null check (period in ('weekly','monthly')),
  range_start date not null,
  range_end date not null,
  data jsonb not null,                 -- WrapData used by /wrap pages
  published boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  unique (period, range_start)
);

create table public.market_quotes (
  symbol text primary key,
  name text not null,
  value text not null,
  change text not null,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- notifications
create table public.notification_prefs (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  am boolean not null default true,
  pm boolean not null default true,
  quiet boolean not null default true,
  hot boolean not null default false,
  wrap_w boolean not null default true,
  wrap_m boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('round','hot','wrap','system')),
  title text not null,
  body text not null default '',
  href text not null default '/',
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- ---------------------------------------------------------------- AI
create table public.ai_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  news_id text references public.news_items(id) on delete set null,
  title text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ai_threads_user_idx on public.ai_threads (user_id, updated_at desc);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.ai_threads(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content jsonb not null,              -- user: {q}; assistant: AiAnswer
  created_at timestamptz not null default now()
);
create index ai_messages_thread_idx on public.ai_messages (thread_id, created_at);

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  feature text not null check (feature in ('summary','ask','wrap')),
  model text not null,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  cost numeric(12,4) not null default 0,   -- THB
  news_id text,
  created_at timestamptz not null default now()
);
create index ai_usage_created_idx on public.ai_usage (created_at desc);
create index ai_usage_user_idx on public.ai_usage (user_id, created_at desc);

create table public.ai_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  vote text not null check (vote in ('up','down')),
  comment text not null default '',
  target text not null check (target in ('summary','ask','wrap')),
  related_title text not null default '',
  news_id text references public.news_items(id) on delete set null,
  question text,
  model text not null default '',
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- billing
create table public.subscriptions (
  id text primary key default 'sub_' || replace(gen_random_uuid()::text, '-', ''),
  user_id uuid not null references public.profiles(id) on delete cascade,
  store text not null check (store in ('stripe','app_store','play_store')),
  store_ref text not null default '',   -- Stripe sub id / originalTransactionId / purchaseToken
  plan text not null check (plan in ('pro_monthly','pro_yearly')),
  status text not null check (status in ('trialing','active','past_due','canceled','expired','pending')),
  collection text not null default 'auto' check (collection in ('auto','invoice')),
  method jsonb,                         -- {kind:'card',brand,last4,exp} | {kind:'promptpay'}
  email text,
  trial_ends_at timestamptz,
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null,
  cancel_at_period_end boolean not null default false,
  cancel_reason text,
  next_plan text check (next_plan in ('pro_monthly','pro_yearly')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger subscriptions_touch before update on public.subscriptions for each row execute function public.touch_updated_at();
create index subscriptions_user_idx on public.subscriptions (user_id, created_at desc);
create unique index subscriptions_store_ref_idx on public.subscriptions (store, store_ref) where store_ref <> '';

create table public.invoices (
  id text primary key default 'inv_' || replace(gen_random_uuid()::text, '-', ''),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id text references public.subscriptions(id) on delete set null,
  number text not null,
  plan text not null check (plan in ('pro_monthly','pro_yearly')),
  amount numeric(12,2) not null,        -- THB incl. VAT
  status text not null check (status in ('open','paid','void','failed','refunded')),
  method text not null check (method in ('card','promptpay','apple','google')),
  period_start timestamptz not null,
  period_end timestamptz not null,
  due_at timestamptz,
  paid_at timestamptz,
  pdf_url text,
  store_ref text,                       -- Stripe invoice / payment id
  created_at timestamptz not null default now()
);
create index invoices_user_idx on public.invoices (user_id, created_at desc);
create index invoices_paid_idx on public.invoices (paid_at desc);

create table public.tax_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  name text not null,
  tax_id text not null,
  branch text not null default 'head',
  address text not null,
  updated_at timestamptz not null default now()
);

create table public.billing_events (
  id text primary key,                  -- provider event id, for idempotency
  provider text not null,
  type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- backoffice
create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  email text not null unique,
  name text not null default '',
  role text not null default 'viewer' check (role in ('super','admin','support','viewer')),
  status text not null default 'invited' check (status in ('active','invited')),
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  actor_id uuid references public.admin_users(id) on delete set null,
  actor text not null,
  actor_role text not null,
  action text not null,
  target text not null default '',
  detail text not null default ''
);
create index audit_at_idx on public.audit_events (at desc);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  audience text not null default 'all' check (audience in ('all','free','pro')),
  channels text[] not null default '{app}',
  status text not null default 'draft' check (status in ('draft','scheduled','sent')),
  scheduled_for timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null default '',
  email text not null default '',
  subject text not null,
  body text not null default '',
  category text not null default 'other' check (category in ('billing','account','content','bug','other')),
  status text not null default 'open' check (status in ('open','pending','resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger tickets_touch before update on public.tickets for each row execute function public.touch_updated_at();

create table public.other_costs (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  category text not null check (category in ('hosting','domain','store','email','other')),
  amount numeric(12,2) not null,
  month text not null,                  -- YYYY-MM
  note text not null default ''
);

create table public.app_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- auth hook
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- RLS: server-only access
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
