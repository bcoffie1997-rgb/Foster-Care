"use client";

import Link from "next/link";
import { Plus, Users, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/mock/provider";
import { ageFromDob, formatDate, initials } from "@/lib/format";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

export default function ChildrenListPage() {
  const { children } = useStore();
  const active = children.filter((c) => !c.archived);
  const archived = children.filter((c) => c.archived);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Children"
        subtitle={`${active.length} active${
          archived.length ? ` · ${archived.length} archived` : ""
        } · 4-child cap on free plan.`}
        action={
          <Button asChild className="gap-1.5">
            <Link href="/children/new">
              <Plus className="size-4" />
              Add a child
            </Link>
          </Button>
        }
      />

      {active.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Add your first child"
          description="Once you add a child, you can track meds, daily logs, and reports under their profile."
          action={
            <Button asChild>
              <Link href="/children/new">Add a child</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {active.map((c) => (
            <li key={c.id}>
              <Link
                href={`/children/${c.id}`}
                className="block rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="size-12">
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {initials(c.first_name, c.last_initial)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="text-base font-semibold">
                      {c.first_name}
                      {c.last_initial ? ` ${c.last_initial}.` : ""}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Age {ageFromDob(c.dob) ?? "—"} · {c.state} · placed{" "}
                      {formatDate(c.placement_date)}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {c.diagnoses.map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {archived.length > 0 && (
        <section>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Archive className="size-4" />
            Archived
          </div>
          <ul className="space-y-2">
            {archived.map((c) => (
              <li
                key={c.id}
                className="rounded-xl border border-dashed border-border bg-card/60 p-3 text-sm text-muted-foreground"
              >
                {c.first_name}
                {c.last_initial ? ` ${c.last_initial}.` : ""} — archived
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
