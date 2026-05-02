"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const steps = [
  "画像を読み込んでいます...",
  "問題点を検出しています...",
  "片付け手順を作成しています...",
  "収納提案をまとめています...",
  "レイアウトを設計しています..."
];

export function AnalysisLoading() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 text-center">
      <Loader2 aria-hidden className="h-10 w-10 animate-spin text-fern" />
      <h1 className="mt-5 text-2xl font-bold text-ink">分析中</h1>
      <p className="mt-2 min-h-6 text-sm leading-6 text-slate-600 transition-all">{steps[stepIndex]}</p>
      <div className="mt-6 flex gap-1.5">
        {steps.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 w-8 rounded-full transition-colors ${index <= stepIndex ? "bg-fern" : "bg-line"}`}
          />
        ))}
      </div>
    </div>
  );
}
