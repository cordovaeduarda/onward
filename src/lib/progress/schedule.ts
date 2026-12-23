import { readNote, writeNote } from "./journal";
import type { Progress } from "./model";

export type ScheduleId = "dense" | "daily" | "spaced";

export interface Schedule {
  id: ScheduleId;
  label: string;
  /** Finishes the sentence "Solved problems come back …". */
  text: string;
  /** Days from passing at each stage to the next review. The last one repeats. */
  days: number[];
}

export const SCHEDULES: Schedule[] = [
  { id: "dense", label: "Dense", text: "4 times in the first week, then after 7, 14, 30 and 60 days", days: [1, 1, 2, 3, 7, 14, 30, 60] },
  { id: "daily", label: "Daily", text: "every day for a week, then after 7, 14, 30 and 60 days", days: [1, 1, 1, 1, 1, 1, 1, 7, 14, 30, 60] },
  { id: "spaced", label: "Spaced", text: "after 1, 3, 7, 21 and 60 days", days: [1, 3, 7, 21, 60] },
];

const DEFAULT: ScheduleId = "dense";
/** The only schedule there was before it became a setting. */
const ORIGINAL: ScheduleId = "spaced";
const KEY = "setting:reviews";

const byId = (id: ScheduleId) => SCHEDULES.find((s) => s.id === id)!;
const storedId = (progress: Progress) => SCHEDULES.find((s) => s.id === readNote<string | null>(progress, KEY, null))?.id;

export const getSchedule = (progress: Progress): Schedule => byId(storedId(progress) ?? DEFAULT);

/**
 * Changes the schedule. Each problem keeps its next review date and moves to the stage with the
 * same gap, or the next longer one, so nobody starts over.
 */
export function setSchedule(progress: Progress, id: ScheduleId, from: ScheduleId = getSchedule(progress).id): Progress {
  const next = writeNote(progress, KEY, id);
  if (from === id) return next;
  const [before, after] = [byId(from).days, byId(id).days];
  const move = (stage: number) => {
    const gap = before[Math.min(stage, before.length - 1)];
    const match = after.findIndex((days) => days >= gap);
    return match < 0 ? after.length - 1 : match;
  };
  return { ...next, problems: Object.fromEntries(Object.entries(progress.problems).map(([key, p]) => [key, { ...p, stage: move(p.stage) }])) };
}

/** Progress saved before the setting existed counts stages on the original schedule; this moves it to the default one. */
export const withSchedule = (progress: Progress): Progress =>
  storedId(progress) || Object.keys(progress.problems).length === 0 ? progress : setSchedule(progress, DEFAULT, ORIGINAL);
