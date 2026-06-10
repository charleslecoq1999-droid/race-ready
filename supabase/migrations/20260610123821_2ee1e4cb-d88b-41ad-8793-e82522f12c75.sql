
-- =============================================================================
-- ENUMS
-- =============================================================================
CREATE TYPE public.race_priority AS ENUM ('A', 'B', 'C');
CREATE TYPE public.race_status AS ENUM ('TARGETED','REGISTERED','COMPLETED','CANCELLED','DNS','DNF');

-- =============================================================================
-- SHARED TRIGGER FUNCTION
-- =============================================================================
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- profiles
-- =============================================================================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  first_name text,
  last_name text,
  birth_date date,
  address text,
  city text,
  postal_code text,
  country text DEFAULT 'FR',
  ffa_licence text,
  fftri_licence text,
  disciplines text[] NOT NULL DEFAULT '{}',
  preferred_distances text[] NOT NULL DEFAULT '{}',
  bio text,
  avatar_url text,
  emergency_contact_name text,
  emergency_contact_phone text,
  medical_cert_url text,
  medical_cert_expires_at date,
  is_profile_complete boolean NOT NULL DEFAULT false,
  level text,
  club text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own profile" ON public.profiles FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Auto-create a profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name'
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- pace_goals
-- =============================================================================
CREATE TABLE public.pace_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  distance text NOT NULL,
  target_time interval,
  current_pb interval,
  pb_achieved_at date,
  pb_race_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (profile_id, distance)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pace_goals TO authenticated;
