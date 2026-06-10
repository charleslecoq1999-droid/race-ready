import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listAlerts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("race_alerts")
      .select("*, race:races(*)")
      .is("dismissed_at", null)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      race_id: z.string().uuid(),
      notify_at_open: z.boolean().default(true),
      notify_7_days: z.boolean().default(true),
      notify_1_day: z.boolean().default(true),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("race_alerts")
      .upsert(
        { ...data, user_id: context.userId, is_active: true, dismissed_at: null, dedupe_key: "manual", kind: null },
        { onConflict: "user_id,race_id,dedupe_key" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const dismissAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("race_alerts")
      .update({ dismissed_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
