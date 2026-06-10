import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAlerts, dismissAlert } from "@/lib/alerts.functions";
import { PageSkeleton } from "@/components/skeletons";
import { formatRaceDate } from "@/lib/race-utils";
import { Bell, X, CalendarClock } from "lucide-react";
import { toast } from "sonner";

const alertsQO = queryOptions({ queryKey: ["alerts"], queryFn: () => listAlerts() });

export const Route = createFileRoute("/_authenticated/alerts")({
  component: () => <Suspense fallback={<PageSkeleton />}><AlertsPage /></Suspense>,
  errorComponent: ({ error }) => <div className="card-elev p-4 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div>Introuvable</div>,
});

function AlertsPage() {
  const { data } = useSuspenseQuery(alertsQO);
  const qc = useQueryClient();
  const _dismiss = useServerFn(dismissAlert);

  return (
    <div className="space-y-5">
      <div>
        <p className="label-eyebrow text-text-secondary">Notifications</p>
        <h1 className="font-display text-3xl font-extrabold">Alertes</h1>
      </div>

      {data.length === 0 ? (
        <div className="card-elev p-10 text-center">
          <Bell className="mx-auto h-10 w-10 text-text-muted" />
          <p className="mt-3 font-semibold">Aucune alerte active</p>
          <p className="mt-1 text-sm text-text-secondary">Activez les alertes depuis le détail d'une course pour être notifié de l'ouverture, J-7 et J-1.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {data.map((a: any) => (
            <li key={a.id} className="card-elev flex items-start gap-3 p-4">
              <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{a.race?.name ?? "Course"}</p>
                <p className="font-mono text-xs text-text-secondary">{formatRaceDate(a.race?.race_date)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                  {a.notify_at_open && <span className="rounded border border-border bg-elevated px-1.5 py-0.5">Ouverture</span>}
                  {a.notify_7_days && <span className="rounded border border-border bg-elevated px-1.5 py-0.5">J-7</span>}
                  {a.notify_1_day && <span className="rounded border border-border bg-elevated px-1.5 py-0.5">J-1</span>}
                </div>
              </div>
              <button
                aria-label="Ignorer"
                onClick={async () => { await _dismiss({ data: { id: a.id } }); qc.invalidateQueries({ queryKey: ["alerts"] }); toast.success("Ignorée"); }}
                className="rounded-md p-1 text-text-muted hover:bg-elevated hover:text-foreground"
              ><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
