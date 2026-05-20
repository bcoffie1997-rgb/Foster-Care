/**
 * Domain types — mirror supabase/0001_initial_schema.sql.
 * When backend wires up, replace these with generated supabase types.
 */

export type MedStatus =
  | "given"
  | "refused"
  | "missed"
  | "omitted"
  | "school"
  | "hospital"
  | "out_of_home_visit"
  | "discontinued";

export type IncidentSeverity = "low" | "moderate" | "high" | "critical";
export type IncidentLocation = "home" | "school" | "community" | "other";
export type IncidentCategory =
  | "behavior"
  | "injury"
  | "medical"
  | "disclosure"
  | "other";

export type AppointmentType =
  | "medical"
  | "dental"
  | "therapy"
  | "court"
  | "visitation"
  | "school"
  | "other";

export type ReportType = "weekly" | "monthly" | "custom";

export interface Household {
  id: string;
  owner_user_id: string;
  name: string;
  state: string;
}

export interface Child {
  id: string;
  household_id: string;
  first_name: string;
  last_initial: string | null;
  dob: string; // ISO date
  photo_url: string | null;
  placement_date: string | null;
  agency_name: string | null;
  caseworker_name: string | null;
  caseworker_phone: string | null;
  caseworker_email: string | null;
  state: string;
  allergies: string[];
  diagnoses: string[];
  notes: string | null;
  archived: boolean;
}

export interface Medication {
  id: string;
  child_id: string;
  name: string;
  dose: string;
  route: string;
  schedule_times: string[]; // ["08:00","20:00"]
  is_psychotropic: boolean;
  is_otc: boolean;
  prescriber_name: string | null;
  prescriber_phone: string | null;
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  active: boolean;
}

export interface MedLogEntry {
  id: string;
  medication_id: string;
  child_id: string;
  scheduled_for: string; // ISO datetime
  status: MedStatus;
  given_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface DailyLog {
  id: string;
  child_id: string;
  log_date: string;
  mood: string | null;
  sleep_hours: number | null;
  sleep_quality: string | null;
  meals: { breakfast?: boolean; lunch?: boolean; dinner?: boolean; snacks?: boolean };
  appetite: string | null;
  school_attended: boolean | null;
  school_notes: string | null;
  observations: string | null;
}

export interface Incident {
  id: string;
  child_id: string;
  occurred_at: string;
  location: IncidentLocation;
  category: IncidentCategory;
  severity: IncidentSeverity;
  description: string;
  action_taken: string | null;
  notified_caseworker: boolean;
  notified_at: string | null;
  follow_up_required: boolean;
  follow_up_notes: string | null;
  created_at: string;
}

export interface Appointment {
  id: string;
  child_id: string;
  scheduled_at: string;
  type: AppointmentType;
  provider_name: string | null;
  location: string | null;
  notes: string | null;
  attended: boolean | null;
  outcome_notes: string | null;
  reminder_sent: boolean;
}

export interface Report {
  id: string;
  household_id: string;
  child_id: string;
  period_start: string;
  period_end: string;
  report_type: ReportType;
  generated_at: string;
}
