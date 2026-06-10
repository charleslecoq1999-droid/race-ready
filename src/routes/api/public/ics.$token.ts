import { createFileRoute } from "@tanstack/react-router";

function formatIcsDate(iso: string): string {
  // YYYY-MM-DD → YYYYMMDD (whole day)
  return iso.replace(/-/g, "");
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export const Route = createFileRoute("/api/public/ics/$token")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const token = params.token;
        if (!token || token.length < 16) {
          return new Response("Invalid token", { status: 400 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const { data: profile } = await supabaseAdmin
          .from("profiles")
          .select("id, user_id, first_name")
          .eq("calendar_token", token)
          .maybeSingle();

        if (!profile) {
          return new Response("Not found", { status: 404 });
        }

        const { data: races } = await supabaseAdmin
          .from("user_races")
          .select("id, priority, status, season_year, race:races(name, race_date, city, country, registration_opens_at)")
          .eq("user_id", profile.user_id)
          .in("status", ["TARGETED", "REGISTERED"]);

        const now = new Date();
        const dtstamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

        const lines: string[] = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//RacePlan//FR",
          "CALSCALE:GREGORIAN",
          "METHOD:PUBLISH",
          "X-WR-CALNAME:RacePlan — Mes courses",
          "X-WR-TIMEZONE:Europe/Paris",
        ];

        for (const ur of races ?? []) {
          const r = ur.race as any;
          if (!r?.race_date) continue;
          const startStr = formatIcsDate(r.race_date);
          // all-day VEVENT
          lines.push(
            "BEGIN:VEVENT",
            `UID:race-${ur.id}@raceplan`,
            `DTSTAMP:${dtstamp}`,
            `DTSTART;VALUE=DATE:${startStr}`,
            `SUMMARY:${escapeIcs(`[${ur.priority}] ${r.name}`)}`,
            r.city ? `LOCATION:${escapeIcs([r.city, r.country].filter(Boolean).join(", "))}` : "",
            `DESCRIPTION:${escapeIcs(`Course ${ur.priority} — statut ${ur.status}`)}`,
            "END:VEVENT",
          );
          if (r.registration_opens_at) {
            const openDate = new Date(r.registration_opens_at);
            const openStr = openDate.toISOString().slice(0, 10).replace(/-/g, "");
            lines.push(
              "BEGIN:VEVENT",
              `UID:open-${ur.id}@raceplan`,
              `DTSTAMP:${dtstamp}`,
              `DTSTART;VALUE=DATE:${openStr}`,
              `SUMMARY:${escapeIcs(`Ouverture inscriptions — ${r.name}`)}`,
              "END:VEVENT",
            );
          }
        }

        lines.push("END:VCALENDAR");
        const body = lines.filter(Boolean).join("\r\n");

        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Cache-Control": "private, max-age=300",
            "Content-Disposition": 'inline; filename="raceplan.ics"',
          },
        });
      },
    },
  },
});
