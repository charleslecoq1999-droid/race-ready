import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listMyRaces } from "@/lib/races.functions";
import { PageSkeleton } from "@/components/skeletons";
import { DistanceBadge, PriorityBadge, StatusBadge, CountryFlag } from "@/components/badges";
import { formatRaceDate, daysUntil } from "@/lib/race-utils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const racesQO = queryOptions({ queryKey: ["my-races"], queryFn: () => listMyRaces() });

export const Route = createFileRoute("/_authenticated/season")({
  component: () => <Suspense fallback={<PageSkeleton />}><SeasonPage /></Suspense>,
  errorComponent: ({ error }) => <div className="card-elev p-4 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div>Introuvable</div>,
});

const MONTHS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

function SeasonPage() {
  const { data } = useSuspenseQuery(racesQO);
  const year = new Date().getFullYear();
  const seasonRaces = data
    .filter((r) => r.race?.race_date && new Date(r.race.race_date).getFullYear() === year)
    .sort((a, b) => +new Date(a.race!.race_date!) - +new Date(b.race!.race_date!));

  const byMonth = new Map<number, typeof seasonRaces>();
  for (const r of seasonRaces) {
    const m = new Date(r.race!.race_date!).getMonth();
    if (!byMonth.has(m)) byMonth.set(m, []);
    byMonth.get(m)!.push(r);
  }

  const aCount = seasonRaces.filter((r) => r.priority === "A").length;
  const bCount = seasonRaces.filter((r) => r.priority === "B").length;
  const cCount = seasonRaces.filter((r) => r.priority === "C").length;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="label-eyebrow text-text-secondary">Saison {year}</p>
          <h1 className="font-display text-3xl font-extrabold">Ma saison</h1>
        </div>
        <Link to="/races"><Button size="sm" className="gap-1.5"><Plus className="h-4 w-4" />Course</Button></Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Courses A" value={aCount} color="bg-race-a" />
        <Stat label="Courses B" value={bCount} color="bg-race-b" />
        <Stat label="Courses C" value={cCount} color="bg-race-c" />
      </div>

      {seasonRaces.length === 0 ? (
        <div className="card-elev p-10 text-center">
          <p className="font-semibold">Saison vide pour {year}</p>
          <p className="mt-1 text-sm text-text-secondary">Planifiez vos premières courses pour visualiser votre année.</p>
          <Link to="/races" className="mt-4 inline-block"><Button>Commencer</Button></Link>
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(byMonth.entries()).map(([m, list]) => (
            <section key={m}>
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
                <span>{MONTHS[m]}</span>
                <span className="font-mono text-xs text-text-muted">{list.length}</span>
              </h2>
              <ol className="relative space-y-3 border-l border-border pl-5">
                {list.map((r) => {
                  const d = daysUntil(r.race!.race_date!);
                  const taper = d !== null && d >= 0 && d <= 14 && r.priority === "A";
                  return (
                    <li key={r.id} className="relative">
                      <span className={"absolute -left-[26px] top-2 h-3 w-3 rounded-full ring-4 ring-background " + (r.priority === "A" ? "bg-race-a" : r.priority === "B" ? "bg-race-b" : "bg-race-c")} />
                      <div className="card-elev p-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <DistanceBadge distance={r.race!.distance_label} />
                          <PriorityBadge priority={r.priority} />
                          <StatusBadge status={r.status} />
                          {taper && <span className="rounded-md border border-warning/40 bg-warning/10 px-1.5 py-0.5 text-[10px] font-bold text-warning">AFFÛTAGE</span>}
                        </div>
                        <h3 className="mt-2 font-bold">{r.race!.name}</h3>
                        <p className="mt-1 font-mono text-xs text-text-secondary">
                          {formatRaceDate(r.race!.race_date)} {r.race!.city && <>· {r.race!.city} <CountryFlag code={r.race!.country_code} /></>}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="card-elev p-4">
      <span className={"mb-2 inline-block h-2 w-8 rounded-full " + color} />
      <p className="font-mono text-2xl font-bold">{value}</p>
      <p className="label-eyebrow text-text-muted">{label}</p>
    </div>
  );
}
