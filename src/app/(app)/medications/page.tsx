"use client";

import Link from "next/link";
import { Pill, ArrowRight, Users } from "lucide-react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { MedFormDialog } from "@/components/app/med-form-dialog";

export default function MedicationsPage() {
  const { activeChild, medications, medLog } = useStore();

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader title="Medications" />
        <EmptyState
          icon={Users}
          title="Add a child first"
          description="Medications are scoped to a child. Add a child profile to get started."
          action={
            <Button asChild>
              <Link href="/children/new">Add a child</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const meds = medications.filter((m) => m.child_id === activeChild.id);
  const active = meds.filter((m) => m.active);
  const inactive = meds.filter((m) => !m.active);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medications"
        subtitle={`For ${activeChild.first_name}. ${active.length} active.`}
        action={<MedFormDialog childId={activeChild.id} />}
      />

      {active.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No medications yet"
          description="Add a medication with its schedule and dose to start tracking."
          action={<MedFormDialog childId={activeChild.id} />}
        />
      ) : (
        <ul className="space-y-3">
          {active.map((m) => {
            const recent = medLog
              .filter((e) => e.medication_id === m.id)
              .slice(0, 1)[0];
            return (
              <li key={m.id}>
                <Link
                  href={`/medications/${m.id}`}
                  className="block rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-primary/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Pill className="size-4 text-primary" />
                        <h3 className="text-base font-semibold">{m.name}</h3>
                        {m.is_psychotropic && (
                          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-primary">
                            Psych
                          </span>
                        )}
                        {m.is_otc && (
                          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                            OTC
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-sm text-muted-foreground">
                        {m.dose} · {m.route} · {m.schedule_times.join(", ")}
                      </div>
                      {m.prescriber_name && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          Prescriber: {m.prescriber_name}
                        </div>
                      )}
                      {recent && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          Last log: {recent.status}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {inactive.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-medium text-muted-foreground">
            Inactive ({inactive.length})
          </h2>
          <ul className="space-y-2">
            {inactive.map((m) => (
              <li
                key={m.id}
                className="rounded-xl border border-dashed border-border bg-card/60 p-3 text-sm text-muted-foreground"
              >
                {m.name} · {m.dose}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
