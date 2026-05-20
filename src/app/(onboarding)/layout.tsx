import Link from "next/link";
import { Wordmark } from "@/components/app/wordmark";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Wordmark href="/" />
          <Link
            href="/today"
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Skip for now
          </Link>
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto w-full max-w-2xl px-4 py-6 md:px-6 md:py-10">
          {children}
        </div>
      </main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-3xl px-4 py-3 text-center text-[11px] text-muted-foreground md:px-6">
          FosterLog isn&apos;t legal or medical advice. Always confirm meds and
          reporting requirements with your prescriber and caseworker.
        </div>
      </footer>
    </div>
  );
}
