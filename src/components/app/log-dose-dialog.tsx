"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CodeChip } from "./code-chip";
import { MED_STATUS_META, MED_STATUS_ORDER, STATUSES_NEEDING_FOLLOWUP } from "@/lib/codes";
import type { MedStatus } from "@/lib/types";
import type { ScheduledDose } from "./med-dose-card";
import { useStore } from "@/lib/mock/provider";
import { CaseworkerContactCard } from "./caseworker-card";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dose: ScheduledDose;
  initialStatus?: MedStatus;
  initialNotes?: string;
}

export function LogDoseDialog({
  open,
  onOpenChange,
  dose,
  initialStatus = "given",
  initialNotes = "",
}: Props) {
  const { logDose, activeChild } = useStore();
  const [status, setStatus] = useState<MedStatus>(initialStatus);
  const [notes, setNotes] = useState(initialNotes);

  useEffect(() => {
    if (open) {
      setStatus(initialStatus);
      setNotes(initialNotes);
    }
  }, [open, initialStatus, initialNotes]);

  function handleSave() {
    logDose({
      medication_id: dose.medication.id,
      child_id: dose.medication.child_id,
      scheduled_for: dose.scheduledFor,
      status,
      given_at: status === "given" ? new Date().toISOString() : null,
      notes: notes.trim() || null,
    });
    if (STATUSES_NEEDING_FOLLOWUP.includes(status)) {
      toast.warning("Logged — please notify your caseworker", {
        description:
          "A refused or missed dose should be reported to your caseworker the same day.",
      });
    } else {
      toast.success(`Logged: ${MED_STATUS_META[status].label}`);
    }
    onOpenChange(false);
  }

  const needsFollowup = STATUSES_NEEDING_FOLLOWUP.includes(status);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log dose · {dose.medication.name}</DialogTitle>
          <DialogDescription>
            {dose.medication.dose} · scheduled {dose.scheduleTimeLabel}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {MED_STATUS_ORDER.map((s) => {
              const selected = s === status;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  <span className="mr-1 font-mono">{MED_STATUS_META[s].code}</span>
                  {MED_STATUS_META[s].label}
                </button>
              );
            })}
          </div>

          <div className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <CodeChip status={status} withLabel className="mr-2" />
            {MED_STATUS_META[status].description}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="dose-notes" className="text-sm font-medium">
              Notes <span className="text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="dose-notes"
              placeholder="Anything to add for the record? (e.g., 'took 15 min to settle')"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {needsFollowup && activeChild && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-sm font-medium text-red-700">
                Contact your caseworker
              </p>
              <p className="mt-0.5 text-xs text-red-700/80">
                Florida requires same-day notification for missed or refused
                psychotropic doses. This isn&apos;t medical advice — when in doubt, call.
              </p>
              <div className="mt-3">
                <CaseworkerContactCard child={activeChild} compact />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
