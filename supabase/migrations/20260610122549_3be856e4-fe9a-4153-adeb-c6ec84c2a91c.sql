CREATE TABLE public.season_feeds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ics TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.season_feeds TO service_role;
ALTER TABLE public.season_feeds ENABLE ROW LEVEL SECURITY;
-- No policies: only service_role (server) may access this table.