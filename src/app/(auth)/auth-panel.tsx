"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wordmark } from "@/components/app/wordmark";
import { useStore } from "@/lib/mock/provider";

interface Props {
  title: string;
  subtitle: string;
  cta: string;
  bottom: ReactNode;
  /** New-user path. If true, clears any demo data and sends them into onboarding. */
  isSignUp?: boolean;
}

export function AuthPanel({ title, subtitle, cta, bottom, isSignUp }: Props) {
  const router = useRouter();
  const { clearAll } = useStore();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  function goNext() {
    if (isSignUp) {
      clearAll();
      router.push("/onboarding/welcome");
    } else {
      router.push("/today");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    toast.info("Auth stub", {
      description:
        "This is the UI-only preview — Supabase magic links wire in once the backend is connected.",
    });
    setTimeout(goNext, 600);
  }

  function handleGoogle() {
    toast.info("Auth stub", {
      description:
        "Google OAuth wires in once Supabase is connected.",
    });
    setTimeout(goNext, 600);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-4 py-4 md:px-8">
        <Link href="/">
          <Wordmark href="/" />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Sending…" : cta}
            </Button>
          </form>

          <div className="relative my-5 text-center">
            <span className="absolute left-0 right-0 top-1/2 -z-10 h-px bg-border" />
            <span className="bg-card px-2 text-xs uppercase tracking-wider text-muted-foreground">
              or
            </span>
          </div>

          <Button type="button" variant="outline" className="w-full" onClick={handleGoogle}>
            Continue with Google
          </Button>

          <div className="mt-5 text-center text-xs text-muted-foreground">{bottom}</div>
        </div>
      </main>
    </div>
  );
}
