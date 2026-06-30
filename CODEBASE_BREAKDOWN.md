# FosterLog — Codebase Breakdown

## What It Is

FosterLog is a Next.js 16 (App Router) web app for foster parents to track medications, daily observations, incidents, appointments, and caseworker reports. It is currently a frontend-only prototype — all data lives in React Context + localStorage. Supabase and Resend are planned but not yet integrated.

---

## Tech Stack

- Framework: Next.js 16.2.6 (App Router)
- UI: React 19.2.4
- Language: TypeScript 5 (strict)
- Styling: Tailwind CSS v4 (CSS-first config in globals.css)
- Component system: shadcn/ui with @base-ui/react primitives
- Forms: react-hook-form + zod
- Dates: date-fns v4
- Icons: lucide-react
- Toasts: sonner
- State: React Context + localStorage only (no Redux, Zustand, TanStack Query)

---

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx               ← Root layout (MockDataProvider, Toaster)
│   ├── page.tsx                 ← Marketing landing page (/)
│   ├── globals.css              ← Tailwind + design tokens
│   ├── (app)/                   ← Authenticated app shell
│   ├── (auth)/                  ← Sign-in / sign-up (UI stubs)
│   └── (onboarding)/            ← New-user onboarding flow
├── components/
│   ├── app/                     ← ~20 domain-specific components
│   └── ui/                      ← ~15 shadcn/ui primitives
└── lib/
    ├── types.ts                 ← Domain TypeScript interfaces
    ├── mock/
    │   ├── provider.tsx         ← React Context store + localStorage
    │   └── seed.ts              ← Demo data (Maya & Jamal)
    ├── codes.ts                 ← FL med codes, severity, enums
    ├── format.ts                ← Date/age formatting helpers
    ├── scheduling.ts            ← Today's dose builder
    ├── reports.ts               ← Report data aggregation
    ├── med-catalog.ts           ← ~52 common meds for onboarding
    └── utils.ts                 ← cn() class merge helper
