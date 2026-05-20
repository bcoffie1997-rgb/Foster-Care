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
import { APPOINTMENT_TYPES } from "@/lib/codes";
import type { AppointmentType } from "@/lib/types";

const schema = z.object({
  scheduled_at: z.string().min(1),
  type: z.enum([
    "medical",
    "dental",
    "therapy",
    "court",
    "visitation",
    "school",
    "other",
  ]),
  provider_name: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});

type Values = z.infer<typeof schema>;

export default function NewAppointmentPage() {
  const router = useRouter();
  const { activeChild, addAppointment } = useStore();

  const next = new Date();
  next.setDate(next.getDate() + 1);
  next.setHours(10, 0, 0, 0);
  const defaultDate = new Date(next.getTime() - next.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      scheduled_at: defaultDate,
      type: "medical",
      provider_name: "",
      location: "",
      notes: "",
    },
  });

  function onSubmit(values: Values) {
    if (!activeChild) return;
    addAppointment({
      child_id: activeChild.id,
      scheduled_at: new Date(values.scheduled_at).toISOString(),
      type: values.type as AppointmentType,
      provider_name: values.provider_name || null,
      location: values.location || null,
      notes: values.notes || null,
      attended: null,
      outcome_notes: null,
    });
    toast.success("Appointment added");
    router.push("/appointments");
  }

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader
          backHref="/appointments"
          backLabel="Appointments"
          title="Add appointment"
        />
        <p className="text-muted-foreground">Add a child first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/appointments"
        backLabel="Appointments"
        title="Add appointment"
        subtitle={`For ${activeChild.first_name}.`}
      />

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <div>
            <Label className="mb-2 block">Type</Label>
            <div className="flex flex-wrap gap-2">
              {APPOINTMENT_TYPES.map((t) => (
                <button
                  type="button"
                  key={t.value}
                  onClick={() => form.setValue("type", t.value, { shouldDirty: true })}
                  className={
                    "rounded-full border px-3 py-1 text-sm capitalize transition " +
                    (form.watch("type") === t.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted")
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="scheduled_at" className="mb-1 block">
                When
              </Label>
              <Input
                id="scheduled_at"
                type="datetime-local"
                {...form.register("scheduled_at")}
              />
            </div>
            <div>
              <Label htmlFor="provider" className="mb-1 block">
                Provider
              </Label>
              <Input
                id="provider"
                {...form.register("provider_name")}
                placeholder="Dr. Janelle Cho"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="location" className="mb-1 block">
                Location
              </Label>
              <Input
                id="location"
                {...form.register("location")}
                placeholder="Brandon Therapy Group, 1424 W Brandon Blvd"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="notes" className="mb-1 block">
                Notes
              </Label>
              <Textarea
                id="notes"
                rows={3}
                {...form.register("notes")}
                placeholder="Anything to remember to bring."
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit">Save appointment</Button>
        </div>
      </form>
    </div>
  );
}
