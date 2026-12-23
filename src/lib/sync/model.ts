import { mergeDrafts } from "../progress/journal";
import { emptyProgress, type ProblemProgress, type Progress } from "../progress/model";
import { getSchedule, setSchedule, withSchedule } from "../progress/schedule";

/* Pure conversion and diff logic between the in-memory Progress and database rows. */

export interface ProfileRow {
  user_id: string;
  xp: number;
  unlock_all: boolean;
  revealed: string[];
}

export interface ProblemRow {
  user_id: string;
  problem_id: string;
  first_solved_at: string;
  last_passed_at: string;
  stage: number;
  next_review_at: string;
  reviews: number;
  interview_done: boolean;
}

export interface DraftRow {
  user_id: string;
  problem_id: string;
  code: string;
}

export interface RemoteData {
  profile: ProfileRow | null;
  problems: ProblemRow[];
  days: string[];
  drafts: DraftRow[];
}

export function toProblemRow(userId: string, problemId: string, p: ProblemProgress): ProblemRow {
  return {
    user_id: userId,
    problem_id: problemId,
    first_solved_at: p.firstSolvedAt,
    last_passed_at: p.lastPassedAt,
    stage: p.stage,
    next_review_at: p.nextReviewAt,
    reviews: p.reviews,
    interview_done: p.interviewDone,
  };
}

const iso = (t: string) => new Date(t).toISOString();

export function fromRemote(remote: RemoteData): Progress {
  const base = emptyProgress();
  return {
    ...base,
    xp: remote.profile?.xp ?? 0,
    settings: { unlockAll: remote.profile?.unlock_all ?? false },
    revealed: Object.fromEntries((remote.profile?.revealed ?? []).map((id) => [id, true as const])),
    activeDays: [...remote.days].sort(),
    drafts: Object.fromEntries(remote.drafts.map((d) => [d.problem_id, d.code])),
    problems: Object.fromEntries(
      remote.problems.map((r) => [
        r.problem_id,
        {
          firstSolvedAt: iso(r.first_solved_at),
          lastPassedAt: iso(r.last_passed_at),
          stage: r.stage,
          nextReviewAt: iso(r.next_review_at),
          reviews: r.reviews,
          interviewDone: r.interview_done,
        },
      ]),
    ),
  };
}

export const isEmpty = (p: Progress) =>
  p.xp === 0 && Object.keys(p.problems).length === 0 && p.activeDays.length === 0 && Object.keys(p.drafts).length === 0;

/**
 * Combines progress from this browser with the account's progress (first sign-in on a device).
 * Per problem, the most recently passed entry wins; days are unioned; XP takes the larger total
 * (never the sum, so the same work isn't counted twice); the account's drafts win on conflict,
 * except day logs, which keep the events of both.
 */
export function mergeProgress(localRaw: Progress, remoteRaw: Progress): Progress {
  const remote = withSchedule(remoteRaw);
  // Review stages only compare on the same schedule; the account's choice wins.
  const hasRemote = Object.keys(remote.problems).length > 0;
  const local = hasRemote ? setSchedule(withSchedule(localRaw), getSchedule(remote).id) : withSchedule(localRaw);
  const problems = { ...remote.problems };
  for (const [id, entry] of Object.entries(local.problems)) {
    const other = problems[id];
    if (!other || entry.lastPassedAt > other.lastPassedAt) problems[id] = entry;
  }
  return {
    version: 1,
    xp: Math.max(local.xp, remote.xp),
    problems,
    activeDays: [...new Set([...remote.activeDays, ...local.activeDays])].sort(),
    revealed: { ...local.revealed, ...remote.revealed },
    drafts: mergeDrafts(local.drafts, remote.drafts),
    settings: { unlockAll: local.settings.unlockAll || remote.settings.unlockAll },
  };
}

export interface Changes {
  profile: Omit<ProfileRow, "user_id"> | null;
  upsertProblems: string[];
  deleteProblems: string[];
  addDays: string[];
  deleteDays: string[];
  upsertDrafts: string[];
  deleteDrafts: string[];
}

const sameEntry = (a: ProblemProgress, b: ProblemProgress) =>
  a.firstSolvedAt === b.firstSolvedAt &&
  a.lastPassedAt === b.lastPassedAt &&
  a.stage === b.stage &&
  a.nextReviewAt === b.nextReviewAt &&
  a.reviews === b.reviews &&
  a.interviewDone === b.interviewDone;

const revealedList = (p: Progress) => Object.keys(p.revealed).sort();

/** What has to be written to the database to go from `prev` to `next`. */
export function diffProgress(prev: Progress, next: Progress): Changes {
  const profileChanged =
    prev.xp !== next.xp ||
    prev.settings.unlockAll !== next.settings.unlockAll ||
    revealedList(prev).join() !== revealedList(next).join();

  const prevDays = new Set(prev.activeDays);
  const nextDays = new Set(next.activeDays);

  return {
    profile: profileChanged ? { xp: next.xp, unlock_all: next.settings.unlockAll, revealed: revealedList(next) } : null,
    upsertProblems: Object.keys(next.problems).filter((id) => !prev.problems[id] || !sameEntry(prev.problems[id], next.problems[id])),
    deleteProblems: Object.keys(prev.problems).filter((id) => !next.problems[id]),
    addDays: next.activeDays.filter((d) => !prevDays.has(d)),
    deleteDays: prev.activeDays.filter((d) => !nextDays.has(d)),
    upsertDrafts: Object.keys(next.drafts).filter((id) => prev.drafts[id] !== next.drafts[id]),
    deleteDrafts: Object.keys(prev.drafts).filter((id) => !(id in next.drafts)),
  };
}

export const hasChanges = (c: Changes) =>
  !!c.profile ||
  [c.upsertProblems, c.deleteProblems, c.addDays, c.deleteDays, c.upsertDrafts, c.deleteDrafts].some((list) => list.length > 0);
