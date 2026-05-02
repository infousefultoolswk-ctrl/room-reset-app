import { AlertCircle } from "lucide-react";
import type { RoomProblem } from "@/types/room";

export function ProblemList({ problems }: { problems: RoomProblem[] }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <AlertCircle aria-hidden className="h-5 w-5 text-clay" />
        問題点
      </h2>
      <div className="grid gap-3">
        {problems.map((problem) => (
          <article key={`${problem.type}-${problem.label}`} className="rounded-md border border-line bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold text-ink">{problem.label}</h3>
              <span className="rounded bg-clay/10 px-2 py-1 text-xs font-semibold text-clay">重要度 {problem.severity}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">{problem.evidence}</p>
            <p className="mt-2 text-sm font-semibold text-fern">{problem.action}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
