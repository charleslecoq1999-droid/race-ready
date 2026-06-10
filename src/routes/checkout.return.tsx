import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/checkout/return")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    session_id: typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  component: CheckoutReturn,
});

function CheckoutReturn() {
  const { session_id } = Route.useSearch();
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <CheckCircle2 className="h-14 w-14 text-primary" />
      <h1 className="mt-4 font-display text-2xl font-extrabold">Paiement confirmé</h1>
      <p className="mt-2 text-sm text-text-secondary">
        Merci ! Votre accès Pro sera actif dans quelques secondes.
      </p>
      {session_id && (
        <p className="mt-1 font-mono text-[10px] text-text-muted break-all">{session_id}</p>
      )}
      <Link
        to="/dashboard"
        className="mt-6 rounded-[10px] bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:brightness-110"
      >
        Aller au tableau de bord
      </Link>
    </div>
  );
}
