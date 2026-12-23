"use client";

import Link from "next/link";
import { useState } from "react";
import { CATALOG, getPattern, getProblem } from "@/content";
import { daysBetween, parseDay, reviewsByDay, summarizeDay } from "@/lib/progress/calendar";
import { localDay, type Progress } from "@/lib/progress/model";
import { getSchedule } from "@/lib/progress/schedule";
import { useNow, useProgress } from "@/lib/progress/store";
import { dueReviews } from "@/lib/progress/unlocks";
import type { Difficulty } from "@/lib/types";
import { longDay, MonthGrid, MonthSwitch, useMonth } from "./MonthCalendar";
import { ReviewTrack } from "./ReviewTrack";
import { buttonStyles, Card, CheckIcon, ChevronRightIcon, DifficultyLabel, Page, PageTitle, ProgressBar } from "./ui";

/** Rough time to solve a problem you've already seen. */
const REVIEW_MINUTES: Record<Difficulty, number> = { easy: 7, medium: 15, hard: 25 };
const DAYS_SHOWN = 8;

export function Reviews() {
  const now = useNow();
  const progress = useProgress();
  if (!now) return <Page>{null}</Page>;
  const today = localDay(now);

  return (
    <Page>
      <PageTitle title="Reviews">Solved problems come back {getSchedule(progress).text}.</PageTitle>
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <Today progress={progress} now={now} />
        <ReviewCalendar progress={progress} today={today} />
      </div>
      <ComingUp progress={progress} today={today} />
    </Page>
  );
}

function Today({ progress, now }: { progress: Progress; now: Date }) {
  const today = localDay(now);
  const due = dueReviews(CATALOG, progress, now);
  const done = summarizeDay(progress, today).events.filter((e) => e.kind === "review");
  const total = due.length + done.length;
  const minutes = due.reduce((sum, p) => sum + REVIEW_MINUTES[p.difficulty], 0);
  const row = "flex items-center gap-3.5 border-t border-soft py-3 pl-4 pr-3 sm:pl-6 sm:pr-4";

  return (
    <Card>
      <div className="px-4 pb-[18px] pt-[22px] sm:px-6">
        <div className="mb-3.5 flex flex-wrap items-center gap-x-4">
          <h2 className="flex-1 text-2xl font-semibold text-ink">Today</h2>
          <span className="text-muted">{total === 0 ? "Nothing due" : due.length ? `${done.length} of ${total} done, about ${minutes} min left` : "All done"}</span>
        </div>
        <ProgressBar value={total ? done.length : 1} max={total || 1} label="Reviews done today" />
      </div>
      <ul>
        {due.map((p) => (
          <li key={p.id} className={row}>
            <span className="size-5 shrink-0 rounded-full border-[1.5px] border-muted" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">{p.title}</span>
              <span className="text-[12.5px] text-muted">{getPattern(p.pattern).name}</span>
            </span>
            <span className="hidden sm:block">
              <ReviewTrack stage={progress.problems[p.id].stage} />
            </span>
            <span className="hidden w-[60px] text-right sm:block">
              <DifficultyLabel difficulty={p.difficulty} />
            </span>
            <span className="w-[84px] text-right">
              <Link href={`/problems/${p.id}`} className={buttonStyles.quiet}>
                Review <ChevronRightIcon className="size-3.5" />
              </Link>
            </span>
          </li>
        ))}
        {done.map((event) => {
          const p = getProblem(event.id);
          const entry = progress.problems[event.id];
          if (!p || !entry) return null;
          const back = daysBetween(today, localDay(new Date(entry.nextReviewAt)));
          return (
            <li key={event.id} className={row}>
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-good text-card">
                <CheckIcon className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink line-through opacity-65">{p.title}</span>
                <span className="text-[12.5px] text-muted">
                  Passed. Back in {back} day{back === 1 ? "" : "s"}
                </span>
              </span>
              <span className="hidden sm:block">
                <ReviewTrack stage={entry.stage} />
              </span>
              <span className="hidden w-[60px] text-right sm:block">
                <DifficultyLabel difficulty={p.difficulty} />
              </span>
              <span className="w-[84px] pr-2 text-right text-[12.5px] text-muted">+{event.xp} XP</span>
            </li>
          );
        })}
        {total === 0 && (
          <li className="border-t border-soft px-4 py-10 text-center text-muted sm:px-6">
            {Object.keys(progress.problems).length ? "You're caught up. Your next reviews are below." : "Solve a problem and it comes back here tomorrow."}
          </li>
        )}
      </ul>
    </Card>
  );
}

