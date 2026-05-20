"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Mail, Save } from "lucide-react";
import {
  addDays,
  endOfMonth,
  format,
  startOfMonth,
  subDays,
} from "date-fns";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ReportPreview } from "@/components/app/report-preview";
import { buildReportData } from "@/lib/reports";
import { toast } from "sonner";
import type { ReportType } from "@/lib/types";

function isoDate(d: Date) {
  return format(d, "yyyy-MM-dd");
}

export default function NewReportPage() {
  const router = useRouter();
  const {
    activeChild,
    medications,
    medLog,
    dailyLogs,
    incidents,
    appointments,
    addReport,
    household,
  } = useStore();

  const today = new Date();
  const [type, setType] = useState<ReportType>("weekly");
  const [start, setStart] = useState(isoDate(subDays(today, 6)));
  const [end, setEnd] = useState(isoDate(today));

  function applyPreset(p: ReportType) {
    setType(p);
    if (p === "weekly") {
      setStart(isoDate(subDays(today, 6)));
      setEnd(isoDate(today));
    } else if (p === "monthly") {
      setStart(isoDate(startOfMonth(today)));
      setEnd(isoDate(endOfMonth(today)));
    }
  }

  const data = useMemo(() => {
    if (!activeChild) return null;
    return buildReportData({
      child: activeChild,
      periodStart: start,
      periodEnd: end,
      allMedications: medications,
      allMedLog: medLog,
      allDailyLogs: dailyLogs,
      allIncidents: incidents,
      allAppointments: appointments,
    });
  }, [
    activeChild,
    start,
    end,
    medications,
    medLog,
    dailyLogs,
    incidents,
    appointments,
  ]);

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader
          backHref="/reports"
          backLabel="Reports"
          title="New report"
        />
        <p className="text-muted-foreground">Add a child first.</p>
      </div>
    );
  }

  function saveReport() {
    addReport({
      household_id: household.id,
      child_id: activeChild!.id,
      period_start: start,
      period_end: end,
      report_type: type,
    });
    toast.success("Report saved to your list");
    router.push("/reports");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/reports"
        backLabel="Reports"
        title="New report"
        subtitle={`For ${activeChild.first_name}. Pick a range, preview, then save.`}
      />

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div>
          <Label className="mb-2 block">Range</Label>
          <div className="flex flex-wrap gap-2">
            <Preset active={type === "weekly"} onClick={() => applyPreset("weekly")}>
              Past 7 days
            </Preset>
            <Preset active={type === "monthly"} onClick={() => applyPreset("monthly")}>
              This month
            </Preset>
            <Preset active={type === "custom"} onClick={() => setType("custom")}>
              Custom
            </Preset>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="start" className="mb-1 block">From</Label>
            <Input
              id="start"
              type="date"
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
                setType("custom");
              }}
              max={end}
            />
          </div>
          <div>
            <Label htmlFor="end" className="mb-1 block">To</Label>
            <Input
              id="end"
              type="date"
              value={end}
              onChange={(e) => {
                setEnd(e.target.value);
                setType("custom");
              }}
              min={start}
              max={isoDate(addDays(today, 1))}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <Button onClick={saveReport} className="gap-1.5">
            <Save className="size-4" />
            Save to reports
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (typeof window !== "undefined") window.print();
            }}
            className="gap-1.5"
          >
            <Download className="size-4" />
            Print / Save as PDF
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.info("Email to caseworker", {
                description:
                  "Email-to-caseworker (via Resend) ships with the backend.",
              })
            }
            className="gap-1.5"
          >
            <Mail className="size-4" />
            Email caseworker
          </Button>
        </div>
      </section>

      {data && (
        <div id="report-preview" className="print:bg-white">
          <ReportPreview data={data} />
        </div>
      )}
    </div>
  );
}

function Preset({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-full border px-3 py-1 text-sm transition " +
        (active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:bg-muted")
      }
    >
      {children}
    </button>
  );
}
