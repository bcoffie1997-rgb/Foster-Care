"use client";

import { notFound } from "next/navigation";
import { useState } from "react";
import { Calendar, Check, X } from "lucide-react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/format";
import { toast } from "sonner";

export function AppointmentDetail({ id }: { id: string }) {
  const { appointments, markAppointmentAttended } = useStore();
  const appt = appointments.find((a) => a.id === id);
  if (!appt) return notFound();
  const [notes, setNotes] = useState(appt.outcome_notes ?? "");

  function mark(attended: boolean) {
    markAppointmentAttended(appt!.id, attended, notes || undefined);
    toast.success(attended ? "Marked attended" : "Marked missed");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/appointments"
        backLabel="Appointments"
        title={appt.type === "visitation" ? "Bio-parent visit" : appt.type[0].toUpperCase() + appt.type.slice(1)}
        subtitle={formatDateTime(appt.scheduled_at)}
      />

      <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Calendar className="size-4 text-primary" />
          Details
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Stat label="Provider" value={appt.provider_name ?? "—"} />
          <Stat label="Location" value={appt.location ?? "—"} />
          <Stat
            label="Reminder"
            value={appt.reminder_sent ? "Sent" : "Pending (backend)"}
          />
          <Stat
            label="Attended"
            value={
              appt.attended === null
                ? "Not marked"
                : appt.attended
                  ? "Yes"
                  : "No"
            }
          />
        </dl>
        {appt.notes && (
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
            {appt.notes}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="text-base font-semibold">After the appointment</h2>
        <Textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Outcome notes — what was discussed, follow-up steps, next appointment date."
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => mark(true)} className="gap-1.5">
            <Check className="size-4" />
            Mark attended
          </Button>
          <Button onClick={() => mark(false)} variant="outline" className="gap-1.5">
            <X className="size-4" />
            Mark missed
          </Button>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}
