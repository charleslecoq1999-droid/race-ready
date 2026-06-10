import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateProfile } from "@/lib/profile.functions";
import { DISCIPLINES, LEVELS, DISTANCE_OPTIONS } from "@/lib/race-utils";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
});

function Onboarding() {
  const navigate = useNavigate();
  const _update = useServerFn(updateProfile);
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [level, setLevel] = useState<string>("intermediate");
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [distances, setDistances] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const finish = async () => {
    setLoading(true);
    try {
      await _update({ data: {
        first_name: firstName,
        last_name: lastName,
        level,
        disciplines,
        preferred_distances: distances,
        is_profile_complete: true,
      } as any });
      toast.success("Bienvenue !");
      navigate({ to: "/dashboard" });
    } catch (e: any) { toast.error(e.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <span className="font-display text-xl font-extrabold">RacePlan</span>
          <span className="font-mono text-xs text-text-secondary">Étape {step}/3</span>
        </div>
        <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
          <div className="h-full bg-primary transition-all" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-extrabold">Faisons connaissance</h1>
            <div className="space-y-2">
              <Label>Prénom</Label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Marie" />
            </div>
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Dupont" />
            </div>
            <div className="space-y-2">
              <Label>Niveau</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{LEVELS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={() => setStep(2)} disabled={!firstName || !lastName}>Continuer</Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-extrabold">Vos disciplines</h1>
            <p className="text-sm text-text-secondary">Sélectionnez-en au moins une.</p>
            <div className="flex flex-wrap gap-2">
              {DISCIPLINES.map((d) => {
                const a = disciplines.includes(d.value);
                return (
                  <button key={d.value} onClick={() => setDisciplines((s) => a ? s.filter(x => x !== d.value) : [...s, d.value])}
                    className={"rounded-full border px-4 py-2 text-sm font-semibold " + (a ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-text-secondary")}>
                    {d.emoji} {d.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Retour</Button>
              <Button className="flex-1" onClick={() => setStep(3)} disabled={disciplines.length === 0}>Continuer</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-extrabold">Distances préférées</h1>
            <p className="text-sm text-text-secondary">Pour personnaliser vos suggestions.</p>
            <div className="flex flex-wrap gap-2">
              {DISTANCE_OPTIONS.map((d) => {
                const a = distances.includes(d.value);
                return (
                  <button key={d.value} onClick={() => setDistances((s) => a ? s.filter(x => x !== d.value) : [...s, d.value])}
                    className={"rounded-full border px-3 py-1.5 text-xs font-semibold " + (a ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-text-secondary")}>
                    {d.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>Retour</Button>
              <Button className="flex-1" onClick={finish} disabled={loading}>{loading ? "..." : "Terminer"}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
