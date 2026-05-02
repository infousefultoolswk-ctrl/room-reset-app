"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Camera, ImagePlus, X } from "lucide-react";
import { AnalysisLoading } from "@/components/AnalysisLoading";
import type { Goal, RoomType } from "@/types/room";

const roomTypes: Array<{ value: RoomType; label: string }> = [
  { value: "auto", label: "自動" },
  { value: "desk", label: "デスク" },
  { value: "living", label: "リビング" },
  { value: "closet", label: "収納" },
  { value: "bedroom", label: "寝室" },
  { value: "kitchen", label: "キッチン" },
  { value: "other", label: "その他" }
];

const goals: Array<{ value: Goal; label: string }> = [
  { value: "all", label: "全部" },
  { value: "cleanup", label: "片付け" },
  { value: "storage", label: "収納" },
  { value: "layout", label: "配置" }
];

export function ImageUploadCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [files, setFiles] = useState<File[]>([]);
  const [roomType, setRoomType] = useState<RoomType>("auto");
  const [goal, setGoal] = useState<Goal>("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const useCapture = searchParams.get("capture") === "1";

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  async function submit() {
    setError("");
    if (files.length === 0) {
      setError("部屋の写真を1枚以上選んでください。");
      return;
    }

    setLoading(true);
    const body = new FormData();
    files.forEach((file) => body.append("images", file));
    body.append("roomType", roomType);
    body.append("goal", goal);

    const response = await fetch("/api/rooms/analyze", {
      method: "POST",
      body
    });

    if (!response.ok) {
      setLoading(false);
      const data = await response.json().catch(() => null);
      setError(data?.error ?? "分析に失敗しました。画像を変えて再試行してください。");
      return;
    }

    const data = (await response.json()) as { analysisId: string };
    router.push(`/analysis/${data.analysisId}`);
  }

  if (loading) {
    return <AnalysisLoading />;
  }

  return (
    <div className="mx-auto w-full max-w-3xl rounded-lg border border-line bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-mint text-fern">
          {useCapture ? <Camera aria-hidden className="h-5 w-5" /> : <ImagePlus aria-hidden className="h-5 w-5" />}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ink">部屋の写真を入れる</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">部屋全体が見える写真を1から3枚選んでください。</p>
        </div>
      </div>

      <label className="mt-6 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-line bg-linen p-5 text-center transition hover:border-fern">
        <ImagePlus aria-hidden className="h-8 w-8 text-fern" />
        <span className="mt-3 text-sm font-semibold text-ink">{useCapture ? "撮影または選択" : "画像を選択"}</span>
        <span className="mt-1 text-xs text-slate-500">JPEG / PNG / HEIC、3枚まで</span>
        <input
          className="sr-only"
          type="file"
          accept="image/*,.heic,.heif"
          capture={useCapture ? "environment" : undefined}
          multiple
          onChange={(event) => {
            const selected = Array.from(event.target.files ?? []).slice(0, 3);
            setFiles(selected);
          }}
        />
      </label>

      {previews.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {previews.map((src, index) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-md border border-line bg-slate-100">
              <img src={src} alt={`選択した画像 ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="画像を外す"
                className="focus-ring absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md bg-white text-ink shadow"
                onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              >
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-ink">
          部屋タイプ
          <select
            className="focus-ring mt-2 h-12 w-full rounded-md border border-line bg-white px-3"
            value={roomType}
            onChange={(event) => setRoomType(event.target.value as RoomType)}
          >
            {roomTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-ink">
          目的
          <select
            className="focus-ring mt-2 h-12 w-full rounded-md border border-line bg-white px-3"
            value={goal}
            onChange={(event) => setGoal(event.target.value as Goal)}
          >
            {goals.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <button
        type="button"
        className="focus-ring mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-fern px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#355844] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loading}
        onClick={submit}
      >
        <Camera aria-hidden className="h-5 w-5" />
        分析する
      </button>
    </div>
  );
}
