import { cn } from "@/lib/utils";
import { SEVERITY_META } from "@/lib/codes";
import type { IncidentSeverity } from "@/lib/types";

export function SeverityChip({
  severity,
  className,
}: {
  severity: IncidentSeverity;
  className?: string;
}) {
  const meta = SEVERITY_META[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        meta.chipClass,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
