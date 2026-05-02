import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getAnalysis, setIdealImageUrl } from "@/lib/analysis-store";
import { buildIdealImagePrompt } from "@/lib/prompts";
import { badRequest, validateAnalysisId } from "@/lib/validate";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const OPENAI_CDN_HOSTS = new Set([
  "oaidalleapiprodcus.blob.core.windows.net",
  "oaidalleapiprodscus.blob.core.windows.net",
  "cdn.openai.com"
]);

const MAX_DOWNLOADED_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request, { params }: { params: { analysisId: string } }) {
  const limited = checkRateLimit(request, "generate-image", 5, 60_000);
  if (limited) return limited;

  const err = validateAnalysisId(params.analysisId);
  if (err) return badRequest(err);

  const analysis = await getAnalysis(params.analysisId);

  if (!analysis) {
    const imageUrl = await generatePlaceholderPng(params.analysisId, "整った部屋のイメージ");
    return NextResponse.json({ imageUrl });
  }

  if (analysis.idealImageUrl) {
    return NextResponse.json({ imageUrl: analysis.idealImageUrl });
  }

  if (!process.env.OPENAI_API_KEY) {
    const imageUrl = await generatePlaceholderPng(params.analysisId, analysis.result.layout.concept);
    await setIdealImageUrl(params.analysisId, imageUrl);
    return NextResponse.json({ imageUrl });
  }

  try {
    const prompt = buildIdealImagePrompt(analysis.result.layout, analysis.result.room_type);
    const imageUrl = await generateWithOpenAI(params.analysisId, prompt);
    await setIdealImageUrl(params.analysisId, imageUrl);
    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Image generation failed, falling back to placeholder:", error);
    const imageUrl = await generatePlaceholderPng(params.analysisId, analysis.result.layout.concept);
    await setIdealImageUrl(params.analysisId, imageUrl);
    return NextResponse.json({ imageUrl });
  }
}

async function generateWithOpenAI(analysisId: string, prompt: string): Promise<string> {
  const model = process.env.IMAGE_MODEL ?? "dall-e-3";
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model,
      prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
      response_format: "b64_json"
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI image generation failed: ${response.status} ${body}`);
  }

  const data = (await response.json()) as { data: Array<{ url?: string; b64_json?: string }> };
  const item = data.data[0];

  if (item.b64_json) return saveBase64Image(analysisId, item.b64_json);
  if (item.url) return downloadAndSave(analysisId, item.url);
  throw new Error("OpenAI returned no image data");
}

async function saveBase64Image(analysisId: string, b64: string): Promise<string> {
  const buffer = Buffer.from(b64, "base64");
  return saveImageBuffer(analysisId, buffer, "jpg");
}

async function downloadAndSave(analysisId: string, url: string): Promise<string> {
  const parsed = new URL(url);
  if (!OPENAI_CDN_HOSTS.has(parsed.hostname)) {
    throw new Error(`Unexpected image host: ${parsed.hostname}`);
  }

  const imageResponse = await fetch(url, {
    signal: AbortSignal.timeout(15_000)
  });

  if (!imageResponse.ok) throw new Error(`Failed to download image: ${imageResponse.status}`);

  const contentLength = imageResponse.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_DOWNLOADED_SIZE) {
    throw new Error("Downloaded image exceeds size limit");
  }

  const buffer = Buffer.from(await imageResponse.arrayBuffer());
  if (buffer.byteLength > MAX_DOWNLOADED_SIZE) {
    throw new Error("Downloaded image exceeds size limit");
  }

  return saveImageBuffer(analysisId, buffer, "jpg");
}

async function saveImageBuffer(analysisId: string, buffer: Buffer, extension: "jpg" | "png"): Promise<string> {
  const imagesDir = path.join(process.cwd(), "tmp", "images");
  await mkdir(imagesDir, { recursive: true });
  const fileName = `${analysisId}-ideal.${extension}`;
  await writeFile(path.join(imagesDir, fileName), buffer);
  return `/api/rooms/${analysisId}/image/${fileName}`;
}

async function generatePlaceholderPng(analysisId: string, concept: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720">
      <rect width="960" height="720" fill="#fbf8f2"/>
      <rect x="70" y="110" width="820" height="500" rx="18" fill="#dceee4"/>
      <rect x="130" y="185" width="330" height="245" rx="10" fill="#ffffff"/>
      <rect x="520" y="190" width="245" height="155" rx="10" fill="#b9674f" opacity=".35"/>
      <rect x="515" y="385" width="315" height="75" rx="8" fill="#426b55" opacity=".35"/>
      <path d="M135 515h690" stroke="#426b55" stroke-width="18" stroke-linecap="round" opacity=".35"/>
      <text x="480" y="650" text-anchor="middle" font-family="Arial" font-size="28" fill="#1f2933">${escapeXml(
        concept
      )}</text>
    </svg>
  `;
  const output = await sharp(Buffer.from(svg)).png().toBuffer();
  return saveImageBuffer(analysisId, output, "png");
}

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => {
    const map: Record<string, string> = { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" };
    return map[char];
  });
}
