import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function ActionLink({
  href,
  icon: Icon,
  children,
  variant = "primary"
}: {
  href: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
}) {
  const className =
    variant === "primary"
      ? "bg-fern text-white hover:bg-[#355844]"
      : "border border-line bg-white text-ink hover:bg-linen";

  return (
    <Link
      href={href}
      className={`focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold transition ${className}`}
    >
      {Icon ? <Icon aria-hidden className="h-5 w-5" /> : null}
      {children}
    </Link>
  );
}
