import { parseISO, isSameDay, format } from "date-fns";
import type { MedLogEntry, Medication } from "./types";

export interface ScheduledDoseLite {
  medication: Medication;
  scheduledFor: string;
  scheduleTimeLabel: string;
  loggedEntry: MedLogEntry | null;
}

/**
 * Given today's date, the active child's medications, and the dose log,
 * return one ScheduledDose entry per medication × scheduled time for today.
 * Matching is by same calendar day + nearest schedule time.
 */
export function buildTodayDoses(
  date: Date,
  activeChildId: string | null,
  medications: Medication[],
  log: MedLogEntry[],
): ScheduledDoseLite[] {
  if (!activeChildId) return [];

  const meds = medications.filter(
    (m) => m.child_id === activeChildId && m.active && m.schedule_times.length > 0,
  );

  const todaysLog = log.filter((e) => {
    try {
      return isSameDay(parseISO(e.scheduled_for), date) && e.child_id === activeChildId;
    } catch {
      return false;
    }
  });

  const out: ScheduledDoseLite[] = [];
  for (const m of meds) {
    for (const t of m.schedule_times) {
      const [h, mm] = t.split(":").map((x) => Number(x));
      const scheduled = new Date(date);
      scheduled.setHours(h, mm, 0, 0);

      const match = todaysLog.find(
        (e) =>
          e.medication_id === m.id &&
          (() => {
            try {
              const sf = parseISO(e.scheduled_for);
              return sf.getHours() === h && sf.getMinutes() === mm;
            } catch {
              return false;
            }
          })(),
      );

      out.push({
        medication: m,
        scheduledFor: scheduled.toISOString(),
        scheduleTimeLabel: format(scheduled, "h:mm a"),
        loggedEntry: match ?? null,
      });
    }
  }

  return out.sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor));
}
