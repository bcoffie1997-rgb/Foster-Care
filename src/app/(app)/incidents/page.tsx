"use client";

import Link from "next/link";
import { AlertTriangle, Filter, Plus, Users } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { SeverityChip } from "@/components/app/severity-chip";
import { formatDate, formatRelative } from "@/lib/format";
import { INCIDENT_CATEGORIES } from "@/lib/codes";
import type { IncidentCategory, IncidentSeverity } from "@/lib/types";

const SEVS: IncidentSeverity[] = ["low", "moderate", "high", "critical"];

export default function IncidentsPage() {
  const { activeChild, incidents } = useStore();
  const [categoryFilter, setCategoryFilter] = useState<IncidentCategory | "">("");
  const [sevFilter, setSevFilter] = useState<IncidentSeverity | "">("");

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader title="Incidents" />
        <EmptyState
          icon={Users}
          title="Add a child first"
          action={
            <Button asChild>
              <Link href="/children/new">Add a child</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const filtered = incidents
    .filter((i) => i.child_id === activeChild.id)
    .filter((i) => !categoryFilter || i.category === categoryFilter)
    .filter((i) => !sevFilter || i.severity === sevFilter)
    .sort((a, b) => b.occurred_at.localeCompare(a.occurred_at));

  const needsFollowup = incidents.filter(
    (i) =>
      i.child_id === activeChild.id &&
      !i.notified_caseworker &&
      (i.severity === "high" || i.severity === "critical"),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incidents"
        subtitle={`For ${activeChild.first_name}. High and critical incidents need same-day notification.`}
        action={
          <Button asChild className="gap-1.5">
            <Link href="/incidents/new">
              <Plus className="size-4" />
              Log incident
            </Link>
          </Button>
        }
      />

      {needsFollowup.length > 0 && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="size-5 shrink-0 text-red-700" />
            <div>
              <h3 className="text-sm font-semibold text-red-700">
                {needsFollowup.length} incident{needsFollowup.length === 1 ? "" : "s"}{" "}
                pending caseworker notification
              </h3>
              <p className="mt-1 text-xs text-red-700/80">
                Florida requires same-day reporting of high/critical events. Tap an
                incident to mark notified.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Filter className="size-3.5" />
          Filters:
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as IncidentCategory | "")}
          className="rounded-md border border-border bg-background px-2 py-1 text-sm"
        >
          <option value="">All categories</option>
          {INCIDENT_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value as IncidentSeverity | "")}
          className="rounded-md border border-border bg-background px-2 py-1 text-sm"
        >
          <option value="">All severities</option>
          {SEVS.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        {(categoryFilter || sevFilter) && (
          <button
            type="button"
            className="text-xs text-muted-foreground hover:underline"
            onClick={() => {
              setCategoryFilter("");
              setSevFilter("");
            }}
          >
            Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No incidents match"
          description={
            incidents.filter((i) => i.child_id === activeChild.id).length === 0
              ? "Nothing logged for this child yet. Good day."
              : "Try clearing your filters."
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((i) => (
            <li key={i.id}>
              <Link
                href={`/incidents/${i.id}`}
                className="block rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold capitalize">
                      {i.category}
                    </span>
                    <span className="text-xs text-muted-foreground capitalize">
                      · {i.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!i.notified_caseworker &&
                      (i.severity === "high" || i.severity === "critical") && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                          Notify caseworker
                        </span>
                      )}
                    <SeverityChip severity={i.severity} />
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-foreground/90">
                  {i.description}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(i.occurred_at, "EEE MMM d, h:mm a")} ·{" "}
                  {formatRelative(i.occurred_at)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
