import { allDayLogs, getDayLog, type DayEvent } from "./journal";
import { localDay, type Progress } from "./model";

export interface DaySummary {
  events: DayEvent[];
  reviewsDone: number;
  /** Reviews that were waiting that day, including the ones done. */
  reviewsTotal: number;
  practiced: boolean;
  /** 0 to 1. Full means nothing was left waiting at the end of the day. */
  ring: number;
}

/** What happened on a past or current local day (YYYY-MM-DD). */
export function summarizeDay(progress: Progress, day: string): DaySummary {
  const events = getDayLog(progress, day);
  const reviewsDone = events.filter((e) => e.kind === "review").length;
  // Waiting that day and done later, or still waiting now.
  const doneLater = allDayLogs(progress)
    .filter(([logged]) => logged > day)
    .flatMap(([, list]) => list)
    .filter((e) => e.kind === "review" && e.due && e.due <= day).length;
  const stillWaiting = Object.values(progress.problems).filter((p) => localDay(new Date(p.nextReviewAt)) <= day).length;

  const reviewsTotal = reviewsDone + doneLater + stillWaiting;
  const practiced = events.length > 0 || progress.activeDays.includes(day);
  const ring = !practiced ? 0 : reviewsTotal === 0 ? 1 : events.length === 0 ? 1 : reviewsDone / reviewsTotal;
  return { events, reviewsDone, reviewsTotal, practiced, ring };
}

/** Upcoming reviews by local day. Overdue ones count as today. */
export function reviewsByDay(progress: Progress, today: string): Map<string, string[]> {
  const days = new Map<string, string[]>();
  for (const [id, entry] of Object.entries(progress.problems)) {
    const due = localDay(new Date(entry.nextReviewAt));
    const day = due < today ? today : due;
    days.set(day, [...(days.get(day) ?? []), id]);
  }
  return new Map([...days].sort(([a], [b]) => a.localeCompare(b)));
}

export const parseDay = (day: string): Date => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Whole local days between two YYYY-MM-DD days, unaffected by daylight saving changes. */
export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** The days of a month, padded with nulls so the first column is Monday. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => localDay(new Date(year, month, i + 1)))];
}
