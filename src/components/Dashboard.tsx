"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CATALOG } from "@/content";
import { isDue, levelInfo, localDay, REVIEW_INTERVALS_DAYS, streak, XP_BY_DIFFICULTY, type Progress } from "@/lib/progress/model";
import { resetProgress, setProgress, useNow, useProgress } from "@/lib/progress/store";
import { dueReviews, isPatternUnlocked, isProblemUnlocked, nextNewProblem, patternTiers, unlockHint } from "@/lib/progress/unlocks";
import type { Pattern, PatternId, Problem } from "@/lib/types";
import { Sidebar, SidebarItem, SidebarSection } from "./Sidebar";
import { StatusBar } from "./StatusBar";
import {
  ArrowRightIcon,
  BoltIcon,
  buttonStyles,
  Card,
  ChatIcon,
  CheckIcon,
  CircleIcon,
  DifficultyBadge,
  FlameIcon,
  HomeIcon,
  LayersIcon,
  LockIcon,
  ProgressBar,
  RepeatIcon,
  Ring,
  SettingsIcon,
  TargetIcon,
} from "./ui";

type TabId = "overview" | "patterns" | "reviews" | "settings";
const TAB_IDS: TabId[] = ["overview", "patterns", "reviews", "settings"];
const TITLES: Record<TabId, [string, string]> = {
  overview: ["Overview", "Where you are and what to do next."],
  patterns: ["Skill tree", "17 patterns. Two solves in a pattern open the ones that build on it."],
  reviews: ["Reviews", "Solved problems come back after 1, 3, 7, 21 and 60 days."],
  settings: ["Settings", "Progression and saved data."],
};
const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 };
const patternName = (id: PatternId) => CATALOG.patterns.find((p) => p.id === id)!.name;
const problemsIn = (id: PatternId) => CATALOG.problems.filter((p) => p.pattern === id);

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
  const [selectedPattern, setSelectedPattern] = useState<PatternId>(() => nextNewProblem(CATALOG, progress)?.pattern ?? "arrays-hashing");
  const setTab = (t: TabId) => {
    setTabState(t);
    history.replaceState(null, "", t === "overview" ? "/" : `#${t}`);
  };
  const openPattern = (id: PatternId) => {
    setSelectedPattern(id);
    setTab("patterns");
  };
  const due = dueReviews(CATALOG, progress, now);
  const [title, subtitle] = TITLES[tab];
  const upNext = nextNewProblem(CATALOG, progress);

  return (
    <div className="flex h-screen flex-col">
      <div className="flex min-h-0 flex-1">
        <Sidebar>
          <SidebarSection>
            <SidebarItem icon={HomeIcon} label="Overview" active={tab === "overview"} onClick={() => setTab("overview")} />
            <SidebarItem icon={LayersIcon} label="Skill tree" active={tab === "patterns"} onClick={() => setTab("patterns")} />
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

        {tab === "patterns" ? (
          <SkillTree progress={progress} now={now} selected={selectedPattern} onSelect={setSelectedPattern} title={title} subtitle={subtitle} />
        ) : (
          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-6xl px-8 pb-12 pt-9">
              <PageHeader title={title} subtitle={subtitle} />
              {tab === "overview" && <Overview progress={progress} now={now} due={due} onOpenTab={setTab} onOpenPattern={openPattern} />}
              {tab === "reviews" && <Reviews progress={progress} now={now} />}
              {tab === "settings" && <Settings progress={progress} />}
            </div>
          </main>
        )}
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

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-7">
      <h1 className="text-[26px] font-semibold tracking-tight text-zinc-50">{title}</h1>
      <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
    </header>
  );
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold text-zinc-200">{children}</h2>
      {action}
    </div>
  );
}

function TextButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="flex items-center gap-1 text-xs text-zinc-500 transition-colors hover:text-zinc-200" onClick={onClick}>
      {children} <ArrowRightIcon className="size-3" />
    </button>
  );
}

/* ---------------- Overview ---------------- */