function ReviewCalendar({ progress, today }: { progress: Progress; today: string }) {
  const [selected, setSelected] = useState(today);
  const month = useMonth(today);
  const byDay = reviewsByDay(progress, today);
  const names = (byDay.get(selected) ?? []).map((id) => getProblem(id)?.title).join(", ");

  return (
    <Card className="flex flex-col p-5">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="flex-1 text-base font-semibold text-ink">
          <MonthSwitch month={month} />
        </h2>
        <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
          <i className="size-1.5 rounded-full bg-accent" />= 1 review
        </span>
      </div>
      <MonthGrid days={month.days} className="gap-1">
        {(day) => {
          const count = byDay.get(day)?.length ?? 0;
          const isSelected = day === selected;
          return (
            <button
              onClick={() => setSelected(day)}
              aria-pressed={isSelected}
              aria-label={`${longDay(day)}: ${count} review${count === 1 ? "" : "s"}`}
              className={`w-full rounded-lg pb-[7px] pt-[5px] text-[13px] transition-colors ${
                isSelected ? "bg-primary font-semibold text-white" : count ? "bg-selected font-semibold text-ink" : "text-muted hover:bg-hover"
              }`}
            >
              {Number(day.slice(8))}
              <span className="mt-0.5 flex h-[5px] justify-center gap-[3px]">
                {Array.from({ length: Math.min(count, 4) }, (_, i) => (
                  <i key={i} className={`size-[5px] rounded-full ${isSelected ? "bg-current" : "bg-accent"}`} />
                ))}
              </span>
            </button>
          );
        }}
      </MonthGrid>
      <p className="mt-3.5 border-t border-soft pt-3 text-[12.5px] text-muted" aria-live="polite">
        <span className="font-semibold text-ink">{longDay(selected)}:</span> {names || "no reviews"}
      </p>
    </Card>
  );
}

function ComingUp({ progress, today }: { progress: Progress; today: string }) {
  const days = [...reviewsByDay(progress, today)].filter(([day]) => day > today);
  if (!days.length) return null;
  return (
    <section className="mt-[30px]">
      <h2 className="mb-3 text-base font-semibold text-ink">Coming up</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {days.slice(0, DAYS_SHOWN).map(([day, ids]) => {
          const away = daysBetween(today, day);
          return (
            <li key={day}>
              <Card className="h-full">
                <div className="flex items-center gap-2.5 border-b border-soft px-4 py-3.5">
                  <span className="text-[26px] font-semibold leading-none text-ink">{Number(day.slice(8))}</span>
                  <span>
                    <span className="block font-semibold text-ink">{away === 1 ? "Tomorrow" : parseDay(day).toLocaleDateString("en-US", { weekday: "long" })}</span>
                    <span className="block text-[12.5px] text-muted">
                      In {away} day{away === 1 ? "" : "s"}
                    </span>
                  </span>
                </div>
                <ul className="space-y-4 p-4">
                  {ids.map((id) => (
                    <li key={id}>
                      <Link href={`/problems/${id}`} className="mb-1.5 block font-medium text-ink hover:underline">
                        {getProblem(id)?.title}
                      </Link>
                      <ReviewTrack stage={progress.problems[id].stage} />
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
