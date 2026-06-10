import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, IdCard, CalendarRange, ArrowRight, Sparkles, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RacePlan — Organise ta saison de courses" },
      { name: "description", content: "Le copilote des coureurs et triathlètes ambitieux : alertes d'inscription, season builder A/B/C, race passport." },
      { property: "og:title", content: "RacePlan — Organise ta saison" },
      { property: "og:description", content: "Alertes, planification A/B/C, profil athlète. Pour ceux qui visent un chrono." },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <Hero />
      <Features />
      <Waitlist />
      <SiteFooter />
    </div>
  );
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-primary glow-primary" />
          <span className="font-display text-xl font-bold tracking-tight">RacePlan</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/auth/login" className="rounded-[10px] px-3 py-2 text-sm font-medium text-text-secondary hover:text-foreground">
            Se connecter
          </Link>
          <Link
            to="/auth/signup"
            className="rounded-[10px] bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:brightness-110 glow-primary"
          >
            Commencer
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-50" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-2 md:items-center md:px-6 md:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3 w-3" />
            Bêta — Accès anticipé gratuit
          </div>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
            Organise ta saison.<br />
            <span className="text-primary">Course par course.</span>
          </h1>
          <p className="mt-5 max-w-[560px] text-base text-text-secondary md:text-lg">
            Le copilote des athlètes ambitieux. Alertes d'inscription, planification de saison, profil centralisé — tout ce qu'il manquait aux coureurs et triathlètes sérieux.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/auth/signup"
              className="inline-flex items-center gap-2 rounded-[10px] bg-primary px-5 py-3 text-base font-bold text-primary-foreground transition hover:brightness-110 glow-primary"
            >
              Créer mon profil gratuit
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#waitlist" className="rounded-[10px] border border-input px-5 py-3 text-base font-medium hover:bg-elevated">
              Rejoindre la bêta →
            </a>
          </div>
          <div className="mt-6 text-sm text-text-muted">
            🏃 Rejoint par les premiers athlètes cette semaine
          </div>
        </div>

        <SeasonPreview />
      </div>
    </section>
  );
}

function SeasonPreview() {
  return (
    <div className="relative mx-auto max-w-md float-soft">
      <div className="card-elev rounded-[18px] p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="label-eyebrow text-text-muted">Saison</div>
            <div className="font-display text-2xl font-extrabold">2026</div>
          </div>
          <div className="rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
            12 courses
          </div>
        </div>
        <div className="mt-5 space-y-2.5">
          <PreviewRow color="bg-race-a" name="Semi-marathon de Lille" date="25 oct" tag="A" tagClass="text-race-a bg-race-a/15 border-race-a/40" />
          <PreviewRow color="bg-race-b" name="IRONMAN 70.3 Nice" date="14 juin" tag="B" tagClass="text-race-b bg-race-b/15 border-race-b/40" />
          <PreviewRow color="bg-race-c" name="10 km de Lille" date="25 oct" tag="C" tagClass="text-race-c bg-race-c/15 border-race-c/40" />
          <PreviewRow color="bg-race-a" name="Valencia Half" date="25 oct" tag="A" tagClass="text-race-a bg-race-a/15 border-race-a/40" />
        </div>
        <div className="mt-5 border-t border-border pt-4">
          <div className="label-eyebrow text-text-muted">Objectif principal</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-primary">1:18:30</div>
          <div className="text-xs text-text-secondary">Semi-marathon de Lille</div>
        </div>
      </div>
    </div>
  );
}

