import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense, useState, useRef } from "react";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Upload, FileCheck2, ExternalLink, Loader2, Calendar, Copy, RefreshCw, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getMyProfile, updateProfile, upsertPaceGoal, createSignedMedicalCertUpload, getMedicalCertViewUrl } from "@/lib/profile.functions";
import { getMyCalendarToken, rotateCalendarToken } from "@/lib/calendar.functions";
import { getBillingStatus } from "@/lib/billing.functions";
import { PageSkeleton } from "@/components/skeletons";
import { ProBadge } from "@/components/pro-badge";
import { LEVELS, DISCIPLINES, formatShortDate } from "@/lib/race-utils";
import { supabase } from "@/integrations/supabase/client";

const profileQO = queryOptions({ queryKey: ["profile"], queryFn: () => getMyProfile() });

const schema = z.object({
  first_name: z.string().min(1, "Requis"),
  last_name: z.string().min(1, "Requis"),
  birth_date: z.string().optional(),
  city: z.string().optional(),
  postal_code: z.string().optional(),
  country: z.string().optional(),
  club: z.string().optional(),
  ffa_licence: z.string().optional(),
  fftri_licence: z.string().optional(),
  level: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  bio: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const PACE_DISTANCES = [
  { value: "5km", label: "5 km" },
  { value: "10km", label: "10 km" },
  { value: "semi", label: "Semi-marathon" },
  { value: "marathon", label: "Marathon" },
];

export const Route = createFileRoute("/_authenticated/profile")({
  component: () => <Suspense fallback={<PageSkeleton />}><ProfilePage /></Suspense>,
  errorComponent: ({ error }) => <div className="card-elev p-4 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div>Introuvable</div>,
});

const billingQO = queryOptions({ queryKey: ["billing"], queryFn: () => getBillingStatus() });

function ProfilePage() {
  const { data } = useSuspenseQuery(profileQO);
  const { data: billing } = useSuspenseQuery(billingQO);
  const qc = useQueryClient();
  const _update = useServerFn(updateProfile);
  const _upsertPace = useServerFn(upsertPaceGoal);
  const _signedUpload = useServerFn(createSignedMedicalCertUpload);
  const _viewUrl = useServerFn(getMedicalCertViewUrl);
  const _calToken = useServerFn(getMyCalendarToken);
  const _rotateCal = useServerFn(rotateCalendarToken);
  const p = data.profile;
  const [discipl, setDiscipl] = useState<string[]>(p?.disciplines ?? []);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [calUrl, setCalUrl] = useState<string | null>(null);
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const loadCal = async () => {
    const { token } = await _calToken({});
    setCalUrl(`${baseUrl}/api/public/ics/${token}`);
  };
  const rotateCal = async () => {
    const { token } = await _rotateCal({});
    setCalUrl(`${baseUrl}/api/public/ics/${token}`);
    toast.success("Lien régénéré");
  };


  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: p?.first_name ?? "",
      last_name: p?.last_name ?? "",
      birth_date: p?.birth_date ?? "",
      city: p?.city ?? "",
      postal_code: p?.postal_code ?? "",
      country: p?.country ?? "",
      club: p?.club ?? "",
      ffa_licence: p?.ffa_licence ?? "",
      fftri_licence: p?.fftri_licence ?? "",
      level: p?.level ?? "",
      emergency_contact_name: p?.emergency_contact_name ?? "",
      emergency_contact_phone: p?.emergency_contact_phone ?? "",
      bio: p?.bio ?? "",
    },
  });

  const onSubmit = async (values: FormData) => {
    try {
      await _update({ data: { ...values, disciplines: discipl, is_profile_complete: true } as any });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profil mis à jour");
    } catch (e: any) { toast.error(e.message); }
  };

  const uploadCert = async (file: File) => {
    setUploading(true);
    try {
      const { path, token } = await _signedUpload({ data: { filename: file.name } });
      const { error } = await supabase.storage.from("medical-certs").uploadToSignedUrl(path, token, file);
      if (error) throw error;
      const expires = prompt("Date d'expiration du certificat (AAAA-MM-JJ) ?", "");
      await _update({ data: { medical_cert_url: path, medical_cert_expires_at: expires || null } as any });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Certificat téléchargé");
    } catch (e: any) { toast.error(e.message); }
    setUploading(false);
  };

  const openCert = async () => {
    if (!p?.medical_cert_url) return;
    const url = await _viewUrl({ data: { path: p.medical_cert_url } });
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="label-eyebrow text-text-secondary flex items-center gap-2">Athlète {billing.isPro && <ProBadge />}</p>
          <h1 className="font-display text-3xl font-extrabold">Profil</h1>
        </div>
        <Link to="/billing">
          <Button size="sm" variant="outline" className="gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            {billing.isPro ? "Mon plan" : "Passer Pro"}
          </Button>
        </Link>
      </div>


      <form onSubmit={handleSubmit(onSubmit)} className="card-elev space-y-4 p-5">
        <h2 className="font-display text-lg font-bold">Identité</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom" error={errors.first_name?.message}><Input {...register("first_name")} /></Field>
          <Field label="Nom" error={errors.last_name?.message}><Input {...register("last_name")} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Naissance"><Input type="date" {...register("birth_date")} /></Field>
          <Field label="Niveau">
            <Select defaultValue={watch("level") ?? ""} onValueChange={(v) => setValue("level", v)}>
              <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
              <SelectContent>{LEVELS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        </div>
        <Field label="Disciplines">
          <div className="flex flex-wrap gap-2">
            {DISCIPLINES.map((d) => {
              const active = discipl.includes(d.value);
              return (
                <button
                  type="button"
                  key={d.value}
                  onClick={() => setDiscipl((s) => active ? s.filter(x => x !== d.value) : [...s, d.value])}
                  className={"rounded-full border px-3 py-1 text-xs font-semibold " + (active ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-text-secondary")}
                >{d.emoji} {d.label}</button>
              );
            })}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ville"><Input {...register("city")} /></Field>
          <Field label="Code postal"><Input {...register("postal_code")} /></Field>
        </div>
        <Field label="Club"><Input {...register("club")} placeholder="ASPTT, Triathlon Club…" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="N° licence FFA"><Input className="font-mono" {...register("ffa_licence")} /></Field>
          <Field label="N° licence FFTri"><Input className="font-mono" {...register("fftri_licence")} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contact urgence"><Input {...register("emergency_contact_name")} /></Field>
          <Field label="Téléphone urgence"><Input className="font-mono" {...register("emergency_contact_phone")} /></Field>
        </div>
        <Field label="Bio"><Textarea rows={3} {...register("bio")} /></Field>
        <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">{isSubmitting ? "..." : "Enregistrer"}</Button>
      </form>

      <section className="card-elev p-5">
        <h2 className="font-display text-lg font-bold">Certificat médical</h2>
        <p className="mt-1 text-xs text-text-secondary">Stocké de manière privée. Vous seul·e y avez accès.</p>
        {p?.medical_cert_url ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-elevated p-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-semibold">Certificat téléchargé</p>
                {p.medical_cert_expires_at && <p className="font-mono text-xs text-text-secondary">Expire le {formatShortDate(p.medical_cert_expires_at)}</p>}
              </div>
            </div>
            <button type="button" onClick={openCert} className="inline-flex items-center gap-1 text-xs font-semibold text-primary"><ExternalLink className="h-3.5 w-3.5" />Voir</button>
          </div>
        ) : null}
        <div className="mt-3">
          <input ref={fileRef} type="file" accept="application/pdf,image/*" hidden onChange={(e) => e.target.files?.[0] && uploadCert(e.target.files[0])} />
          <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            {p?.medical_cert_url ? "Remplacer" : "Télécharger"}
          </Button>
        </div>
      </section>

      <section className="card-elev p-5">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="font-display text-lg font-bold">Calendrier synchronisable</h2>
        </div>
        <p className="mt-1 text-xs text-text-secondary">
          Ajoutez vos courses à Google Agenda, Apple Calendrier ou Outlook via un lien iCal privé.
        </p>
        {calUrl ? (
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-elevated p-2">
              <input readOnly value={calUrl} className="flex-1 bg-transparent font-mono text-xs outline-none" />
              <Button type="button" size="sm" variant="outline" className="h-7 gap-1" onClick={() => { navigator.clipboard.writeText(calUrl); toast.success("Copié"); }}>
                <Copy className="h-3 w-3" />Copier
              </Button>
            </div>
            <Button type="button" size="sm" variant="ghost" className="gap-1.5" onClick={rotateCal}>
              <RefreshCw className="h-3.5 w-3.5" />Régénérer (invalide l'ancien lien)
            </Button>
          </div>
        ) : (
          <Button type="button" variant="outline" className="mt-3" onClick={loadCal}>
            <Calendar className="mr-2 h-4 w-4" />Obtenir mon lien iCal
          </Button>
        )}
      </section>

      <section className="card-elev p-5">
        <h2 className="font-display text-lg font-bold">Records & objectifs de temps</h2>
        <p className="mt-1 text-xs text-text-secondary">Utilisés pour les prédictions de temps sur vos courses cibles.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {PACE_DISTANCES.map((d) => {
            const goal = data.paceGoals.find((g: any) => g.distance === d.value);
            return <PaceRow key={d.value} distance={d} goal={goal} onSave={async (values) => {
              await _upsertPace({ data: { distance: d.value, ...values } });
              qc.invalidateQueries({ queryKey: ["profile"] });
              toast.success("Sauvegardé");
            }} />;
          })}
        </div>
      </section>
    </div>
  );
}

function PaceRow({ distance, goal, onSave }: { distance: { value: string; label: string }; goal: any; onSave: (v: { current_pb?: string | null; target_time?: string | null }) => Promise<void> }) {
  const [pb, setPb] = useState(goal?.current_pb ?? "");
  const [target, setTarget] = useState(goal?.target_time ?? "");
  const [saving, setSaving] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-elevated/30 p-3">
      <p className="font-display text-sm font-bold">{distance.label}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <div>
          <Label className="text-[10px] uppercase text-text-muted">Record</Label>
          <Input className="mt-1 font-mono" placeholder="hh:mm:ss" value={pb} onChange={(e) => setPb(e.target.value)} />
        </div>
        <div>
          <Label className="text-[10px] uppercase text-text-muted">Objectif</Label>
          <Input className="mt-1 font-mono" placeholder="hh:mm:ss" value={target} onChange={(e) => setTarget(e.target.value)} />
        </div>
      </div>
      <Button size="sm" variant="outline" className="mt-2 h-7 text-xs" disabled={saving} onClick={async () => { setSaving(true); await onSave({ current_pb: pb || null, target_time: target || null }); setSaving(false); }}>Sauver</Button>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
