import { NextResponse } from "next/server";
import { updateStep } from "@/lib/analysis-store";
import { badRequest, validateAnalysisId, validateStepId } from "@/lib/validate";

export async function PATCH(request: Request, { params }: { params: { analysisId: string; stepId: string } }) {
  const idErr = validateAnalysisId(params.analysisId);
  if (idErr) return badRequest(idErr);

  const stepErr = validateStepId(params.stepId);
  if (stepErr) return badRequest(stepErr);

  const body = (await request.json().catch(() => null)) as { completed?: unknown } | null;
  if (typeof body?.completed !== "boolean") {
    return NextResponse.json({ error: "completed は boolean で指定してください。" }, { status: 400 });
  }

  const step = await updateStep(params.analysisId, params.stepId, body.completed);
  if (!step) {
    return NextResponse.json({ error: "ステップが見つかりません。" }, { status: 404 });
  }

  return NextResponse.json({
    stepId: step.id,
    completed: step.completed,
    completedAt: step.completedAt ?? null
  });
}
