
SELECT cron.schedule(
  'raceplan-scan-alerts',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://project--cae76e31-2813-40ae-8760-f75b36e8718b.lovable.app/api/public/hooks/scan-alerts',
    headers := '{"Content-Type": "application/json", "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrbHF0Z2Jta2Z5bnB0a2FsbWRjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwODc0ODUsImV4cCI6MjA5NjY2MzQ4NX0.Ojgmrz8BuKkvm4G6KvUmX4wKsn3ZbZmKl6funj0BDE0"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);
