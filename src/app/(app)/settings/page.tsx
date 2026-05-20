"use client";

import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/mock/provider";
import { toast } from "sonner";
import { Trash2, Download } from "lucide-react";

export default function SettingsPage() {
  const { reset, household, children } = useStore();

  function handleExport() {
    toast.info("Export coming with the backend", {
      description:
        "Full JSON + CSV export of your data will ship once Supabase is wired in.",
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your household and the demo data.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Household</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Name
            </dt>
            <dd>{household.name}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              State
            </dt>
            <dd>{household.state}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Children
            </dt>
            <dd>
              {children.filter((c) => !c.archived).length} active ·{" "}
              {children.filter((c) => c.archived).length} archived
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Plan
            </dt>
            <dd>Free (demo)</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Your data</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This demo stores everything in your browser only. Real signed-in storage
          ships when Supabase is wired in.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExport} className="gap-1.5">
            <Download className="size-4" />
            Export (JSON + CSV)
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <h2 className="text-base font-semibold text-red-700">Reset demo</h2>
        <p className="mt-1 text-sm text-red-700/80">
          Clears all in-browser data and restores the seed children/medications.
        </p>
        <Button
          variant="destructive"
          className="mt-4 gap-1.5"
          onClick={() => {
            reset();
            toast.success("Demo reset");
          }}
        >
          <Trash2 className="size-4" />
          Reset demo data
        </Button>
      </section>
    </div>
  );
}
