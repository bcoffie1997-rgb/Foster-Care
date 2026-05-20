"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CatalogEntry } from "@/lib/med-catalog";
import { useStore } from "@/lib/mock/provider";

const COMMON_TIMES = [
  "07:00",
  "07:30",
  "08:00",
  "12:00",
  "13:00",
  "14:00",
  "17:00",
  "18:00",
  "20:00",
  "20:30",
  "21:00",
  "22:00",
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childId: string;
  /** Catalog entry to seed defaults from. If null, user-typed custom med (name input enabled). */
  entry: CatalogEntry | null;
  /** Existing medication ID if editing the already-added one. */
  existingMedId?: string | null;
}

export function CatalogConfirmSheet({
  open,
  onOpenChange,
  childId,
  entry,
  existingMedId,
}: Props) {
  const { addMedication, updateMedication, medications } = useStore();
  const existing = existingMedId
    ? medications.find((m) => m.id === existingMedId)
    : null;

  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [route, setRoute] = useState("oral");
  const [times, setTimes] = useState<string[]>([]);
  const [isPsych, setIsPsych] = useState(false);
  const [isOtc, setIsOtc] = useState(false);
  const [customTime, setCustomTime] = useState("");

  useEffect(() => {
    if (!open) return;
    if (existing) {
      setName(existing.name);
      setDose(existing.dose);
      setRoute(existing.route);
      setTimes(existing.schedule_times);
      setIsPsych(existing.is_psychotropic);
      setIsOtc(existing.is_otc);
    } else if (entry) {
      setName(entry.name);
      setDose(entry.common_dose);
      setRoute(entry.route);
      setTimes([...entry.default_schedule_times]);
      setIsPsych(entry.is_psychotropic);
      setIsOtc(entry.is_otc);
    } else {
      setName("");
      setDose("");
      setRoute("oral");
      setTimes([]);
      setIsPsych(false);
      setIsOtc(false);
    }
    setCustomTime("");
  }, [open, entry, existing]);

  function toggleTime(t: string) {
    setTimes((cur) =>
      cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t].sort(),
    );
  }

  function addCustomTime() {
    const t = customTime.trim();
    if (!/^\d{1,2}:\d{2}$/.test(t)) {
      toast.error("Use HH:MM (24-hour)");
      return;
    }
    const [h, m] = t.split(":");
    const norm = `${h.padStart(2, "0")}:${m}`;
    if (Number(h) > 23 || Number(m) > 59) {
      toast.error("That's not a real time of day");
      return;
    }
    if (!times.includes(norm)) {
      setTimes([...times, norm].sort());
    }
    setCustomTime("");
  }

  function handleSave() {
    if (!name.trim()) {
      toast.error("Add a name first");
      return;
    }
    if (!dose.trim()) {
      toast.error("Add a dose first");
      return;
    }
    if (existing) {
      updateMedication(existing.id, {
        name,
        dose,
        route,
        schedule_times: times,
        is_psychotropic: isPsych,
        is_otc: isOtc,
      });
      toast.success(`Updated ${name}`);
    } else {
      addMedication({
        child_id: childId,
        name,
        dose,
        route,
        schedule_times: times,
        is_psychotropic: isPsych,
        is_otc: isOtc,
        prescriber_name: null,
        prescriber_phone: null,
        start_date: null,
        end_date: null,
        notes: null,
      });
      toast.success(`Added ${name}`);
    }
    onOpenChange(false);
  }

  const isCustomEntry = !entry && !existing;
  const indication = entry?.indication_label;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[92vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {existing ? `Edit ${existing.name}` : entry ? `Add ${entry.name}` : "Add a medication"}
          </SheetTitle>
          <SheetDescription>
            {indication ? indication + " · " : ""}
            Confirm dose and schedule with your prescriber before saving.
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-6 space-y-4">
          {isCustomEntry && (
            <div>
              <Label className="mb-1 block text-sm font-medium">
                Medicine name
              </Label>
              <Input
                placeholder="e.g. Methylphenidate"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
          )}

          <div>
            <Label className="mb-1 block text-sm font-medium">Dose</Label>
            <Input
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              placeholder="e.g. 10 mg"
            />
          </div>

          <div>
            <Label className="mb-1 block text-sm font-medium">Route</Label>
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            >
              <option value="oral">By mouth (oral)</option>
              <option value="inhaled">Inhaled</option>
              <option value="nebulized">Nebulizer</option>
              <option value="nasal">Nasal</option>
              <option value="topical">Topical</option>
              <option value="subcutaneous">Subcutaneous (injection)</option>
              <option value="intramuscular">Intramuscular (injection)</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <Label className="mb-1 block text-sm font-medium">
              When do they take it?
            </Label>
            <p className="mb-2 text-xs text-muted-foreground">
              Tap any time that applies. Leave empty for &ldquo;as needed&rdquo; meds.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_TIMES.map((t) => {
                const selected = times.includes(t);
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleTime(t)}
                    className={
                      "rounded-full border px-3 py-1 text-sm transition " +
                      (selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-muted")
                    }
                  >
                    {format12(t)}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Input
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-36"
                placeholder="HH:MM"
              />
              <Button type="button" variant="outline" size="sm" onClick={addCustomTime}>
                Add time
              </Button>
            </div>
            {times.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Scheduled: {times.map(format12).join(", ")}
              </p>
            )}
          </div>

          <div className="space-y-2 rounded-lg bg-muted/50 p-3 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={isPsych}
                onChange={(e) => setIsPsych(e.target.checked)}
              />
              <span>
                Psychotropic <span className="text-muted-foreground">— flagged for extra reporting</span>
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={isOtc}
                onChange={(e) => setIsOtc(e.target.checked)}
              />
              <span>
                Over the counter <span className="text-muted-foreground">— no prescription needed</span>
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {existing ? "Save changes" : "Add to medicines"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function format12(t: string) {
  const [hStr, m] = t.split(":");
  const h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${ampm}`;
}
