import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DISTANCE_METERS,
  parseTimeToSeconds,
  predictTime,
  pickBaseGoal,
} from "@/lib/pace-utils";

function secondsToInterval(sec: number): string {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export const upsertPaceRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      distance: z.string().min(1),
      current_pb: z.string().nullable().optional(),
      target_time: z.string().nullable().optional(),
      pb_race_name: z.string().nullable().optional(),
      pb_achieved_at: z.string().nullable().optional(),
      recorded_at: z.string().nullable().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: profile } = await context.supabase
      .from("profiles").select("id").eq("user_id", context.userId).maybeSingle();
    if (!profile) throw new Error("Profil introuvable");
    const { data: existing } = await context.supabase
      .from("pace_goals").select("id").eq("profile_id", profile.id).eq("distance", data.distance).maybeSingle();
    const payload = {
      ...data,
      profile_id: profile.id,
      recorded_at: data.recorded_at || new Date().toISOString().slice(0, 10),
      is_pr: true,
      ...(existing ? { id: existing.id } : {}),
    };
    const { data: row, error } = await context.supabase.from("pace_goals").upsert(payload).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const predictUserRace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { user_race_id: string }) =>
    z.object({ user_race_id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: ur, error } = await context.supabase
      .from("user_races")
      .select("id, race:races(distance_label, elevation_gain)")
      .eq("id", data.user_race_id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!ur || !ur.race) throw new Error("Course introuvable");
    const raceRel = ur.race as unknown as { distance_label: string | null; elevation_gain: number | null };
    const targetDist = raceRel.distance_label ?? "";
    const targetM = DISTANCE_METERS[targetDist];
    if (!targetM) return { ok: false, reason: "Distance non supportée" };

    const { data: profile } = await context.supabase
      .from("profiles").select("id").eq("user_id", context.userId).maybeSingle();
    if (!profile) throw new Error("Profil introuvable");
    const { data: goals } = await context.supabase
      .from("pace_goals").select("distance, current_pb").eq("profile_id", profile.id);
    const usable = (goals ?? []) as { distance: string; current_pb: string | null }[];
    const base = pickBaseGoal(usable, targetDist);
    if (!base || !base.current_pb) return { ok: false, reason: "Ajoutez d'abord un record personnel" };

    const baseSec = parseTimeToSeconds(base.current_pb);
    const baseM = DISTANCE_METERS[base.distance];
    if (!baseSec || !baseM) return { ok: false, reason: "Record invalide" };

    const predicted = predictTime({
      baseDistanceMeters: baseM,
      baseTimeSeconds: baseSec,
      targetDistanceMeters: targetM,
      elevationGain: raceRel.elevation_gain,
    });
    const paceSec = Math.round(predicted / (targetM / 1000));

    const { data: row } = await context.supabase.from("race_predictions").upsert({
      user_race_id: data.user_race_id,
      user_id: context.userId,
      predicted_time: secondsToInterval(predicted),
      predicted_pace_seconds_per_km: paceSec,
      based_on_distance: base.distance,
      based_on_time: base.current_pb,
      confidence: usable.length >= 2 ? "high" : "medium",
    }, { onConflict: "user_race_id" }).select().single();

    return { ok: true, prediction: row };
  });

export const listPredictions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("race_predictions").select("*").eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return data ?? [];
  });
