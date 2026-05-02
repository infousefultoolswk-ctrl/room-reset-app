import { createFallbackAnalysis } from "@/lib/fallback-analysis";
import { analyzeRoomWithOllama, OllamaRequestError } from "@/lib/ollama";
import { analyzeRoomWithOpenAI, OpenAIRequestError } from "@/lib/openai";
import type { Goal, RoomAnalysisResult, RoomType } from "@/types/room";

type ImageInput = { mimeType: string; dataUrl: string };
type Provider = "openai" | "ollama" | "fallback";

export async function analyzeRoom(params: {
  images: ImageInput[];
  roomType: RoomType;
  goal: Goal;
}): Promise<RoomAnalysisResult> {
  const provider = getProvider();

  if (provider === "fallback") {
    return createFallbackAnalysis(params.roomType, params.goal);
  }

  if (provider === "ollama") {
    return analyzeRoomWithOllama(params);
  }

  return analyzeRoomWithOpenAI(params);
}

export function getProvider(): Provider {
  const configured = process.env.AI_PROVIDER?.toLowerCase();
  if (configured === "ollama" || configured === "fallback" || configured === "openai") {
    return configured;
  }
  if (process.env.OPENAI_API_KEY) return "openai";
  return "fallback";
}

export function getAnalysisErrorResponse(error: unknown) {
  if (error instanceof OpenAIRequestError) {
    return {
      message: error.userMessage,
      status: error.status >= 500 ? 502 : 400
    };
  }

  if (error instanceof OllamaRequestError) {
    return {
      message: error.userMessage,
      status: error.status >= 500 || error.status === 0 ? 502 : 400
    };
  }

  return {
    message: "分析に失敗しました。サーバーログを確認してください。",
    status: 500
  };
}