function Overview({
  progress,
  now,
  due,
  onOpenTab,
  onOpenPattern,
}: {
  progress: Progress;
  now: Date;
  due: Problem[];
  onOpenTab: (t: TabId) => void;
  onOpenPattern: (id: PatternId) => void;
}) {
  const solved = Object.keys(progress.problems).length;
  const interviews = Object.values(progress.problems).filter((p) => p.interviewDone).length;
  const days = streak(progress.activeDays, now);
  const openPatterns = CATALOG.patterns.filter((p) => isPatternUnlocked(CATALOG, progress, p.id));
  // Open patterns first, then the next few that are still locked.
  const shownPatterns = [...openPatterns, ...CATALOG.patterns.filter((p) => !openPatterns.includes(p)).slice(0, Math.max(0, 6 - openPatterns.length) + 3)];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <Hero progress={progress} due={due} onBrowse={() => onOpenTab("patterns")} />
        <LevelPanel xp={progress.xp} />
      </div>

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat icon={TargetIcon} label="Solved" value={solved} suffix={`/ ${CATALOG.problems.length}`} />
        <Stat icon={FlameIcon} label="Day streak" value={days} tone={days > 0 ? "flame" : undefined} />
        <Stat icon={RepeatIcon} label="Reviews due" value={due.length} />
        <Stat icon={ChatIcon} label="Interviews done" value={interviews} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionTitle action={<span className="text-xs text-zinc-500">Last 6 months</span>}>Activity</SectionTitle>
          <Heatmap progress={progress} now={now} />
        </Card>
        <Card className="flex flex-col p-5">
          <SectionTitle action={due.length > 0 && <TextButton onClick={() => onOpenTab("reviews")}>All reviews</TextButton>}>Reviews due</SectionTitle>
          {due.length === 0 ? (
            <div className="grid flex-1 place-items-center py-6 text-center">
              <div>
                <div className="mx-auto grid size-10 place-items-center rounded-full bg-emerald-400/10 text-emerald-300">
                  <CheckIcon className="size-4" />
                </div>
                <p className="mt-3 text-sm text-zinc-400">You&apos;re all caught up.</p>
                <p className="mt-0.5 text-xs text-zinc-600">Solved problems come back here when they&apos;re due.</p>
              </div>
            </div>
          ) : (
            <ul className="-mx-2 space-y-0.5">
              {due.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link href={`/problems/${p.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-white/[0.04]">
                    <RepeatIcon className="size-4 shrink-0 text-accent-soft" />
                    <span className="min-w-0 flex-1 truncate text-zinc-200">{p.title}</span>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <section className="pt-2">
        <SectionTitle
          action={
            <TextButton onClick={() => onOpenTab("patterns")}>
              {openPatterns.length} of {CATALOG.patterns.length} open
            </TextButton>
          }
        >
          Your patterns
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shownPatterns.map((pattern) => (
            <PatternTile key={pattern.id} pattern={pattern} progress={progress} onClick={() => onOpenPattern(pattern.id)} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Hero({ progress, due, onBrowse }: { progress: Progress; due: Problem[]; onBrowse: () => void }) {
  const target = due[0] ?? nextNewProblem(CATALOG, progress);
  const review = !!due[0];

  return (
    <Card className="relative overflow-hidden p-7 lg:col-span-2">
      {/* Decoration: an accent glow in the corner and a dot grid that fades out to the left. */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_120%_at_100%_0%,rgba(109,106,255,0.22),transparent_60%)]" />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 [background-image:radial-gradient(rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:18px_18px]"
        style={{ maskImage: "linear-gradient(to left, black, transparent)", WebkitMaskImage: "linear-gradient(to left, black, transparent)" }}
      />
      <div className="relative">
        {target ? (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent-soft ring-1 ring-inset ring-accent/25">
              {review ? <RepeatIcon className="size-3.5" /> : <TargetIcon className="size-3.5" />}
              {review ? "Review due" : "Up next"}
            </span>
            <h2 className="mt-4 text-[28px] font-semibold leading-tight tracking-tight text-zinc-50">{target.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-zinc-400">
              <span>{patternName(target.pattern)}</span>
              <span className="text-zinc-700">·</span>
              <DifficultyBadge difficulty={target.difficulty} />
              <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-zinc-300 ring-1 ring-inset ring-white/[0.06]">
                <BoltIcon className="size-3 text-amber-300" />+{XP_BY_DIFFICULTY[target.difficulty] / (review ? 2 : 1)} XP
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              {review
                ? "Solve it again from a blank editor. Passing pushes the next review further out."
                : "The next unsolved problem in the earliest open pattern."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={`/problems/${target.id}`} className={`${buttonStyles.primary} px-4 py-2`}>
                {review ? "Start review" : "Start problem"} <ArrowRightIcon className="size-3.5" />
              </Link>
              <button className={`${buttonStyles.secondary} px-4 py-2`} onClick={onBrowse}>
                Browse skill tree
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">Everything is solved</h2>
            <p className="mt-2 text-sm text-zinc-400">Nothing is due right now. Come back when a review is due.</p>
          </>
        )}
      </div>
    </Card>
  );
}

function LevelPanel({ xp }: { xp: number }) {
  const { level, current, needed } = levelInfo(xp);
  return (
    <Card className="flex flex-col items-center justify-center p-7 text-center">
      <Ring value={current} max={needed} size={132} stroke={9}>
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Level</div>
          <div className="text-4xl font-semibold tabular-nums tracking-tight text-zinc-50">{level}</div>
        </div>
      </Ring>
      <div className="mt-5 text-sm text-zinc-300">
        <span className="font-semibold tabular-nums text-zinc-50">{needed - current} XP</span> to level {level + 1}
      </div>
      <div className="mt-1 text-xs tabular-nums text-zinc-500">{xp} XP earned in total</div>
    </Card>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: (props: { className?: string }) => ReactNode;
  label: string;
  value: number;
  suffix?: string;
  tone?: "flame";
}) {
  return (
    <Card className="flex items-center gap-4 p-4">
      <div className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone === "flame" ? "bg-orange-400/10 text-orange-300" : "bg-accent/10 text-accent-soft"}`}>
        <Icon className="size-[18px]" />
      </div>
      <div>
        <div className="text-xs text-zinc-500">{label}</div>
        <div className="text-xl font-semibold tabular-nums tracking-tight text-zinc-50">
          {value}
          {suffix && <span className="ml-1 text-sm font-normal text-zinc-500">{suffix}</span>}
        </div>
      </div>
    </Card>
  );
}

/* ---------------- Activity heatmap ---------------- */

const WEEKS = 26;
const HEAT = ["bg-white/[0.045]", "bg-accent/35", "bg-accent/65", "bg-accent"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Heatmap({ progress, now }: { progress: Progress; now: Date }) {
  // Intensity: a practice day counts once, plus each problem first solved or last passed that day.
  const solves = new Map<string, number>();
  for (const entry of Object.values(progress.problems)) {
    for (const iso of new Set([localDay(new Date(entry.firstSolvedAt)), localDay(new Date(entry.lastPassedAt))])) {
      solves.set(iso, (solves.get(iso) ?? 0) + 1);
    }
  }
  const active = new Set(progress.activeDays);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(today);
  start.setDate(start.getDate() - start.getDay() - (WEEKS - 1) * 7);

  const columns = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const key = localDay(date);
      const count = solves.get(key) ?? 0;
      const level = date > today ? -1 : !active.has(key) && count === 0 ? 0 : Math.min(3, 1 + Math.floor(count / 2));
      return { date, key, count, level };
    }),
  );
  const practiceDays = columns.flat().filter((c) => c.level > 0).length;

  return (
    <div>
      <div className="flex gap-[4px]">
        <div className="mr-1.5 flex flex-col gap-[4px] text-[10px] text-zinc-600">
          <div className="h-[15px]" />
          {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
            <span key={i} className="flex flex-1 items-center">{d}</span>
          ))}
        </div>
        {columns.map((week, w) => {
          const first = week[0].date;
          const showMonth = first.getDate() <= 7;
          return (
            <div key={w} className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <div className="h-[15px] whitespace-nowrap text-[10px] text-zinc-600">{showMonth ? MONTHS[first.getMonth()] : ""}</div>
              {week.map((cell) => (
                <div
                  key={cell.key}
                  title={cell.level < 0 ? undefined : `${cell.date.toDateString()}${cell.count ? ` · ${cell.count} solved` : cell.level ? " · practiced" : ""}`}
                  className={`aspect-square w-full rounded-[4px] ${cell.level < 0 ? "" : HEAT[cell.level]}`}
                />
              ))}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
        <span>
          <span className="font-medium text-zinc-300">{practiceDays}</span> practice day{practiceDays === 1 ? "" : "s"}
        </span>
        <span className="flex items-center gap-1.5">
          Less
          {HEAT.map((c) => (
            <span key={c} className={`size-[11px] rounded-[3px] ${c}`} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

/* ---------------- Pattern tiles ---------------- */

function PatternTile({ pattern, progress, onClick, selected }: { pattern: Pattern; progress: Progress; onClick: () => void; selected?: boolean }) {
  const all = problemsIn(pattern.id);
  const done = all.filter((p) => progress.problems[p.id]).length;
  const open = isPatternUnlocked(CATALOG, progress, pattern.id);
  const complete = done === all.length;

  return (
    <button
      onClick={onClick}
      className={`card-edge group w-full rounded-xl border p-4 text-left transition-all ${
        selected
          ? "border-accent/60 bg-accent/[0.07] ring-1 ring-accent/30"
          : open
            ? "border-line bg-surface hover:-translate-y-px hover:border-zinc-700 hover:bg-[#16161b]"
            : "border-line/70 bg-surface/50 hover:border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className={`truncate text-sm font-medium ${open ? "text-zinc-100" : "text-zinc-500"}`}>{pattern.name}</div>
          <div className="mt-0.5 text-xs text-zinc-500">
            {open ? `${done} of ${all.length} solved` : `Needs ${pattern.requires.map(patternName).join(" + ")}`}
          </div>
        </div>
        <div
          className={`grid size-7 shrink-0 place-items-center rounded-full ${
            complete ? "bg-emerald-400/15 text-emerald-300" : open ? "bg-accent/10 text-accent-soft" : "bg-white/[0.04] text-zinc-600"
          }`}
        >
          {complete ? <CheckIcon className="size-3.5" /> : open ? <LayersIcon className="size-3.5" /> : <LockIcon className="size-3.5" />}
        </div>
      </div>
      <ProgressBar value={done} max={all.length} className={`mt-4 ${open ? "" : "opacity-40"}`} />
    </button>
  );
}

/* ---------------- Skill tree ---------------- */

function SkillTree({
  progress,
  now,
  selected,
  onSelect,
  title,
  subtitle,
}: {
  progress: Progress;
  now: Date;
  selected: PatternId;
  onSelect: (id: PatternId) => void;
  title: string;
  subtitle: string;
}) {
  const tiers = patternTiers(CATALOG.patterns);
  const rows: Pattern[][] = [];
  for (const pattern of CATALOG.patterns) (rows[tiers.get(pattern.id)!] ??= []).push(pattern);

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-8 pb-12 pt-9">
          <PageHeader title={title} subtitle={subtitle} />
          <ol>
            {rows.map((row, tier) => {
              const reached = row.some((p) => isPatternUnlocked(CATALOG, progress, p.id));
              return (
                <li key={tier} className="relative flex gap-5 pb-4 last:pb-0" aria-label={`Tier ${tier + 1}`}>
                  {/* Timeline: a numbered node per tier, joined by a line. */}
                  {tier < rows.length - 1 && <span className="absolute -bottom-[22px] left-[13px] top-[50px] w-px bg-line" />}
                  <span
                    className={`relative z-10 mt-[22px] grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      reached ? "bg-progress text-white shadow-[0_0_0_4px_var(--color-canvas)]" : "bg-raised text-zinc-500 ring-1 ring-line shadow-[0_0_0_4px_var(--color-canvas)]"
                    }`}
                  >
                    {tier + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {row.map((p) => (
                        <PatternTile key={p.id} pattern={p} progress={progress} selected={p.id === selected} onClick={() => onSelect(p.id)} />
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </main>
      <PatternDetail patternId={selected} progress={progress} now={now} />
    </div>
  );
}

function PatternDetail({ patternId, progress, now }: { patternId: PatternId; progress: Progress; now: Date }) {
  const pattern = CATALOG.patterns.find((p) => p.id === patternId)!;
  const open = isPatternUnlocked(CATALOG, progress, pattern.id);
  const problems = problemsIn(pattern.id).sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]);
  const done = problems.filter((p) => progress.problems[p.id]).length;

  return (
    <aside className="hidden w-[380px] shrink-0 overflow-y-auto border-l border-line bg-surface lg:block">
      <div className="border-b border-line p-6">
        <div className="flex items-center gap-4">
          <Ring value={done} max={problems.length} size={56} stroke={5}>
            <span className="text-xs font-semibold tabular-nums text-zinc-200">
              {done}/{problems.length}
            </span>
          </Ring>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-50">{pattern.name}</h2>
            <div className={`mt-0.5 flex items-center gap-1.5 text-xs ${open ? "text-emerald-300" : "text-zinc-500"}`}>
              {open ? <CircleIcon className="size-2.5 fill-current" /> : <LockIcon className="size-3" />}
              {open ? "Open" : "Locked"}
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-zinc-400">{pattern.blurb}</p>
        {pattern.requires.length > 0 && (
          <p className="mt-3 text-xs text-zinc-500">
            {open ? "Opened by" : "Opens after 2 solves in"} {pattern.requires.map(patternName).join(" and ")}.
          </p>
        )}
      </div>
      <ul className="p-3">
        {problems.map((p) => (
          <ProblemRow key={p.id} problem={p} progress={progress} now={now} />
        ))}
      </ul>
    </aside>
  );
}

/* ---------------- Reviews ---------------- */

const REVIEW_COLS = "grid grid-cols-[1fr_170px_120px_100px] items-center gap-4";

function Reviews({ progress, now }: { progress: Progress; now: Date }) {
  const solved = CATALOG.problems
    .filter((p) => progress.problems[p.id])
    .sort((a, b) => progress.problems[a.id].nextReviewAt.localeCompare(progress.problems[b.id].nextReviewAt));

  if (solved.length === 0) {
    return (
      <Card className="grid place-items-center px-6 py-16 text-center">
        <div>
          <div className="mx-auto grid size-11 place-items-center rounded-full bg-accent/10 text-accent-soft">
            <RepeatIcon className="size-5" />
          </div>
          <p className="mt-4 text-sm text-zinc-300">Nothing to review yet</p>
          <p className="mt-1 text-xs text-zinc-500">Problems you solve show up here with their review schedule.</p>
        </div>
      </Card>
    );
  }
  return (
    <Card className="overflow-hidden">
      <div className={`${REVIEW_COLS} border-b border-line px-5 py-2.5 text-xs font-medium text-zinc-500`}>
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
              <Link href={`/problems/${p.id}`} className={`${REVIEW_COLS} px-5 py-3 text-sm transition-colors hover:bg-white/[0.025]`}>
                <span className="flex min-w-0 items-center gap-3">
                  <span className="truncate text-zinc-100">{p.title}</span>
                  <DifficultyBadge difficulty={p.difficulty} />
                </span>
                <span className="truncate text-zinc-500">{patternName(p.pattern)}</span>
                <StageDots stage={entry.stage} />
                <span className="text-right">
                  <DuePill iso={entry.nextReviewAt} now={now} due={due} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function StageDots({ stage }: { stage: number }) {
  return (
    <span className="flex gap-1" title={`Stage ${stage + 1} of ${REVIEW_INTERVALS_DAYS.length}`}>
      {REVIEW_INTERVALS_DAYS.map((_, i) => (
        <span key={i} className={`h-1.5 w-4 rounded-full ${i <= stage ? "bg-progress" : "bg-white/[0.06]"}`} />
      ))}
    </span>
  );
}

function DuePill({ iso, now, due }: { iso: string; now: Date; due: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
        due ? "bg-accent/15 text-accent-soft ring-1 ring-inset ring-accent/25" : "text-zinc-500"
      }`}
    >
      {relativeDue(iso, now)}
    </span>
  );
}

/* ---------------- Settings ---------------- */

function Settings({ progress }: { progress: Progress }) {
  return (
    <div className="max-w-2xl space-y-4">
      <Card className="flex items-start justify-between gap-6 p-5">
        <div>
          <div className="text-sm font-medium text-zinc-100">Unlock everything</div>
          <p className="mt-1 text-sm text-zinc-500">Skip the progression and open every pattern and problem. XP and reviews still work as usual.</p>
        </div>
        <Toggle checked={progress.settings.unlockAll} onChange={(v) => setProgress((p) => ({ ...p, settings: { ...p.settings, unlockAll: v } }))} />
      </Card>
      <Card className="flex items-start justify-between gap-6 border-rose-500/15 p-5">
        <div>
          <div className="text-sm font-medium text-zinc-100">Reset progress</div>
          <p className="mt-1 text-sm text-zinc-500">Deletes XP, solved problems, review schedules and saved code. This can&apos;t be undone.</p>
        </div>
        <button
          className="shrink-0 rounded-lg bg-rose-500/10 px-3.5 py-1.5 text-sm font-medium text-rose-300 ring-1 ring-inset ring-rose-500/25 transition-colors hover:bg-rose-500/20"
          onClick={() => {
            if (window.confirm("Reset all progress, XP and saved code?")) resetProgress();
          }}
        >
          Reset
        </button>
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
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-white/[0.08] ring-1 ring-inset ring-line"}`}
    >
      <span className={`absolute top-1 size-4 rounded-full bg-white shadow transition-[left] ${checked ? "left-6" : "left-1"}`} />
    </button>
  );
}

/* ---------------- Shared ---------------- */

const DAY = 24 * 60 * 60 * 1000;

function relativeDue(iso: string, now: Date): string {
  const days = Math.ceil((new Date(iso).getTime() - now.getTime()) / DAY);
  if (days <= 0) return "Due now";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

function ProblemRow({ problem, progress, now }: { problem: Problem; progress: Progress; now: Date }) {
  const open = isProblemUnlocked(CATALOG, progress, problem);
  const entry = progress.problems[problem.id];
  const due = isDue(entry, now);
  const status = due ? (
    <RepeatIcon className="size-4 text-accent-soft" />
  ) : entry ? (
    <CheckIcon className="size-4 text-emerald-400" />
  ) : open ? (
    <CircleIcon className="size-4 text-zinc-600" />
  ) : (
    <LockIcon className="size-4 text-zinc-600" />
  );

  const cells = (
    <>
      {status}
      <span className="min-w-0 flex-1">
        <span className={`block truncate ${open ? "text-zinc-100" : "text-zinc-600"}`}>{problem.title}</span>
        <span className="text-xs text-zinc-500">{entry ? `Review ${relativeDue(entry.nextReviewAt, now).toLowerCase()}` : open ? "Not solved yet" : "Locked"}</span>
      </span>
      <DifficultyBadge difficulty={problem.difficulty} />
    </>
  );
  const layout = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm";

  return (
    <li>
      {open ? (
        <Link href={`/problems/${problem.id}`} className={`${layout} transition-colors hover:bg-white/[0.04]`}>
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
