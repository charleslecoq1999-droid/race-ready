
-- 1. pace_goals: add recorded_at + is_pr
ALTER TABLE public.pace_goals
  ADD COLUMN IF NOT EXISTS recorded_at date,
  ADD COLUMN IF NOT EXISTS is_pr boolean NOT NULL DEFAULT true;

-- 2. race_predictions cache
CREATE TABLE IF NOT EXISTS public.race_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_race_id uuid NOT NULL REFERENCES public.user_races(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  predicted_time interval NOT NULL,
  predicted_pace_seconds_per_km integer,
  based_on_distance text,
  based_on_time interval,
  confidence text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_race_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.race_predictions TO authenticated;
GRANT ALL ON public.race_predictions TO service_role;
ALTER TABLE public.race_predictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own predictions" ON public.race_predictions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_race_predictions_updated BEFORE UPDATE ON public.race_predictions
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- 3. race_alerts kind + dedupe key
DO $$ BEGIN
  CREATE TYPE public.race_alert_kind AS ENUM ('OPEN_SOON', 'RACE_WEEK', 'DEADLINE', 'OPEN_NOW', 'PRICE_DROP');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.race_alerts
  ADD COLUMN IF NOT EXISTS kind public.race_alert_kind,
  ADD COLUMN IF NOT EXISTS dedupe_key text,
  ADD COLUMN IF NOT EXISTS message text,
  ADD COLUMN IF NOT EXISTS triggered_at timestamptz;

ALTER TABLE public.race_alerts DROP CONSTRAINT IF EXISTS race_alerts_user_id_race_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS race_alerts_dedupe ON public.race_alerts(user_id, race_id, dedupe_key) WHERE dedupe_key IS NOT NULL;

-- 4. profiles: subscription tier + calendar token
DO $$ BEGIN
  CREATE TYPE public.subscription_tier AS ENUM ('free', 'pro');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS subscription_tier public.subscription_tier NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS calendar_token text;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_calendar_token_idx ON public.profiles(calendar_token) WHERE calendar_token IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_stripe_customer_idx ON public.profiles(stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;

-- 5. has_pro helper
CREATE OR REPLACE FUNCTION public.has_pro(_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id
      AND subscription_tier = 'pro'
      AND (subscription_expires_at IS NULL OR subscription_expires_at > now())
  );
$$;
