import { notFound } from "next/navigation";
import { ExecutionStepCard } from "@/components/ExecutionStepCard";
import { getAnalysis } from "@/lib/analysis-store";

export default async function ExecutePage({ params }: { params: { id: string } }) {
  const analysis = await getAnalysis(params.id);
  if (!analysis) notFound();

  return <ExecutionStepCard analysisId={analysis.analysisId} steps={analysis.result.cleanup_steps} />;
}
