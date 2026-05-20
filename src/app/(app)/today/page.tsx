"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  ClipboardList,
  FileText,
  Pill,
  Plus,
  Users,
} from "lucide-react";
import { useMemo } from "react";
import { useStore } from "@/lib/mock/provider";
import { buildTodayDoses } from "@/lib/scheduling";
import { MedDoseCard } from "@/components/app/med-dose-card";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { ageFromDob, formatDate, formatRelative } from "@/lib/format";
import { isSameDay, parseISO } from "date-fns";
import { SeverityChip } from "@/components/app/severity-chip";

export default function TodayPage() {
  const {
    activeChild,
    activeChildren,
    medications,
    medLog,
    appointments,
    incidents,
    dailyLogs,
  } = useStore();

  const today = useMemo(() => new Date(), []);
  const doses = useMemo(
    () => buildTodayDoses(today, activeChild?.id ?? null, medications, medLog),
    [today, activeChild?.id, medications, medLog],
  );

  const upcoming = useMemo(() => {
    if (!activeChild) return [];
    return appointments
      .filter(
        (a) =>
          a.child_id === activeChild.id &&
          new Date(a.scheduled_at).getTime() >= today.getTime(),
      )
      .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))
      .slice(0, 3);
  }, [appointments, activeChild, today]);

  const recentIncidents = useMemo(() => {
    if (!activeChild) return [];
    return incidents
      .filter((i) => i.child_id === activeChild.id)
      .slice(0, 3);
  }, [incidents, activeChild]);

  const todaysLog = useMemo(() => {
    if (!activeChild) return null;
    return dailyLogs.find(
      (d) =>
        d.child_id === activeChild.id &&
        isSameDay(parseISO(d.log_date), today),
    );
  }, [dailyLogs, activeChild, today]);

  if (!activeChild && activeChildren.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
        <EmptyState
          icon={Users}
          title="Let's get set up"
          description="Add a child and pick the medicines they take — about 3 minutes from a phone."
          action={
            <Button asChild size="lg">
              <Link href="/onboarding/welcome" className="gap-1.5">
                <Plus className="size-4" />
                Start setup
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
        <p className="text-muted-foreground">
          Select a child from the switcher above.
        </p>
      </div>
    );
  }

  const greeting = greetingForNow();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {greeting}.
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s {activeChild.first_name}
          {activeChild.last_initial ? ` ${activeChild.last_initial}.` : ""}, age{" "}
          {ageFromDob(activeChild.dob) ?? "—"} ·{" "}
          {formatDate(today.toISOString(), "EEEE, MMM d")}.
        </p>
      </div>

      <section>
        <SectionHeader
          title="Today's medications"
          action={
            <Link
              href="/medications"
              className="text-sm font-medium text-primary hover:underline"
            >
              See all
            </Link>
          }
        />
        {doses.length === 0 ? (
          <EmptyState
            icon={Pill}
            title="No medications scheduled"
            description="Add a medication to start tracking doses."
            action={
              <Button asChild variant="outline">
                <Link href="/medications">Manage medications</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {doses.map((d) => (
              <MedDoseCard key={`${d.medication.id}-${d.scheduledFor}`} dose={d} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="Quick actions" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <QuickAction href="/log" icon={ClipboardList} label="Daily log" />
          <QuickAction
            href="/incidents/new"
            icon={AlertTriangle}
            label="Log incident"
          />
          <QuickAction
            href="/appointments/new"
            icon={Calendar}
            label="Add appointment"
          />
          <QuickAction href="/reports/new" icon={FileText} label="New report" />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <SectionHeader
            title="Upcoming appointments"
            small
            action={
              <Link
                href="/appointments"
                className="text-xs font-medium text-primary hover:underline"
              >
                All
              </Link>
            }
          />
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">None scheduled.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {upcoming.map((a) => (
                <li key={a.id} className="py-2.5 first:pt-0 last:pb-0">
                  <Link
                    href={`/appointments/${a.id}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium capitalize">
                        {a.type === "visitation" ? "Bio-parent visit" : a.type}
                        {a.provider_name && (
                          <span className="font-normal text-muted-foreground">
                            {" "}— {a.provider_name}
                          </span>
                        )}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDate(a.scheduled_at, "EEE MMM d · h:mm a")}
                      </span>
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {formatRelative(a.scheduled_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <SectionHeader
            title="Recent incidents"
            small
            action={
              <Link
                href="/incidents"
                className="text-xs font-medium text-primary hover:underline"
              >
                All
              </Link>
            }
          />
          {recentIncidents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing logged yet. Good day.
            </p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {recentIncidents.map((i) => (
                <li key={i.id} className="py-2.5 first:pt-0 last:pb-0">
                  <Link href={`/incidents/${i.id}`} className="block">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium capitalize">{i.category}</span>
                      <SeverityChip severity={i.severity} />
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {i.description}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {formatRelative(i.occurred_at)}
                      {!i.notified_caseworker && (i.severity === "high" || i.severity === "critical") && (
                        <span className="ml-2 text-red-600 font-medium">Notify caseworker</span>
                      )}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4">
        <SectionHeader
          title="Today's daily log"
          small
          action={
            <Link
              href="/log"
              className="text-xs font-medium text-primary hover:underline"
            >
              Open
            </Link>
          }
        />
        {todaysLog ? (
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <Stat label="Mood" value={todaysLog.mood ?? "—"} />
            <Stat
              label="Sleep"
              value={todaysLog.sleep_hours ? `${todaysLog.sleep_hours}h` : "—"}
            />
            <Stat
              label="School"
              value={
                todaysLog.school_attended === null
                  ? "—"
                  : todaysLog.school_attended
                    ? "Attended"
                    : "Absent"
              }
            />
            <Stat label="Appetite" value={todaysLog.appetite ?? "—"} />
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing logged for today yet.{" "}
            <Link href="/log" className="text-primary hover:underline">
              Start the daily log.
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}

function greetingForNow() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function SectionHeader({
  title,
  action,
  small,
}: {
  title: string;
  action?: React.ReactNode;
  small?: boolean;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className={small ? "text-sm font-semibold" : "text-base font-semibold"}>
        {title}
      </h2>
      {action}
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-start gap-1 rounded-xl border border-border bg-card p-3 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/5"
    >
      <Icon className="size-5 text-primary" />
      {label}
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm capitalize">{value}</dd>
    </div>
  );
}
