import { NextResponse } from "next/server";

const ANALYSIS_ID_RE = /^ana_[a-z0-9]{12}$/;
const STEP_ID_RE = /^step_[a-z0-9_]{1,32}$/;
const FILE_NAME_RE = /^[a-z0-9_-]+\.(jpg|jpeg|png)$/i;

export function validateAnalysisId(id: string): string | null {
  if (!ANALYSIS_ID_RE.test(id)) return "Invalid analysis ID format.";
  return null;
}

export function validateStepId(id: string): string | null {
  if (!STEP_ID_RE.test(id)) return "Invalid step ID format.";
  return null;
}

export function validateFileName(name: string): string | null {
  if (name.includes("..") || name.includes("/") || name.includes("\\")) {
    return "Invalid file name.";
  }
  if (!FILE_NAME_RE.test(name)) return "Invalid file name format.";
  return null;
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
