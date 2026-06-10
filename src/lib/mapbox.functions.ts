import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMapboxToken = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => ({ token: process.env.MAPBOX_PUBLIC_TOKEN ?? "" }));

export const geocode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { q: string }) => z.object({ q: z.string().min(2) }).parse(d))
  .handler(async ({ data }) => {
    const token = process.env.MAPBOX_PUBLIC_TOKEN;
    if (!token) return { features: [] as Array<{ id: string; place_name: string; center: [number, number]; country_code: string | null; place: string | null }> };
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(data.q)}.json?access_token=${token}&language=fr&limit=6&types=place,locality,address,poi`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Erreur Mapbox");
    const json = (await res.json()) as { features: Array<{ id: string; place_name: string; center: [number, number]; context?: Array<{ id: string; short_code?: string; text?: string }>; properties?: any; text?: string }> };
    const features = json.features.map((f) => {
      const ctxCountry = f.context?.find((c) => c.id.startsWith("country"));
      const ctxPlace = f.context?.find((c) => c.id.startsWith("place"));
      return {
        id: f.id,
        place_name: f.place_name,
        center: f.center,
        country_code: ctxCountry?.short_code?.toUpperCase() ?? null,
        place: ctxPlace?.text ?? f.text ?? null,
      };
    });
    return { features };
  });
