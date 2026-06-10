import {
  distanceBadgeClass,
  distanceShort,
  priorityColorClass,
  statusColorClass,
  statusLabel,
  type Priority,
  type RaceStatus,
} from "@/lib/race-utils";
import { cn } from "@/lib/utils";

const pill = "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em]";

export function DistanceBadge({ distance, className }: { distance: string | null | undefined; className?: string }) {
  return <span className={cn(pill, "font-mono", distanceBadgeClass(distance), className)}>{distanceShort(distance)}</span>;
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  return <span className={cn(pill, priorityColorClass(priority), className)}>Course {priority}</span>;
}

export function PriorityDot({ priority, className }: { priority: Priority; className?: string }) {
  const cls = priority === "A" ? "bg-race-a" : priority === "B" ? "bg-race-b" : "bg-race-c";
  return <span className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", cls, className)} />;
}

export function StatusBadge({ status, className }: { status: RaceStatus; className?: string }) {
  return <span className={cn(pill, statusColorClass(status), className)}>{statusLabel(status)}</span>;
}

import { flag } from "@/lib/race-utils";

export function CountryFlag({ code, className }: { code: string | null | undefined; className?: string }) {
  if (!code) return null;
  return <span className={cn("inline-block text-base leading-none", className)} aria-label={code}>{flag(code)}</span>;
}
