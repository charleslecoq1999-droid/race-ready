import { createFileRoute } from "@tanstack/react-router";
import { useState, Suspense } from "react";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { listMyRaces, upsertRace, saveUserRace, deleteUserRace } from "@/lib/races.functions";
import { RaceCard, type RaceCardData } from "@/components/race-card";
import { PageSkeleton } from "@/components/skeletons";
import { DISTANCE_OPTIONS, type Priority, type RaceStatus } from "@/lib/race-utils";
import { LocationPicker, type LocationValue } from "@/components/location-picker";

const racesQO = queryOptions({ queryKey: ["my-races"], queryFn: () => listMyRaces() });

const formSchema = z.object({
  name: z.string().min(2, "Au moins 2 caractères"),
  distance_label: z.string().min(1, "Distance requise"),
  race_date: z.string().min(1, "Date requise"),
  priority: z.enum(["A", "B", "C"]),
  status: z.enum(["TARGETED", "REGISTERED", "COMPLETED", "CANCELLED", "DNS", "DNF"]),
  goal_time: z.string().optional(),
  entry_fee_cents: z.coerce.number().int().nonnegative().optional(),
  registration_url: z.union([z.string().url("URL invalide"), z.literal("")]).optional(),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof formSchema>;

export const Route = createFileRoute("/_authenticated/races")({
  component: () => (
    <Suspense fallback={<PageSkeleton />}>
      <RacesPage />
    </Suspense>
  ),
  errorComponent: ({ error }) => <div className="card-elev p-4 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div>Introuvable</div>,
});

function RacesPage() {
  const { data } = useSuspenseQuery(racesQO);
  const [filter, setFilter] = useState<"ALL" | RaceStatus>("ALL");
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = data
    .filter((r) => filter === "ALL" || r.status === filter)
    .filter((r) => !search || r.race?.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="label-eyebrow text-text-secondary">Mes courses</p>
          <h1 className="font-display text-3xl font-extrabold">Courses</h1>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }} size="sm" className="gap-1.5 font-semibold">
          <Plus className="h-4 w-4" />Ajouter
        </Button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une course…" className="pl-9" />
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {(["ALL", "TARGETED", "REGISTERED", "COMPLETED"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={
              "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition " +
              (filter === f ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-text-secondary hover:text-foreground")
            }
          >
            {f === "ALL" ? "Toutes" : f === "TARGETED" ? "Ciblées" : f === "REGISTERED" ? "Inscrites" : "Terminées"}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card-elev p-10 text-center text-sm text-text-secondary">Aucune course pour ces filtres.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <RaceCard key={r.id} row={r as RaceCardData} onClick={() => { setEditing(r); setOpen(true); }} />
          ))}
        </div>
      )}

      <RaceFormDialog open={open} onOpenChange={setOpen} initial={editing} />
    </div>
  );
}

function RaceFormDialog({ open, onOpenChange, initial }: { open: boolean; onOpenChange: (v: boolean) => void; initial: any | null }) {
  const qc = useQueryClient();
  const _upsertRace = useServerFn(upsertRace);
  const _saveUserRace = useServerFn(saveUserRace);
  const _deleteUserRace = useServerFn(deleteUserRace);

  const [location, setLocation] = useState<LocationValue>({
    city: initial?.race?.city ?? null,
    country_code: initial?.race?.country_code ?? null,
    latitude: initial?.race?.latitude ?? null,
    longitude: initial?.race?.longitude ?? null,
  });

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initial?.race?.name ?? "",
      distance_label: initial?.race?.distance_label ?? "10km",
      race_date: initial?.race?.race_date ?? "",
      priority: (initial?.priority as Priority) ?? "B",
      status: (initial?.status as RaceStatus) ?? "TARGETED",
      goal_time: initial?.goal_time ?? "",
      entry_fee_cents: initial?.entry_fee_cents ?? undefined,
      registration_url: initial?.registration_url ?? initial?.race?.registration_url ?? "",
      notes: initial?.notes ?? "",
    },
  });



  const onSubmit = async (values: FormData) => {
    try {
      const race = await _upsertRace({
        data: {
          id: initial?.race?.id,
          name: values.name,
          distance_label: values.distance_label,
          race_type: "running",
          race_date: values.race_date,
          city: location.city,
          country_code: location.country_code,
          latitude: location.latitude,
          longitude: location.longitude,
          registration_url: values.registration_url || null,
        } as any,
      });
      await _saveUserRace({
        data: {
          id: initial?.id,
          race_id: race.id,
          priority: values.priority,
          status: values.status,
          season_year: new Date(values.race_date).getFullYear(),
          goal_time: values.goal_time || null,
          notes: values.notes || null,
          entry_fee_cents: values.entry_fee_cents ?? null,
        } as any,
      });
      qc.invalidateQueries({ queryKey: ["my-races"] });
      toast.success(initial ? "Course mise à jour" : "Course ajoutée");
      onOpenChange(false);
      reset();
    } catch (e: any) {
      toast.error(e.message ?? "Erreur");
    }
  };

  const onDelete = async () => {
    if (!initial?.id) return;
    if (!confirm("Supprimer cette course ?")) return;
    await _deleteUserRace({ data: { id: initial.id } });
    qc.invalidateQueries({ queryKey: ["my-races"] });
    toast.success("Supprimée");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} key={initial?.id ?? "new"}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{initial ? "Modifier la course" : "Nouvelle course"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Field label="Nom de la course" error={errors.name?.message}>
            <Input {...register("name")} placeholder="Marathon de Paris" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Distance" error={errors.distance_label?.message}>
              <Select defaultValue={watch("distance_label")} onValueChange={(v) => setValue("distance_label", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DISTANCE_OPTIONS.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Date" error={errors.race_date?.message}>
              <Input type="date" {...register("race_date")} />
            </Field>
          </div>
          <Field label="Localisation">
            <LocationPicker value={location} onChange={setLocation} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Priorité">
              <Select defaultValue={watch("priority")} onValueChange={(v) => setValue("priority", v as Priority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A — Objectif</SelectItem>
                  <SelectItem value="B">B — Prépa</SelectItem>
                  <SelectItem value="C">C — Plaisir</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Statut">
              <Select defaultValue={watch("status")} onValueChange={(v) => setValue("status", v as RaceStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="TARGETED">Ciblée</SelectItem>
                  <SelectItem value="REGISTERED">Inscrit</SelectItem>
                  <SelectItem value="COMPLETED">Terminée</SelectItem>
                  <SelectItem value="CANCELLED">Annulée</SelectItem>
                  <SelectItem value="DNS">DNS</SelectItem>
                  <SelectItem value="DNF">DNF</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Objectif (hh:mm:ss)">
              <Input className="font-mono" placeholder="03:30:00" {...register("goal_time")} />
            </Field>
            <Field label="Frais d'inscription (cts)">
              <Input className="font-mono" type="number" placeholder="6500" {...register("entry_fee_cents")} />
            </Field>
          </div>
          <Field label="Lien d'inscription" error={errors.registration_url?.message}>
            <Input placeholder="https://…" {...register("registration_url")} />
          </Field>
          <Field label="Notes">
            <Textarea rows={3} placeholder="Stratégie, parcours…" {...register("notes")} />
          </Field>
          <DialogFooter className="gap-2 sm:gap-2">
            {initial && (
              <Button type="button" variant="destructive" onClick={onDelete}>Supprimer</Button>
            )}
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "..." : "Enregistrer"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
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
