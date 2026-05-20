"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/mock/provider";
import type { Medication } from "@/lib/types";

const medSchema = z.object({
  name: z.string().min(1, "Required"),
  dose: z.string().min(1, "Required"),
  route: z.string().min(1),
  schedule_times: z.string().min(1, "At least one time, e.g. 08:00"),
  is_psychotropic: z.boolean().optional(),
  is_otc: z.boolean().optional(),
  prescriber_name: z.string().optional(),
  prescriber_phone: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof medSchema>;

export function MedFormDialog({
  childId,
  medication,
  trigger,
}: {
  childId: string;
  medication?: Medication;
  trigger?: React.ReactNode;
}) {
  const { addMedication, updateMedication } = useStore();
  const [open, setOpen] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(medSchema),
    defaultValues: {
      name: medication?.name ?? "",
      dose: medication?.dose ?? "",
      route: medication?.route ?? "oral",
      schedule_times: medication?.schedule_times.join(", ") ?? "08:00",
      is_psychotropic: medication?.is_psychotropic ?? false,
      is_otc: medication?.is_otc ?? false,
      prescriber_name: medication?.prescriber_name ?? "",
      prescriber_phone: medication?.prescriber_phone ?? "",
      start_date: medication?.start_date ?? "",
      end_date: medication?.end_date ?? "",
      notes: medication?.notes ?? "",
    },
  });

  function onSubmit(values: FormValues) {
    const times = values.schedule_times
      .split(",")
      .map((t) => t.trim())
      .filter((t) => /^\d{1,2}:\d{2}$/.test(t))
      .map((t) => {
        const [h, m] = t.split(":");
        return `${h.padStart(2, "0")}:${m}`;
      });
    if (times.length === 0) {
      form.setError("schedule_times", {
        message: "Use HH:MM (24-hour). Comma-separate for multiple doses.",
      });
      return;
    }
    const payload = {
      child_id: childId,
      name: values.name,
      dose: values.dose,
      route: values.route,
      schedule_times: times,
      is_psychotropic: Boolean(values.is_psychotropic),
      is_otc: Boolean(values.is_otc),
      prescriber_name: values.prescriber_name || null,
      prescriber_phone: values.prescriber_phone || null,
      start_date: values.start_date || null,
      end_date: values.end_date || null,
      notes: values.notes || null,
    };
    if (medication) {
      updateMedication(medication.id, payload);
      toast.success(`Updated ${values.name}`);
    } else {
      addMedication(payload);
      toast.success(`Added ${values.name}`);
    }
    setOpen(false);
    form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        trigger ? (
          <span>{trigger}</span>
        ) : (
          <Button className="gap-1.5">
            <Plus className="size-4" />
            Add medication
          </Button>
        )
      } />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {medication ? `Edit ${medication.name}` : "Add medication"}
          </DialogTitle>
          <DialogDescription>
            Schedule times use 24-hour HH:MM, comma-separated for multiple doses.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Name" error={form.formState.errors.name?.message}>
              <Input
                placeholder="Methylphenidate"
                {...form.register("name")}
              />
            </Field>
            <Field label="Dose" error={form.formState.errors.dose?.message}>
              <Input placeholder="10 mg" {...form.register("dose")} />
            </Field>
            <Field
              label="Schedule times"
              hint="24-hour. Example: 07:30, 12:00"
              error={form.formState.errors.schedule_times?.message}
              className="sm:col-span-2"
            >
              <Input
                placeholder="07:30, 12:00"
                {...form.register("schedule_times")}
              />
            </Field>
            <Field label="Route">
              <Input {...form.register("route")} placeholder="oral" />
            </Field>
            <div className="flex flex-col gap-1.5 sm:col-span-1">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Flags
              </Label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--primary)]"
                  {...form.register("is_psychotropic")}
                />
                Psychotropic
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--primary)]"
                  {...form.register("is_otc")}
                />
                Over the counter
              </label>
            </div>
            <Field label="Prescriber">
              <Input {...form.register("prescriber_name")} />
            </Field>
            <Field label="Prescriber phone">
              <Input {...form.register("prescriber_phone")} />
            </Field>
            <Field label="Start">
              <Input type="date" {...form.register("start_date")} />
            </Field>
            <Field label="End">
              <Input type="date" {...form.register("end_date")} />
            </Field>
          </div>
          <Field label="Notes">
            <Textarea rows={3} {...form.register("notes")} />
          </Field>

          <DialogFooter className="!mt-6">
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>
              <X className="size-4" />
              Cancel
            </Button>
            <Button type="submit">
              {medication ? "Save changes" : "Add medication"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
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
  return (
    <div className={className}>
      <Label className="mb-1 block">{label}</Label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
