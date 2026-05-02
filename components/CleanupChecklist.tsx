"use client";

import { useState } from "react";
import { CheckSquare } from "lucide-react";
import { priorityLabel } from "@/lib/format";
import type { CleanupStep } from "@/types/room";

export function CleanupChecklist({ analysisId, steps }: { analysisId: string; steps: CleanupStep[] }) {
  const [items, setItems] = useState(steps);

  async function toggle(step: CleanupStep) {
    const nextCompleted = !step.completed;
    setItems((current) => current.map((item) => (item.id === step.id ? { ...item, completed: nextCompleted } : item)));
    await fetch(`/api/rooms/${analysisId}/steps/${step.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: nextCompleted })
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <CheckSquare aria-hidden className="h-5 w-5 text-fern" />
        やること
      </h2>
      <div className="grid gap-2">
        {items.map((step) => (
          <label key={step.id} className="flex cursor-pointer gap-3 rounded-md border border-line bg-white p-4">
            <input
              type="checkbox"
              checked={step.completed}
              onChange={() => void toggle(step)}
              className="mt-1 h-5 w-5 accent-fern"
            />
            <span className="min-w-0">
              <span className="block font-semibold text-ink">
                {step.order}. {step.title}
              </span>
              <span className="mt-1 block text-sm leading-6 text-slate-600">{step.description}</span>
              <span className="mt-2 inline-flex rounded bg-mint px-2 py-1 text-xs font-semibold text-fern">
                {priorityLabel(step.priority)} ・ {step.estimated_minutes}分
              </span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
