"use client";

import { notFound } from "next/navigation";
import { Download, Mail } from "lucide-react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { ReportPreview } from "@/components/app/report-preview";
import { buildReportData } from "@/lib/reports";
import { toast } from "sonner";
import { formatDate } from "@/lib/format";

export function ReportDetail({ id }: { id: string }) {
  const {
    reports,
    children,
    medications,
    medLog,
    dailyLogs,
    incidents,
    appointments,
  } = useStore();

  const report = reports.find((r) => r.id === id);
  if (!report) return notFound();
  const child = children.find((c) => c.id === report.child_id);
  if (!child) return notFound();

  const data = buildReportData({
    child,
    periodStart: report.period_start,
    periodEnd: report.period_end,
    allMedications: medications,
    allMedLog: medLog,
    allDailyLogs: dailyLogs,
    allIncidents: incidents,
    allAppointments: appointments,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/reports"
        backLabel="Reports"
        title={`${report.report_type[0].toUpperCase()}${report.report_type.slice(1)} report`}
        subtitle={`${child.first_name} · ${formatDate(report.period_start)} – ${formatDate(report.period_end)}`}
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-1.5"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
            >
              <Download className="size-4" />
              Print / PDF
            </Button>
            <Button
              variant="outline"
              className="gap-1.5"
              onClick={() =>
                toast.info("Email", {
                  description: "Email-to-caseworker ships with the backend.",
                })
              }
            >
              <Mail className="size-4" />
              Email
            </Button>
          </div>
        }
      />

      <ReportPreview data={data} />
    </div>
  );
}
