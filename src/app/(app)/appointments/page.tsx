"use client";

import Link from "next/link";
import { Calendar, Plus, Users } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { formatDate, formatRelative } from "@/lib/format";

export default function AppointmentsPage() {
  const { activeChild, appointments } = useStore();
  const [tab, setTab] = useState("upcoming");

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader title="Appointments" />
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

  const child = activeChild;
  const now = Date.now();
  const upcoming = appointments
    .filter(
      (a) => a.child_id === child.id && new Date(a.scheduled_at).getTime() >= now,
    )
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const past = appointments
    .filter(
      (a) => a.child_id === child.id && new Date(a.scheduled_at).getTime() < now,
    )
    .sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle={`For ${child.first_name}. Email reminders ship with the backend.`}
        action={
          <Button asChild className="gap-1.5">
            <Link href="/appointments/new">
              <Plus className="size-4" />
              Add appointment
            </Link>
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-4">
          {upcoming.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No upcoming appointments"
              action={
                <Button asChild>
                  <Link href="/appointments/new">Add appointment</Link>
                </Button>
              }
            />
          ) : (
            <List items={upcoming} />
          )}
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          {past.length === 0 ? (
            <EmptyState icon={Calendar} title="No past appointments" />
          ) : (
            <List items={past} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function List({
  items,
}: {
  items: ReturnType<typeof useStore>["appointments"];
}) {
  return (
    <ul className="space-y-3">
      {items.map((a) => (
        <li key={a.id}>
          <Link
            href={`/appointments/${a.id}`}
            className="block rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-primary/5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-primary" />
                  <h3 className="text-sm font-semibold capitalize">
                    {a.type === "visitation" ? "Bio-parent visit" : a.type}
                  </h3>
                </div>
                {a.provider_name && (
                  <p className="mt-0.5 text-sm text-foreground/90">
                    {a.provider_name}
                  </p>
                )}
                {a.location && (
                  <p className="text-xs text-muted-foreground">{a.location}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(a.scheduled_at, "EEE MMM d, h:mm a")} ·{" "}
                  {formatRelative(a.scheduled_at)}
                </p>
              </div>
              {a.attended === true && (
                <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium">
                  Attended
                </span>
              )}
              {a.attended === false && (
                <span className="rounded-full bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 text-[11px] font-medium">
                  Missed
                </span>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
