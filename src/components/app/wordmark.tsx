import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  href = "/today",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 font-heading text-lg font-semibold tracking-tight",
        className,
      )}
    >
      <span
        aria-hidden
        className="inline-flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-bold"
      >
        F
      </span>
      <span>
        <span className="text-primary">Foster</span>
        <span className="text-foreground">Log</span>
      </span>
    </Link>
  );
}
