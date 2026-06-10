import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: profile, error } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    let paceGoals: any[] = [];
    if (profile) {
      const { data: pg } = await context.supabase.from("pace_goals").select("*").eq("profile_id", profile.id);
      paceGoals = pg ?? [];
    }
    return { profile, paceGoals };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      first_name: z.string().nullable().optional(),
      last_name: z.string().nullable().optional(),
      birth_date: z.string().nullable().optional(),
      city: z.string().nullable().optional(),
      postal_code: z.string().nullable().optional(),
      country: z.string().nullable().optional(),
      club: z.string().nullable().optional(),
      ffa_licence: z.string().nullable().optional(),
      fftri_licence: z.string().nullable().optional(),
      level: z.string().nullable().optional(),
      disciplines: z.array(z.string()).optional(),
      preferred_distances: z.array(z.string()).optional(),
      emergency_contact_name: z.string().nullable().optional(),
      emergency_contact_phone: z.string().nullable().optional(),
      bio: z.string().nullable().optional(),
      medical_cert_url: z.string().nullable().optional(),
      medical_cert_expires_at: z.string().nullable().optional(),
      is_profile_complete: z.boolean().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("profiles")
      .upsert({ ...data, user_id: context.userId }, { onConflict: "user_id" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const upsertPaceGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      distance: z.string().min(1),
      current_pb: z.string().nullable().optional(),
      target_time: z.string().nullable().optional(),
      pb_race_name: z.string().nullable().optional(),
      pb_achieved_at: z.string().nullable().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!profile) throw new Error("Profil introuvable");
    const { data: existing } = await context.supabase
      .from("pace_goals")
      .select("id")
      .eq("profile_id", profile.id)
      .eq("distance", data.distance)
      .maybeSingle();
    const payload = { ...data, profile_id: profile.id, ...(existing ? { id: existing.id } : {}) };
    const { data: row, error } = await context.supabase.from("pace_goals").upsert(payload).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const createSignedMedicalCertUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { filename: string }) => z.object({ filename: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const safe = data.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${context.userId}/${Date.now()}-${safe}`;
    const { data: signed, error } = await context.supabase.storage
      .from("medical-certs")
      .createSignedUploadUrl(path);
    if (error) throw new Error(error.message);
    return { path, token: signed.token, signedUrl: signed.signedUrl };
  });

export const getMedicalCertViewUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { path: string }) => z.object({ path: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: signed, error } = await context.supabase.storage
      .from("medical-certs")
      .createSignedUrl(data.path, 60 * 10);
    if (error) throw new Error(error.message);
    return signed.signedUrl;
  });
