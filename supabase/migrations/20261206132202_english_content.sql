-- English versions written by the summary step alongside the Thai ones.
-- news_items.en: {headline, teaser, summary:[{text,refs}], key_points:[string], pro:{facts,analysis,timeline}}
-- round_briefs.en: {title, body}
-- Null means not written yet; the app then shows the Thai text.
alter table public.news_items add column if not exists en jsonb;
alter table public.round_briefs add column if not exists en jsonb;
