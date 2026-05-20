import Link from "next/link";
import { ArrowRight, ShieldCheck, Pill, FileText, Calendar } from "lucide-react";
import { Wordmark } from "@/components/app/wordmark";
import { Button } from "@/components/ui/button";
import { DemoCtaButton } from "@/components/app/demo-cta";

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
          <Wordmark href="/" />
          <nav className="flex items-center gap-2 text-sm">
            <Link
              href="/sign-in"
              className="hidden sm:inline-flex rounded-md px-3 py-2 text-foreground/80 hover:text-foreground"
            >
              Sign in
            </Link>
            <Button asChild>
              <Link href="/sign-up">Get started free</Link>
            </Button>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-16 text-center md:py-24">
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          Foster-parent-first · FL-ready · Mobile
        </span>
        <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight md:text-5xl">
          The foster parent log
          <br className="hidden md:inline" />
          <span className="text-primary"> built for real life.</span>
        </h1>
        <p className="mt-5 text-pretty text-lg text-muted-foreground">
          Track medications, incidents, appointments, and daily observations.
          Generate the weekly and monthly reports your case manager actually needs —
          without paper logs or end-of-month panic.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/sign-up" className="gap-1.5">
              Get started free
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <DemoCtaButton>View the demo (Maya &amp; Jamal)</DemoCtaButton>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Demo runs entirely in your browser. No real data is sent or stored on a server yet.
        </p>
      </section>

      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-4 pb-16 md:grid-cols-2 md:px-8 md:pb-24">
        <FeatureCard
          icon={Pill}
          title="State-coded med log"
          body="Florida codes built in: given, refused, missed, omitted, at school, hospital, out-of-home visit, discontinued."
        />
        <FeatureCard
          icon={Calendar}
          title="One screen for today"
          body="See what's due, log a dose in two taps, capture mood/sleep/meals, and add incidents without losing your place."
        />
        <FeatureCard
          icon={FileText}
          title="Reports caseworkers accept"
          body="Weekly and monthly PDFs with the codes, dates, and incident details your case manager actually wants."
        />
        <FeatureCard
          icon={ShieldCheck}
          title="Your data is yours"
          body="No ads, no data sales, no agency seeing your notes without your say-so. Export anytime."
        />
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground md:flex-row md:px-8">
          <div>© {new Date().getFullYear()} FosterLog. Not legal or medical advice.</div>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <Link href="/about" className="hover:underline">About</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-3 text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
