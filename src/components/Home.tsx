"use client";

import Link from "next/link";
import { useState } from "react";
import { CATALOG, getPattern, getProblem, STAGES } from "@/content";
import { summarizeDay, type DaySummary } from "@/lib/progress/calendar";
import { localDay, XP_BY_DIFFICULTY, type Progress } from "@/lib/progress/model";
import { useNow, useProgress } from "@/lib/progress/store";
import { dueReviews, isPatternUnlocked, nextNewProblem, patternTiers, problemsInPattern } from "@/lib/progress/unlocks";
import type { Problem } from "@/lib/types";
import { Markdown } from "./Markdown";
import { longDay, MonthGrid, MonthSwitch, useMonth } from "./MonthCalendar";
import { buttonStyles, Card, CardHeader, ChatIcon, CheckIcon, ChevronRightIcon, DifficultyLabel, LockIcon, Page, PageTitle, Ring } from "./ui";

const columns = "grid gap-5 lg:grid-cols-[1.15fr_1fr]";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function Home() {
  const now = useNow();
  const progress = useProgress();
  // Rendered only in the browser: progress lives there, and the date has to be the user's.
  if (!now) return <Page>{null}</Page>;

  const today = localDay(now);
  const next = nextNewProblem(CATALOG, progress);
  const due = dueReviews(CATALOG, progress, now);

  return (
    <Page>
      <PageTitle title={now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} />
      <div className="space-y-5">
        <div className={columns}>
          <NextProblem problem={next} />
          <DoneToday summary={summarizeDay(progress, today)} due={due} />
        </div>
        <InterviewPractice progress={progress} />
        <div className={columns}>
          <PracticeCalendar progress={progress} today={today} />
          <PathPreview progress={progress} next={next} />
        </div>
      </div>
    </Page>
  );
}

function NextProblem({ problem }: { problem: Problem | undefined }) {
  if (!problem) {
    return (
      <Card className="px-7 py-6">
        <h2 className="text-[27px] font-semibold leading-tight text-ink">Every problem is solved</h2>
        <p className="mt-3">Reviews keep coming back, so you don&apos;t forget them.</p>
      </Card>
    );
  }
  return (
    <Card className="flex flex-col px-7 py-6">
      <div className="text-[12.5px] text-muted">Next problem</div>
      <h2 className="my-1.5 text-[27px] font-semibold leading-tight text-ink">{problem.title}</h2>
      <div className="flex flex-wrap gap-x-3.5 text-[12.5px] text-muted">
        <span>{getPattern(problem.pattern).name}</span>
        <DifficultyLabel difficulty={problem.difficulty} />
        <span>{XP_BY_DIFFICULTY[problem.difficulty]} XP</span>
      </div>
      <div className="mb-5 mt-4 line-clamp-3 max-w-[46ch]">
        <Markdown text={problem.description.split("\n\n")[0]} />
      </div>
      <div className="mt-auto flex flex-wrap gap-2.5">
        <Link href={`/problems/${problem.id}`} className={`${buttonStyles.primary} px-[18px] py-2`}>
          Start problem
        </Link>
        <Link href="/problems" className={`${buttonStyles.secondary} py-2`}>
          Choose another
        </Link>
      </div>
    </Card>
  );
}

function DoneToday({ summary, due }: { summary: DaySummary; due: Problem[] }) {
  const count = (kind: string) => summary.events.filter((e) => e.kind === kind).length;
  const goals = [
    { label: "Reviews", done: summary.reviewsDone, total: summary.reviewsTotal },
    { label: "New problem", done: count("solve"), total: 1 },
    { label: "Interview", done: count("interview"), total: 1 },
  ];
  const total = goals.reduce((sum, g) => sum + g.total, 0);
  const done = goals.reduce((sum, g) => sum + Math.min(g.done, g.total), 0);

  return (
    <Card className="flex flex-col">
      <CardHeader title="Done today">
        <span className="text-[12.5px] text-muted">
          {done} of {total}
        </span>
      </CardHeader>
      <div className="grid flex-1 grid-cols-3 items-center px-3 pb-5 pt-6 text-center">
        {goals.map((g) => (
          <div key={g.label} className="max-sm:scale-90">
            <Ring value={g.total ? g.done / g.total : 1} size={86} stroke={7}>
              {g.total === 0 ? (
                <CheckIcon className="size-6 text-accent" />
              ) : (
                <span className="text-lg font-semibold text-ink">
                  {g.done}
                  <span className="text-sm font-normal text-muted">/{g.total}</span>
                </span>
              )}
            </Ring>
            <div className="mt-2.5 text-ink">{g.label}</div>
          </div>
        ))}
      </div>
      <div className="flex min-h-12 items-center gap-2.5 border-t border-soft py-2.5 pl-5 pr-3">
        <span className="min-w-0 flex-1 truncate text-muted">{due.length ? `Left: ${due.map((p) => p.title).join(", ")}` : "No reviews left today"}</span>
        {due[0] && (
          <Link href={`/problems/${due[0].id}`} className={buttonStyles.quiet}>
            Review <ChevronRightIcon className="size-3.5" />
          </Link>
        )}
      </div>
    </Card>
  );
}

