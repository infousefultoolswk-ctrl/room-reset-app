import { NextResponse } from "next/server";
import { getAnalysisErrorResponse, analyzeRoom } from "@/lib/analyzer";
import { saveAnalysis } from "@/lib/analysis-store";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveUploadedImages } from "@/lib/storage";
import type { Goal, RoomType, StoredAnalysis } from "@/types/room";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per image
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/heic", "image/heif"]);
const allowedRoomTypes = new Set(["auto", "desk", "living", "closet", "bedroom", "kitchen", "other"]);
const allowedGoals = new Set(["cleanup", "storage", "layout", "ideal_image", "all"]);

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "analyze", 10, 60_000);
  if (limited) return limited;

  try {
    const formData = await request.formData();
    const files = formData.getAll("images").filter((item): item is File => item instanceof File && item.size > 0);
    const roomType = String(formData.get("roomType") ?? "auto") as RoomType;
    const goal = String(formData.get("goal") ?? "all") as Goal;

    if (files.length < 1 || files.length > 3) {
      return NextResponse.json({ error: "画像は1から3枚で送信してください。" }, { status: 400 });
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "画像は1枚あたり10MB以下にしてください。" }, { status: 400 });
      }
      if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
        return NextResponse.json({ error: "JPEG、PNG、HEIC 形式の画像を送信してください。" }, { status: 400 });
      }
    }

    if (!allowedRoomTypes.has(roomType) || !allowedGoals.has(goal)) {
      return NextResponse.json({ error: "入力値が不正です。" }, { status: 400 });
    }

    const analysisId = `ana_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
    const { imageUrls, imageInputs } = await saveUploadedImages(files, analysisId);
    const result = await analyzeRoom({ images: imageInputs, roomType, goal });
    const now = new Date().toISOString();

    const analysis: StoredAnalysis = {
      analysisId,
      roomType: result.room_type,
      title: `${roomTitle(result.room_type)}のリセット`,
      imageUrls,
      result,
      status: "completed",
      idealImageUrl: null,
      createdAt: now,
      updatedAt: now
    };

    await saveAnalysis(analysis);
    return NextResponse.json({ analysisId, status: "completed" });
  } catch (error) {
    console.error(error);
    const response = getAnalysisErrorResponse(error);
    return NextResponse.json({ error: response.message }, { status: response.status });
  }
}

function roomTitle(roomType: string) {
  const labels: Record<string, string> = {
    desk: "デスク",
    living: "リビング",
    closet: "収納",
    bedroom: "寝室",
    kitchen: "キッチン",
    other: "部屋"
  };
  return labels[roomType] ?? "部屋";
}
