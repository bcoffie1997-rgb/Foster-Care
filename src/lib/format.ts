import { differenceInYears, format, formatDistanceToNowStrict, parseISO } from "date-fns";

export function formatDate(iso: string | null | undefined, fmt = "MMM d, yyyy") {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), fmt);
  } catch {
    return "—";
  }
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "MMM d, yyyy · h:mm a");
  } catch {
    return "—";
  }
}

export function formatTime(iso: string | null | undefined) {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "h:mm a");
  } catch {
    return "—";
  }
}

export function formatRelative(iso: string) {
  try {
    return formatDistanceToNowStrict(parseISO(iso), { addSuffix: true });
  } catch {
    return "";
  }
}

export function ageFromDob(dobIso: string) {
  try {
    return differenceInYears(new Date(), parseISO(dobIso));
  } catch {
    return null;
  }
}

export function initials(firstName: string, lastInitial: string | null | undefined) {
  return `${firstName[0] ?? "?"}${lastInitial ?? ""}`.toUpperCase();
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
