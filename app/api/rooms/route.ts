import { NextResponse } from "next/server";
import { listAnalyses } from "@/lib/analysis-store";

export async function GET() {
  const analyses = await listAnalyses();
  return NextResponse.json({ analyses });
}
