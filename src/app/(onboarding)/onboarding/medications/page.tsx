"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Pencil,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/mock/provider";
import { OnboardingStepper } from "@/components/app/onboarding-stepper";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  MED_CATALOG,
  searchCatalog,
  type CatalogCategory,
  type CatalogEntry,
} from "@/lib/med-catalog";
import { CatalogConfirmSheet } from "@/components/app/catalog-confirm-sheet";

export default function OnboardingMedsPage() {
  const router = useRouter();
  const { activeChild, medications } = useStore();
  const [query, setQuery] = useState("");
  const [openEntry, setOpenEntry] = useState<{
    entry: CatalogEntry | null;
    existingId?: string | null;
  } | null>(null);

  // Map of catalog id → existing medication for the active child
  const addedByCatalogId = useMemo(() => {
    if (!activeChild) return new Map<string, string>();
    const map = new Map<string, string>();
    for (const m of medications) {
      if (m.child_id !== activeChild.id) continue;
      // Match catalog entries by canonical name (case-insensitive)
      const hit = MED_CATALOG.find(
        (c) => c.name.toLowerCase() === m.name.toLowerCase(),
      );
      if (hit) map.set(hit.id, m.id);
    }
    return map;
  }, [medications, activeChild]);

  const childAddedCount = activeChild
    ? medications.filter((m) => m.child_id === activeChild.id).length
    : 0;

  const filtered = useMemo(() => searchCatalog(query), [query]);

  const byCategory = useMemo(() => {
    const m = new Map<CatalogCategory, CatalogEntry[]>();
    for (const e of filtered) {
      const arr = m.get(e.category) ?? [];
      arr.push(e);
      m.set(e.category, arr);
    }
    return m;
  }, [filtered]);

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <OnboardingStepper active={2} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Add a child first
        </h1>
        <p className="text-muted-foreground">
          We need a child profile before we can pick medications for them.
        </p>
        <Button asChild>
          <Link href="/onboarding/child">Back to child step</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OnboardingStepper active={2} />

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          What medicines does {activeChild.first_name} take?
        </h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Tap any that apply. We&apos;ll pre-fill the usual dose and times —
          you just confirm or adjust. <strong className="text-foreground">Don&apos;t see one?</strong>{" "}
          Use the search or the &ldquo;type it in&rdquo; button at the bottom.
        </p>
      </div>

      <div className="sticky top-0 z-10 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or brand (Ritalin, Zoloft, Tylenol...)"
              className="pl-9 h-11"
              aria-label="Search medications"
            />
          </div>
          <div className="hidden shrink-0 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary sm:inline-flex">
            {childAddedCount} added
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {CATEGORY_ORDER.map((cat) => {
          const items = byCategory.get(cat);
          if (!items || items.length === 0) return null;
          const meta = CATEGORY_META[cat];
          return (
            <section key={cat} className="space-y-3">
              <div>
                <h2 className="text-base font-semibold">{meta.label}</h2>
                <p className="text-xs text-muted-foreground">{meta.description}</p>
              </div>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {items.map((e) => {
                  const addedId = addedByCatalogId.get(e.id);
                  const isAdded = Boolean(addedId);
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenEntry({ entry: e, existingId: addedId ?? null })
                        }
                        className={
                          "flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition " +
                          (isAdded
                            ? "border-primary/40 bg-primary/5 hover:bg-primary/10"
                            : "border-border bg-card hover:border-primary/30 hover:bg-primary/5")
                        }
                        aria-pressed={isAdded}
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold">{e.name}</span>
                          {e.brand_names.length > 0 && (
                            <span className="block text-xs text-muted-foreground">
                              aka {e.brand_names.join(", ")}
                            </span>
                          )}
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {e.indication_label}
                          </span>
                          <span className="mt-1.5 flex flex-wrap gap-1">
                            {e.is_psychotropic && (
                              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-primary">
                                Psych
                              </span>
                            )}
                            {e.is_otc && (
                              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                                OTC
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="shrink-0">
                          {isAdded ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
                              <Check className="size-3.5" />
                              Added
                              <Pencil className="size-3.5 opacity-60" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-card px-2 py-1 text-xs font-medium text-primary">
                              <Plus className="size-3.5" />
                              Add
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No matches for &ldquo;{query}&rdquo;. Type the name and dose
              yourself below.
            </p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="size-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">
              Don&apos;t see what they&apos;re taking?
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              No problem. Add a custom medication with whatever name your
              prescriber uses.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setOpenEntry({ entry: null })}
            className="shrink-0 gap-1.5"
          >
            <Plus className="size-4" />
            Type it in
          </Button>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:flex-row sm:items-center sm:justify-between md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <div className="text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">{childAddedCount}</strong>{" "}
          medication{childAddedCount === 1 ? "" : "s"} added.
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <Link
            href="/onboarding/complete"
            className="text-sm text-muted-foreground underline-offset-2 hover:underline"
          >
            Skip — no meds right now
          </Link>
          <Button
            size="lg"
            onClick={() => router.push("/onboarding/complete")}
            className="gap-1.5"
          >
            {childAddedCount === 0 ? "Continue" : `Continue with ${childAddedCount} med${childAddedCount === 1 ? "" : "s"}`}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      <CatalogConfirmSheet
        open={openEntry !== null}
        onOpenChange={(o) => {
          if (!o) setOpenEntry(null);
        }}
        childId={activeChild.id}
        entry={openEntry?.entry ?? null}
        existingMedId={openEntry?.existingId ?? null}
      />
    </div>
  );
}