function PreviewRow({ color, name, date, tag, tagClass }: { color: string; name: string; date: string; tag: string; tagClass: string }) {
  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-border bg-elevated/60 px-3 py-2.5">
      <span className={`inline-block h-2 w-2 rounded-full ${color}`} />
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
      <span className="text-xs text-text-muted">{date}</span>
      <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${tagClass}`}>{tag}</span>
    </div>
  );
}

function Features() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <div className="grid gap-5 md:grid-cols-3">
        <FeatureCard
          icon={<Bell className="h-5 w-5 text-primary" />}
          title="Plus jamais pris de court"
          body="Reçois une notification dès l'ouverture des inscriptions de tes courses cibles. Valencia, Boulogne-Billancourt, Lille — tu seras le premier informé."
          tag="PUSH + EMAIL"
        />
        <FeatureCard
          icon={<IdCard className="h-5 w-5 text-primary" />}
          title="Un profil, toutes les courses"
          body="Stocke ta licence FFA, ton certificat médical, tes infos personnelles. Retrouve tout centralisé au moment de t'inscrire."
          tag="ZÉRO RE-SAISIE"
        />
        <FeatureCard
          icon={<CalendarRange className="h-5 w-5 text-primary" />}
          title="Structure ta saison comme un pro"
          body="Planifie tes courses A, B et C sur une vue annuelle. Visualise tes périodes de préparation et évite la surcharge."
          tag="COURSES A / B / C"
        />
      </div>
    </section>
  );
}

function FeatureCard({ icon, title, body, tag }: { icon: React.ReactNode; title: string; body: string; tag: string }) {
  return (
    <article className="card-elev card-hover rounded-[14px] p-6">
      <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/15">{icon}</div>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-text-secondary">{body}</p>
      <div className="mt-4 inline-block rounded-md border border-primary/30 bg-primary/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-primary">
        {tag}
      </div>
    </article>
  );
}

function Waitlist() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    if (!email) return;
    setSubmitting(true);
    const { error } = await supabase.from("waitlist").insert({
      email,
      first_name: String(form.get("first_name") ?? "") || null,
      discipline: String(form.get("discipline") ?? "") || null,
      level: String(form.get("level") ?? "") || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.code === "23505" ? "Cet email est déjà sur la liste." : error.message);
      return;
    }
    setDone(true);
  };

  return (
    <section id="waitlist" className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
      <div className="card-elev mx-auto max-w-2xl rounded-[18px] p-6 md:p-10">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold md:text-4xl">Rejoins les premiers athlètes</h2>
          <p className="mt-2 text-text-secondary">Accès gratuit pendant la bêta. Aucune carte requise.</p>
        </div>

        {done ? (
          <div className="mt-8 flex items-center justify-center gap-2 rounded-[10px] border border-primary/30 bg-primary/10 p-5 text-primary">
            <Check className="h-5 w-5" />
            <span className="font-semibold">Tu es sur la liste ! On te prévient en premier.</span>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 grid gap-3 md:grid-cols-2">
            <Input name="first_name" placeholder="Prénom" className="h-11" />
            <Input name="email" type="email" required placeholder="Email" className="h-11" />
            <Select name="discipline">
              <SelectTrigger className="h-11"><SelectValue placeholder="Discipline" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="triathlon">Triathlon</SelectItem>
                <SelectItem value="both">Les deux</SelectItem>
              </SelectContent>
            </Select>
            <Select name="level">
              <SelectTrigger className="h-11"><SelectValue placeholder="Niveau" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">Débutant</SelectItem>
                <SelectItem value="intermediate">Intermédiaire</SelectItem>
                <SelectItem value="competitive">Compétiteur</SelectItem>
                <SelectItem value="elite">Élite amateur</SelectItem>
              </SelectContent>
            </Select>
            <Button type="submit" disabled={submitting} className="col-span-full h-11 bg-primary font-bold text-primary-foreground hover:brightness-110 glow-primary">
              {submitting ? "..." : "Rejoindre la liste →"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-text-muted md:flex-row md:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-primary" />
          <span className="font-display font-bold text-foreground">RacePlan</span>
          <span>— Made for athletes</span>
        </div>
        <div className="flex gap-5">
          <a href="#" className="hover:text-foreground">CGU</a>
          <a href="#" className="hover:text-foreground">Contact</a>
        </div>
      </div>
    </footer>
  );
}
