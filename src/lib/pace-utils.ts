// Pure helpers for pace + predictions (client-safe).

export const DISTANCE_METERS: Record<string, number> = {
  "5km": 5000,
  "10km": 10000,
  semi: 21097.5,
  marathon: 42195,
  tri_s: 5000, // tri run leg ~5k
  tri_m: 10000,
  tri_half: 21097.5,
  tri_full: 42195,
};

const RIEGEL_EXPONENT = 1.06;

/** Parse "hh:mm:ss" or "mm:ss" or PostgreSQL interval-ish to seconds. */
export function parseTimeToSeconds(value: string | null | undefined): number | null {
  if (!value) return null;
  const v = String(value).trim();
  const parts = v.split(":").map((s) => parseInt(s, 10));
  if (parts.some(isNaN)) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}

export function formatSeconds(sec: number | null | undefined): string {
  if (sec == null || !isFinite(sec)) return "—";
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function formatPace(secPerKm: number | null | undefined): string {
  if (secPerKm == null || !isFinite(secPerKm)) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")}/km`;
}

/**
 * Predict target time using Riegel formula with elevation penalty.
 *   T2 = T1 * (D2/D1)^1.06 * (1 + 0.005 * elevation_per_100m)
 */
export function predictTime(opts: {
  baseDistanceMeters: number;
  baseTimeSeconds: number;
  targetDistanceMeters: number;
  elevationGain?: number | null;
}): number {
  const { baseDistanceMeters, baseTimeSeconds, targetDistanceMeters, elevationGain } = opts;
  const ratio = targetDistanceMeters / baseDistanceMeters;
  let t = baseTimeSeconds * Math.pow(ratio, RIEGEL_EXPONENT);
  if (elevationGain && elevationGain > 0) {
    t *= 1 + 0.005 * (elevationGain / 100);
  }
  return t;
}

export function distanceMeters(distanceLabel: string | null | undefined): number | null {
  if (!distanceLabel) return null;
  return DISTANCE_METERS[distanceLabel] ?? null;
}

/** Pick the PR closest to the target distance. */
export function pickBaseGoal<T extends { distance: string; current_pb: string | null }>(
  goals: T[],
  targetDistance: string,
): T | null {
  const target = DISTANCE_METERS[targetDistance];
  if (!target) return null;
  const usable = goals
    .filter((g) => g.current_pb && DISTANCE_METERS[g.distance])
    .map((g) => ({ g, diff: Math.abs(Math.log(DISTANCE_METERS[g.distance] / target)) }));
  if (usable.length === 0) return null;
  usable.sort((a, b) => a.diff - b.diff);
  return usable[0].g;
}

// Training phase coach
export type Phase = "BASE" | "BUILD" | "PEAK" | "TAPER" | "RACE_WEEK" | "RECOVERY";

const PHASE_LABEL: Record<Phase, string> = {
  BASE: "Phase de base",
  BUILD: "Phase de développement",
  PEAK: "Phase d'intensité",
  TAPER: "Affûtage",
  RACE_WEEK: "Semaine de course",
  RECOVERY: "Récupération",
};

const PHASE_HINT: Record<Phase, string> = {
  BASE: "Construisez votre volume — sorties longues, allure facile.",
  BUILD: "Ajoutez de la qualité : seuils, côtes, allure spécifique.",
  PEAK: "Volume maximal et séances spécifiques course.",
  TAPER: "Réduisez le volume, gardez l'intensité. Soignez le sommeil.",
  RACE_WEEK: "Repos, hydratation, glucides. Pas de nouvelle séance dure.",
  RECOVERY: "Récupération active, mobilité, retour progressif.",
};

export function computePhase(opts: {
  raceDate: string | Date;
  raceDistance?: string | null;
}): { phase: Phase; label: string; hint: string; daysUntil: number } {
  const date = new Date(opts.raceDate);
  const days = Math.ceil((date.getTime() - Date.now()) / 86400000);
  const dist = opts.raceDistance ?? "";
  const long = dist === "marathon" || dist === "tri_full" || dist === "tri_half";
  const taperLen = dist === "marathon" || dist === "tri_full" ? 21 : long ? 14 : 10;

  let phase: Phase;
  if (days < -7) phase = "BASE";
  else if (days < 0) phase = "RECOVERY";
  else if (days <= 7) phase = "RACE_WEEK";
  else if (days <= taperLen) phase = "TAPER";
  else if (days <= taperLen + 21) phase = "PEAK";
  else if (days <= taperLen + 56) phase = "BUILD";
  else phase = "BASE";

  return { phase, label: PHASE_LABEL[phase], hint: PHASE_HINT[phase], daysUntil: days };
}