```

---

## All Pages & Routes

### Marketing
- `/` — Landing page: hero, feature cards, CTA to sign-up and demo

### Auth (UI stubs — no real auth)
- `/sign-in` — Magic-link sign-in form (stub, shows toast)
- `/sign-up` — Sign-up form (stub; clears data → onboarding)

### Onboarding
- `/onboarding/welcome` — Step 0: explains setup
- `/onboarding/child` — Step 1: add first child
- `/onboarding/medications` — Step 2: pick meds from catalog
- `/onboarding/complete` — Step 3: success screen

### Main App
- `/today` — Home dashboard: doses, quick actions, appointments, incidents
- `/log` — Daily log editor (mood, sleep, meals, observations)
- `/medications` — Active/inactive med list
- `/medications/[id]` — Med detail + administration history
- `/children` — List active/archived children
- `/children/new` — Add child form
- `/children/[id]` — Child profile
- `/children/[id]/edit` — Edit child
- `/incidents` — Filterable incident list + caseworker alerts
- `/incidents/new` — Create incident
- `/incidents/[id]` — Incident detail
- `/appointments` — Upcoming/past tabs
- `/appointments/new` — Create appointment
- `/appointments/[id]` — Appointment detail
- `/reports` — List saved reports
- `/reports/new` — Build report (date range, preview, print/email stub)
- `/reports/[id]` — View saved report
- `/settings` — Household info, export stub, demo reset/clear

The app shell (all /app routes) shares AppHeader, Sidebar (desktop), and BottomNav (mobile).

---

## Data Models

All defined as TypeScript interfaces in src/lib/types.ts, mirroring a planned Supabase schema.

### Entities

**Household**
- id, owner_user_id, name, state

**Child**
- id, household_id, first_name, last_initial
- dob (ISO date), photo_url, placement_date
- agency_name, caseworker_name, caseworker_phone, caseworker_email
- state, allergies (string[]), diagnoses (string[]), notes
- archived (boolean — soft delete)

**Medication**
- id, child_id, name, dose, route
- schedule_times (string[] of "HH:MM")
- is_psychotropic, is_otc (booleans)
- prescriber_name, start_date, end_date, notes
- active (boolean)

**MedLogEntry**
- id, medication_id, child_id
- scheduled_for (ISO datetime)
- status (MedStatus enum — see below)
- given_at, notes, created_at

MedStatus values: given, refused, missed, omitted, school, hospital, out_of_home_visit, discontinued

**DailyLog** (one per child per day, upserted)
- id, child_id, date
- mood, sleep_hours, sleep_quality
- meals (breakfast/lunch/dinner/snacks booleans), appetite
- school_attended, school_notes, observations

**Incident**
- id, child_id, occurred_at
- location: home | school | community | other
- category: behavior | injury | medical | disclosure | other
- severity: low | moderate | high | critical
- description, action_taken
- notified_caseworker (boolean), notified_at
- follow_up_required, follow_up_notes

**Appointment**
- id, child_id, scheduled_at
- type: medical | dental | therapy | court | visitation | school | other
- provider_name, location, notes
- attended (boolean|null), outcome_notes
- reminder_sent (stub)

**Report**
- id, household_id, child_id
- period_start, period_end (ISO dates)
- report_type: weekly | monthly | custom
- generated_at

---

## State Management

A single MockDataProvider Context (mounted in root layout) holds all app state.

- Persists to localStorage key: fosterlog-demo-store-v1
- Tracks activeChildId (most pages scope to the active child)
- Exposes CRUD mutations: addChild, logDose, upsertDailyLog, addIncident, addAppointment, saveReport, etc.
- Has reset() (restore seed data) and clearAll() demo utilities
- isFirstRun flag when children.length === 0

All interactive pages consume it via useStore(). There are ZERO API routes or Server Actions — everything is client-side.

---

## Authentication

Completely stubbed. AuthPanel fakes a 600ms delay then navigates — no real session, cookies, or JWT. No middleware.ts means all routes are publicly accessible.

Planned: Supabase magic links + Google OAuth + Row Level Security.

---

## External Services

- Supabase (auth + Postgres): Planned, not integrated
- Resend (email to caseworker from reports): Planned, not integrated
- Stripe, Prisma: Not referenced anywhere

No environment variables are used anywhere in the codebase today.

---

## Key Utility Files

**src/lib/scheduling.ts**
- buildTodayDoses(date, childId, medications, log) — expands active meds × schedule times into today's dose list, matching existing log entries

**src/lib/reports.ts**
- buildReportData({ child, periodStart, periodEnd, ... }) — filters all entities into a date range for report generation

**src/lib/codes.ts**
- MED_STATUS_META — FL med code labels, symbols, descriptions
- STATUSES_NEEDING_FOLLOWUP — [refused, missed]
- SEVERITY_META — chip classes + needsBanner for high/critical
- INCIDENT_LOCATIONS, INCIDENT_CATEGORIES, APPOINTMENT_TYPES
- US_STATES — 10 states + "OTHER"

**src/lib/med-catalog.ts**
- MED_CATALOG — ~52 CatalogEntry items across 8 categories (ADHD, mood/anxiety, antibiotics, OTC, etc.)
- searchCatalog(query) — filters by name, brand names, category

**src/lib/format.ts**
- formatDate, formatDateTime, formatTime, formatRelative
- ageFromDob(dobIso), initials(firstName, lastInitial), todayIso()

---

## Major Components

### App Shell & Navigation
- AppHeader — sticky header: wordmark, child switcher, settings link
- Sidebar — desktop nav (Daily + Records sections)
- BottomNav — mobile 4-tab nav + "More" sheet for secondary routes
- ChildSwitcher — dropdown to switch active child or add one
- PageHeader — reusable page title, subtitle, back link, action slot
- EmptyState — dashed-border empty state with icon + CTA
- Wordmark — brand logo/link

### Domain Forms & Dialogs
- ChildForm — Add/edit child (zod + react-hook-form, US state select)
- MedFormDialog — Add/edit medication in a dialog
- LogDoseDialog — Log dose with FL status codes + caseworker alert for refused/missed
- MedDoseCard — Today-screen dose card with Given/Other buttons
- CatalogConfirmSheet — Onboarding bottom sheet to confirm catalog med dose/times
- CaseworkerContactCard — Phone/email links for caseworker
- ReportPreview — Printable report with med grid, incidents, appointments, daily summaries
- OnboardingStepper — 3-step progress indicator

### Display Chips
- CodeChip — Florida medication status badge (given, refused, etc.)
- SeverityChip — Incident severity badge (low → critical)

### UI Primitives (src/components/ui/)
button, input, label, textarea, card, badge, avatar, dialog, sheet, select, dropdown-menu, tabs, separator, sonner

---

## Demo Seed Data

"The Coffie Household" with two children:
- Maya R. — ADHD + Anxiety diagnoses; Methylphenidate + Melatonin medications
- Jamal T. — Amoxicillin course; has a high-severity disclosure incident pending caseworker notification

---

## Known Gaps / Issues

1. No tests — zero test files or testing dependencies in the project
2. Broken footer links — /privacy, /terms, /about linked from landing page but pages don't exist (404)
3. next-themes imported in sonner.tsx but no ThemeProvider mounted — dark mode not fully wired
4. No route protection — no middleware.ts, all routes are publicly accessible
5. Next.js 16 breaking change — dynamic route params are Promise<{ id: string }> and must be awaited in server page components
6. No environment variables used anywhere yet (will need NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, RESEND_API_KEY when backend is added)

---

## Configuration Files

- next.config.ts — empty NextConfig, no custom config
- tsconfig.json — strict TS, @/* path alias → ./src/*
- postcss.config.mjs — @tailwindcss/postcss only
- eslint.config.mjs — Next core-web-vitals + TypeScript rules
- components.json — shadcn: base-nova style, neutral base, CSS variables, lucide icons
- src/app/globals.css — Tailwind imports, CSS custom properties (violet primary #7C3AED, warm neutrals), severity/med chip classes
- No tailwind.config.js — Tailwind v4 uses CSS-first config in globals.css

---

## Dev Commands

```
npm run dev     # http://localhost:3000
npm run build
npm run start
npm run lint
```

Demo path: Landing → "View the demo" → /today with Maya & Jamal seed data
Or: Sign up → empty onboarding flow
