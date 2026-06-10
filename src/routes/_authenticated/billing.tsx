import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { getBillingStatus, FREE_RACE_LIMIT } from "@/lib/billing.functions";
import { createPortalSession } from "@/lib/payments.functions";
import { getStripeEnvironment } from "@/lib/stripe";
import { PageSkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Zap, X } from "lucide-react";
import { toast } from "sonner";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";

const billingQO = queryOptions({ queryKey: ["billing"], queryFn: () => getBillingStatus() });

export const Route = createFileRoute("/_authenticated/billing")({
  component: () => <Suspense fallback={<PageSkeleton />}><BillingPage /></Suspense>,
  errorComponent: ({ error }) => <div className="card-elev p-4 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div>Introuvable</div>,
});

const FEATURES_FREE = [
  `Jusqu'à ${FREE_RACE_LIMIT} courses planifiées`,
  "Timeline de saison",
  "Profil athlète + records",
];

const FEATURES_PRO = [
  "Courses planifiées illimitées",
  "Alertes intelligentes (ouvertures, deadlines, semaine de course)",
  "Prédictions de temps automatiques",
  "Calendrier synchronisable (.ics)",
  "Stockage chiffré du certificat médical",
  "Support prioritaire",
];

function BillingPage() {
  const { data } = useSuspenseQuery(billingQO);
  const qc = useQueryClient();
  const [checkoutPrice, setCheckoutPrice] = useState<string | null>(null);
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [portalLoading, setPortalLoading] = useState(false);

  const openPortal = async () => {
    setPortalLoading(true);
    try {
      const result = await createPortalSession({
        data: {
          environment: getStripeEnvironment(),
          returnUrl: window.location.href,
        },
      });
      if ("error" in result) throw new Error(result.error);
      window.open(result.url, "_blank");
    } catch (e: any) {
      toast.error(e.message ?? "Impossible d'ouvrir le portail.");
    } finally {
      setPortalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PaymentTestModeBanner />

      <div>
        <p className="label-eyebrow text-text-secondary">Abonnement</p>
        <h1 className="font-display text-3xl font-extrabold">Mon plan</h1>
      </div>

      <div className="card-elev p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-text-secondary">Plan actuel</p>
            <p className="mt-1 font-display text-2xl font-extrabold">
              {data.isPro ? "RacePlan Pro" : "Gratuit"}
            </p>
            {data.expiresAt && (
              <p className="mt-1 font-mono text-xs text-text-muted">
                {data.cancelAtPeriodEnd ? "Accès jusqu'au " : "Renouvellement le "}
                {new Date(data.expiresAt).toLocaleDateString("fr-FR")}
              </p>
            )}
            {data.status === "trialing" && (
              <p className="mt-1 text-xs font-semibold text-primary">Période d'essai gratuite en cours</p>
            )}
            {data.status === "past_due" && (
              <p className="mt-1 text-xs font-semibold text-destructive">Paiement en attente — mettez à jour votre carte.</p>
            )}
          </div>
          {data.isPro && (
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase text-primary">
              <Sparkles className="mr-1 inline h-3 w-3" />
              Pro
            </span>
          )}
        </div>
        {!data.isPro && (
          <p className="mt-3 text-sm text-text-secondary">
            <span className="font-mono">{data.raceCount}</span> / {data.raceLimit} courses utilisées sur votre plan gratuit.
          </p>
        )}
        {data.isPro && data.hasStripeCustomer && (
          <Button onClick={openPortal} disabled={portalLoading} variant="outline" className="mt-4 w-full sm:w-auto">
            {portalLoading ? "Ouverture…" : "Gérer mon abonnement"}
          </Button>
        )}
      </div>

      {!data.isPro && (
        <>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setInterval("month")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition ${interval === "month" ? "bg-primary text-primary-foreground" : "bg-elevated text-text-secondary"}`}
            >
              Mensuel
            </button>
            <button
              onClick={() => setInterval("year")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition ${interval === "year" ? "bg-primary text-primary-foreground" : "bg-elevated text-text-secondary"}`}
            >
              Annuel <span className="ml-1 text-[10px]">−35%</span>
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <PlanCard
              title="Gratuit"
              price="0 €"
              period=""
              features={FEATURES_FREE}
              current
            />
            <PlanCard
              title="Pro"
              price={interval === "month" ? "4,99 €" : "39 €"}
              period={interval === "month" ? "/ mois" : "/ an"}
              subtitle={interval === "month" ? "14 jours d'essai gratuit" : "soit 3,25 €/mois"}
              features={FEATURES_PRO}
              highlighted
              cta="Passer à Pro"
              onCta={() => setCheckoutPrice(interval === "month" ? "pro_monthly" : "pro_yearly")}
            />
          </div>
        </>
      )}

      <Link to="/dashboard" className="block text-center text-sm text-text-secondary hover:text-foreground">
        ← Retour au tableau de bord
      </Link>

      {checkoutPrice && (
        <CheckoutOverlay
          priceId={checkoutPrice}
          onClose={() => {
            setCheckoutPrice(null);
            qc.invalidateQueries({ queryKey: ["billing"] });
          }}
        />
      )}
    </div>
  );
}

function CheckoutOverlay({ priceId, onClose }: { priceId: string; onClose: () => void }) {
  const returnUrl = `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl">
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-elevated text-foreground shadow-lg hover:bg-background"
          aria-label="Fermer"
        >
          <X className="h-4 w-4" />
        </button>
        <StripeEmbeddedCheckout priceId={priceId} returnUrl={returnUrl} />
      </div>
    </div>
  );
}

function PlanCard({
  title, price, period, subtitle, features, highlighted, current, cta, onCta,
}: {
  title: string;
  price: string;
  period: string;
  subtitle?: string;
  features: string[];
  highlighted?: boolean;
  current?: boolean;
  cta?: string;
  onCta?: () => void;
}) {
  return (
    <div className={"card-elev relative overflow-hidden p-5 " + (highlighted ? "border-primary/60 ring-1 ring-primary/30" : "")}>
      {highlighted && (
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
      )}
      <div className="flex items-center gap-2">
        <h3 className="font-display text-xl font-bold">{title}</h3>
        {highlighted && <Zap className="h-4 w-4 text-primary" />}
      </div>
      <p className="mt-3">
        <span className="font-mono text-3xl font-extrabold">{price}</span>
        <span className="text-sm text-text-secondary">{period}</span>
      </p>
      {subtitle && <p className="mt-1 text-xs text-text-secondary">{subtitle}</p>}
      <ul className="mt-4 space-y-2 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {(cta || current) && (
        <Button
          className="mt-5 w-full"
          variant={current ? "outline" : "default"}
          disabled={current}
          onClick={onCta}
        >
          {current ? <><Check className="mr-2 h-4 w-4" />Plan actuel</> : cta}
        </Button>
      )}
    </div>
  );
}
