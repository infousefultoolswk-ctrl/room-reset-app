import type { RoomAnalysisResult } from "@/types/room";

type RawRoomAnalysisResult = Omit<RoomAnalysisResult, "cleanup_steps"> & {
  cleanup_steps: Array<Omit<RoomAnalysisResult["cleanup_steps"][number], "id" | "completed" | "completedAt">>;
};

export function normalizeAnalysisResult(parsed: RawRoomAnalysisResult): RoomAnalysisResult {
  return {
    ...parsed,
    problems: parsed.problems.slice(0, 5).map((problem) => ({
      ...problem,
      severity: Math.min(5, Math.max(1, Number(problem.severity) || 3))
    })),
    cleanup_steps: parsed.cleanup_steps.slice(0, 8).map((step, index) => ({
      ...step,
      id: `step_${String(index + 1).padStart(3, "0")}`,
      order: Number(step.order) || index + 1,
      estimated_minutes: Math.min(20, Math.max(3, Number(step.estimated_minutes) || 10)),
      completed: false,
      completedAt: null
    }))
  };
}

export function parseJsonObject(text: string) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("AI response did not contain a JSON object");
    return JSON.parse(match[0]);
  }
}
