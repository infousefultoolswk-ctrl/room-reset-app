"use client";

import { Camera, ImagePlus, RotateCcw } from "lucide-react";
import { ActionLink } from "@/components/ActionLink";
import type { StoredAnalysis } from "@/types/room";
import { roomTypeLabel } from "@/lib/format";

export function HomeScreen({ analyses }: { analyses: StoredAnalysis[] }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-6 sm:px-8">
      <section className="grid flex-1 items-center gap-8 py-6 md:grid-cols-[1fr_0.9fr]">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-clay">Room Reset</p>
            <h1 className="text-4xl font-bold leading-tight text-ink sm:text-5xl">部屋リセット</h1>
            <p className="max-w-xl text-base leading-7 text-slate-700">
              写真から、今すぐ動ける片付け手順を作ります。まずは床と動線を空け、定位置を決めるところまで進めます。
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionLink href="/upload?capture=1" icon={Camera}>
              撮影する
            </ActionLink>
            <ActionLink href="/upload" icon={ImagePlus} variant="secondary">
              画像を選ぶ
            </ActionLink>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
          <div className="aspect-[4/3] bg-[linear-gradient(135deg,#dceee4_0%,#fbf8f2_50%,#e7ded2_100%)] p-5">
            <div className="grid h-full grid-cols-[1fr_0.8fr] gap-4">
              <div className="rounded-md bg-white/80 p-4">
                <div className="mb-4 h-3 w-24 rounded bg-fern/40" />
                <div className="h-28 rounded bg-mint" />
                <div className="mt-4 h-3 w-32 rounded bg-slate-300" />
                <div className="mt-2 h-3 w-20 rounded bg-slate-200" />
              </div>
              <div className="flex flex-col gap-4">
                <div className="h-24 rounded-md bg-clay/25" />
                <div className="flex-1 rounded-md bg-white/75" />
              </div>
            </div>
          </div>
          <div className="border-t border-line p-4">
            <p className="text-sm font-semibold text-ink">最初の行動へ変換</p>
            <p className="mt-1 text-sm text-slate-600">問題点、手順、収納案、維持ルールをまとめます。</p>
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <RotateCcw aria-hidden className="h-4 w-4" />
          最近の分析
        </div>
        {analyses.length === 0 ? (
          <p className="rounded-md border border-dashed border-line bg-white/60 p-4 text-sm text-slate-600">
            まだ分析はありません。
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {analyses.slice(0, 4).map((analysis) => (
              <a
                key={analysis.analysisId}
                href={`/analysis/${analysis.analysisId}`}
                className="focus-ring rounded-md border border-line bg-white p-4 transition hover:border-fern"
              >
                <p className="text-sm font-semibold text-ink">{analysis.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {roomTypeLabel(analysis.roomType)} ・ {new Date(analysis.createdAt).toLocaleString("ja-JP")}
                </p>
              </a>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
