-- 'analysis': Pro story analysis made on demand with the stronger Gemini model.
alter table public.ai_usage drop constraint if exists ai_usage_feature_check;
alter table public.ai_usage add constraint ai_usage_feature_check check (feature = any (array['summary', 'ask', 'wrap', 'analysis']));
