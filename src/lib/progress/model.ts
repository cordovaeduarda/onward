import type { Difficulty, Problem } from "../types";
import { clearInterview, getInterview, logEvent, saveInterview, type InterviewNotes, type Rating } from "./journal";
import { getSchedule, setSchedule } from "./schedule";

export const XP_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 40 };
export const INTERVIEW_XP_PER_QUESTION = 5;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ProblemProgress {
  firstSolvedAt: string;
  lastPassedAt: string;
  /** Index into the days of the review schedule (see schedule.ts). */
  stage: number;
  nextReviewAt: string;
  reviews: number;
  interviewDone: boolean;
}

export interface Progress {
  version: 1;
  xp: number;
  problems: Record<string, ProblemProgress>;
  /** Local dates (YYYY-MM-DD) with at least one accepted submission. */
  activeDays: string[];
  /** Problems whose reference solution was revealed since their last pass. */
  revealed: Record<string, true>;
  /** Code by problem id, plus plans, interview notes and day logs (see journal.ts). */
  drafts: Record<string, string>;
  settings: { unlockAll: boolean };
}

export const emptyProgress = (): Progress => ({
  version: 1,
  xp: 0,
  problems: {},
  activeDays: [],
  revealed: {},
  drafts: {},
  settings: { unlockAll: false },
});

export function localDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS);

/** Reviews are due by day, not by hour: solved on Monday evening means due any time on Tuesday. */
export function isDue(p: ProblemProgress | undefined, now: Date): boolean {
  return !!p && localDay(new Date(p.nextReviewAt)) <= localDay(now);
}

export type PassKind = "first-solve" | "review" | "practice";

export interface PassOutcome {
  progress: Progress;
  kind: PassKind;
  xpGained: number;
}

/**
 * Applies an accepted submission. First solves and due reviews earn XP and move the
 * review schedule; extra practice before a review is due earns nothing. Revealing the
 * solution first means no XP, and the schedule starts over.
 */
export function recordPass(progress: Progress, problem: Problem, now: Date): PassOutcome {
  const existing = progress.problems[problem.id];
  const revealed = !!progress.revealed[problem.id];
  const base = XP_BY_DIFFICULTY[problem.difficulty];
  const nowIso = now.toISOString();
  const { id: schedule, days } = getSchedule(progress);

  let kind: PassKind;
  let xpGained = 0;
  let entry: ProblemProgress;

  if (!existing) {
    kind = "first-solve";
    xpGained = revealed ? 0 : base;
    entry = {
      firstSolvedAt: nowIso,
      lastPassedAt: nowIso,
      stage: 0,
      nextReviewAt: addDays(now, days[0]).toISOString(),
      reviews: 0,
      interviewDone: false,
    };
  } else if (isDue(existing, now)) {
    kind = "review";
    xpGained = revealed ? 0 : Math.ceil(base / 2);
    const stage = revealed ? 0 : Math.min(existing.stage + 1, days.length - 1);
    entry = {
      ...existing,
      lastPassedAt: nowIso,
      stage,
      nextReviewAt: addDays(now, days[stage]).toISOString(),
      reviews: existing.reviews + 1,
    };
  } else {
    kind = "practice";
    entry = { ...existing, lastPassedAt: nowIso };
  }

  const today = localDay(now);
  const { [problem.id]: _cleared, ...revealedRest } = progress.revealed;
  void _cleared;
  let next: Progress = {
    // Stored with the first solve, because stages only mean something next to their schedule.
    ...setSchedule(progress, schedule),
    xp: progress.xp + xpGained,
    problems: { ...progress.problems, [problem.id]: entry },
    activeDays: progress.activeDays.includes(today) ? progress.activeDays : [...progress.activeDays, today],
    revealed: revealedRest,
  };
  if (kind === "first-solve") next = logEvent(next, today, { kind: "solve", id: problem.id, xp: xpGained });
  if (kind === "review") {
    next = logEvent(next, today, { kind: "review", id: problem.id, xp: xpGained, due: localDay(new Date(existing.nextReviewAt)) });
    // Each review ends with a fresh interview.
    next = clearInterview(next, problem.id);
  }
  return { kind, xpGained, progress: next };
}

export function markRevealed(progress: Progress, problemId: string): Progress {
  return { ...progress, revealed: { ...progress.revealed, [problemId]: true } };
}

const RATING_XP: Record<Rating, number> = { got: INTERVIEW_XP_PER_QUESTION, partly: 2, missed: 0 };

export const interviewXp = (ratings: InterviewNotes["ratings"]): number => ratings.reduce((sum, r) => sum + (r ? RATING_XP[r] : 0), 0);

/** Finishes a rated interview. XP is awarded once per problem, for the questions answered well. */
export function completeInterview(progress: Progress, problemId: string, now: Date): { progress: Progress; xpGained: number } {
  const entry = progress.problems[problemId];
  const notes = getInterview(progress, problemId);
  if (!entry || notes.finished) return { progress, xpGained: 0 };
  const xpGained = entry.interviewDone ? 0 : interviewXp(notes.ratings);
  const next = saveInterview(
    { ...progress, xp: progress.xp + xpGained, problems: { ...progress.problems, [problemId]: { ...entry, interviewDone: true } } },
    problemId,
    { ...notes, finished: true },
  );
  return { xpGained, progress: logEvent(next, localDay(now), { kind: "interview", id: problemId, xp: xpGained }) };
}

/** Level L starts at 50·L·(L−1) XP: 0, 100, 300, 600, 1000, … */
export function levelInfo(xp: number): { level: number; current: number; needed: number } {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  const start = 50 * level * (level - 1);
  const next = 50 * (level + 1) * level;
  return { level, current: xp - start, needed: next - start };
}
