"use client";

/**
 * In-memory mock data store. Backed by React state and persisted to localStorage
 * only for demo continuity across page reloads. When Supabase is wired in,
 * delete this file and swap callers to server actions + RLS-scoped queries.
 *
 * NOTE: The spec forbids localStorage for real child/medication data. This is a
 * pre-backend demo only — clearly marked as such on the marketing page.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
import {
  seedAppointments,
  seedChildren,
  seedDailyLogs,
  seedHousehold,
  seedIncidents,
  seedMedLog,
  seedMedications,
  seedReports,
} from "./seed";

interface StoreState {
  household: Household;
  children: Child[];
  medications: Medication[];
  medLog: MedLogEntry[];
  dailyLogs: DailyLog[];
  incidents: Incident[];
  appointments: Appointment[];
  reports: Report[];
}

const INITIAL_STATE: StoreState = {
  household: seedHousehold,
  children: seedChildren,
  medications: seedMedications,
  medLog: seedMedLog,
  dailyLogs: seedDailyLogs,
  incidents: seedIncidents,
  appointments: seedAppointments,
  reports: seedReports,
};

interface StoreContextValue extends StoreState {
  activeChildId: string | null;
  activeChild: Child | null;
  activeChildren: Child[];
  setActiveChildId: (id: string) => void;
  /** True when no children have been added — used to decide whether to route into onboarding. */
  isFirstRun: boolean;
  /** Update the household name/state during onboarding. */
  updateHousehold: (patch: Partial<Household>) => void;

  // Child mutations
  addChild: (c: Omit<Child, "id" | "household_id" | "archived">) => Child;
  updateChild: (id: string, patch: Partial<Child>) => void;
  archiveChild: (id: string, reason?: string) => void;

  // Medication mutations
  addMedication: (m: Omit<Medication, "id" | "active">) => Medication;
  updateMedication: (id: string, patch: Partial<Medication>) => void;
  deactivateMedication: (id: string) => void;

  // Dose log
  logDose: (entry: Omit<MedLogEntry, "id" | "created_at">) => MedLogEntry;

  // Daily log (upsert by child + date)
  upsertDailyLog: (entry: Omit<DailyLog, "id">) => DailyLog;

  // Incidents
  addIncident: (i: Omit<Incident, "id" | "created_at">) => Incident;
  updateIncident: (id: string, patch: Partial<Incident>) => void;
  markIncidentNotified: (id: string) => void;

  // Appointments
  addAppointment: (a: Omit<Appointment, "id" | "reminder_sent">) => Appointment;
  updateAppointment: (id: string, patch: Partial<Appointment>) => void;
  markAppointmentAttended: (id: string, attended: boolean, notes?: string) => void;

  // Reports
  addReport: (r: Omit<Report, "id" | "generated_at">) => Report;

  /** Restore the seed demo (Maya + Jamal). */
  reset: () => void;
  /** Wipe everything to an empty household — onboarding starts here. */
  clearAll: () => void;
}

const EMPTY_HOUSEHOLD: Household = {
  id: "hh-fresh",
  owner_user_id: "user-demo",
  name: "Your household",
  state: "FL",
};

const EMPTY_STATE: StoreState = {
  household: EMPTY_HOUSEHOLD,
  children: [],
  medications: [],
  medLog: [],
  dailyLogs: [],
  incidents: [],
  appointments: [],
  reports: [],
};

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = "fosterlog-demo-store-v1";
const ACTIVE_CHILD_KEY = "fosterlog-demo-active-child-v1";

function genId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function MockDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(INITIAL_STATE);
  const [activeChildId, setActiveChildIdState] = useState<string | null>(null);
  const hydrated = useRef(false);

  // Hydrate from localStorage once on mount
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoreState;
        setState(parsed);
      }
      const ac = localStorage.getItem(ACTIVE_CHILD_KEY);
      if (ac) {
        setActiveChildIdState(ac);
      } else {
        setActiveChildIdState(seedChildren[0]?.id ?? null);
      }
    } catch {
      setActiveChildIdState(seedChildren[0]?.id ?? null);
    }
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!hydrated.current || !activeChildId) return;
    try {
      localStorage.setItem(ACTIVE_CHILD_KEY, activeChildId);
    } catch {
      // ignore
    }
  }, [activeChildId]);

  const setActiveChildId = useCallback((id: string) => {
    setActiveChildIdState(id);
  }, []);

  const activeChildren = useMemo(
    () => state.children.filter((c) => !c.archived),
    [state.children],
  );

  // Auto-pick first active child if current is missing/archived
  useEffect(() => {
    if (!hydrated.current) return;
    if (activeChildren.length === 0) {
      if (activeChildId !== null) setActiveChildIdState(null);
      return;
    }
    const stillValid = activeChildren.some((c) => c.id === activeChildId);
    if (!stillValid) {
      setActiveChildIdState(activeChildren[0].id);
    }
  }, [activeChildren, activeChildId]);

  const activeChild = useMemo(
    () => activeChildren.find((c) => c.id === activeChildId) ?? null,
    [activeChildren, activeChildId],
  );

  const isFirstRun = state.children.length === 0;

  const value: StoreContextValue = useMemo(
    () => ({
      ...state,
      activeChildId,
      activeChild,
      activeChildren,
      setActiveChildId,
      isFirstRun,
      updateHousehold: (patch) => {
        setState((s) => ({ ...s, household: { ...s.household, ...patch } }));
      },

      addChild: (c) => {
        const created: Child = {
          ...c,
          id: genId("child"),
          household_id: state.household.id,
          archived: false,
        };
        setState((s) => ({ ...s, children: [...s.children, created] }));
        setActiveChildIdState(created.id);
        return created;
      },
      updateChild: (id, patch) => {
        setState((s) => ({
          ...s,
          children: s.children.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }));
      },
      archiveChild: (id) => {
        setState((s) => ({
          ...s,
          children: s.children.map((c) => (c.id === id ? { ...c, archived: true } : c)),
        }));
      },

      addMedication: (m) => {
        const created: Medication = { ...m, id: genId("med"), active: true };
        setState((s) => ({ ...s, medications: [...s.medications, created] }));
        return created;
      },
      updateMedication: (id, patch) => {
        setState((s) => ({
          ...s,
          medications: s.medications.map((m) =>
            m.id === id ? { ...m, ...patch } : m,
          ),
        }));
      },
      deactivateMedication: (id) => {
        setState((s) => ({
          ...s,
          medications: s.medications.map((m) =>
            m.id === id ? { ...m, active: false } : m,
          ),
        }));
      },

      logDose: (entry) => {
        const created: MedLogEntry = {
          ...entry,
          id: genId("log"),
          created_at: new Date().toISOString(),
        };
        setState((s) => ({ ...s, medLog: [created, ...s.medLog] }));
        return created;
      },

      upsertDailyLog: (entry) => {
        const existing = state.dailyLogs.find(
          (d) => d.child_id === entry.child_id && d.log_date === entry.log_date,
        );
        if (existing) {
          const merged: DailyLog = { ...existing, ...entry };
          setState((s) => ({
            ...s,
            dailyLogs: s.dailyLogs.map((d) => (d.id === existing.id ? merged : d)),
          }));
          return merged;
        }
        const created: DailyLog = { ...entry, id: genId("day") };
        setState((s) => ({ ...s, dailyLogs: [created, ...s.dailyLogs] }));
        return created;
      },

      addIncident: (i) => {
        const created: Incident = {
          ...i,
          id: genId("inc"),
          created_at: new Date().toISOString(),
        };
        setState((s) => ({ ...s, incidents: [created, ...s.incidents] }));
        return created;
      },
      updateIncident: (id, patch) => {
        setState((s) => ({
          ...s,
          incidents: s.incidents.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        }));
      },
      markIncidentNotified: (id) => {
        setState((s) => ({
          ...s,
          incidents: s.incidents.map((i) =>
            i.id === id
              ? { ...i, notified_caseworker: true, notified_at: new Date().toISOString() }
              : i,
          ),
        }));
      },

      addAppointment: (a) => {
        const created: Appointment = { ...a, id: genId("appt"), reminder_sent: false };
        setState((s) => ({ ...s, appointments: [...s.appointments, created] }));
        return created;
      },
      updateAppointment: (id, patch) => {
        setState((s) => ({
          ...s,
          appointments: s.appointments.map((a) =>
            a.id === id ? { ...a, ...patch } : a,
          ),
        }));
      },
      markAppointmentAttended: (id, attended, notes) => {
        setState((s) => ({
          ...s,
          appointments: s.appointments.map((a) =>
            a.id === id
              ? { ...a, attended, outcome_notes: notes ?? a.outcome_notes }
              : a,
          ),
        }));
      },

      addReport: (r) => {
        const created: Report = {
          ...r,
          id: genId("rep"),
          generated_at: new Date().toISOString(),
        };
        setState((s) => ({ ...s, reports: [created, ...s.reports] }));
        return created;
      },

      reset: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(ACTIVE_CHILD_KEY);
        } catch {
          // ignore
        }
        setState(INITIAL_STATE);
        setActiveChildIdState(seedChildren[0]?.id ?? null);
      },
      clearAll: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(ACTIVE_CHILD_KEY);
        } catch {
          // ignore
        }
        setState(EMPTY_STATE);
        setActiveChildIdState(null);
      },
    }),
    [state, activeChild, activeChildId, activeChildren, setActiveChildId, isFirstRun],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx)
    throw new Error("useStore must be used within MockDataProvider");
  return ctx;
}
