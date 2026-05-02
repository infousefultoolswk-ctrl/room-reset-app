import { normalizeAnalysisResult, parseJsonObject } from "@/lib/analysis-normalize";
import { buildUserPrompt, SYSTEM_PROMPT } from "@/lib/prompts";
import { roomAnalysisSchema } from "@/lib/schemas";
import type { Goal, RoomAnalysisResult, RoomType } from "@/types/room";

type ImageInput = { mimeType: string; dataUrl: string };

export async function analyzeRoomWithOllama(params: {
  images: ImageInput[];
  roomType: RoomType;
  goal: Goal;
}): Promise<RoomAnalysisResult> {
  const baseUrl = (process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434").replace(/\/$/, "");
  const model = process.env.OLLAMA_MODEL ?? "qwen2.5vl:3b";

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      format: roomAnalysisSchema,
      options: {
        temperature: 0.2,
        num_predict: 1400
      },
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        {
          role: "user",
          content: buildUserPrompt(params.roomType, params.goal),
          images: params.images.map((image) => stripDataUrlPrefix(image.dataUrl))
        }
      ]
    })
  }).catch((error) => {
    throw new OllamaRequestError(
      0,
      `Ollama に接続できません。Ollama を起動し、モデルを取得してください: ollama pull ${model}`,
      error instanceof Error ? error.message : String(error)
    );
  });

  if (!response.ok) {
    const body = await response.text();
    throw new OllamaRequestError(response.status, ollamaErrorMessage(response.status, body, model), body);
  }

  const payload = (await response.json()) as { message?: { content?: string }; response?: string };
  const content = payload.message?.content ?? payload.response;
  if (!content) {
    throw new OllamaRequestError(502, "Ollama の応答が空でした。", JSON.stringify(payload));
  }

  return normalizeAnalysisResult(parseJsonObject(content));
}

function stripDataUrlPrefix(dataUrl: string) {
  const commaIndex = dataUrl.indexOf(",");
  return commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
}

function ollamaErrorMessage(status: number, body: string, model: string) {
  if (status === 404 || body.toLowerCase().includes("not found")) {
    return `Ollama モデルが見つかりません。先に実行してください: ollama pull ${model}`;
  }
  return "Ollama での画像解析に失敗しました。Ollama のログとモデル名を確認してください。";
}

export class OllamaRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly userMessage: string,
    public readonly body: string
  ) {
    super(`Ollama analysis failed: ${status} ${body}`);
  }
}
