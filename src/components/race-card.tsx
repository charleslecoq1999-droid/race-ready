import { CalendarDays, MapPin, Mountain } from "lucide-react";
import { DistanceBadge, PriorityBadge, StatusBadge, CountryFlag } from "./badges";
import { formatRaceDate, relativeDate, type Priority, type RaceStatus } from "@/lib/race-utils";

export interface RaceCardData {
  id: string;
  priority: Priority;
  status: RaceStatus;
  race: {
    id: string;
    name: string;
    distance_label: string;
    race_date: string | null;
    city: string | null;
    country_code: string | null;
    elevation_gain: number | null;
  } | null;
}

export function RaceCard({ row, onClick }: { row: RaceCardData; onClick?: () => void }) {
  if (!row.race) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="card-elev card-hover block w-full p-4 text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <DistanceBadge distance={row.race.distance_label} />
            <PriorityBadge priority={row.priority} />
            <StatusBadge status={row.status} />
          </div>
          <h3 className="truncate text-base font-bold">{row.race.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              <span className="font-mono">{formatRaceDate(row.race.race_date)}</span>
            </span>
            {row.race.city && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {row.race.city}
                <CountryFlag code={row.race.country_code} className="ml-1" />
              </span>
            )}
            {row.race.elevation_gain ? (
              <span className="inline-flex items-center gap-1">
                <Mountain className="h-3.5 w-3.5" />
                <span className="font-mono">{row.race.elevation_gain} m D+</span>
              </span>
            ) : null}
          </div>
        </div>
        <div className="shrink-0 text-right text-xs font-medium text-text-secondary">
          {relativeDate(row.race.race_date)}
        </div>
      </div>
    </button>
  );
}
