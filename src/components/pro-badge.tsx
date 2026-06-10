import { Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function ProBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
      <Sparkles className="h-2.5 w-2.5" />
      Pro
    </span>
  );
}

export function ProLockCard({ title, hint }: { title: string; hint: string }) {
  return (
    <Link to="/billing" className="card-elev card-hover block p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-bold">{title}</p>
          <p className="mt-1 text-sm text-text-secondary">{hint}</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-primary">Passer à Pro →</p>
        </div>
      </div>
    </Link>
  );
}
