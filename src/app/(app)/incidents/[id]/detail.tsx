"use client";

import { notFound } from "next/navigation";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { SeverityChip } from "@/components/app/severity-chip";
import { CaseworkerContactCard } from "@/components/app/caseworker-card";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { toast } from "sonner";

export function IncidentDetail({ id }: { id: string }) {
  const { incidents, children, markIncidentNotified } = useStore();
  const incident = incidents.find((i) => i.id === id);
  if (!incident) return notFound();
  const child = children.find((c) => c.id === incident.child_id);
  if (!child) return notFound();

  const showBanner =
    (incident.severity === "high" || incident.severity === "critical") &&
    !incident.notified_caseworker;

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/incidents"
        backLabel="Incidents"
        title={`${incident.category[0].toUpperCase()}${incident.category.slice(1)} incident`}
        subtitle={`${formatDateTime(incident.occurred_at)} · ${incident.location}`}
        action={<SeverityChip severity={incident.severity} />}
      />

      {showBanner && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <h3 className="text-sm font-semibold text-red-700">
            Report within 24 hours
          </h3>
          <p className="mt-1 text-xs text-red-700/80">
            Florida requires same-day notification for high/critical incidents.
          </p>
          <div className="mt-3">
            <CaseworkerContactCard child={child} compact />
          </div>
          <Button
            className="mt-3 gap-1.5"
            onClick={() => {
              markIncidentNotified(incident.id);
              toast.success("Marked as notified");
            }}
          >
            Mark caseworker notified
          </Button>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">What happened</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/90">
          {incident.description}
        </p>
      </section>

      {incident.action_taken && (
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Action taken</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/90">
            {incident.action_taken}
          </p>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Notification</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Caseworker notified
            </dt>
            <dd>{incident.notified_caseworker ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Notified at
            </dt>
            <dd>{incident.notified_at ? formatDateTime(incident.notified_at) : "—"}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
