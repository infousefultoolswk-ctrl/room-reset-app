import { Boxes } from "lucide-react";
import { storagePriorityLabel } from "@/lib/format";
import type { StorageItem } from "@/types/room";

export function StorageSuggestionList({ items }: { items: StorageItem[] }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <Boxes aria-hidden className="h-5 w-5 text-fern" />
        収納案
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <article key={`${item.name}-${item.placement}`} className="rounded-md border border-line bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold text-ink">{item.name}</h3>
              <span className="rounded bg-linen px-2 py-1 text-xs font-semibold text-clay">
                {storagePriorityLabel(item.priority)}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{item.purpose}</p>
            <p className="mt-2 text-sm font-semibold text-fern">
              {item.quantity}個 ・ {item.placement}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
