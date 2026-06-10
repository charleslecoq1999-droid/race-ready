import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/public/hooks/scan-alerts
 * Called by pg_cron hourly. Generates dedup'd alerts for users.
 * Auth: standard Supabase `apikey` header (anon key).
 */
export const Route = createFileRoute("/api/public/hooks/scan-alerts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apikey = request.headers.get("apikey") ?? request.headers.get("authorization")?.replace("Bearer ", "");
        const expected = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
        if (!apikey || !expected || apikey !== expected) {
          return new Response("Unauthorized", { status: 401 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const now = new Date();
        const in8d = new Date(now.getTime() + 8 * 86400000);
        const in7d = new Date(now.getTime() + 7 * 86400000);
        const in48h = new Date(now.getTime() + 48 * 3600 * 1000);

        const stats = { OPEN_SOON: 0, RACE_WEEK: 0, DEADLINE: 0 };

        // 1. OPEN_SOON: races whose registration opens in next 8 days, and a user has an alert + targeted it.
        const { data: openSoon } = await supabaseAdmin
          .from("races")
          .select("id, name, registration_opens_at")
          .not("registration_opens_at", "is", null)
          .gte("registration_opens_at", now.toISOString())
          .lte("registration_opens_at", in8d.toISOString());

        for (const race of openSoon ?? []) {
          // find users tracking this race (either user_race exists or alert exists)
          const { data: trackers } = await supabaseAdmin
            .from("user_races")
            .select("user_id")
            .eq("race_id", race.id);
          const userIds = new Set((trackers ?? []).map((t) => t.user_id));
          for (const userId of userIds) {
            const dedupe = `OPEN_SOON:${race.id}:${new Date(race.registration_opens_at!).toISOString().slice(0, 10)}`;
            const { error } = await supabaseAdmin.from("race_alerts").upsert(
              {
                user_id: userId,
                race_id: race.id,
                kind: "OPEN_SOON",
                dedupe_key: dedupe,
                is_active: true,
                triggered_at: now.toISOString(),
                message: `Les inscriptions de ${race.name} ouvrent bientôt.`,
              },
              { onConflict: "user_id,race_id,dedupe_key" },
            );
            if (!error) stats.OPEN_SOON++;
          }
        }

        // 2. RACE_WEEK: 7-8 days before race date, target = registered/targeted users
        const { data: raceWeek } = await supabaseAdmin
          .from("races")
          .select("id, name, race_date")
          .not("race_date", "is", null)
          .gte("race_date", in7d.toISOString().slice(0, 10))
          .lte("race_date", in8d.toISOString().slice(0, 10));

        for (const race of raceWeek ?? []) {
          const { data: ur } = await supabaseAdmin
            .from("user_races")
            .select("user_id")
            .eq("race_id", race.id)
            .in("status", ["TARGETED", "REGISTERED"]);
          for (const u of ur ?? []) {
            const dedupe = `RACE_WEEK:${race.id}:${race.race_date}`;
            const { error } = await supabaseAdmin.from("race_alerts").upsert(
              {
                user_id: u.user_id,
                race_id: race.id,
                kind: "RACE_WEEK",
                dedupe_key: dedupe,
                is_active: true,
                triggered_at: now.toISOString(),
                message: `Plus que 7 jours avant ${race.name} — phase d'affûtage.`,
              },
              { onConflict: "user_id,race_id,dedupe_key" },
            );
            if (!error) stats.RACE_WEEK++;
          }
        }

        // 3. DEADLINE: registration closing in next 48h, and the user has NOT registered.
        const { data: closingSoon } = await supabaseAdmin
          .from("races")
          .select("id, name, registration_closes_at")
          .not("registration_closes_at", "is", null)
          .gte("registration_closes_at", now.toISOString())
          .lte("registration_closes_at", in48h.toISOString());

        for (const race of closingSoon ?? []) {
          const { data: ur } = await supabaseAdmin
            .from("user_races")
            .select("user_id, status")
            .eq("race_id", race.id);
          for (const u of ur ?? []) {
            if (u.status === "REGISTERED") continue;
            const dedupe = `DEADLINE:${race.id}`;
            const { error } = await supabaseAdmin.from("race_alerts").upsert(
              {
                user_id: u.user_id,
                race_id: race.id,
                kind: "DEADLINE",
                dedupe_key: dedupe,
                is_active: true,
                triggered_at: now.toISOString(),
                message: `Inscriptions ${race.name} bientôt fermées (48h).`,
              },
              { onConflict: "user_id,race_id,dedupe_key" },
            );
            if (!error) stats.DEADLINE++;
          }
        }

        return Response.json({ ok: true, stats, scanned_at: now.toISOString() });
      },
    },
  },
});
