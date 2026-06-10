
-- Storage policies for medical-certs (private bucket, user-scoped by folder)
CREATE POLICY "Users read own medical certs"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'medical-certs' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users upload own medical certs"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'medical-certs' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users update own medical certs"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'medical-certs' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'medical-certs' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users delete own medical certs"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'medical-certs' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Wallet support
ALTER TABLE public.user_races
  ADD COLUMN IF NOT EXISTS entry_fee_cents integer,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS registration_url text;

-- Alert dismissal
ALTER TABLE public.race_alerts
  ADD COLUMN IF NOT EXISTS dismissed_at timestamptz;
