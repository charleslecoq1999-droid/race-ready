import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const upsertRaceSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, "Nom requis"),
  distance_label: z.string().min(1, "Distance requise"),
  race_type: z.string().min(1).default("running"),
  race_date: z.string().min(1, "Date requise"),
  city: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  country_code: z.string().length(2).nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  elevation_gain: z.number().int().nullable().optional(),
  registration_url: z.string().url().nullable().optional().or(z.literal("")),
  official_website: z.string().url().nullable().optional().or(z.literal("")),
});

const userRaceSchema = z.object({
  id: z.string().uuid().optional(),
  race_id: z.string().uuid(),
  priority: z.enum(["A", "B", "C"]).default("B"),
  status: z.enum(["TARGETED", "REGISTERED", "COMPLETED", "CANCELLED", "DNS", "DNF"]).default("TARGETED"),
  season_year: z.number().int().min(2020).max(2100),
  goal_time: z.string().nullable().optional(),
  finish_time: z.string().nullable().optional(),
  bib_number: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  entry_fee_cents: z.number().int().nonnegative().nullable().optional(),
  paid_at: z.string().nullable().optional(),
});

export const listMyRaces = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_races")
      .select("*, race:races(*)")
      .order("season_year", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getMyRace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("user_races")
      .select("*, race:races(*)")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });

export const upsertRace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => upsertRaceSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("races")
      .upsert({ ...data, registration_url: data.registration_url || null, official_website: data.official_website || null })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const saveUserRace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => userRaceSchema.parse(d))
  .handler(async ({ data, context }) => {
    // Enforce free-tier race cap
    if (!data.id) {
      const [{ data: proResult }, { count }] = await Promise.all([
        context.supabase.rpc("has_pro", { _user_id: context.userId }),
        context.supabase.from("user_races").select("id", { count: "exact", head: true }).eq("user_id", context.userId),
      ]);
      const isPro = proResult === true;
      const FREE_LIMIT = 3;
      if (!isPro && (count ?? 0) >= FREE_LIMIT) {
        throw new Error(`Limite gratuite atteinte (${FREE_LIMIT} courses). Passez à Pro pour l'illimité.`);
      }
    }
    const payload = { ...data, user_id: context.userId };
    const { data: row, error } = await context.supabase
      .from("user_races")
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteUserRace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("user_races").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const searchRaces = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { q?: string }) => z.object({ q: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    let q = context.supabase.from("races").select("*").order("race_date", { ascending: true }).limit(30);
    if (data.q && data.q.trim()) q = q.ilike("name", `%${data.q.trim()}%`);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });
