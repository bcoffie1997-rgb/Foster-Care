import type {
  MedStatus,
  IncidentSeverity,
  IncidentLocation,
  IncidentCategory,
  AppointmentType,
} from "./types";

/**
 * Florida-mandated medication administration codes.
 * Reference: state foster care documentation requirements.
 * Other states are v2.
 */
export const MED_STATUS_META: Record<
  MedStatus,
  { code: string; label: string; description: string }
> = {
  given: {
    code: "✓",
    label: "Given",
    description: "Dose administered as prescribed.",
  },
  refused: {
    code: "R",
    label: "Refused",
    description: "Child refused the dose. Notify caseworker.",
  },
  missed: {
    code: "M",
    label: "Missed",
    description: "Dose was missed. Notify caseworker.",
  },
  omitted: {
    code: "O",
    label: "Omitted",
    description: "Dose intentionally omitted (per prescriber).",
  },
  school: {
    code: "S",
    label: "At school",
    description: "Administered by school nurse.",
  },
  hospital: {
    code: "H",
    label: "At hospital",
    description: "Administered during a hospital stay.",
  },
  out_of_home_visit: {
    code: "V",
    label: "Out-of-home visit",
    description: "Administered during an out-of-home visit.",
  },
  discontinued: {
    code: "DC",
    label: "Discontinued",
    description: "Medication discontinued — see notes.",
  },
};

export const MED_STATUS_ORDER: MedStatus[] = [
  "given",
  "refused",
  "missed",
  "omitted",
  "school",
  "hospital",
  "out_of_home_visit",
  "discontinued",
];

export const STATUSES_NEEDING_FOLLOWUP: MedStatus[] = ["refused", "missed"];

export const SEVERITY_META: Record<
  IncidentSeverity,
  { label: string; chipClass: string; needsBanner: boolean }
> = {
  low: {
    label: "Low",
    chipClass: "chip-severity-low",
    needsBanner: false,
  },
  moderate: {
    label: "Moderate",
    chipClass: "chip-severity-medium",
    needsBanner: false,
  },
  high: {
    label: "High",
    chipClass: "chip-severity-high",
    needsBanner: true,
  },
  critical: {
    label: "Critical",
    chipClass: "chip-severity-critical",
    needsBanner: true,
  },
};

export const INCIDENT_LOCATIONS: { value: IncidentLocation; label: string }[] = [
  { value: "home", label: "Home" },
  { value: "school", label: "School" },
  { value: "community", label: "Community" },
  { value: "other", label: "Other" },
];

export const INCIDENT_CATEGORIES: { value: IncidentCategory; label: string }[] =
  [
    { value: "behavior", label: "Behavior" },
    { value: "injury", label: "Injury" },
    { value: "medical", label: "Medical" },
    { value: "disclosure", label: "Disclosure" },
    { value: "other", label: "Other" },
  ];

export const APPOINTMENT_TYPES: { value: AppointmentType; label: string }[] = [
  { value: "medical", label: "Medical" },
  { value: "dental", label: "Dental" },
  { value: "therapy", label: "Therapy" },
  { value: "court", label: "Court" },
  { value: "visitation", label: "Biological-parent visit" },
  { value: "school", label: "School meeting" },
  { value: "other", label: "Other" },
];

export const US_STATES: { value: string; label: string }[] = [
  { value: "FL", label: "Florida" },
  { value: "TX", label: "Texas" },
  { value: "CA", label: "California" },
  { value: "NY", label: "New York" },
  { value: "IL", label: "Illinois" },
  { value: "OH", label: "Ohio" },
  { value: "GA", label: "Georgia" },
  { value: "NC", label: "North Carolina" },
  { value: "PA", label: "Pennsylvania" },
  { value: "MI", label: "Michigan" },
  { value: "OTHER", label: "Other (v2)" },
];
