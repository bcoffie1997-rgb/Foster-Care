"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList, Pill, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnboardingStepper } from "@/components/app/onboarding-stepper";

export default function WelcomePage() {
  return (
    <div className="space-y-8">
      <OnboardingStepper active={0} />

      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Let&apos;s set up your home.
        </h1>
        <p className="text-base text-muted-foreground md:text-lg">
          About 3 minutes. We&apos;ll add one child, mark which medicines they
          take, and you&apos;re ready to log from the kitchen counter.
        </p>
      </div>

      <ol className="space-y-3">
        <Step
          number={1}
          icon={ClipboardList}
          title="Add your child"
          body="Just first name, birthday, and state. Caseworker and the rest can wait."
        />
        <Step
          number={2}
          icon={Pill}
          title="Tap the medicines they take"
          body="Pick from a list — Ritalin, Adderall, Zoloft, Tylenol, antibiotics, the regulars. No typing from a blank page."
        />
        <Step
          number={3}
          icon={FileText}
          title="Start tracking"
          body="Log doses in two taps. Generate the weekly or monthly report when your caseworker needs it."
        />
      </ol>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground/90">
        <strong className="font-medium text-primary">Your data is yours.</strong>{" "}
        While this preview is running, nothing leaves your browser. When the
        backend ships, your records sit in your account only — no agency, no ads,
        no data sales.
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild size="lg" className="gap-1.5">
          <Link href="/onboarding/child">
            Get started
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Link
          href="/today"
          className="text-sm text-muted-foreground underline-offset-2 hover:underline"
        >
          I just want to look around first
        </Link>
      </div>
    </div>
  );
}

function Step({
  number,
  icon: Icon,
  title,
  body,
}: {
  number: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {number}
        </span>
        <Icon className="size-5 text-primary" aria-hidden />
      </div>
      <div className="min-w-0">
        <div className="text-base font-semibold">{title}</div>
        <div className="text-sm text-muted-foreground">{body}</div>
      </div>
    </li>
  );
}