GRANT ALL ON public.pace_goals TO service_role;
ALTER TABLE public.pace_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own pace goals" ON public.pace_goals FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = pace_goals.profile_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = pace_goals.profile_id AND p.user_id = auth.uid()));
CREATE TRIGGER trg_pace_goals_updated BEFORE UPDATE ON public.pace_goals FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =============================================================================
-- races (public catalogue)
-- =============================================================================
CREATE TABLE public.races (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE,
  edition_year integer,
  race_date date,
  race_date_end date,
  city text,
  region text,
  country text DEFAULT 'France',
  country_code text DEFAULT 'FR',
  distance_label text NOT NULL,
  race_type text NOT NULL,
  description text,
  registration_url text,
  official_website text,
  registration_opens_at timestamptz,
  registration_closes_at timestamptz,
  max_participants integer,
  is_sold_out boolean NOT NULL DEFAULT false,
  has_waitlist boolean NOT NULL DEFAULT false,
  waitlist_url text,
  elevation_gain integer,
  is_fast_course boolean NOT NULL DEFAULT false,
  is_pb_course boolean NOT NULL DEFAULT false,
  label text,
  cover_image_url text,
  course_map_url text,
  latitude double precision,
  longitude double precision,
  men_course_record interval,
  women_course_record interval,
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.races TO anon, authenticated;
GRANT ALL ON public.races TO service_role;
ALTER TABLE public.races ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Races are public" ON public.races FOR SELECT TO anon, authenticated USING (true);
CREATE TRIGGER trg_races_updated BEFORE UPDATE ON public.races FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE INDEX idx_races_date ON public.races(race_date);
CREATE INDEX idx_races_type ON public.races(race_type);
CREATE INDEX idx_races_distance ON public.races(distance_label);
CREATE INDEX idx_races_country ON public.races(country_code);

-- =============================================================================
-- race_alerts
-- =============================================================================
CREATE TABLE public.race_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  race_id uuid REFERENCES public.races(id) ON DELETE CASCADE NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  notify_at_open boolean NOT NULL DEFAULT true,
  notify_7_days boolean NOT NULL DEFAULT false,
  notify_1_day boolean NOT NULL DEFAULT true,
  notified_at_open boolean NOT NULL DEFAULT false,
  notified_7_days boolean NOT NULL DEFAULT false,
  notified_1_day boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, race_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.race_alerts TO authenticated;
GRANT ALL ON public.race_alerts TO service_role;
ALTER TABLE public.race_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own alerts" ON public.race_alerts FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_race_alerts_updated BEFORE UPDATE ON public.race_alerts FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =============================================================================
-- user_races
-- =============================================================================
CREATE TABLE public.user_races (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  race_id uuid REFERENCES public.races(id) ON DELETE CASCADE NOT NULL,
  season_year integer NOT NULL DEFAULT EXTRACT(YEAR FROM now()),
  priority public.race_priority NOT NULL DEFAULT 'B',
  status public.race_status NOT NULL DEFAULT 'TARGETED',
  goal_time interval,
  finish_time interval,
  bib_number text,
  bib_pdf_url text,
  category text,
  category_rank integer,
  overall_rank integer,
  notes text,
  rating integer CHECK (rating BETWEEN 1 AND 5),
  review text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, race_id, season_year)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_races TO authenticated;
GRANT ALL ON public.user_races TO service_role;
ALTER TABLE public.user_races ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own user_races" ON public.user_races FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_user_races_updated BEFORE UPDATE ON public.user_races FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE INDEX idx_user_races_user ON public.user_races(user_id, season_year);

-- =============================================================================
-- seasons
-- =============================================================================
CREATE TABLE public.seasons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  name text,
  main_goal text,
  main_goal_race_id uuid REFERENCES public.races(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, year)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seasons TO authenticated;
GRANT ALL ON public.seasons TO service_role;
ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own seasons" ON public.seasons FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_seasons_updated BEFORE UPDATE ON public.seasons FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =============================================================================
-- waitlist (public form, service-role read)
-- =============================================================================
CREATE TABLE public.waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  first_name text,
  discipline text,
  level text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.waitlist TO anon, authenticated;
GRANT ALL ON public.waitlist TO service_role;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can join waitlist" ON public.waitlist FOR INSERT TO anon, authenticated WITH CHECK (true);

-- =============================================================================
-- SEED RACES
-- =============================================================================
INSERT INTO public.races (name, city, region, country, country_code, distance_label, race_type, race_date, registration_opens_at, max_participants, is_sold_out, has_waitlist, is_fast_course, is_pb_course, label, latitude, longitude, elevation_gain, tags, men_course_record, women_course_record) VALUES
('Semi-marathon de Copenhague','Copenhague',NULL,'Danemark','DK','semi','running','2026-09-20','2026-01-15 10:00:00+00',30000,false,false,true,true,'WA Gold / SuperHalfs',55.6761,12.5683,45,ARRAY['city','flat','fast'],'00:58:01'::interval,'01:05:11'::interval),
('World Athletics Road Running Championships — 5km','Copenhague',NULL,'Danemark','DK','5km','running','2026-09-19',NULL,NULL,false,false,true,false,'World Athletics Championships',55.6761,12.5683,NULL,ARRAY['city','flat','fast','world_champs'],NULL,NULL),
('Semi-marathon de Marcq-en-Baroeul','Marcq-en-Baroeul','Hauts-de-France','France','FR','semi','running','2026-09-20','2026-04-01 20:00:00+00',7000,false,false,true,true,'FFA Or',50.6724,3.0778,30,ARRAY['city','flat','fast','north'],NULL,NULL),
('Semi-marathon de Lille','Lille','Hauts-de-France','France','FR','semi','running','2026-10-25','2026-07-01 20:00:00+00',10000,false,false,true,true,'FFA Or',50.6292,3.0573,40,ARRAY['city','flat','fast','north','iconic'],NULL,NULL),
('10 km de Lille','Lille','Hauts-de-France','France','FR','10km','running','2026-10-25','2026-07-01 20:00:00+00',NULL,false,false,true,true,'FFA Or',50.6292,3.0573,30,ARRAY['city','flat','fast','north','europe_record_course'],NULL,NULL),
('5 km de Lille','Lille','Hauts-de-France','France','FR','5km','running','2026-10-25',NULL,NULL,false,false,true,false,'FFA Or',50.6292,3.0573,NULL,ARRAY['city','flat','fast','north'],NULL,NULL),
('Valencia Half Marathon Trinidad Alfonso','Valence',NULL,'Espagne','ES','semi','running','2026-10-25',NULL,25000,true,true,true,true,'WA Gold / SuperHalfs',39.4699,-0.3763,20,ARRAY['city','flat','fast','world_record_course','iconic'],'00:57:30'::interval,'01:02:52'::interval),
('Semi-marathon de Boulogne-Billancourt','Boulogne-Billancourt','Île-de-France','France','FR','semi','running','2026-11-15','2026-09-01 10:00:00+00',13000,false,false,true,true,'FFA Or',48.8352,2.2396,124,ARRAY['city','flat','fast','paris','iconic'],NULL,NULL),
('Marathon de Lille','Lille','Hauts-de-France','France','FR','marathon','running','2026-10-25','2026-07-08 20:00:00+00',18000,false,false,false,false,'FFA Or',50.6292,3.0573,NULL,ARRAY['city','iconic','comeback'],NULL,NULL),
('Semi-marathon de Paris','Paris','Île-de-France','France','FR','semi','running','2027-03-07',NULL,48000,false,false,true,false,'FFA Platine',48.8566,2.3522,80,ARRAY['city','iconic','flat'],NULL,NULL),
('Marathon de Paris','Paris','Île-de-France','France','FR','marathon','running','2027-04-11',NULL,50000,false,false,false,false,'WA Gold',48.8566,2.3522,NULL,ARRAY['city','iconic','flat'],NULL,NULL),
('IRONMAN 70.3 Vichy','Vichy','Auvergne-Rhône-Alpes','France','FR','tri_half','triathlon','2026-08-30',NULL,2500,false,false,false,false,'IRONMAN',46.1232,3.4267,NULL,ARRAY['triathlon','lake','iconic','challenging'],NULL,NULL),
('IRONMAN 70.3 Nice','Nice','Provence-Alpes-Côte d''Azur','France','FR','tri_half','triathlon','2026-06-14',NULL,3000,false,false,false,false,'IRONMAN',43.7102,7.2620,NULL,ARRAY['triathlon','coastal','challenging'],NULL,NULL),
('Challenge Vichy','Vichy','Auvergne-Rhône-Alpes','France','FR','tri_full','triathlon','2026-08-23',NULL,NULL,false,false,false,false,'Challenge',46.1232,3.4267,NULL,ARRAY['triathlon','lake','iconic'],NULL,NULL),
('10 km de Nice — Promenade des Anglais','Nice','PACA','France','FR','10km','running','2027-02-28',NULL,NULL,false,false,true,true,NULL,43.7102,7.2620,15,ARRAY['coastal','flat','fast','winter'],NULL,NULL),
('Schneider Electric Marathon de Paris','Paris',NULL,'France','FR','marathon','running','2027-04-11',NULL,NULL,false,false,false,false,'WA Gold',48.8566,2.3522,NULL,ARRAY['city','iconic'],NULL,NULL),
('Semi-marathon de Lyon','Lyon','Auvergne-Rhône-Alpes','France','FR','semi','running','2026-10-11',NULL,NULL,false,false,false,false,'FFA Or',45.7640,4.8357,95,ARRAY['city'],NULL,NULL),
('Corrida de Langueux — 10km','Langueux','Bretagne','France','FR','10km','running','2026-06-28',NULL,NULL,false,false,true,false,'WA Bronze',48.4917,-2.6773,NULL,ARRAY['fast','bretagne'],NULL,NULL),
('Duathlon de Vichy','Vichy',NULL,'France','FR','duathlon','duathlon','2026-08-22',NULL,NULL,false,false,false,false,NULL,46.1232,3.4267,NULL,ARRAY['duathlon','lake'],NULL,NULL),
('IRONMAN France Nice','Nice',NULL,'France','FR','tri_full','triathlon','2026-06-21',NULL,NULL,false,false,false,false,'IRONMAN',43.7102,7.2620,NULL,ARRAY['triathlon','coastal','full','iconic'],NULL,NULL);
