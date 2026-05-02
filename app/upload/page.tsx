import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ImageUploadCard } from "@/components/ImageUploadCard";

export default function UploadPage() {
  return (
    <main className="min-h-screen px-5 py-6">
      <div className="mx-auto mb-5 max-w-3xl">
        <Link
          href="/"
          className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white"
          aria-label="ホームへ戻る"
        >
          <ArrowLeft aria-hidden className="h-5 w-5" />
        </Link>
      </div>
      <Suspense>
        <ImageUploadCard />
      </Suspense>
    </main>
  );
}
