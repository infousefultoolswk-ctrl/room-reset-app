"use client";

import { useState } from "react";
import { ImageIcon, Loader2 } from "lucide-react";

export function IdealImageCard({ analysisId, imageUrl }: { analysisId: string; imageUrl: string | null }) {
  const [url, setUrl] = useState(imageUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/rooms/${analysisId}/generate-image`, { method: "POST" });
      const data = (await response.json()) as { imageUrl?: string; error?: string };
      if (!response.ok || !data.imageUrl) {
        throw new Error(data.error ?? "画像生成に失敗しました。");
      }
      setUrl(data.imageUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "画像生成に失敗しました。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <ImageIcon aria-hidden className="h-5 w-5 text-fern" />
        理想イメージ
      </h2>
      <div className="rounded-md border border-line bg-white p-4">
        {url ? (
          <img src={url} alt="理想の部屋イメージ" className="aspect-[4/3] w-full rounded-md object-cover" />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center rounded-md bg-linen p-4 text-center text-sm text-slate-600">
            レイアウト方針をもとに、整理後のイメージを表示できます。
          </div>
        )}
        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="focus-ring mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-linen disabled:opacity-60"
        >
          {loading ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <ImageIcon aria-hidden className="h-4 w-4" />}
          {url ? "再生成する" : "イメージを作る"}
        </button>
        {error ? <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      </div>
    </section>
  );
}
