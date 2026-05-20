import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { num: 1, label: "Child" },
  { num: 2, label: "Medications" },
  { num: 3, label: "Done" },
];

export function OnboardingStepper({ active }: { active: 0 | 1 | 2 | 3 }) {
  // active=0 → welcome (none lit yet but show progress)
  // active=1 → child step
  // active=2 → meds step
  // active=3 → complete
  return (
    <ol className="flex items-center gap-2">
      {STEPS.map((s, i) => {
        const stepNum = i + 1;
        const isDone = active > stepNum;
        const isCurrent = active === stepNum;
        return (
          <li key={s.num} className="flex items-center gap-2">
            <div
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-semibold border transition-colors",
                isDone
                  ? "bg-primary text-primary-foreground border-primary"
                  : isCurrent
                    ? "border-primary text-primary bg-primary/10"
                    : "border-border text-muted-foreground bg-card",
              )}
              aria-current={isCurrent ? "step" : undefined}
            >
              {isDone ? <Check className="size-3.5" /> : stepNum}
            </div>
            <span
              className={cn(
                "hidden text-xs sm:inline",
                isCurrent ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <div
                aria-hidden
                className={cn(
                  "h-px w-6 sm:w-12",
                  isDone ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
