"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OnboardingStepper } from "@/components/app/onboarding-stepper";
import { US_STATES } from "@/lib/codes";
import { useStore } from "@/lib/mock/provider";

const schema = z.object({
  first_name: z.string().min(1, "What should we call them?"),
  last_initial: z.string().max(1, "Just one letter").optional(),
  dob: z.string().min(1, "Birthday is required"),
  state: z.string().min(2),

  // optional second-pass fields
  placement_date: z.string().optional(),
  agency_name: z.string().optional(),
  caseworker_name: z.string().optional(),
  caseworker_phone: z.string().optional(),
  caseworker_email: z.string().email("Invalid email").optional().or(z.literal("")),
  allergies: z.string().optional(),
  diagnoses: z.string().optional(),
  notes: z.string().optional(),
});

type Values = z.infer<typeof schema>;

function stringToList(s: string | undefined) {
  if (!s) return [];
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

export default function OnboardingChildPage() {
  const router = useRouter();
  const { addChild, household, updateHousehold } = useStore();
  const [expanded, setExpanded] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: "",
      last_initial: "",
      dob: "",
      state: household.state || "FL",
      placement_date: "",
      agency_name: "",
      caseworker_name: "",
      caseworker_phone: "",
      caseworker_email: "",
      allergies: "",
      diagnoses: "",
      notes: "",
    },
  });

  function onSubmit(values: Values) {
    addChild({
      first_name: values.first_name,
      last_initial: values.last_initial || null,
      dob: values.dob,
      photo_url: null,
      placement_date: values.placement_date || null,
      agency_name: values.agency_name || null,
      caseworker_name: values.caseworker_name || null,
      caseworker_phone: values.caseworker_phone || null,
      caseworker_email: values.caseworker_email || null,
      state: values.state,
      allergies: stringToList(values.allergies),
      diagnoses: stringToList(values.diagnoses),
      notes: values.notes || null,
    });
    // Update household state to match child's
    if (values.state && values.state !== household.state) {
      updateHousehold({ state: values.state });
    }
    toast.success(`Saved ${values.first_name}`);
    router.push("/onboarding/medications");
  }

  return (
    <div className="space-y-7">
      <OnboardingStepper active={1} />

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Tell us about your child.
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Just three things to get started. Everything else can wait — and you
          can always come back to add or change it.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <BigField
            label="First name"
            error={form.formState.errors.first_name?.message}
          >
            <Input
              autoFocus
              placeholder="e.g. Maya"
              className="h-12 text-base"
              {...form.register("first_name")}
            />
          </BigField>
          <BigField
            label="Last initial"
            hint="Just one letter — keeps your records compliant if you share."
          >
            <Input
              maxLength={1}
              placeholder="R"
              className="h-12 w-24 text-base"
              {...form.register("last_initial")}
            />
          </BigField>
          <BigField
            label="Birthday"
            error={form.formState.errors.dob?.message}
          >
            <Input
              type="date"
              className="h-12 text-base"
              {...form.register("dob")}
            />
          </BigField>
          <BigField label="What state are you in?">
            <select
              {...form.register("state")}
              className="h-12 w-full rounded-md border border-border bg-background px-3 text-base"
            >
              {US_STATES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">
              Florida is fully supported today. Other states&apos; reports come
              soon — your data is still safe to track.
            </p>
          </BigField>
        </section>

        <section className="rounded-2xl border border-border bg-card">
          <button
            type="button"
            onClick={() => setExpanded((x) => !x)}
            className="flex w-full items-center justify-between gap-2 px-5 py-4 text-left"
            aria-expanded={expanded}
          >
            <span>
              <span className="block text-sm font-semibold">
                Add the rest later, or now if you have it
              </span>
              <span className="block text-xs text-muted-foreground">
                Caseworker, agency, placement date, allergies, diagnoses.
              </span>
            </span>
            {expanded ? (
              <ChevronUp className="size-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-5 text-muted-foreground" />
            )}
          </button>

          {expanded && (
            <div className="space-y-4 border-t border-border px-5 py-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <BigField label="Placement date">
                  <Input
                    type="date"
                    className="h-11"
                    {...form.register("placement_date")}
                  />
                </BigField>
                <BigField label="Agency">
                  <Input
                    placeholder="e.g. Eckerd Connects"
                    className="h-11"
                    {...form.register("agency_name")}
                  />
                </BigField>
                <BigField label="Caseworker name">
                  <Input className="h-11" {...form.register("caseworker_name")} />
                </BigField>
                <BigField label="Caseworker phone">
                  <Input
                    type="tel"
                    placeholder="(813) 555-0142"
                    className="h-11"
                    {...form.register("caseworker_phone")}
                  />
                </BigField>
                <BigField
                  label="Caseworker email"
                  error={form.formState.errors.caseworker_email?.message}
                >
                  <Input
                    type="email"
                    className="h-11"
                    {...form.register("caseworker_email")}
                  />
                </BigField>
              </div>
              <BigField label="Allergies" hint="Comma-separated. e.g. Peanuts, Penicillin">
                <Input
                  placeholder="Peanuts, Penicillin"
                  className="h-11"
                  {...form.register("allergies")}
                />
              </BigField>
              <BigField label="Diagnoses" hint="Comma-separated. e.g. ADHD, Anxiety">
                <Input
                  placeholder="ADHD, Anxiety"
                  className="h-11"
                  {...form.register("diagnoses")}
                />
              </BigField>
              <BigField label="Anything a backup caregiver should know in 30 seconds">
                <Textarea rows={3} {...form.register("notes")} />
              </BigField>
            </div>
          )}
        </section>

        <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
          <Button type="submit" size="lg" className="w-full gap-1.5 md:w-auto">
            Save and pick medications
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}

function BigField({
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
      <Label className="mb-1.5 block text-base font-medium">{label}</Label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
