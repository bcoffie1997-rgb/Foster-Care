import { cn } from "@/lib/utils";
import { MED_STATUS_META } from "@/lib/codes";
import type { MedStatus } from "@/lib/types";

export function CodeChip({
  status,
  withLabel = false,
  className,
}: {
  status: MedStatus;
  withLabel?: boolean;
  className?: string;
}) {
  const meta = MED_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        `chip-code-${status}`,
        className,
      )}
      title={meta.description}
      aria-label={meta.label}
    >
      <span className="font-mono font-semibold">{meta.code}</span>
      {withLabel && <span>{meta.label}</span>}
    </span>
  );
}
