import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Suspense } from "react";
import { listMyRaces } from "@/lib/races.functions";
import { listAlerts, dismissAlert } from "@/lib/alerts.functions";
import { getMyProfile } from "@/lib/profile.functions";
import { getBillingStatus } from "@/lib/billing.functions";
import { RaceCard, type RaceCardData } from "@/components/race-card";
import { PageSkeleton } from "@/components/skeletons";
import { CountryFlag } from "@/components/badges";
import { ProBadge } from "@/components/pro-badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Plus, Bell, Trophy, Target, Activity } from "lucide-react";
import { daysUntil, formatRaceDate, profileCompletion } from "@/lib/race-utils";
import { computePhase } from "@/lib/pace-utils";
import { toast } from "sonner";

const racesQO = queryOptions({ queryKey: ["my-races"], queryFn: () => listMyRaces() });
const alertsQO = queryOptions({ queryKey: ["alerts"], queryFn: () => listAlerts() });
const profileQO = queryOptions({ queryKey: ["profile"], queryFn: () => getMyProfile() });
const billingQO = queryOptions({ queryKey: ["billing"], queryFn: () => getBillingStatus() });

function ErrorBox({ error }: { error: Error }) {
  return <div className="card-elev p-4 text-sm text-destructive">{error.message}</div>;
}

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
  errorComponent: ErrorBox,
  notFoundComponent: () => <div>Introuvable</div>,
});

function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

function Dashboard() {
  const { data: races } = useSuspenseQuery(racesQO);
  const { data: alerts } = useSuspenseQuery(alertsQO);
  const { data: prof } = useSuspenseQuery(profileQO);
  const { data: billing } = useSuspenseQuery(billingQO);
  const qc = useQueryClient();
  const dismiss = useServerFn(dismissAlert);

  const upcoming = races
    .filter((r) => r.race?.race_date && new Date(r.race.race_date).getTime() >= Date.now())
    .sort((a, b) => +new Date(a.race!.race_date!) - +new Date(b.race!.race_date!));
  const nextA = upcoming.find((r) => r.priority === "A") ?? upcoming[0];
  const completion = profileCompletion(prof.profile);
  const completedCount = races.filter((r) => r.status === "COMPLETED").length;
  const registeredCount = races.filter((r) => r.status === "REGISTERED").length;
  const dPlus = nextA?.race?.race_date ? daysUntil(nextA.race.race_date) : null;
  const taper = dPlus !== null && dPlus <= 14 && dPlus >= 0;
  const phase = nextA?.race?.race_date ? computePhase({ raceDate: nextA.race.race_date, raceDistance: nextA.race.distance_label }) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="label-eyebrow text-text-secondary flex items-center gap-2">Tableau de bord {billing.isPro && <ProBadge />}</p>
          <h1 className="font-display text-3xl font-extrabold md:text-4xl">
            Bonjour {prof.profile?.first_name ?? "athlète"}.
          </h1>
        </div>
        <Link to="/races">
          <Button size="sm" className="gap-1.5 font-semibold"><Plus className="h-4 w-4" />Course</Button>
        </Link>
      </div>

      {completion < 100 && (
        <Link to="/profile" className="card-elev card-hover block p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Complétez votre profil athlète</p>
              <p className="mt-0.5 text-xs text-text-secondary">{completion}% complété — débloquez toutes les fonctionnalités.</p>
            </div>
            <div className="font-mono text-2xl font-bold text-primary">{completion}%</div>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div className="h-full bg-primary transition-all" style={{ width: `${completion}%` }} />
          </div>
        </Link>
      )}

      {nextA?.race ? (
        <div className="card-elev relative overflow-hidden p-5">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
          <p className="label-eyebrow text-primary">Prochaine course {nextA.priority}</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold">{nextA.race.name}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-text-secondary">
            <CalendarDays className="h-4 w-4" />
            <span className="font-mono">{formatRaceDate(nextA.race.race_date)}</span>
            {nextA.race.city && <><span>·</span><span>{nextA.race.city} <CountryFlag code={nextA.race.country_code} /></span></>}
          </p>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <div>
              <p className="font-mono text-5xl font-bold text-foreground">{dPlus ?? "—"}</p>
              <p className="label-eyebrow text-text-muted">jours restants</p>
            </div>
            {taper && (
              <div className="rounded-md border border-warning/40 bg-warning/10 px-3 py-1.5 text-xs font-semibold text-warning">
                🔻 Phase d'affûtage
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card-elev p-8 text-center">
          <Target className="mx-auto h-10 w-10 text-text-muted" />
          <p className="mt-3 font-semibold">Aucune course planifiée</p>
          <p className="mt-1 text-sm text-text-secondary">Commencez par ajouter votre premier objectif.</p>
          <Link to="/races" className="mt-4 inline-block">
            <Button size="sm">Ajouter une course</Button>
          </Link>
        </div>
      )}

      {phase && phase.daysUntil > -7 && (
        <div className="card-elev p-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <p className="label-eyebrow text-text-secondary">Phase actuelle</p>
          </div>
          <p className="mt-1 font-display text-lg font-bold">{phase.label}</p>
          <p className="mt-1 text-sm text-text-secondary">{phase.hint}</p>
        </div>
      )}

      {!billing.isPro && billing.raceCount >= 2 && (
        <Link to="/billing" className="card-elev card-hover block p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Vous approchez de la limite gratuite</p>
              <p className="mt-0.5 text-xs text-text-secondary">
                <span className="font-mono">{billing.raceCount}</span> / {billing.raceLimit} courses · Passez à Pro pour l'illimité.
              </p>
            </div>
            <Button size="sm" variant="outline">Pro</Button>
          </div>
        </Link>
      )}


      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Courses cette saison" value={races.filter((r) => r.season_year === new Date().getFullYear()).length} icon={CalendarDays} />
        <StatCard label="Inscriptions" value={registeredCount} icon={Target} />
        <StatCard label="Terminées" value={completedCount} icon={Trophy} />
        <StatCard label="Alertes actives" value={alerts.length} icon={Bell} />
      </div>

      <div>
        <h2 className="mb-3 font-display text-xl font-bold">Alertes récentes</h2>
        {alerts.length === 0 ? (
          <div className="card-elev p-6 text-center text-sm text-text-secondary">Aucune alerte. Ajoutez-en depuis une course.</div>
        ) : (
          <ul className="space-y-2">
            {alerts.slice(0, 5).map((a: any) => (
              <li key={a.id} className="card-elev flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{a.race?.name ?? "Course"}</p>
                  <p className="font-mono text-xs text-text-secondary">{formatRaceDate(a.race?.race_date)}</p>
                </div>
                <button
                  onClick={async () => {
                    await dismiss({ data: { id: a.id } });
                    qc.invalidateQueries({ queryKey: ["alerts"] });
                    toast.success("Alerte ignorée");
                  }}
                  className="text-xs text-text-muted hover:text-foreground"
                >Ignorer</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 font-display text-xl font-bold">À venir</h2>
        <div className="space-y-2">
          {upcoming.slice(0, 5).map((r) => <RaceCard key={r.id} row={r as RaceCardData} />)}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: any }) {
  return (
    <div className="card-elev p-4">
      <Icon className="h-4 w-4 text-text-muted" />
      <p className="mt-2 font-mono text-2xl font-bold">{value}</p>
      <p className="label-eyebrow mt-1 text-text-muted">{label}</p>
    </div>
  );
}
