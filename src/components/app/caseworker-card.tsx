import { Mail, Phone } from "lucide-react";
import type { Child } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CaseworkerContactCard({
  child,
  className,
  compact = false,
}: {
  child: Child;
  className?: string;
  compact?: boolean;
}) {
  if (!child.caseworker_name && !child.caseworker_phone && !child.caseworker_email) {
    return null;
  }
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card",
        compact ? "p-3" : "p-4",
        className,
      )}
    >
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        Caseworker
      </div>
      <div className="mt-1 text-sm font-medium text-foreground">
        {child.caseworker_name ?? "—"}
        {child.agency_name && (
          <span className="font-normal text-muted-foreground"> · {child.agency_name}</span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-sm">
        {child.caseworker_phone && (
          <a
            href={`tel:${child.caseworker_phone}`}
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <Phone className="size-4" />
            {child.caseworker_phone}
          </a>
        )}
        {child.caseworker_email && (
          <a
            href={`mailto:${child.caseworker_email}`}
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <Mail className="size-4" />
            {child.caseworker_email}
          </a>
        )}
      </div>
    </div>
  );
}
