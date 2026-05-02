import { Home, RotateCcw } from "lucide-react";
import { ActionLink } from "@/components/ActionLink";
import type { StoredAnalysis } from "@/types/room";

export function CompletionScreen({ analysis }: { analysis: StoredAnalysis }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-8">
      <section className="rounded-lg border border-line bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold text-clay">完了</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">部屋が整いました</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          この状態を保つには、短いルールを少数だけ続けるのが現実的です。
        </p>
        <div className="mt-6 space-y-2">
          {analysis.result.rules.map((rule) => (
            <div key={rule} className="rounded-md bg-mint px-3 py-2 text-sm font-semibold text-fern">
              {rule}
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <ActionLink href="/" icon={Home}>
            ホームへ
          </ActionLink>
          <ActionLink href={`/analysis/${analysis.analysisId}`} icon={RotateCcw} variant="secondary">
            結果を見る
          </ActionLink>
        </div>
      </section>
    </main>
  );
}
