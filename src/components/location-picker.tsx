import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Search, MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { geocode } from "@/lib/mapbox.functions";

export interface LocationValue {
  city: string | null;
  country_code: string | null;
  latitude: number | null;
  longitude: number | null;
}

export function LocationPicker({ value, onChange }: { value: LocationValue; onChange: (v: LocationValue) => void }) {
  const geo = useServerFn(geocode);
  const [q, setQ] = useState(value.city ?? "");
  const [results, setResults] = useState<Array<{ id: string; place_name: string; center: [number, number]; country_code: string | null; place: string | null }>>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!q || q.length < 2) { setResults([]); return; }
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await geo({ data: { q } });
        setResults(r.features);
        setOpen(true);
      } catch { /* ignore */ }
      setLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [q, geo]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Rechercher une ville…"
          className="pl-9"
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-text-muted" />}
        {open && results.length > 0 && (
          <ul className="absolute z-50 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-border bg-popover shadow-xl">
            {results.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-elevated"
                  onClick={() => {
                    onChange({ city: r.place, country_code: r.country_code, longitude: r.center[0], latitude: r.center[1] });
                    setQ(r.place_name);
                    setOpen(false);
                  }}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                  <span>{r.place_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {value.latitude && value.longitude && (
        <p className="font-mono text-[11px] text-text-muted">
          {value.latitude.toFixed(4)}, {value.longitude.toFixed(4)}
          {value.country_code ? ` · ${value.country_code}` : ""}
        </p>
      )}
    </div>
  );
}
