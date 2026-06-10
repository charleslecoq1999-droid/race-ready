import { createFileRoute } from "@tanstack/react-router";
import { Suspense, useMemo } from "react";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listMyRaces } from "@/lib/races.functions";
import { PageSkeleton } from "@/components/skeletons";
import { formatShortDate } from "@/lib/race-utils";
import { Wallet, Euro, CheckCircle2 } from "lucide-react";

const racesQO = queryOptions({ queryKey: ["my-races"], queryFn: () => listMyRaces() });

export const Route = createFileRoute("/_authenticated/wallet")({
  component: () => <Suspense fallback={<PageSkeleton />}><WalletPage /></Suspense>,
  errorComponent: ({ error }) => <div className="card-elev p-4 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div>Introuvable</div>,
});

function formatEur(cents: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function WalletPage() {
  const { data } = useSuspenseQuery(racesQO);
  const paid = useMemo(() => data.filter((r: any) => r.entry_fee_cents && r.entry_fee_cents > 0), [data]);
  const totalByYear = useMemo(() => {
    const m = new Map<number, number>();
    for (const r of paid) {
      m.set(r.season_year, (m.get(r.season_year) ?? 0) + (r.entry_fee_cents ?? 0));
    }
    return Array.from(m.entries()).sort((a, b) => b[0] - a[0]);
  }, [paid]);
  const grand = paid.reduce((s, r: any) => s + (r.entry_fee_cents ?? 0), 0);
  const thisYear = new Date().getFullYear();
  const ytd = paid.filter((r) => r.season_year === thisYear).reduce((s, r: any) => s + (r.entry_fee_cents ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="label-eyebrow text-text-secondary">Comptabilité</p>
        <h1 className="font-display text-3xl font-extrabold">Mon wallet</h1>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Stat label="Total saison" value={formatEur(ytd)} icon={Euro} />
        <Stat label="Total tous temps" value={formatEur(grand)} icon={Wallet} />
        <Stat label="Inscriptions payées" value={String(paid.length)} icon={CheckCircle2} />
      </div>

      {totalByYear.length === 0 ? (
        <div className="card-elev p-10 text-center text-sm text-text-secondary">Aucune dépense enregistrée. Ajoutez un montant à vos courses.</div>
      ) : (
        <div className="space-y-6">
          {totalByYear.map(([year, total]) => (
            <section key={year}>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">{year}</h2>
                <span className="font-mono text-sm font-bold text-primary">{formatEur(total)}</span>
              </div>
              <ul className="space-y-2">
                {paid.filter((r) => r.season_year === year).map((r: any) => (
                  <li key={r.id} className="card-elev flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{r.race?.name ?? "Course"}</p>
                      <p className="font-mono text-xs text-text-secondary">{formatShortDate(r.race?.race_date)}</p>
                    </div>
                    <span className="font-mono text-sm font-bold">{formatEur(r.entry_fee_cents)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="card-elev p-4">
      <Icon className="h-4 w-4 text-text-muted" />
      <p className="mt-2 font-mono text-2xl font-bold">{value}</p>
      <p className="label-eyebrow mt-1 text-text-muted">{label}</p>
    </div>
  );
}
