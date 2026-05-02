import { notFound } from "next/navigation";
import { CompletionScreen } from "@/components/CompletionScreen";
import { getAnalysis } from "@/lib/analysis-store";

export default async function CompletePage({ params }: { params: { id: string } }) {
  const analysis = await getAnalysis(params.id);
  if (!analysis) notFound();

  return <CompletionScreen analysis={analysis} />;
}
