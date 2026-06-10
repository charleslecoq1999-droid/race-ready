import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function randomToken() {
  // 32 random hex chars
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const getMyCalendarToken = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: profile } = await context.supabase
      .from("profiles").select("id, calendar_token").eq("user_id", context.userId).maybeSingle();
    if (!profile) throw new Error("Profil introuvable");
    if (profile.calendar_token) return { token: profile.calendar_token };
    const token = randomToken();
    const { error } = await context.supabase
      .from("profiles").update({ calendar_token: token }).eq("id", profile.id);
    if (error) throw new Error(error.message);
    return { token };
  });

export const rotateCalendarToken = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const token = randomToken();
    const { error } = await context.supabase
      .from("profiles").update({ calendar_token: token }).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { token };
  });
