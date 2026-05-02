import { RefreshCw } from "lucide-react";

interface Props {
  rules?: string[];
}

export function DailyResetChecklist({ rules }: Props) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <RefreshCw aria-hidden className="h-5 w-5 text-fern" />
        維持ルール
      </h2>
      <div className="rounded-md border border-line bg-white p-4">
        {rules && rules.length > 0 ? (
          <ul className="space-y-2">
            {rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-fern" />
                {rule}
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid gap-2 text-sm text-slate-700">
            <label className="flex gap-2">
              <input type="checkbox" className="accent-fern" /> 床にある物を1つ戻す
            </label>
            <label className="flex gap-2">
              <input type="checkbox" className="accent-fern" /> 作業面を半分空ける
            </label>
            <label className="flex gap-2">
              <input type="checkbox" className="accent-fern" /> 保留箱を3つだけ処理する
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
