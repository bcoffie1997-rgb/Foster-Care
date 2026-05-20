"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList, FileText, Pill, AlertTriangle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnboardingStepper } from "@/components/app/onboarding-stepper";
import { useStore } from "@/lib/mock/provider";
import { CaseworkerContactCard } from "@/components/app/caseworker-card";

export default function OnboardingCompletePage() {
  const { activeChild, medications } = useStore();
  const medCount = activeChild
    ? medications.filter((m) => m.child_id === activeChild.id).length
    : 0;
  const psychCount = activeChild
    ? medications.filter(
        (m) => m.child_id === activeChild.id && m.is_psychotropic,
      ).length
    : 0;

  return (
    <div className="space-y-7">
      <OnboardingStepper active={3} />

      <div className="flex items-center gap-3">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            You&apos;re set up.
          </h1>
          <p className="text-sm text-muted-foreground">
            {activeChild
              ? `${activeChild.first_name}'s profile is ready, with ${medCount} medication${medCount === 1 ? "" : "s"} on file.`
              : "Your account is ready."}
          </p>
        </div>
      </div>

      {psychCount > 0 && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              <strong>{psychCount}</strong> of those is flagged psychotropic.
              Florida requires you to log every dose with a code (given,
              refused, missed, etc.) and to notify your caseworker the same day
              for refused or missed doses. We&apos;ve got you — those prompts are
              built in.
            </p>
          </div>
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Here&apos;s what to do next</h2>
        <ul className="space-y-2">
          <NextStep
            icon={Pill}
            title="Log today's doses"
            body="Open Today — every scheduled dose is waiting with a one-tap Given button. Tap Other for refused, missed, school, or hospital."
          />
          <NextStep
            icon={ClipboardList}
            title="Capture a daily log"
            body="Mood, sleep, meals, school, observations — one screen, takes 60 seconds at bedtime."
          />
          <NextStep
            icon={AlertTriangle}
            title="Log any incidents as they happen"
            body="High and critical severity events show a same-day caseworker reminder with their number ready to tap."
          />
          <NextStep
            icon={FileText}
            title="Generate a weekly report"
            body="When your case manager asks, hit Reports → New, pick the week, and print or save the PDF."
          />
        </ul>
      </section>

      {activeChild && (
        <CaseworkerContactCard child={activeChild} />
      )}

      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/children"
          className="text-sm text-muted-foreground underline-offset-2 hover:underline"
        >
          Add another child
        </Link>
        <Button asChild size="lg" className="gap-1.5">
          <Link href="/today">
            Go to Today
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function NextStep({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
      <div className="min-w-0">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-sm text-muted-foreground">{body}</div>
      </div>
    </li>
  );
}
