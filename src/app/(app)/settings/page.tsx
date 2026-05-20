"use client";

import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/mock/provider";
import { toast } from "sonner";
import { Trash2, Download, RotateCcw, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const { reset, clearAll, household, children } = useStore();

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

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Demo controls</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This preview stores everything in your browser only.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <RotateCcw className="size-4 text-primary" />
              Reset to demo
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Restores Maya and Jamal with their meds, daily logs, and incidents so
              you can poke around again.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                if (confirm("Reset all in-browser data back to the Maya/Jamal demo?")) {
                  reset();
                  toast.success("Demo data restored");
                }
              }}
            >
              Reset to demo
            </Button>
          </div>
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="size-4" />
              Start fresh
            </div>
            <p className="mt-1 text-xs text-primary/80">
              Wipe everything and walk through the new-foster-parent onboarding from
              scratch — the way a real new user sees it.
            </p>
            <Button
              size="sm"
              className="mt-3"
              onClick={() => {
                if (
                  confirm(
                    "Clear all in-browser data and start the onboarding flow from scratch?",
                  )
                ) {
                  clearAll();
                  toast.success("Cleared. Walking through onboarding.");
                  router.push("/onboarding/welcome");
                }
              }}
            >
              Start onboarding
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <h2 className="text-base font-semibold text-red-700">Delete all data</h2>
        <p className="mt-1 text-sm text-red-700/80">
          Hard clear — no demo seed, no children, nothing. Use this if you want a
          truly empty slate without going through onboarding.
        </p>
        <Button
          variant="destructive"
          className="mt-4 gap-1.5"
          onClick={() => {
            if (confirm("Permanently clear all in-browser data?")) {
              clearAll();
              toast.success("All data cleared");
            }
          }}
        >
          <Trash2 className="size-4" />
          Delete everything
        </Button>
      </section>
    </div>
  );
}
