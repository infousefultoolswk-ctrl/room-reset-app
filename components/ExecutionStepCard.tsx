"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";
import type { CleanupStep } from "@/types/room";

export function ExecutionStepCard({ analysisId, steps }: { analysisId: string; steps: CleanupStep[] }) {
  const router = useRouter();
  const firstIncomplete = Math.max(0, steps.findIndex((step) => !step.completed));
  const [index, setIndex] = useState(firstIncomplete === -1 ? 0 : firstIncomplete);
  const [items, setItems] = useState(steps);
  const current = items[index];
  const completedCount = useMemo(() => items.filter((step) => step.completed).length, [items]);

  async function completeCurrent() {
    await fetch(`/api/rooms/${analysisId}/steps/${current.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true })
    });

    const nextItems = items.map((item) => (item.id === current.id ? { ...item, completed: true } : item));
    setItems(nextItems);

    if (index >= items.length - 1) {
      router.push(`/complete/${analysisId}`);
    } else {
      setIndex(index + 1);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.push(`/analysis/${analysisId}`)}
          className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white"
          aria-label="分析へ戻る"
        >
          <ArrowLeft aria-hidden className="h-5 w-5" />
        </button>
        <p className="text-sm font-semibold text-slate-600">
          ステップ {index + 1} / {items.length}
        </p>
      </div>

      <div className="mb-5 h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-fern" style={{ width: `${(completedCount / items.length) * 100}%` }} />
      </div>

      <section className="flex flex-1 flex-col justify-center rounded-lg border border-line bg-white p-6 shadow-soft">
        <div className="mb-5 inline-flex w-fit items-center gap-2 rounded bg-mint px-3 py-2 text-sm font-semibold text-fern">
          <Clock aria-hidden className="h-4 w-4" />
          目安 {current.estimated_minutes}分
        </div>
        <h1 className="text-3xl font-bold leading-tight text-ink">{current.title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-700">{current.description}</p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-3 text-sm font-semibold text-ink disabled:opacity-50"
          >
            <ArrowLeft aria-hidden className="h-5 w-5" />
            前へ
          </button>
          <button
            type="button"
            onClick={completeCurrent}
            className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-fern px-4 py-3 text-sm font-semibold text-white"
          >
            {index >= items.length - 1 ? <Check aria-hidden className="h-5 w-5" /> : <ArrowRight aria-hidden className="h-5 w-5" />}
            {index >= items.length - 1 ? "完了" : "完了して次へ"}
          </button>
        </div>
      </section>
    </div>
  );
}