function InterviewPractice({ progress }: { progress: Progress }) {
  const waiting = CATALOG.problems
    .filter((p) => progress.problems[p.id] && !progress.problems[p.id].interviewDone)
    .sort((a, b) => progress.problems[b.id].lastPassedAt.localeCompare(progress.problems[a.id].lastPassedAt))[0];
  const solvedAny = Object.keys(progress.problems).length > 0;

  return (
    <Card className="flex flex-wrap items-center gap-4 px-5 py-4">
      <span className="grid size-9 place-items-center rounded-lg bg-selected text-ink">
        <ChatIcon />
      </span>
      <div className="min-w-[200px] flex-1">
        <h2 className="font-semibold text-ink">Interview practice</h2>
        <p className="text-[12.5px] text-muted">
          {waiting
            ? `${waiting.title} is solved, but you haven't answered its ${waiting.interview.length} questions.`
            : solvedAny
              ? "You've answered the questions for every problem you solved."
              : "Solve a problem, then answer the questions an interviewer would ask about it."}
        </p>
      </div>
      {waiting && (
        <Link href={`/problems/${waiting.id}?step=interview`} className={buttonStyles.secondary}>
          Practice
        </Link>
      )}
    </Card>
  );
}

function describeDay({ events, reviewsDone, reviewsTotal, practiced }: DaySummary): string {
  const count = (kind: string) => events.filter((e) => e.kind === kind).length;
  const parts = [
    reviewsTotal > 0 && practiced && `${reviewsDone} of ${plural(reviewsTotal, "review")}`,
    count("solve") > 0 && plural(count("solve"), "new problem"),
    count("interview") > 0 && plural(count("interview"), "interview"),
  ].filter(Boolean);
  return parts.join(", ") || (practiced ? "Practiced" : "No practice");
}

function PracticeCalendar({ progress, today }: { progress: Progress; today: string }) {
  const [selected, setSelected] = useState(today);
  const month = useMonth(today);
  const summary = summarizeDay(progress, selected);
  const names = [...new Set(summary.events.map((e) => getProblem(e.id)?.title))].join(", ");

  return (
    <Card className="flex flex-col">
      <CardHeader title={<MonthSwitch month={month} />}>
        <span className="text-[12.5px] text-muted">Full ring = every review done</span>
      </CardHeader>
      <MonthGrid days={month.days} className="gap-y-[5px] px-[18px] pb-1.5 pt-3.5">
        {(day) => {
          const info = day <= today ? summarizeDay(progress, day) : undefined;
          return (
            <button
              disabled={!info}
              onClick={() => setSelected(day)}
              title={info && `${longDay(day)}: ${describeDay(info)}`}
              aria-label={`${longDay(day)}${info ? `: ${describeDay(info)}` : ""}`}
              aria-pressed={day === selected}
              className={`grid w-full place-items-center rounded-lg py-0.5 transition-colors ${day === selected ? "bg-selected" : info ? "hover:bg-hover" : ""}`}
            >
              <Ring value={info?.ring ?? 0} size={34} stroke={3}>
                <span className={`text-[12.5px] ${info?.practiced || day === today ? "font-semibold text-ink" : "text-muted"}`}>{Number(day.slice(8))}</span>
              </Ring>
            </button>
          );
        }}
      </MonthGrid>
      <p className="mt-auto px-5 pb-4 pt-2 text-[13px] text-muted" aria-live="polite">
        <span className="mr-2.5 font-semibold text-ink">{longDay(selected)}</span>
        {describeDay(summary)}
        {names && `: ${names}`}
      </p>
    </Card>
  );
}

function PathPreview({ progress, next }: { progress: Progress; next: Problem | undefined }) {
  const tiers = patternTiers(CATALOG.patterns);
  const open = CATALOG.patterns.filter((p) => isPatternUnlocked(CATALOG, progress, p.id));
  const nextIndex = open.findIndex((p) => p.id === next?.pattern);
  // Up to four open patterns, starting with the one before the current pattern.
  const start = Math.max(0, Math.min(nextIndex < 0 ? open.length : nextIndex - 1, open.length - 4));
  const shown = open.slice(start, start + 4);
  const locked = CATALOG.patterns.find((p) => !open.includes(p));

  return (
    <Card>
      <CardHeader title="Your path">
        <Link href="/problems" className="text-[12.5px] text-muted transition-colors hover:text-ink">
          Open
        </Link>
      </CardHeader>
      <ol className="px-[22px] pb-4 pt-[18px]">
        {shown.map((pattern, i) => {
          const problems = problemsInPattern(CATALOG, pattern.id);
          const solved = problems.filter((p) => progress.problems[p.id]).length;
          const last = i === shown.length - 1;
          return (
            <li key={pattern.id} className="flex gap-3.5">
              <span className="flex flex-col items-center">
                <Ring value={solved / problems.length} size={30} stroke={3}>
                  <span className="text-xs font-semibold text-ink">{solved}</span>
                </Ring>
                {(!last || locked) && <span className={`min-h-4 w-0.5 flex-1 ${last ? "bg-line" : "bg-accent"}`} />}
              </span>
              <span className="pb-4 pt-0.5">
                <span className="block font-semibold text-ink">{pattern.name}</span>
                <span className="text-[12.5px] text-muted">
                  {pattern.id === next?.pattern ? `Next: ${next.title}` : `${solved} of ${problems.length} solved`}
                </span>
              </span>
            </li>
          );
        })}
        {locked && (
          <li className="flex items-center gap-3.5 text-[12.5px] text-muted">
            <span className="grid w-[30px] place-items-center">
              <LockIcon />
            </span>
            Then {STAGES[tiers.get(locked.id)!].toLowerCase()}: {locked.name} and more
          </li>
        )}
      </ol>
    </Card>
  );
}
