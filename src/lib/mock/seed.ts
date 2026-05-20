import type {
  Appointment,
  Child,
  DailyLog,
  Household,
  Incident,
  MedLogEntry,
  Medication,
  Report,
} from "../types";

const HOUSEHOLD_ID = "hh-demo";

function iso(d: Date) {
  return d.toISOString();
}

function dayOffset(days: number, hour = 9, min = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, min, 0, 0);
  return iso(d);
}

function dateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const seedHousehold: Household = {
  id: HOUSEHOLD_ID,
  owner_user_id: "user-demo",
  name: "The Coffie Household",
  state: "FL",
};

export const seedChildren: Child[] = [
  {
    id: "child-1",
    household_id: HOUSEHOLD_ID,
    first_name: "Maya",
    last_initial: "R",
    dob: "2015-04-12",
    photo_url: null,
    placement_date: "2025-08-03",
    agency_name: "Heart Gallery of Tampa",
    caseworker_name: "Janelle Ortiz",
    caseworker_phone: "(813) 555-0142",
    caseworker_email: "j.ortiz@example.org",
    state: "FL",
    allergies: ["Peanuts"],
    diagnoses: ["ADHD", "Anxiety"],
    notes: "Loves drawing. Needs 10 min to transition between activities.",
    archived: false,
  },
  {
    id: "child-2",
    household_id: HOUSEHOLD_ID,
    first_name: "Jamal",
    last_initial: "T",
    dob: "2018-09-30",
    photo_url: null,
    placement_date: "2025-11-19",
    agency_name: "Eckerd Connects",
    caseworker_name: "Devon Pritchard",
    caseworker_phone: "(813) 555-0118",
    caseworker_email: "d.pritchard@example.org",
    state: "FL",
    allergies: [],
    diagnoses: ["Trauma response"],
    notes: "Recently transitioned from a kinship placement. Working with therapist on bedtime routine.",
    archived: false,
  },
];

export const seedMedications: Medication[] = [
  {
    id: "med-1",
    child_id: "child-1",
    name: "Methylphenidate",
    dose: "10 mg",
    route: "oral",
    schedule_times: ["07:30", "12:00"],
    is_psychotropic: true,
    is_otc: false,
    prescriber_name: "Dr. Aisha Whitfield",
    prescriber_phone: "(813) 555-0192",
    start_date: dateOffset(-21),
    end_date: null,
    notes: "Take with breakfast.",
    active: true,
  },
  {
    id: "med-2",
    child_id: "child-1",
    name: "Melatonin",
    dose: "3 mg",
    route: "oral",
    schedule_times: ["20:30"],
    is_psychotropic: false,
    is_otc: true,
    prescriber_name: "Dr. Aisha Whitfield",
    prescriber_phone: "(813) 555-0192",
    start_date: dateOffset(-21),
    end_date: null,
    notes: null,
    active: true,
  },
  {
    id: "med-3",
    child_id: "child-2",
    name: "Amoxicillin",
    dose: "250 mg / 5 mL",
    route: "oral",
    schedule_times: ["08:00", "20:00"],
    is_psychotropic: false,
    is_otc: false,
    prescriber_name: "Dr. Lin Park",
    prescriber_phone: "(813) 555-0177",
    start_date: dateOffset(-3),
    end_date: dateOffset(7),
    notes: "Finish full course even if symptoms resolve.",
    active: true,
  },
];

export const seedMedLog: MedLogEntry[] = [
  {
    id: "log-1",
    medication_id: "med-1",
    child_id: "child-1",
    scheduled_for: dayOffset(-1, 7, 30),
    status: "given",
    given_at: dayOffset(-1, 7, 35),
    notes: null,
    created_at: dayOffset(-1, 7, 35),
  },
  {
    id: "log-2",
    medication_id: "med-1",
    child_id: "child-1",
    scheduled_for: dayOffset(-1, 12, 0),
    status: "school",
    given_at: dayOffset(-1, 12, 10),
    notes: "Administered by school nurse Ms. Lee.",
    created_at: dayOffset(-1, 13, 0),
  },
  {
    id: "log-3",
    medication_id: "med-2",
    child_id: "child-1",
    scheduled_for: dayOffset(-1, 20, 30),
    status: "given",
    given_at: dayOffset(-1, 20, 32),
    notes: null,
    created_at: dayOffset(-1, 20, 32),
  },
  {
    id: "log-4",
    medication_id: "med-3",
    child_id: "child-2",
    scheduled_for: dayOffset(-1, 20, 0),
    status: "refused",
    given_at: null,
    notes: "Spit out first attempt; tried again 15 min later and accepted half. Logged as refused per FL guidance.",
    created_at: dayOffset(-1, 20, 30),
  },
];

