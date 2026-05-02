import { NextResponse } from "next/server";

interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();

function isAllowed(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = store.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => now - t < windowMs);
  if (recent.length >= maxRequests) {
    store.set(key, { timestamps: recent });
    return false;
  }
  recent.push(now);
  store.set(key, { timestamps: recent });
  return true;
}

function getIp(request: Request): string {
  return (
    (request as { headers: { get: (k: string) => string | null } }).headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export function checkRateLimit(
  request: Request,
  route: string,
  maxRequests: number,
  windowMs: number
): NextResponse | null {
  const ip = getIp(request);
  const key = `${route}:${ip}`;
  if (!isAllowed(key, maxRequests, windowMs)) {
    return NextResponse.json({ error: "リクエストが多すぎます。しばらく待ってから再試行してください。" }, { status: 429 });
  }
  return null;
}
