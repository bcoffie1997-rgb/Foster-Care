"use client";

import { notFound } from "next/navigation";
import { Pencil, Pill, Power } from "lucide-react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { MedFormDialog } from "@/components/app/med-form-dialog";
import { CodeChip } from "@/components/app/code-chip";
import { formatDate, formatDateTime } from "@/lib/format";
import { toast } from "sonner";

export function MedicationDetail({ id }: { id: string }) {
  const { medications, medLog, children, deactivateMedication } = useStore();
  const med = medications.find((m) => m.id === id);
  if (!med) return notFound();
  const child = children.find((c) => c.id === med.child_id);
  if (!child) return notFound();

  const history = medLog
    .filter((e) => e.medication_id === med.id)
    .sort((a, b) => b.scheduled_for.localeCompare(a.scheduled_for));

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/medications"
        backLabel="Medications"
        title={med.name}
        subtitle={`${med.dose} · ${med.route} · ${med.schedule_times.join(", ")}`}
        action={
          <div className="flex gap-2">
            {med.active && (
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => {
                  if (confirm(`Deactivate ${med.name}? Past doses stay in the record.`)) {
                    deactivateMedication(med.id);
                    toast.success(`${med.name} deactivated`);
                  }
                }}
              >
                <Power className="size-4" />
                Deactivate
              </Button>
            )}
            <MedFormDialog
              childId={med.child_id}
              medication={med}
              trigger={
                <Button className="gap-1.5">
                  <Pencil className="size-4" />
                  Edit
                </Button>
              }
            />
          </div>
        }
      />

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Pill className="size-4 text-primary" />
          Details
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <Stat label="Child" value={`${child.first_name}${child.last_initial ? ` ${child.last_initial}.` : ""}`} />
          <Stat label="Status" value={med.active ? "Active" : "Inactive"} />
          <Stat label="Psychotropic" value={med.is_psychotropic ? "Yes" : "No"} />
          <Stat label="OTC" value={med.is_otc ? "Yes" : "No"} />
          <Stat label="Prescriber" value={med.prescriber_name ?? "—"} />
          <Stat label="Prescriber phone" value={med.prescriber_phone ?? "—"} />
          <Stat label="Start" value={formatDate(med.start_date)} />
          <Stat label="End" value={formatDate(med.end_date)} />
        </dl>
        {med.notes && (
          <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
            {med.notes}
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold">Administration history</h2>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No doses logged yet. Log from the Today screen.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-3 p-4 text-sm"
              >
                <div className="min-w-0">
                  <div className="font-medium">
                    {formatDateTime(entry.scheduled_for)}
                  </div>
                  {entry.given_at && entry.status === "given" && (
                    <div className="text-xs text-muted-foreground">
                      Given {formatDateTime(entry.given_at)}
                    </div>
                  )}
                  {entry.notes && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {entry.notes}
                    </p>
                  )}
                </div>
                <CodeChip status={entry.status} withLabel />
              </li>
            ))}
          </ul>
        )}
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