export const seedDailyLogs: DailyLog[] = [
  {
    id: "day-1",
    child_id: "child-1",
    log_date: dateOffset(-1),
    mood: "good",
    sleep_hours: 9.5,
    sleep_quality: "restful",
    meals: { breakfast: true, lunch: true, dinner: true, snacks: true },
    appetite: "normal",
    school_attended: true,
    school_notes: "Earned a star in art class.",
    observations: "Did homework without prompting. Asked about her brother twice.",
  },
  {
    id: "day-2",
    child_id: "child-2",
    log_date: dateOffset(-1),
    mood: "withdrawn",
    sleep_hours: 7.0,
    sleep_quality: "restless",
    meals: { breakfast: true, lunch: false, dinner: true, snacks: true },
    appetite: "low",
    school_attended: true,
    school_notes: null,
    observations: "Quiet at dinner. Asked to skip story time, which is unusual.",
  },
];

export const seedIncidents: Incident[] = [
  {
    id: "inc-1",
    child_id: "child-1",
    occurred_at: dayOffset(-3, 16, 20),
    location: "home",
    category: "behavior",
    severity: "moderate",
    description: "Refused to put away tablet at agreed time. Yelled, slammed door. Calmed within ~10 min after the agreed-on reset routine.",
    action_taken: "Followed the de-escalation plan from therapist. No physical intervention.",
    notified_caseworker: true,
    notified_at: dayOffset(-3, 17, 0),
    follow_up_required: false,
    follow_up_notes: null,
    created_at: dayOffset(-3, 17, 5),
  },
  {
    id: "inc-2",
    child_id: "child-2",
    occurred_at: dayOffset(-1, 19, 45),
    location: "home",
    category: "disclosure",
    severity: "high",
    description: "Made a statement about pre-placement events. Wrote it down verbatim. Did not press for detail.",
    action_taken: "Stayed calm, validated him, redirected to bedtime. Documented immediately.",
    notified_caseworker: false,
    notified_at: null,
    follow_up_required: true,
    follow_up_notes: "Call caseworker first thing in the morning.",
    created_at: dayOffset(-1, 20, 15),
  },
];

export const seedAppointments: Appointment[] = [
  {
    id: "appt-1",
    child_id: "child-1",
    scheduled_at: dayOffset(2, 10, 0),
    type: "therapy",
    provider_name: "Dr. Janelle Cho, LCSW",
    location: "Brandon Therapy Group, 1424 W Brandon Blvd",
    notes: "Bring drawing journal.",
    attended: null,
    outcome_notes: null,
    reminder_sent: false,
  },
  {
    id: "appt-2",
    child_id: "child-1",
    scheduled_at: dayOffset(6, 15, 30),
    type: "medical",
    provider_name: "Dr. Aisha Whitfield (med review)",
    location: "Pediatric Associates",
    notes: "Quarterly psychotropic review — bring med log printout.",
    attended: null,
    outcome_notes: null,
    reminder_sent: false,
  },
  {
    id: "appt-3",
    child_id: "child-2",
    scheduled_at: dayOffset(-2, 9, 0),
    type: "visitation",
    provider_name: "Eckerd visitation center",
    location: "1502 N Howard Ave",
    notes: "1-hour supervised visit with bio-mom.",
    attended: true,
    outcome_notes: "Went well. Brought new drawing.",
    reminder_sent: true,
  },
  {
    id: "appt-4",
    child_id: "child-2",
    scheduled_at: dayOffset(10, 13, 0),
    type: "court",
    provider_name: "Hillsborough County Family Court, Room 312",
    location: "800 E Twiggs St",
    notes: "Dependency review. Caseworker will attend.",
    attended: null,
    outcome_notes: null,
    reminder_sent: false,
  },
];

export const seedReports: Report[] = [
  {
    id: "rep-1",
    household_id: HOUSEHOLD_ID,
    child_id: "child-1",
    period_start: dateOffset(-14),
    period_end: dateOffset(-8),
    report_type: "weekly",
    generated_at: dayOffset(-7, 18, 0),
  },
];
