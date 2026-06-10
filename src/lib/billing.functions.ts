import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const FREE_RACE_LIMIT = 3;

export const getBillingStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: sub }, { count: raceCount }] = await Promise.all([
      context.supabase
        .from("subscriptions")
        .select("status, price_id, current_period_end, cancel_at_period_end, stripe_customer_id")
        .eq("user_id", context.userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      context.supabase
        .from("user_races")
        .select("id", { count: "exact", head: true })
        .eq("user_id", context.userId),
    ]);

    const now = Date.now();
    const periodEndMs = sub?.current_period_end ? new Date(sub.current_period_end).getTime() : null;
    const isActive = !!sub && (
      (["active", "trialing", "past_due"].includes(sub.status as string) && (!periodEndMs || periodEndMs > now)) ||
      (sub.status === "canceled" && periodEndMs && periodEndMs > now)
    );

    return {
      isPro: isActive,
      status: sub?.status ?? null,
      priceId: sub?.price_id ?? null,
      expiresAt: sub?.current_period_end ?? null,
      cancelAtPeriodEnd: sub?.cancel_at_period_end ?? false,
      hasStripeCustomer: !!sub?.stripe_customer_id,
      raceCount: raceCount ?? 0,
      raceLimit: isActive ? null : FREE_RACE_LIMIT,
    };
  });
