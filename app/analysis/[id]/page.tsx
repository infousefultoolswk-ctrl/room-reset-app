import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Play } from "lucide-react";
import { CleanupChecklist } from "@/components/CleanupChecklist";
import { DailyResetChecklist } from "@/components/DailyResetChecklist";
import { IdealImageCard } from "@/components/IdealImageCard";
import { LayoutSummaryCard } from "@/components/LayoutSummaryCard";
import { ProblemList } from "@/components/ProblemList";
import { StorageSuggestionList } from "@/components/StorageSuggestionList";
import { getAnalysis } from "@/lib/analysis-store";
import { roomTypeLabel } from "@/lib/format";

export default async function AnalysisPage({ params }: { params: { id: string } }) {
  const analysis = await getAnalysis(params.id);
  if (!analysis) notFound();

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white"
          aria-label="ホームへ戻る"
        >
          <ArrowLeft aria-hidden className="h-5 w-5" />
        </Link>
        <Link
          href={`/execute/${analysis.analysisId}`}
          className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-fern px-4 py-2 text-sm font-semibold text-white"
        >
          <Play aria-hidden className="h-4 w-4" />
          実行モードへ
        </Link>
      </div>

      <section className="mb-8 rounded-lg border border-line bg-white p-5 shadow-soft">
        <p className="text-sm font-semibold text-clay">{roomTypeLabel(analysis.roomType)}</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">あなたの部屋の状態</h1>
        <p className="mt-3 text-base leading-7 text-slate-700">{analysis.result.summary}</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-6">
          <ProblemList problems={analysis.result.problems} />
          <CleanupChecklist analysisId={analysis.analysisId} steps={analysis.result.cleanup_steps} />
          <StorageSuggestionList items={analysis.result.storage_items} />
        </div>
        <div className="space-y-6">
          <IdealImageCard analysisId={analysis.analysisId} imageUrl={analysis.idealImageUrl} />
          <LayoutSummaryCard layout={analysis.result.layout} zones={analysis.result.zones} />
          <DailyResetChecklist rules={analysis.result.rules} />
        </div>
      </div>
    </main>
  );
}
