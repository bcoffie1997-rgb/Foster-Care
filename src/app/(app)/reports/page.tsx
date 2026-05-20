"use client";

import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

export default function ReportsPage() {
  const { reports, children } = useStore();
  const sorted = [...reports].sort((a, b) =>
    b.generated_at.localeCompare(a.generated_at),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Weekly and monthly reports for caseworker handoff."
        action={
          <Button asChild className="gap-1.5">
            <Link href="/reports/new">
              <Plus className="size-4" />
              New report
            </Link>
          </Button>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports yet"
          description="Generate a weekly or monthly PDF when you're ready to hand off to your caseworker."
          action={
            <Button asChild>
              <Link href="/reports/new">New report</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {sorted.map((r) => {
            const child = children.find((c) => c.id === r.child_id);
            return (
              <li key={r.id}>
                <Link
                  href={`/reports/${r.id}`}
                  className="block rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-primary/5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold capitalize">
                        {r.report_type} report — {child?.first_name ?? "—"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(r.period_start)} – {formatDate(r.period_end)} ·
                        Generated {formatDate(r.generated_at)}
                      </div>
                    </div>
                    <FileText className="size-4 text-muted-foreground" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
