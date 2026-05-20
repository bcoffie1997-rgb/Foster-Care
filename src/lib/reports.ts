import { isWithinInterval, parseISO } from "date-fns";
import type {
  Appointment,
  Child,
  DailyLog,
  Incident,
  MedLogEntry,
  Medication,
} from "./types";

export interface ReportData {
  child: Child;
  periodStart: string;
  periodEnd: string;
  medications: Medication[];
  medLog: MedLogEntry[];
  dailyLogs: DailyLog[];
  incidents: Incident[];
  appointments: Appointment[];
}

export function buildReportData(input: {
  child: Child;
  periodStart: string; // ISO date YYYY-MM-DD
  periodEnd: string; // ISO date YYYY-MM-DD
  allMedications: Medication[];
  allMedLog: MedLogEntry[];
  allDailyLogs: DailyLog[];
  allIncidents: Incident[];
  allAppointments: Appointment[];
}): ReportData {
  const start = parseISO(input.periodStart);
  const end = parseISO(input.periodEnd);
  const interval = { start, end };

  const meds = input.allMedications.filter((m) => m.child_id === input.child.id);

  return {
    child: input.child,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    medications: meds,
    medLog: input.allMedLog.filter(
      (e) =>
        e.child_id === input.child.id &&
        safeWithin(e.scheduled_for, interval),
    ),
    dailyLogs: input.allDailyLogs
      .filter(
        (d) =>
          d.child_id === input.child.id &&
          safeWithin(d.log_date, interval),
      )
      .sort((a, b) => a.log_date.localeCompare(b.log_date)),
    incidents: input.allIncidents
      .filter(
        (i) =>
          i.child_id === input.child.id && safeWithin(i.occurred_at, interval),
      )
      .sort((a, b) => a.occurred_at.localeCompare(b.occurred_at)),
    appointments: input.allAppointments
      .filter(
        (a) =>
          a.child_id === input.child.id &&
          safeWithin(a.scheduled_at, interval),
      )
      .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at)),
  };
}

function safeWithin(iso: string, interval: { start: Date; end: Date }) {
  try {
    return isWithinInterval(parseISO(iso), interval);
  } catch {
    return false;
  }
}
