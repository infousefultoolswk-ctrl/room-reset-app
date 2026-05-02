import { HomeScreen } from "@/components/HomeScreen";
import { listAnalyses } from "@/lib/analysis-store";

export default async function Page() {
  const analyses = await listAnalyses();
  return <HomeScreen analyses={analyses} />;
}
