import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { AuthShell, Divider, Field, GoogleIcon } from "./auth.login";

export const Route = createFileRoute("/auth/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleGoogle = async () => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/onboarding" });
    if (result.error) toast.error("Connexion Google impossible");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    const confirm = String(form.get("confirm"));
    if (password !== confirm) return toast.error("Les mots de passe ne correspondent pas");
    if (password.length < 8) return toast.error("Au moins 8 caractères");

    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password,
      options: {
        emailRedirectTo: window.location.origin + "/onboarding",
        data: {
          first_name: String(form.get("first_name") ?? ""),
          last_name: String(form.get("last_name") ?? ""),
        },
      },
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Compte créé !");
    navigate({ to: "/onboarding" });
  };

  return (
    <AuthShell title="Crée ton compte RacePlan" subtitle="Gratuit pendant la bêta. Aucune carte requise.">
      <button
        onClick={handleGoogle}
        className="flex w-full items-center justify-center gap-3 rounded-[10px] bg-white px-4 py-3 text-sm font-semibold text-black transition hover:brightness-95"
      >
        <GoogleIcon /> Continuer avec Google
      </button>
      <Divider />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom"><Input name="first_name" required /></Field>
          <Field label="Nom"><Input name="last_name" required /></Field>
        </div>
        <Field label="Email"><Input name="email" type="email" required /></Field>
        <Field label="Mot de passe"><Input name="password" type="password" required minLength={8} /></Field>
        <Field label="Confirmation"><Input name="confirm" type="password" required minLength={8} /></Field>
        <Button type="submit" disabled={submitting} className="h-11 w-full bg-primary font-bold text-primary-foreground hover:brightness-110">
          {submitting ? "..." : "Créer mon compte gratuitement"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-text-secondary">
        Déjà un compte ?{" "}
        <Link to="/auth/login" className="font-semibold text-primary hover:underline">Se connecter</Link>
      </p>
    </AuthShell>
  );
}
