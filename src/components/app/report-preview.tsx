"use client";

import type { ReportData } from "@/lib/reports";
import { MED_STATUS_META, MED_STATUS_ORDER } from "@/lib/codes";
import { formatDate, formatDateTime, ageFromDob } from "@/lib/format";
import { CodeChip } from "./code-chip";
import { SeverityChip } from "./severity-chip";
import { parseISO, format, eachDayOfInterval } from "date-fns";
import type { MedStatus } from "@/lib/types";

export function ReportPreview({ data }: { data: ReportData }) {
  const { child, medications, medLog, dailyLogs, incidents, appointments } = data;
  const days = (() => {
    try {
      return eachDayOfInterval({
        start: parseISO(data.periodStart),
        end: parseISO(data.periodEnd),
      });
    } catch {
      return [];
    }
  })();

  return (
    <article className="rounded-2xl border border-border bg-card p-6 print:border-0 print:p-0">
      <header className="border-b border-border pb-4">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
          State of Florida · Foster care record
        </div>
        <h2 className="mt-1 text-xl font-semibold">
          {child.first_name}
          {child.last_initial ? ` ${child.last_initial}.` : ""}
        </h2>
        <p className="text-sm text-muted-foreground">
          DOB {formatDate(child.dob)} · Age {ageFromDob(child.dob) ?? "—"} ·{" "}
          Placement {formatDate(child.placement_date)}
        </p>
        <p className="mt-1 text-sm">
          Report period:{" "}
          <strong>{formatDate(data.periodStart)} — {formatDate(data.periodEnd)}</strong>
        </p>
        <p className="text-xs text-muted-foreground">
          Caseworker: {child.caseworker_name ?? "—"}
          {child.caseworker_phone ? ` · ${child.caseworker_phone}` : ""}
        </p>
      </header>

      <Section title="Medications administered">
        {medications.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No medications on file for this child.
          </p>
        ) : (
          <div className="space-y-5">
            <MedCodeLegend />
            {medications.map((m) => {
              const entries = medLog.filter((e) => e.medication_id === m.id);
              const grid = buildDailyGrid(entries, days, m.schedule_times);
              return (
                <div key={m.id}>
                  <div className="text-sm font-semibold">
                    {m.name} <span className="font-normal text-muted-foreground">— {m.dose}, {m.schedule_times.join(", ")}</span>
                  </div>
                  {grid.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No doses scheduled.</p>
                  ) : (
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-left text-muted-foreground">
                            <th className="pb-1 pr-3 font-medium">Date</th>
                            {m.schedule_times.map((t) => (
                              <th key={t} className="pb-1 pr-3 font-medium">
                                {t}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {grid.map((row) => (
                            <tr key={row.date}>
                              <td className="py-1.5 pr-3 align-top text-xs">
                                {format(parseISO(row.date), "EEE M/d")}
                              </td>
                              {m.schedule_times.map((t) => {
                                const cell = row.cells[t];
                                return (
                                  <td
                                    key={t}
                                    className="py-1.5 pr-3 align-top text-xs"
                                  >
                                    {cell ? <CodeChip status={cell} /> : <span className="text-muted-foreground">—</span>}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Section>

      <Section title="Incidents">
        {incidents.length === 0 ? (
          <p className="text-sm text-muted-foreground">None reported.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {incidents.map((i) => (
              <li key={i.id} className="rounded-lg bg-muted/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <strong className="capitalize">{i.category}</strong>
                  <SeverityChip severity={i.severity} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(i.occurred_at)} · {i.location}
                </p>
                <p className="mt-1 whitespace-pre-wrap">{i.description}</p>
                {i.action_taken && (
                  <p className="mt-1 text-xs">
                    <strong>Action taken: </strong>
                    {i.action_taken}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  Caseworker notified: {i.notified_caseworker ? "Yes" : "No"}
                  {i.notified_at ? ` (${formatDateTime(i.notified_at)})` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Appointments">
        {appointments.length === 0 ? (
          <p className="text-sm text-muted-foreground">None in this period.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {appointments.map((a) => (
              <li
                key={a.id}
                className="flex items-start justify-between gap-2 border-b border-border pb-1.5 last:border-0"
              >
                <div>
                  <div className="font-medium capitalize">
                    {a.type === "visitation" ? "Bio-parent visit" : a.type}
                    {a.provider_name ? ` — ${a.provider_name}` : ""}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDateTime(a.scheduled_at)}
                    {a.location ? ` · ${a.location}` : ""}
                  </div>
                  {a.outcome_notes && (
                    <p className="mt-0.5 text-xs">{a.outcome_notes}</p>
                  )}
                </div>
                <span className="shrink-0 text-xs">
                  {a.attended === true ? "Attended" : a.attended === false ? "Missed" : "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Daily summaries">
        {dailyLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No entries.</p>
        ) : (
          <ul className="space-y-1.5 text-sm">
            {dailyLogs.map((d) => (
              <li
                key={d.id}
                className="grid grid-cols-[6rem_1fr] gap-2 border-b border-border pb-1.5 last:border-0"
              >
                <div className="text-xs text-muted-foreground">
                  {format(parseISO(d.log_date), "EEE M/d")}
                </div>
                <div className="text-sm">
                  <span className="capitalize text-foreground">
                    {d.mood ?? "—"}
                  </span>
                  {d.sleep_hours !== null && (
                    <span className="text-muted-foreground"> · sleep {d.sleep_hours}h</span>
                  )}
                  {d.school_attended !== null && (
                    <span className="text-muted-foreground">
                      {" "}
                      · school {d.school_attended ? "yes" : "no"}
                    </span>
                  )}
                  {d.observations && (
                    <p className="mt-0.5 text-xs text-foreground/80">
                      {d.observations}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <footer className="mt-6 border-t border-border pt-3 text-xs text-muted-foreground">
        Generated by FosterLog on {formatDateTime(new Date().toISOString())}. Not
        legal or medical advice.
      </footer>
    </article>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-5 border-t border-border pt-4">
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function MedCodeLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted/40 px-2 py-2 text-[11px] text-muted-foreground">
      <span className="font-medium">Code legend:</span>
      {MED_STATUS_ORDER.map((s) => (
        <span key={s} className="inline-flex items-center gap-1">
          <CodeChip status={s} />
          <span>{MED_STATUS_META[s].label}</span>
        </span>
      ))}
    </div>
  );
}

interface GridRow {
  date: string;
  cells: Record<string, MedStatus | null>;
}

function buildDailyGrid(
  entries: ReturnType<typeof Array.prototype.filter> extends never
    ? never
    : import("@/lib/types").MedLogEntry[],
  days: Date[],
  scheduleTimes: string[],
): GridRow[] {
  if (days.length === 0 || scheduleTimes.length === 0) return [];
  return days.map((d) => {
    const dateStr = format(d, "yyyy-MM-dd");
    const cells: Record<string, MedStatus | null> = {};
    for (const t of scheduleTimes) {
      const [h, m] = t.split(":").map(Number);
      const match = entries.find((e) => {
        try {
          const sf = parseISO(e.scheduled_for);
          return (
            format(sf, "yyyy-MM-dd") === dateStr &&
            sf.getHours() === h &&
            sf.getMinutes() === m
          );
        } catch {
          return false;
        }
      });
      cells[t] = match ? match.status : null;
    }
    return { date: dateStr, cells };
  });
}
