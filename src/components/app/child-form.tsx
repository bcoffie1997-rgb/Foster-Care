"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { US_STATES } from "@/lib/codes";
import { useStore } from "@/lib/mock/provider";
import type { Child } from "@/lib/types";

const childSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_initial: z.string().max(1, "Just one letter").optional(),
  dob: z.string().min(1, "Date of birth is required"),
  placement_date: z.string().optional(),
  agency_name: z.string().optional(),
  caseworker_name: z.string().optional(),
  caseworker_phone: z.string().optional(),
  caseworker_email: z.string().email("Invalid email").optional().or(z.literal("")),
  state: z.string().min(2),
  allergies: z.string().optional(),
  diagnoses: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof childSchema>;

function listToString(arr: string[] | null | undefined) {
  return arr && arr.length > 0 ? arr.join(", ") : "";
}

function stringToList(s: string | undefined) {
  if (!s) return [];
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

export function ChildForm({
  child,
  onDone,
}: {
  child?: Child;
  onDone?: () => void;
}) {
  const router = useRouter();
  const { household, addChild, updateChild } = useStore();
  const isEdit = Boolean(child);

  const form = useForm<FormValues>({
    resolver: zodResolver(childSchema),
    defaultValues: {
      first_name: child?.first_name ?? "",
      last_initial: child?.last_initial ?? "",
      dob: child?.dob ?? "",
      placement_date: child?.placement_date ?? "",
      agency_name: child?.agency_name ?? "",
      caseworker_name: child?.caseworker_name ?? "",
      caseworker_phone: child?.caseworker_phone ?? "",
      caseworker_email: child?.caseworker_email ?? "",
      state: child?.state ?? household.state,
      allergies: listToString(child?.allergies),
      diagnoses: listToString(child?.diagnoses),
      notes: child?.notes ?? "",
    },
  });

  function onSubmit(values: FormValues) {
    const payload = {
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
    };

    if (child) {
      updateChild(child.id, payload);
      toast.success(`Updated ${values.first_name}`);
      router.push(`/children/${child.id}`);
    } else {
      const created = addChild(payload);
      toast.success(`Added ${values.first_name}`);
      router.push(`/children/${created.id}`);
    }
    onDone?.();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Basics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First name" error={form.formState.errors.first_name?.message}>
            <Input {...form.register("first_name")} placeholder="Maya" />
          </Field>
          <Field
            label="Last initial"
            hint="Just the first letter — keeps records compliant."
          >
            <Input {...form.register("last_initial")} placeholder="R" maxLength={1} />
          </Field>
          <Field label="Date of birth" error={form.formState.errors.dob?.message}>
            <Input type="date" {...form.register("dob")} />
          </Field>
          <Field label="Placement date">
            <Input type="date" {...form.register("placement_date")} />
          </Field>
          <Field label="State">
            <Select
              value={form.watch("state")}
              onValueChange={(v) =>
                form.setValue("state", v ?? "", { shouldDirty: true })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="State" />
              </SelectTrigger>
              <SelectContent>
                {US_STATES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Agency">
            <Input
              {...form.register("agency_name")}
              placeholder="Eckerd Connects"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Caseworker</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name">
            <Input {...form.register("caseworker_name")} placeholder="Janelle Ortiz" />
          </Field>
          <Field label="Phone">
            <Input
              {...form.register("caseworker_phone")}
              placeholder="(813) 555-0142"
            />
          </Field>
          <Field
            label="Email"
            error={form.formState.errors.caseworker_email?.message}
            className="sm:col-span-2"
          >
            <Input
              type="email"
              {...form.register("caseworker_email")}
              placeholder="j.ortiz@example.org"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Medical & notes</h2>
        <Field
          label="Allergies"
          hint="Comma-separated. Example: Peanuts, Penicillin"
        >
          <Input {...form.register("allergies")} placeholder="Peanuts, Penicillin" />
        </Field>
        <Field
          label="Diagnoses"
          hint="Comma-separated. Example: ADHD, Anxiety"
        >
          <Input {...form.register("diagnoses")} placeholder="ADHD, Anxiety" />
        </Field>
        <Field label="Notes">
          <Textarea
            rows={4}
            {...form.register("notes")}
            placeholder="Anything a backup caregiver should know in 30 seconds."
          />
        </Field>
      </section>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button type="submit">{isEdit ? "Save changes" : "Add child"}</Button>
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const id =
    typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined;
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-1.5 block">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
