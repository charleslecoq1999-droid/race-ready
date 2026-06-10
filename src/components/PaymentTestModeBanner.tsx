const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full bg-red-100 border-b border-red-300 px-4 py-2 text-center text-sm text-red-800">
        Le paiement en production n'est pas configuré. Terminez la mise en ligne de Stripe dans Lovable pour accepter les vrais paiements.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full bg-orange-100 border-b border-orange-300 px-4 py-2 text-center text-sm text-orange-800">
        Mode test : aucun vrai paiement n'est effectué.{" "}
        <a
          href="https://docs.lovable.dev/features/payments#test-and-live-environments"
          target="_blank" rel="noopener noreferrer" className="underline font-medium"
        >
          En savoir plus
        </a>
      </div>
    );
  }
  return null;
}
