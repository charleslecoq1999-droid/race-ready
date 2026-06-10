import type { Database } from "@/integrations/supabase/types";

export type Race = Database["public"]["Tables"]["races"]["Row"];
export type UserRace = Database["public"]["Tables"]["user_races"]["Row"];
export type RaceAlert = Database["public"]["Tables"]["race_alerts"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type PaceGoal = Database["public"]["Tables"]["pace_goals"]["Row"];
export type Priority = "A" | "B" | "C";
export type RaceStatus = "TARGETED" | "REGISTERED" | "COMPLETED" | "CANCELLED" | "DNS" | "DNF";

export const DISTANCE_OPTIONS = [
  { value: "5km", label: "5 km", short: "5K", group: "running" },
  { value: "10km", label: "10 km", short: "10K", group: "running" },
  { value: "semi", label: "Semi-marathon", short: "Semi", group: "running" },
  { value: "marathon", label: "Marathon", short: "Marathon", group: "running" },
  { value: "tri_s", label: "Triathlon S", short: "Tri S", group: "triathlon" },
  { value: "tri_m", label: "Triathlon M", short: "Tri M", group: "triathlon" },
  { value: "tri_half", label: "Half / 70.3", short: "70.3", group: "triathlon" },
  { value: "tri_full", label: "Full Ironman", short: "Full", group: "triathlon" },
  { value: "duathlon", label: "Duathlon", short: "Du", group: "duathlon" },
] as const;

export const DISCIPLINES = [
  { value: "running", label: "Running", emoji: "🏃" },
  { value: "triathlon", label: "Triathlon", emoji: "🏊" },
  { value: "duathlon", label: "Duathlon", emoji: "🚴" },
  { value: "cycling", label: "Cyclisme", emoji: "🚴" },
] as const;

export const LEVELS = [
  { value: "beginner", label: "Débutant" },
  { value: "intermediate", label: "Intermédiaire" },
  { value: "competitive", label: "Compétiteur" },
  { value: "elite", label: "Élite amateur" },
] as const;

export const COUNTRY_FLAGS: Record<string, string> = {
  FR: "🇫🇷", ES: "🇪🇸", DK: "🇩🇰", DE: "🇩🇪", UK: "🇬🇧", GB: "🇬🇧", IT: "🇮🇹", BE: "🇧🇪", CH: "🇨🇭",
};

export function distanceLabel(value: string | null | undefined): string {
  if (!value) return "";
  return DISTANCE_OPTIONS.find((d) => d.value === value)?.label ?? value;
}

export function distanceShort(value: string | null | undefined): string {
  if (!value) return "";
  return DISTANCE_OPTIONS.find((d) => d.value === value)?.short ?? value;
}

export function formatRaceDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

export function relativeDate(iso: string | null | undefined): string {
  const d = daysUntil(iso);
  if (d === null) return "";
  if (d < 0) return `Il y a ${Math.abs(d)} j`;
  if (d === 0) return "Aujourd'hui";
  if (d === 1) return "Demain";
  if (d < 30) return `Dans ${d} jours`;
  const months = Math.round(d / 30);
  return `Dans ${months} mois`;
}

/** Postgres `interval` returned as HH:MM:SS string. */
export function formatInterval(value: string | null | undefined): string {
  if (!value) return "—";
  // value is like "01:28:45" or "00:34:12"
  const m = value.match(/^(\d{1,2}):(\d{2}):(\d{2})/);
  if (!m) return value;
  const h = parseInt(m[1], 10);
  if (h > 0) return `${h}:${m[2]}:${m[3]}`;
  return `${m[2]}:${m[3]}`;
}

export function priorityColorClass(p: Priority): string {
  if (p === "A") return "bg-race-a/15 text-race-a border-race-a/40";
  if (p === "B") return "bg-race-b/15 text-race-b border-race-b/40";
  return "bg-race-c/15 text-race-c border-race-c/40";
}

export function priorityDotClass(p: Priority): string {
  if (p === "A") return "bg-race-a";
  if (p === "B") return "bg-race-b";
  return "bg-race-c";
}

export function statusLabel(s: RaceStatus): string {
  return {
    TARGETED: "Ciblée",
    REGISTERED: "Inscrit",
    COMPLETED: "Terminée",
    CANCELLED: "Annulée",
    DNS: "DNS",
    DNF: "DNF",
  }[s];
}

export function statusColorClass(s: RaceStatus): string {
  return {
    TARGETED: "bg-info/15 text-info border-info/40",
    REGISTERED: "bg-primary/15 text-primary border-primary/40",
    COMPLETED: "bg-purple/15 text-purple border-purple/40",
    CANCELLED: "bg-text-muted/20 text-text-muted border-text-muted/40",
    DNS: "bg-destructive/15 text-destructive border-destructive/40",
    DNF: "bg-destructive/15 text-destructive border-destructive/40",
  }[s];
}

export function distanceBadgeClass(value: string | null | undefined): string {
  const map: Record<string, string> = {
    "5km": "bg-primary/15 text-primary border-primary/30",
    "10km": "bg-info/15 text-info border-info/30",
    semi: "bg-purple/15 text-purple border-purple/30",
    marathon: "bg-warning/15 text-warning border-warning/30",
    tri_s: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    tri_m: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    tri_half: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    tri_full: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    duathlon: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  };
  return map[value ?? ""] ?? "bg-elevated text-text-secondary border-border";
}

export function flag(countryCode: string | null | undefined): string {
  if (!countryCode) return "";
  return COUNTRY_FLAGS[countryCode.toUpperCase()] ?? "🌍";
}

export function profileCompletion(p: Profile | null | undefined): number {
  if (!p) return 0;
  const fields: Array<unknown> = [
    p.first_name, p.last_name, p.birth_date, p.city, p.postal_code,
    p.ffa_licence || p.fftri_licence,
    p.disciplines && p.disciplines.length > 0,
    p.preferred_distances && p.preferred_distances.length > 0,
    p.emergency_contact_name && p.emergency_contact_phone,
    p.medical_cert_url,
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}
