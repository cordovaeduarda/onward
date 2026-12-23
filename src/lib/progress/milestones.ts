import { levelInfo, type Progress } from "./model";
import { dueReviews, problemsInPattern, type Catalog } from "./unlocks";

export interface Milestone {
  title: string;
  text: string;
  /** Shown in the badge; a check when missing. */
  badge?: string;
}

/** The big moments between two states of progress: a new level, a finished pattern, no reviews left today. */
export function milestones(catalog: Catalog, before: Progress, after: Progress, now: Date): Milestone[] {
  const found: Milestone[] = [];
  const { level, needed } = levelInfo(after.xp);
  if (level > levelInfo(before.xp).level) found.push({ title: `Level ${level}`, text: `Next level in ${needed - levelInfo(after.xp).current} XP.`, badge: String(level) });

  for (const pattern of catalog.patterns) {
    const problems = problemsInPattern(catalog, pattern.id);
    const complete = (p: Progress) => problems.every((problem) => p.problems[problem.id]);
    if (complete(after) && !complete(before)) found.push({ title: `${pattern.name} complete`, text: `You solved all ${problems.length} problems in this pattern.` });
  }

  if (dueReviews(catalog, before, now).length > 0 && dueReviews(catalog, after, now).length === 0) {
    found.push({ title: "All reviews done", text: "Nothing left to review today." });
  }
  return found;
}
