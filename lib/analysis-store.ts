import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { StoredAnalysis } from "@/types/room";

const dbDir = path.join(process.cwd(), "tmp");
const dbFile = path.join(dbDir, "analyses.json");

export async function listAnalyses() {
  const data = await readDb();
  return Object.values(data).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAnalysis(id: string) {
  const data = await readDb();
  return data[id] ?? null;
}

export async function saveAnalysis(analysis: StoredAnalysis) {
  const data = await readDb();
  data[analysis.analysisId] = analysis;
  await writeDb(data);
  return analysis;
}

export async function updateStep(analysisId: string, stepId: string, completed: boolean) {
  const data = await readDb();
  const analysis = data[analysisId];
  if (!analysis) return null;

  const step = analysis.result.cleanup_steps.find((item) => item.id === stepId);
  if (!step) return null;

  step.completed = completed;
  step.completedAt = completed ? new Date().toISOString() : null;
  analysis.updatedAt = new Date().toISOString();
  await writeDb(data);
  return step;
}

export async function setIdealImageUrl(analysisId: string, imageUrl: string) {
  const data = await readDb();
  const analysis = data[analysisId];
  if (!analysis) return null;
  analysis.idealImageUrl = imageUrl;
  analysis.updatedAt = new Date().toISOString();
  await writeDb(data);
  return analysis;
}

async function readDb(): Promise<Record<string, StoredAnalysis>> {
  try {
    const raw = await readFile(dbFile, "utf8");
    return JSON.parse(raw) as Record<string, StoredAnalysis>;
  } catch {
    return {};
  }
}

async function writeDb(data: Record<string, StoredAnalysis>) {
  await mkdir(dbDir, { recursive: true });
  await writeFile(dbFile, JSON.stringify(data, null, 2), "utf8");
}
