"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CATALOG } from "@/content";
import { isDue, levelInfo, REVIEW_INTERVALS_DAYS, streak, type Progress } from "@/lib/progress/model";
import { resetProgress, setProgress, useNow, useProgress } from "@/lib/progress/store";
import { dueReviews, isPatternUnlocked, isProblemUnlocked, nextNewProblem, patternTiers, unlockHint } from "@/lib/progress/unlocks";
import type { Pattern, PatternId, Problem } from "@/lib/types";
import { Sidebar, SidebarItem, SidebarSection } from "./Sidebar";
import { StatusBar } from "./StatusBar";
import {
  ArrowRightIcon,
  buttonStyles,
  Card,
  CheckIcon,
  CircleIcon,
  DifficultyBadge,
  HomeIcon,
  LayersIcon,
  LockIcon,
  ProgressBar,
  RepeatIcon,
  SettingsIcon,
} from "./ui";

type TabId = "overview" | "patterns" | "reviews" | "settings";
const TAB_IDS: TabId[] = ["overview", "patterns", "reviews", "settings"];
const TITLES: Record<TabId, [string, string]> = {
  overview: ["Overview", "Where you are and what to do next"],
  patterns: ["Patterns", "17 patterns, unlocked in order"],
  reviews: ["Reviews", "Solved problems come back after 1, 3, 7, 21 and 60 days"],
  settings: ["Settings", "Progression and saved data"],
};
const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 };
const patternName = (id: PatternId) => CATALOG.patterns.find((p) => p.id === id)!.name;

export function Dashboard() {
  const now = useNow();
  // Rendered only on the client: progress lives in localStorage and the clock must be live.
  if (!now) return null;
  return <DashboardView now={now} />;
}

function DashboardView({ now }: { now: Date }) {
  const progress = useProgress();
  const [tab, setTabState] = useState<TabId>(() => {
    const fromHash = window.location.hash.slice(1) as TabId;
    return TAB_IDS.includes(fromHash) ? fromHash : "overview";
  });
  const setTab = (t: TabId) => {
    setTabState(t);
    history.replaceState(null, "", t === "overview" ? "/" : `#${t}`);
  };
  const due = dueReviews(CATALOG, progress, now);
  const [title, subtitle] = TITLES[tab];

  const upNext = nextNewProblem(CATALOG, progress);

  return (
    <div className="flex h-screen flex-col">
      <div className="flex min-h-0 flex-1">
        <Sidebar>
          <SidebarSection title="Menu">
            <SidebarItem icon={HomeIcon} label="Overview" active={tab === "overview"} onClick={() => setTab("overview")} />
            <SidebarItem icon={LayersIcon} label="Patterns" active={tab === "patterns"} onClick={() => setTab("patterns")} />
            <SidebarItem icon={RepeatIcon} label="Reviews" active={tab === "reviews"} onClick={() => setTab("reviews")} badge={due.length} />
            <SidebarItem icon={SettingsIcon} label="Settings" active={tab === "settings"} onClick={() => setTab("settings")} />
          </SidebarSection>
          {(due.length > 0 || upNext) && (
            <SidebarSection title="Up next">
              {due.slice(0, 3).map((p) => (
                <SidebarItem key={p.id} icon={RepeatIcon} label={p.title} href={`/problems/${p.id}`} />
              ))}
              {upNext && <SidebarItem icon={ArrowRightIcon} label={upNext.title} href={`/problems/${upNext.id}`} />}
            </SidebarSection>
          )}
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-6">
            <h1 className="text-base font-semibold text-zinc-100">{title}</h1>
            <span className="text-sm text-zinc-500">{subtitle}</span>
          </header>
          {tab === "patterns" ? (
            <Patterns progress={progress} now={now} />
          ) : (
            <main className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-5xl px-6 py-6">
                {tab === "overview" && <Overview progress={progress} now={now} due={due} onOpenTab={setTab} />}
                {tab === "reviews" && <Reviews progress={progress} now={now} />}
                {tab === "settings" && <Settings progress={progress} />}
              </div>
            </main>
          )}
        </div>
      </div>
      <StatusBar>
        <span>
          {Object.keys(progress.problems).length}/{CATALOG.problems.length} solved
        </span>
        {due.length > 0 && <span className="text-zinc-300">{due.length} review{due.length > 1 ? "s" : ""} due</span>}
      </StatusBar>
    </div>
  );
}

