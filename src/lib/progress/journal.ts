import type { Progress } from "./model";

/*
 * Text that belongs to a problem or a day, stored next to the code drafts so it is saved and
 * synced the same way. Keys: "<problem>" is code; prefixed keys hold small JSON values (the ones
 * below, "time:" in timing.ts and "setting:" in schedule.ts).
 */
const PLAN = "plan:";
const INTERVIEW = "interview:";
const DAY_LOG = "log:";

/** Reads a JSON value stored under a prefixed key. */
export function readNote<T>(progress: Progress, key: string, fallback: T): T {
  const raw = progress.drafts[key];
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const writeNote = (progress: Progress, key: string, value: unknown): Progress => ({
  ...progress,
  drafts: { ...progress.drafts, [key]: JSON.stringify(value) },
});

function remove(progress: Progress, key: string): Progress {
  if (!(key in progress.drafts)) return progress;
  const drafts = { ...progress.drafts };
  delete drafts[key];
  return { ...progress, drafts };
}

/* ---------- Plan (step 1) ---------- */

/** Answers to the three "Understand" prompts, in order. */
export type Plan = [string, string, string];
export const emptyPlan = (): Plan => ["", "", ""];

export const getPlan = (progress: Progress, problemId: string): Plan => readNote(progress, PLAN + problemId, emptyPlan());
export const savePlan = (progress: Progress, problemId: string, plan: Plan): Progress => writeNote(progress, PLAN + problemId, plan);

/* ---------- Interview (step 3) ---------- */

export type Rating = "missed" | "partly" | "got";

export interface InterviewNotes {
  answers: string[];
  ratings: (Rating | null)[];
  finished?: boolean;
}

export const emptyInterview = (): InterviewNotes => ({ answers: [], ratings: [] });

export const getInterview = (progress: Progress, problemId: string): InterviewNotes =>
  readNote(progress, INTERVIEW + problemId, emptyInterview());
export const saveInterview = (progress: Progress, problemId: string, notes: InterviewNotes): Progress =>
  writeNote(progress, INTERVIEW + problemId, notes);
export const clearInterview = (progress: Progress, problemId: string): Progress => remove(progress, INTERVIEW + problemId);

/** Indexes of the questions rated below "got it", to look at again during the next review. */
export const questionsToRevisit = (progress: Progress, problemId: string): number[] =>
  getInterview(progress, problemId).ratings.flatMap((r, i) => (r === "missed" || r === "partly" ? [i] : []));

/* ---------- Day log ---------- */

export interface DayEvent {
  kind: "solve" | "review" | "interview";
  id: string;
  xp: number;
  /** For reviews: the local day it was due. */
  due?: string;
}

export const getDayLog = (progress: Progress, day: string): DayEvent[] => readNote(progress, DAY_LOG + day, []);

export const logEvent = (progress: Progress, day: string, event: DayEvent): Progress =>
  writeNote(progress, DAY_LOG + day, [...getDayLog(progress, day), event]);

/** Every logged day, as [day, events]. */
export const allDayLogs = (progress: Progress): [string, DayEvent[]][] =>
  Object.keys(progress.drafts)
    .filter((key) => key.startsWith(DAY_LOG))
    .map((key) => [key.slice(DAY_LOG.length), getDayLog(progress, key.slice(DAY_LOG.length))]);

/** Combines two drafts maps. `winner` decides conflicts, except day logs, which keep the events of both. */
export function mergeDrafts(other: Record<string, string>, winner: Record<string, string>): Record<string, string> {
  const merged = { ...other, ...winner };
  for (const key of Object.keys(other)) {
    if (!key.startsWith(DAY_LOG) || !(key in winner) || other[key] === winner[key]) continue;
    const events = [winner, other].flatMap((source) => JSON.parse(source[key]) as DayEvent[]);
    const seen = new Map(events.map((e) => [`${e.kind}/${e.id}`, e]));
    merged[key] = JSON.stringify([...seen.values()]);
  }
  return merged;
}
