import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleGoogle = async () => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/dashboard" });
    if (result.error) toast.error("Connexion Google impossible");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    navigate({ to: "/dashboard" });
  };

  return (
    <AuthShell title="Content de te revoir 👋" subtitle="Connecte-toi pour accéder à ta saison.">
      <button
        onClick={handleGoogle}
        className="flex w-full items-center justify-center gap-3 rounded-[10px] bg-white px-4 py-3 text-sm font-semibold text-black transition hover:brightness-95"
      >
        <GoogleIcon /> Continuer avec Google
      </button>
      <Divider />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Mot de passe"><Input name="password" type="password" required autoComplete="current-password" /></Field>
        <Button type="submit" disabled={submitting} className="h-11 w-full bg-primary font-bold text-primary-foreground hover:brightness-110">
          {submitting ? "..." : "Se connecter"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-text-secondary">
        Pas de compte ?{" "}
        <Link to="/auth/signup" className="font-semibold text-primary hover:underline">Crée ton compte</Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background">
      <div className="absolute inset-0 grid-bg opacity-50" aria-hidden />
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-10">
        <Link to="/" className="mb-8 flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-primary glow-primary" />
          <span className="font-display text-xl font-bold tracking-tight">RacePlan</span>
        </Link>
        <div className="card-elev w-full rounded-[14px] p-6 md:p-8">
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>}
          <div className="mt-6 space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-text-secondary">{label}</Label>
      {children}
    </div>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-text-muted">
      <div className="h-px flex-1 bg-border" />
      <span>ou</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 3l5.7-5.7C33.6 6.1 29 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3 0 5.7 1.1 7.8 3l5.7-5.7C33.6 6.1 29 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5 0 9.6-1.9 13-5.1l-6-5.1c-2 1.5-4.5 2.4-7 2.4-5.2 0-9.6-3.1-11.3-7.5l-6.5 5C8.9 39.5 15.9 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.4 4.3-4.3 5.7l6 5.1C40.5 35.7 44 30.3 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>
  );
}