/* ---------------- Overview ---------------- */

function Overview({ progress, now, due, onOpenTab }: { progress: Progress; now: Date; due: Problem[]; onOpenTab: (t: TabId) => void }) {
  const solved = Object.keys(progress.problems).length;
  const target = due[0] ?? nextNewProblem(CATALOG, progress);
  const unlockedPatterns = CATALOG.patterns.filter((p) => isPatternUnlocked(CATALOG, progress, p.id)).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Level" value={levelInfo(progress.xp).level} />
        <Stat label="Total XP" value={progress.xp} />
        <Stat label="Solved" value={solved} suffix={`/ ${CATALOG.problems.length}`} />
        <Stat label="Streak" value={streak(progress.activeDays, now)} suffix="days" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <section>
            <SectionTitle>Continue</SectionTitle>
            {target ? (
              <Card className="p-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">{due[0] ? "review due" : "next problem"}</div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="text-base font-semibold text-zinc-100">{target.title}</span>
                  <DifficultyBadge difficulty={target.difficulty} />
                </div>
                <div className="mt-0.5 text-sm text-zinc-500">{patternName(target.pattern)}</div>
                <p className="mt-3 text-sm text-zinc-400">
                  {due[0]
                    ? "Solve it again from a blank editor. Passing pushes the next review further out."
                    : "The next unsolved problem in the earliest open pattern."}
                </p>
                <Link href={`/problems/${target.id}`} className={`${buttonStyles.primary} mt-4`}>
                  {due[0] ? "Start review" : "Start problem"} <ArrowRightIcon className="size-3.5" />
                </Link>
              </Card>
            ) : (
              <Card className="p-5 text-sm text-zinc-400">Everything is solved and nothing is due. Come back when a review is due.</Card>
            )}
          </section>

          <section>
            <SectionTitle
              action={
                due.length > 0 && (
                  <button className="text-xs text-zinc-500 hover:text-zinc-200" onClick={() => onOpenTab("reviews")}>
                    View all
                  </button>
                )
              }
            >
              Reviews due
            </SectionTitle>
            <Card>
              {due.length === 0 ? (
                <div className="p-5 text-sm text-zinc-500">No reviews due.</div>
              ) : (
                <ul className="divide-y divide-line">
                  {due.slice(0, 5).map((p) => (
                    <ProblemRow key={p.id} problem={p} progress={progress} now={now} />
                  ))}
                </ul>
              )}
            </Card>
          </section>
        </div>

        <section>
          <SectionTitle
            action={
              <button className="text-xs text-zinc-500 hover:text-zinc-200" onClick={() => onOpenTab("patterns")}>
                {unlockedPatterns} of {CATALOG.patterns.length} open
              </button>
            }
          >
            Patterns
          </SectionTitle>
          <Card className="p-5">
            <ul className="space-y-3">
              {CATALOG.patterns.map((pattern) => {
                const problems = CATALOG.problems.filter((p) => p.pattern === pattern.id);
                const done = problems.filter((p) => progress.problems[p.id]).length;
                const open = isPatternUnlocked(CATALOG, progress, pattern.id);
                return (
                  <li key={pattern.id} className={open ? "" : "opacity-40"}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-zinc-300">
                        {!open && <LockIcon className="size-3.5 text-zinc-500" />}
                        {pattern.name}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {done}/{problems.length}
                      </span>
                    </div>
                    <ProgressBar value={done} max={problems.length} />
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <Card className="px-4 py-3.5">
      <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-zinc-100">
        {value}
        {suffix && <span className="ml-1 text-sm font-normal text-zinc-500">{suffix}</span>}
      </div>
    </Card>
  );
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">{children}</h2>
      {action}
    </div>
  );
}

/* ---------------- Patterns (explorer + detail) ---------------- */

const PROBLEM_COLS = "grid grid-cols-[24px_1fr_90px_110px] items-center gap-3";

function Patterns({ progress, now }: { progress: Progress; now: Date }) {
  const [selected, setSelected] = useState<PatternId>(() => nextNewProblem(CATALOG, progress)?.pattern ?? "arrays-hashing");
  const tiers = patternTiers(CATALOG.patterns);
  const rows: Pattern[][] = [];
  for (const pattern of CATALOG.patterns) (rows[tiers.get(pattern.id)!] ??= []).push(pattern);

  const pattern = CATALOG.patterns.find((p) => p.id === selected)!;
  const open = isPatternUnlocked(CATALOG, progress, pattern.id);
  const problems = CATALOG.problems
    .filter((p) => p.pattern === pattern.id)
    .sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]);
  const done = problems.filter((p) => progress.problems[p.id]).length;

  return (
    <div className="flex min-h-0 flex-1">
      <aside className="w-64 shrink-0 overflow-y-auto border-r border-line bg-surface py-3">
        {rows.map((row, tier) => (
          <div key={tier} className="mb-3">
            <div className="px-4 pb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-600">tier {tier + 1}</div>
            <ul>
              {row.map((p) => {
                const isOpen = isPatternUnlocked(CATALOG, progress, p.id);
                const all = CATALOG.problems.filter((x) => x.pattern === p.id);
                const solved = all.filter((x) => progress.problems[x.id]).length;
                const active = selected === p.id;
                return (
                  <li key={p.id}>
                    <button
                      onClick={() => setSelected(p.id)}
                      className={`flex w-full items-center justify-between px-4 py-1.5 text-left text-sm transition-colors ${
                        active ? "bg-accent/15 text-zinc-100" : "text-zinc-400 hover:bg-raised hover:text-zinc-200"
                      }`}
                    >
                      <span className={`flex items-center gap-2 ${isOpen ? "" : "text-zinc-600"}`}>
                        {isOpen ? <LayersIcon className="size-3.5 text-zinc-500" /> : <LockIcon className="size-3.5" />}
                        {p.name}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {solved === all.length ? <CheckIcon className="size-3.5 text-emerald-400" /> : `${solved}/${all.length}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </aside>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl space-y-4 px-6 py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-zinc-100">{pattern.name}</h2>
              <p className="mt-1 text-sm text-zinc-500">{pattern.blurb}</p>
              {pattern.requires.length > 0 && (
                <p className="mt-2 text-xs text-zinc-500">
                  {open ? "Opened by" : "Opens after 2 solves in"} {pattern.requires.map(patternName).join(" and ")}.
                </p>
              )}
            </div>
            <div className="w-44 pt-1 text-right">
              <div className="mb-1.5 font-mono text-[11px] text-zinc-500">
                {done}/{problems.length} solved
              </div>
              <ProgressBar value={done} max={problems.length} />
            </div>
          </div>

          <Card>
            <div className={`${PROBLEM_COLS} border-b border-line px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500`}>
              <span />
              <span>Problem</span>
              <span>Difficulty</span>
              <span className="text-right">Next review</span>
            </div>
            <ul className="divide-y divide-line">
              {problems.map((p) => (
                <ProblemRow key={p.id} problem={p} progress={progress} now={now} table />
              ))}
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}

/* ---------------- Reviews ---------------- */

const REVIEW_COLS = "grid grid-cols-[1fr_180px_110px_110px] items-center gap-3";

function Reviews({ progress, now }: { progress: Progress; now: Date }) {
  const solved = CATALOG.problems
    .filter((p) => progress.problems[p.id])
    .sort((a, b) => progress.problems[a.id].nextReviewAt.localeCompare(progress.problems[b.id].nextReviewAt));

  if (solved.length === 0) {
    return <Card className="p-5 text-sm text-zinc-500">Nothing to review yet. Problems you solve show up here with their review schedule.</Card>;
  }
  return (
    <Card>
      <div className={`${REVIEW_COLS} border-b border-line px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500`}>
        <span>Problem</span>
        <span>Pattern</span>
        <span>Stage</span>
        <span className="text-right">Next review</span>
      </div>
      <ul className="divide-y divide-line">
        {solved.map((p) => {
          const entry = progress.problems[p.id];
          const due = isDue(entry, now);
          return (
            <li key={p.id}>
              <Link href={`/problems/${p.id}`} className={`${REVIEW_COLS} px-4 py-2.5 text-sm hover:bg-raised`}>
                <span className="flex items-center gap-3">
                  <span className="text-zinc-200">{p.title}</span>
                  <DifficultyBadge difficulty={p.difficulty} />
                </span>
                <span className="text-zinc-500">{patternName(p.pattern)}</span>
                <span className="flex gap-1" title={`Stage ${entry.stage + 1} of ${REVIEW_INTERVALS_DAYS.length}`}>
                  {REVIEW_INTERVALS_DAYS.map((_, i) => (
                    <span key={i} className={`h-1 w-4 rounded-full ${i <= entry.stage ? "bg-accent" : "bg-raised"}`} />
                  ))}
                </span>
                <span className={`text-right font-mono text-xs ${due ? "text-zinc-100" : "text-zinc-500"}`}>{relativeDue(entry.nextReviewAt, now)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ---------------- Settings ---------------- */

function Settings({ progress }: { progress: Progress }) {
  return (
    <div className="max-w-2xl">
      <Card className="divide-y divide-line">
        <div className="flex items-start justify-between gap-6 p-5">
          <div>
            <div className="text-sm font-medium text-zinc-100">Unlock everything</div>
            <p className="mt-1 text-sm text-zinc-500">Skip the progression and open every pattern and problem. XP and reviews still work as usual.</p>
          </div>
          <Toggle checked={progress.settings.unlockAll} onChange={(v) => setProgress((p) => ({ ...p, settings: { ...p.settings, unlockAll: v } }))} />
        </div>
        <div className="flex items-start justify-between gap-6 p-5">
          <div>
            <div className="text-sm font-medium text-zinc-100">Reset progress</div>
            <p className="mt-1 text-sm text-zinc-500">Deletes XP, solved problems, review schedules and saved code. Progress is stored only in this browser.</p>
          </div>
          <button
            className="shrink-0 rounded-md border border-rose-500/30 px-3 py-1.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10"
            onClick={() => {
              if (window.confirm("Reset all progress, XP and saved code?")) resetProgress();
            }}
          >
            Reset
          </button>
        </div>
      </Card>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-raised ring-1 ring-line"}`}
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-[left] ${checked ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

/* ---------------- Shared ---------------- */

const DAY = 24 * 60 * 60 * 1000;

function relativeDue(iso: string, now: Date): string {
  const days = Math.ceil((new Date(iso).getTime() - now.getTime()) / DAY);
  if (days <= 0) return "due now";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

function ProblemRow({ problem, progress, now, table }: { problem: Problem; progress: Progress; now: Date; table?: boolean }) {
  const open = isProblemUnlocked(CATALOG, progress, problem);
  const entry = progress.problems[problem.id];
  const due = isDue(entry, now);
  const status = due ? (
    <RepeatIcon className="size-4 text-accent" />
  ) : entry ? (
    <CheckIcon className="size-4 text-emerald-400" />
  ) : open ? (
    <CircleIcon className="size-4 text-zinc-600" />
  ) : (
    <LockIcon className="size-4 text-zinc-600" />
  );

  const cells = table ? (
    <>
      <span className="flex justify-center">{status}</span>
      <span className={open ? "text-zinc-200" : "text-zinc-600"}>{problem.title}</span>
      <DifficultyBadge difficulty={problem.difficulty} />
      <span className={`text-right font-mono text-xs ${due ? "text-zinc-100" : "text-zinc-500"}`}>
        {entry ? relativeDue(entry.nextReviewAt, now) : open ? "" : "locked"}
      </span>
    </>
  ) : (
    <>
      {status}
      <span className="flex-1 text-zinc-200">{problem.title}</span>
      <span className="text-xs text-zinc-500">{patternName(problem.pattern)}</span>
      <DifficultyBadge difficulty={problem.difficulty} />
    </>
  );
  const layout = table ? `${PROBLEM_COLS} px-4 py-2.5 text-sm` : "flex items-center gap-3 px-4 py-2.5 text-sm";

  return (
    <li>
      {open ? (
        <Link href={`/problems/${problem.id}`} className={`${layout} hover:bg-raised`}>
          {cells}
        </Link>
      ) : (
        <div className={`${layout} cursor-not-allowed`} title={unlockHint(CATALOG, progress, problem)}>
          {cells}
        </div>
      )}
    </li>
  );
}
