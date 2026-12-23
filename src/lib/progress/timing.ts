import type { Difficulty } from "../types";
import { readNote, writeNote } from "./journal";
import type { Progress } from "./model";

/** A good time to aim for in an interview, in minutes. */
export const TARGET_MINUTES: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 35 };

export interface SolveTime {
  /** Milliseconds spent on an attempt that isn't finished yet. */
  spent?: number;
  /** Fastest accepted attempt. */
  best?: number;
}

const key = (problemId: string) => `time:${problemId}`;

export const getTime = (progress: Progress, problemId: string): SolveTime => readNote(progress, key(problemId), {});

export const saveSpent = (progress: Progress, problemId: string, spent: number): Progress =>
  writeNote(progress, key(problemId), { ...getTime(progress, problemId), spent: Math.round(spent) });

/** Ends an attempt. An attempt made after seeing the solution doesn't count as a best time. */
export function finishAttempt(progress: Progress, problemId: string, ms: number, counts: boolean): { progress: Progress; isBest: boolean } {
  const { best } = getTime(progress, problemId);
  const isBest = counts && best !== undefined && ms < best;
  const next = counts ? Math.round(Math.min(ms, best ?? Infinity)) : best;
  return { isBest, progress: writeNote(progress, key(problemId), next === undefined ? {} : { best: next }) };
}

/** 65000 → "1:05", with hours only when needed. */
export function clock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60];
  const two = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}
