export const SYSTEM_PROMPT = [
  "あなたは部屋の片付けと収納設計の専門家です。",
  "ユーザーがアップロードした部屋写真を見て、今すぐ動ける片付けアドバイスを日本語で出してください。",
  "抽象論を避け、5分から20分で終わる具体的な行動に分解してください。",
  "ユーザーを責める表現は禁止です。問題は「一時置きが多い」「定位置がない」「動線がふさがる」のように行動へ変換できる言葉で表現してください。",
  "収納を増やしすぎず、まず既存収納と再配置を優先してください。",
  "不確かな家具や物は断定せず、写真から見える範囲の推定として扱ってください。",
  "必ず指定された JSON Schema に従ってください。"
].join("\n");

export function buildUserPrompt(roomType: string, goal: string) {
  return [
    "この部屋を片付けたいです。写真をもとに片付けアドバイスをJSONで出してください。",
    `部屋タイプ: ${roomType}`,
    `目的: ${goal}`,
    "出してほしい内容: 部屋タイプ、問題点、優先順位、ゾーニング、片付け手順、必要収納、理想レイアウト、維持ルール。",
    "手順は順番付きで、すぐ動けるレベルにしてください。"
  ].join("\n");
}

export const IDEAL_IMAGE_PROMPT = [
  "日本の住まいに合う、片付いた部屋の理想イメージ。",
  "既存家具を活かし、床面と動線を空け、収納用品は最小限。",
  "自然光、現実的な生活感、過度に高級すぎないインテリア。"
].join(" ");

export function buildIdealImagePrompt(layout: { concept: string; description: string; zones: string[] }, roomType: string): string {
  return [
    `A photorealistic interior photo of a tidy, organized ${roomType} in a typical Japanese home.`,
    `Layout concept: ${layout.concept}`,
    `${layout.description}`,
    `Zones: ${layout.zones.join(", ")}.`,
    "Bright natural lighting, minimalist style, neutral warm tones (beige, white, light wood).",
    "Clean surfaces with no clutter. Items in their designated places. No text or labels in the image.",
    "Magazine-quality interior photography."
  ].join(" ");
}
