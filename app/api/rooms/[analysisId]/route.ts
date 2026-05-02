import { NextResponse } from "next/server";
import { getAnalysis } from "@/lib/analysis-store";
import { badRequest, validateAnalysisId } from "@/lib/validate";

export async function GET(_request: Request, { params }: { params: { analysisId: string } }) {
  const err = validateAnalysisId(params.analysisId);
  if (err) return badRequest(err);

  const analysis = await getAnalysis(params.analysisId);
  if (!analysis) {
    return NextResponse.json({ error: "分析が見つかりません。" }, { status: 404 });
  }
  return NextResponse.json(analysis);
}
