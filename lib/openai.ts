import { normalizeAnalysisResult, parseJsonObject } from "@/lib/analysis-normalize";
import { createFallbackAnalysis } from "@/lib/fallback-analysis";
import { buildUserPrompt, SYSTEM_PROMPT } from "@/lib/prompts";
import { roomAnalysisSchema } from "@/lib/schemas";
import type { Goal, RoomAnalysisResult, RoomType } from "@/types/room";

type ImageInput = { mimeType: string; dataUrl: string };

export async function analyzeRoomWithOpenAI(params: {
  images: ImageInput[];
  roomType: RoomType;
  goal: Goal;
}): Promise<RoomAnalysisResult> {
  if (!process.env.OPENAI_API_KEY) {
    return createFallbackAnalysis(params.roomType, params.goal);
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      instructions: SYSTEM_PROMPT,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: buildUserPrompt(params.roomType, params.goal) },
            ...params.images.map((image) => ({
              type: "input_image",
              image_url: image.dataUrl,
              detail: "auto"
            }))
          ]
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "room_analysis",
          strict: true,
          schema: roomAnalysisSchema
        }
      }
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new OpenAIRequestError(response.status, body);
  }

  const payload = await response.json();
  const text = extractOutputText(payload);
  return normalizeAnalysisResult(parseJsonObject(text));
}

function extractOutputText(payload: any) {
  if (typeof payload.output_text === "string") return payload.output_text;
  const output = payload.output ?? [];
  for (const item of output) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        return content.text;
      }
    }
  }
  throw new Error("OpenAI response did not include output_text");
}

export class OpenAIRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: string
  ) {
    super(`OpenAI analysis failed: ${status} ${body}`);
  }

  get code() {
    try {
      const parsed = JSON.parse(this.body) as { error?: { code?: string; type?: string; message?: string } };
      return parsed.error?.code ?? parsed.error?.type ?? null;
    } catch {
      return null;
    }
  }

  get userMessage() {
    if (this.status === 429 && this.code === "insufficient_quota") {
      return "AI 解析サービスの利用枠が不足しています。しばらく後で再試行してください。";
    }
    if (this.status === 400 && this.code === "invalid_value") {
      return "画像を読み取れませんでした。JPEG または PNG の部屋写真で再試行してください。";
    }
    if (this.status === 401) {
      return "AI 解析サービスの認証に失敗しました。管理者にお問い合わせください。";
    }
    if (this.status === 429) {
      return "リクエストが多すぎます。少し待ってから再試行してください。";
    }
    return "解析に失敗しました。しばらく後で再試行してください。";
  }
}
