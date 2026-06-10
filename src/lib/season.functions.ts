import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listSeasons = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("seasons")
      .select("*")
      .order("year", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getSeasonDetail = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { year: number }) => z.object({ year: z.number().int() }).parse(d))
  .handler(async ({ data, context }) => {
    const [{ data: season }, { data: races }] = await Promise.all([
      context.supabase.from("seasons").select("*").eq("year", data.year).maybeSingle(),
      context.supabase
        .from("user_races")
        .select("*, race:races(*)")
        .eq("season_year", data.year),
    ]);
    return { season, races: races ?? [] };
  });

export const upsertSeason = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      year: z.number().int().min(2020).max(2100),
      name: z.string().nullable().optional(),
      main_goal: z.string().nullable().optional(),
      main_goal_race_id: z.string().uuid().nullable().optional(),
      notes: z.string().nullable().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("seasons")
      .upsert({ ...data, user_id: context.userId }, { onConflict: "user_id,year" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });
