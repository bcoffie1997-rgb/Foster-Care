"use client";

import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { Pencil, Pill, Archive, Calendar, AlertTriangle } from "lucide-react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ageFromDob, formatDate, initials } from "@/lib/format";
import { CaseworkerContactCard } from "@/components/app/caseworker-card";
import { toast } from "sonner";

export function ChildDetail({ id }: { id: string }) {
  const router = useRouter();
  const {
    children,
    medications,
    appointments,
    incidents,
    archiveChild,
    setActiveChildId,
  } = useStore();

  const child = children.find((c) => c.id === id);
  if (!child) return notFound();

  const meds = medications.filter((m) => m.child_id === id && m.active);
  const upcomingAppts = appointments
    .filter(
      (a) => a.child_id === id && new Date(a.scheduled_at).getTime() >= Date.now(),
    )
    .slice(0, 3);
  const recentIncidents = incidents.filter((i) => i.child_id === id).slice(0, 3);

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/children"
        backLabel="Children"
        title={`${child.first_name}${child.last_initial ? ` ${child.last_initial}.` : ""}`}
        subtitle={`Age ${ageFromDob(child.dob) ?? "—"} · ${child.state} · placed ${formatDate(child.placement_date)}`}
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setActiveChildId(child.id);
                toast.success(`Switched to ${child.first_name}`);
              }}
            >
              Make active
            </Button>
            <Button asChild className="gap-1.5">
              <Link href={`/children/${child.id}/edit`}>
                <Pencil className="size-4" />
                Edit
              </Link>
            </Button>
          </div>
        }
      />

      <section className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <Avatar className="size-16">
          <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
            {initials(child.first_name, child.last_initial)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {child.diagnoses.map((d) => (
              <span
                key={d}
                className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
              >
                {d}
              </span>
            ))}
            {child.allergies.map((a) => (
              <span
                key={a}
                className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 border border-amber-200"
              >
                Allergy: {a}
              </span>
            ))}
          </div>
          {child.notes && (
            <p className="mt-3 text-sm text-muted-foreground">{child.notes}</p>
          )}
        </div>
      </section>

      <CaseworkerContactCard child={child} />

      <div className="grid gap-4 md:grid-cols-2">
        <DetailCard
          icon={Pill}
          title="Active medications"
          href="/medications"
          empty="No active medications."
          items={meds.map((m) => ({
            id: m.id,
            href: `/medications/${m.id}`,
            primary: m.name,
            secondary: `${m.dose} · ${m.schedule_times.join(", ")}`,
          }))}
        />
        <DetailCard
          icon={Calendar}
          title="Upcoming appointments"
          href="/appointments"
          empty="None scheduled."
          items={upcomingAppts.map((a) => ({
            id: a.id,
            href: `/appointments/${a.id}`,
            primary:
              a.type === "visitation"
                ? "Bio-parent visit"
                : a.type[0].toUpperCase() + a.type.slice(1),
            secondary: formatDate(a.scheduled_at, "MMM d, h:mm a"),
          }))}
        />
        <DetailCard
          icon={AlertTriangle}
          title="Recent incidents"
          href="/incidents"
          empty="Nothing logged."
          items={recentIncidents.map((i) => ({
            id: i.id,
            href: `/incidents/${i.id}`,
            primary: i.category[0].toUpperCase() + i.category.slice(1),
            secondary: i.description,
            secondaryClamp: true,
          }))}
        />
      </div>

      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-red-700">
              Archive this child
            </h3>
            <p className="mt-1 text-sm text-red-700/80">
              Use when a placement ends. Records stay searchable in reports but the
              child is hidden from the switcher.
            </p>
          </div>
          <Button
            variant="destructive"
            className="gap-1.5"
            onClick={() => {
              if (
                confirm(
                  `Archive ${child.first_name}? Records stay; the child is hidden from the switcher.`,
                )
              ) {
                archiveChild(child.id);
                toast.success(`Archived ${child.first_name}`);
                router.push("/children");
              }
            }}
          >
            <Archive className="size-4" />
            Archive
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailCard({
  icon: Icon,
  title,
  href,
  items,
  empty,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  href: string;
  items: { id: string; href: string; primary: string; secondary: string; secondaryClamp?: boolean }[];
  empty: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 text-primary" />
          {title}
        </div>
        <Link href={href} className="text-xs font-medium text-primary hover:underline">
          All
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border text-sm">
          {items.map((it) => (
            <li key={it.id} className="py-2.5 first:pt-0 last:pb-0">
              <Link href={it.href} className="block">
                <div className="font-medium">{it.primary}</div>
                <div
                  className={`text-xs text-muted-foreground ${
                    it.secondaryClamp ? "line-clamp-1" : ""
                  }`}
                >
                  {it.secondary}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
