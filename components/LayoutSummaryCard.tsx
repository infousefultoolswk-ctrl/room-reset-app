import { Map } from "lucide-react";
import type { RoomLayout, RoomZone } from "@/types/room";

export function LayoutSummaryCard({ layout, zones }: { layout: RoomLayout; zones: RoomZone[] }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <Map aria-hidden className="h-5 w-5 text-fern" />
        レイアウト
      </h2>
      <div className="rounded-md border border-line bg-white p-4">
        <h3 className="font-semibold text-ink">{layout.concept}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">{layout.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {layout.zones.map((zone) => (
            <span key={zone} className="rounded bg-mint px-2 py-1 text-xs font-semibold text-fern">
              {zone}
            </span>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {zones.map((zone) => (
          <article key={zone.name} className="rounded-md border border-line bg-white p-4">
            <p className="font-semibold text-ink">{zone.name}</p>
            <p className="mt-1 text-sm text-slate-600">{zone.location}</p>
            <p className="mt-2 text-sm text-fern">{zone.recommendation}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
