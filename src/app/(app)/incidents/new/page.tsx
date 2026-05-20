"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  INCIDENT_CATEGORIES,
  INCIDENT_LOCATIONS,
  SEVERITY_META,
} from "@/lib/codes";
import { SeverityChip } from "@/components/app/severity-chip";
import { CaseworkerContactCard } from "@/components/app/caseworker-card";
import type {
  IncidentCategory,
  IncidentLocation,
  IncidentSeverity,
} from "@/lib/types";

const SEVERITIES: IncidentSeverity[] = ["low", "moderate", "high", "critical"];

const schema = z.object({
  occurred_at: z.string().min(1, "When did it happen?"),
  category: z.enum(["behavior", "injury", "medical", "disclosure", "other"]),
  location: z.enum(["home", "school", "community", "other"]),
  severity: z.enum(["low", "moderate", "high", "critical"]),
  description: z.string().min(8, "A few sentences, please."),
  action_taken: z.string().optional(),
  notified_caseworker: z.boolean().optional(),
});

type Values = z.infer<typeof schema>;

export default function NewIncidentPage() {
  const router = useRouter();
  const { activeChild, addIncident } = useStore();

  const now = new Date();
  now.setSeconds(0, 0);
  const defaultDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      occurred_at: defaultDate,
      category: "behavior",
      location: "home",
      severity: "moderate",
      description: "",
      action_taken: "",
      notified_caseworker: false,
    },
  });

  const severity = form.watch("severity");
  const notified = form.watch("notified_caseworker");
  const needsBanner = SEVERITY_META[severity].needsBanner && !notified;

  function onSubmit(values: Values) {
    if (!activeChild) {
      toast.error("No active child selected.");
      return;
    }
    addIncident({
      child_id: activeChild.id,
      occurred_at: new Date(values.occurred_at).toISOString(),
      category: values.category as IncidentCategory,
      location: values.location as IncidentLocation,
      severity: values.severity as IncidentSeverity,
      description: values.description,
      action_taken: values.action_taken || null,
      notified_caseworker: Boolean(values.notified_caseworker),
      notified_at: values.notified_caseworker ? new Date().toISOString() : null,
      follow_up_required:
        (values.severity === "high" || values.severity === "critical") &&
        !values.notified_caseworker,
      follow_up_notes: null,
    });
    toast.success("Incident logged");
    router.push("/incidents");
  }

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader backHref="/incidents" backLabel="Incidents" title="Log incident" />
        <p className="text-muted-foreground">Add a child first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/incidents"
        backLabel="Incidents"
        title="Log incident"
        subtitle={`For ${activeChild.first_name}. Write what you saw, not what you think it means.`}
      />

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="When"
              error={form.formState.errors.occurred_at?.message}
            >
              <Input
                type="datetime-local"
                {...form.register("occurred_at")}
              />
            </Field>
            <Field label="Location">
              <select
                {...form.register("location")}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                {INCIDENT_LOCATIONS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div>
            <Label className="mb-2 block">Category</Label>
            <div className="flex flex-wrap gap-2">
              {INCIDENT_CATEGORIES.map((c) => (
                <Pill
                  key={c.value}
                  active={form.watch("category") === c.value}
                  onClick={() =>
                    form.setValue("category", c.value, { shouldDirty: true })
                  }
                >
                  {c.label}
                </Pill>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Severity</Label>
            <div className="flex flex-wrap gap-2">
              {SEVERITIES.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => form.setValue("severity", s, { shouldDirty: true })}
                  className={`rounded-full border px-3 py-1 text-sm transition ${
                    form.watch("severity") === s
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <SeverityChip severity={s} />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <Field
            label="Description"
            hint="Stick to facts. What did you see, hear, do? Quote anything important verbatim."
            error={form.formState.errors.description?.message}
          >
            <Textarea rows={6} {...form.register("description")} />
          </Field>
          <Field label="Action taken">
            <Textarea
              rows={3}
              placeholder="Steps you took, who you called, anything from the de-escalation plan."
              {...form.register("action_taken")}
            />
          </Field>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <label className="inline-flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[var(--primary)]"
              {...form.register("notified_caseworker")}
            />
            <span>
              <span className="font-medium">I've notified the caseworker</span>
              <span className="block text-xs text-muted-foreground">
                Required same-day for high/critical events in Florida.
              </span>
            </span>
          </label>

          {needsBanner && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <div className="text-sm font-medium text-red-700">
                Report this within 24 hours
              </div>
              <p className="mt-0.5 text-xs text-red-700/80">
                Florida requires same-day notification for high or critical events.
                This isn&apos;t legal or medical advice — when in doubt, call.
              </p>
              <div className="mt-3">
                <CaseworkerContactCard child={activeChild} compact />
              </div>
            </div>
          )}
        </section>

        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit">Save incident</Button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-full border px-3 py-1 text-sm transition " +
        (active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:bg-muted")
      }
    >
      {children}
    </button>
  );
}
