"use client";

import { useState } from "react";
import { Check, Pill, Clock } from "lucide-react";
import type { MedLogEntry, MedStatus, Medication } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CodeChip } from "./code-chip";
import { LogDoseDialog } from "./log-dose-dialog";
import { MED_STATUS_META } from "@/lib/codes";

export interface ScheduledDose {
  medication: Medication;
  scheduledFor: string; // ISO datetime for today at the scheduled time
  scheduleTimeLabel: string; // "7:30 AM"
  loggedEntry: MedLogEntry | null;
}

export function MedDoseCard({ dose }: { dose: ScheduledDose }) {
  const [open, setOpen] = useState(false);
  const logged = dose.loggedEntry;

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Pill className="size-4 text-primary" />
            <h3 className="text-base font-semibold truncate">{dose.medication.name}</h3>
            {dose.medication.is_psychotropic && (
              <span className="rounded-full bg-primary/10 text-primary text-[10px] uppercase tracking-wide px-1.5 py-0.5">
                Psych
              </span>
            )}
          </div>
          <div className="mt-0.5 text-sm text-muted-foreground">
            {dose.medication.dose} · {dose.medication.route}
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            Scheduled for {dose.scheduleTimeLabel}
          </div>
        </div>
        {logged ? (
          <div className="flex flex-col items-end gap-1">
            <CodeChip status={logged.status} withLabel />
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="text-xs text-muted-foreground hover:underline"
            >
              Change
            </button>
          </div>
        ) : (
          <div className="flex shrink-0 gap-2">
            <Button
              size="sm"
              onClick={() => setOpen(true)}
              className="gap-1.5"
              data-action="log-given"
            >
              <Check className="size-4" />
              Given
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setOpen(true)}
            >
              Other
            </Button>
          </div>
        )}
      </div>

      {logged?.notes && (
        <p className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          {logged.notes}
        </p>
      )}

      <LogDoseDialog
        open={open}
        onOpenChange={setOpen}
        dose={dose}
        initialStatus={logged?.status ?? "given"}
        initialNotes={logged?.notes ?? ""}
      />
    </div>
  );
}

// Helper for previewing what a status will say in the modal description
export function statusBlurb(status: MedStatus) {
  return MED_STATUS_META[status].description;
}
