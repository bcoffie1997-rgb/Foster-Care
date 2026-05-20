"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/mock/provider";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, todayIso } from "@/lib/format";
import { addDays, parseISO } from "date-fns";
import { toast } from "sonner";

const MOODS = ["happy", "good", "neutral", "tired", "anxious", "withdrawn", "angry"];
const APPETITES = ["high", "normal", "low", "refused"];

export default function DailyLogPage() {
  const { activeChild, dailyLogs, upsertDailyLog } = useStore();
  const [date, setDate] = useState<string>(todayIso());

  const existing = useMemo(() => {
    if (!activeChild) return null;
    return (
      dailyLogs.find(
        (d) => d.child_id === activeChild.id && d.log_date === date,
      ) ?? null
    );
  }, [dailyLogs, activeChild, date]);

  const [mood, setMood] = useState(existing?.mood ?? "");
  const [sleepHours, setSleepHours] = useState(
    existing?.sleep_hours?.toString() ?? "",
  );
  const [sleepQuality, setSleepQuality] = useState(existing?.sleep_quality ?? "");
  const [meals, setMeals] = useState(
    existing?.meals ?? { breakfast: false, lunch: false, dinner: false, snacks: false },
  );
  const [appetite, setAppetite] = useState(existing?.appetite ?? "");
  const [schoolAttended, setSchoolAttended] = useState<boolean | null>(
    existing?.school_attended ?? null,
  );
  const [schoolNotes, setSchoolNotes] = useState(existing?.school_notes ?? "");
  const [observations, setObservations] = useState(existing?.observations ?? "");

  useEffect(() => {
    setMood(existing?.mood ?? "");
    setSleepHours(existing?.sleep_hours?.toString() ?? "");
    setSleepQuality(existing?.sleep_quality ?? "");
    setMeals(
      existing?.meals ?? {
        breakfast: false,
        lunch: false,
        dinner: false,
        snacks: false,
      },
    );
    setAppetite(existing?.appetite ?? "");
    setSchoolAttended(existing?.school_attended ?? null);
    setSchoolNotes(existing?.school_notes ?? "");
    setObservations(existing?.observations ?? "");
  }, [existing?.id, date, activeChild?.id]);

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <PageHeader title="Daily log" />
        <EmptyState
          icon={Users}
          title="Add a child first"
          action={
            <Button asChild>
              <Link href="/children/new">Add a child</Link>
            </Button>
          }
        />
      </div>
    );
  }

  function handleSave() {
    if (!activeChild) return;
    upsertDailyLog({
      child_id: activeChild.id,
      log_date: date,
      mood: mood || null,
      sleep_hours: sleepHours ? Number(sleepHours) : null,
      sleep_quality: sleepQuality || null,
      meals,
      appetite: appetite || null,
      school_attended: schoolAttended,
      school_notes: schoolNotes || null,
      observations: observations || null,
    });
    toast.success(`Saved daily log for ${formatDate(date)}`);
  }

  function shiftDate(days: number) {
    const next = addDays(parseISO(date), days).toISOString().slice(0, 10);
    setDate(next);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily log"
        subtitle={`For ${activeChild.first_name}. One entry per day; you can edit past days.`}
      />

      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-3">
        <Button variant="ghost" size="icon-sm" onClick={() => shiftDate(-1)} aria-label="Previous day">
          <ChevronLeft className="size-4" />
        </Button>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={todayIso()}
            className="w-44"
          />
          {date === todayIso() && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              Today
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => shiftDate(1)}
          aria-label="Next day"
          disabled={date >= todayIso()}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Mood & sleep</h2>
        <div>
          <Label className="mb-2 block">Mood</Label>
          <div className="flex flex-wrap gap-1.5">
            {MOODS.map((m) => (
              <Chip
                key={m}
                selected={mood === m}
                onClick={() => setMood(mood === m ? "" : m)}
              >
                {m}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="sleep-hours" className="mb-1 block">
              Sleep (hours)
            </Label>
            <Input
              id="sleep-hours"
              type="number"
              min={0}
              max={24}
              step={0.5}
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              placeholder="9"
            />
          </div>
          <div>
            <Label className="mb-1 block">Sleep quality</Label>
            <div className="flex flex-wrap gap-1.5">
              {["restful", "okay", "restless", "broken"].map((s) => (
                <Chip
                  key={s}
                  selected={sleepQuality === s}
                  onClick={() => setSleepQuality(sleepQuality === s ? "" : s)}
                >
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Meals</h2>
        <div className="flex flex-wrap gap-2">
          {(["breakfast", "lunch", "dinner", "snacks"] as const).map((meal) => (
            <Chip
              key={meal}
              selected={Boolean(meals[meal])}
              onClick={() =>
                setMeals({ ...meals, [meal]: !meals[meal] })
              }
            >
              {meal}
            </Chip>
          ))}
        </div>
        <div>
          <Label className="mb-2 block">Appetite</Label>
          <div className="flex flex-wrap gap-1.5">
            {APPETITES.map((a) => (
              <Chip
                key={a}
                selected={appetite === a}
                onClick={() => setAppetite(appetite === a ? "" : a)}
              >
                {a}
              </Chip>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">School</h2>
        <div className="flex flex-wrap gap-2">
          <Chip
            selected={schoolAttended === true}
            onClick={() => setSchoolAttended(schoolAttended === true ? null : true)}
          >
            Attended
          </Chip>
          <Chip
            selected={schoolAttended === false}
            onClick={() => setSchoolAttended(schoolAttended === false ? null : false)}
          >
            Absent
          </Chip>
        </div>
        <Textarea
          rows={2}
          placeholder="Any notes from school?"
          value={schoolNotes}
          onChange={(e) => setSchoolNotes(e.target.value)}
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Observations</h2>
        <Textarea
          rows={5}
          placeholder="Anything you'd want to remember tomorrow."
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />
      </section>

      <div className="sticky bottom-20 md:bottom-0 z-10 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <div className="flex justify-end">
          <Button onClick={handleSave}>Save log</Button>
        </div>
      </div>
    </div>
  );
}

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-full border px-3 py-1 text-sm capitalize transition " +
        (selected
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:bg-muted")
      }
    >
      {children}
    </button>
  );
}
