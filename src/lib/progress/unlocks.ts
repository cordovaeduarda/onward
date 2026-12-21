import type { Difficulty, Pattern, PatternId, Problem } from "../types";
import { isDue, type Progress } from "./model";

/** Solved problems needed in each prerequisite pattern (capped at the pattern's size). */
export const SOLVES_TO_UNLOCK_NEXT_PATTERN = 2;
/** Mediums solved in a pattern before its hards unlock. */
export const MEDIUMS_TO_UNLOCK_HARD = 2;

export interface Catalog {
  patterns: Pattern[];
  problems: Problem[];
}

const solvedIn = (catalog: Catalog, progress: Progress, pattern: PatternId, difficulty?: Difficulty) =>
  catalog.problems.filter((p) => p.pattern === pattern && (!difficulty || p.difficulty === difficulty) && progress.problems[p.id]).length;

const countIn = (catalog: Catalog, pattern: PatternId, difficulty?: Difficulty) =>
  catalog.problems.filter((p) => p.pattern === pattern && (!difficulty || p.difficulty === difficulty)).length;

export function isPatternUnlocked(catalog: Catalog, progress: Progress, patternId: PatternId): boolean {
  if (progress.settings.unlockAll) return true;
  const pattern = catalog.patterns.find((p) => p.id === patternId);
  if (!pattern) return false;
  return pattern.requires.every(
    (req) => solvedIn(catalog, progress, req) >= Math.min(SOLVES_TO_UNLOCK_NEXT_PATTERN, countIn(catalog, req)),
  );
}

/**
 * Inside an unlocked pattern: easies are open, mediums open after one easy
 * (or right away if the pattern has none), hards open after a couple of mediums.
 */
export function isProblemUnlocked(catalog: Catalog, progress: Progress, problem: Problem): boolean {
  if (progress.settings.unlockAll || progress.problems[problem.id]) return true;
  if (!isPatternUnlocked(catalog, progress, problem.pattern)) return false;
  const pattern = problem.pattern;
  switch (problem.difficulty) {
    case "easy":
      return true;
    case "medium":
      return countIn(catalog, pattern, "easy") === 0 || solvedIn(catalog, progress, pattern, "easy") >= 1;
    case "hard": {
      const mediums = countIn(catalog, pattern, "medium");
      if (mediums > 0) return solvedIn(catalog, progress, pattern, "medium") >= Math.min(MEDIUMS_TO_UNLOCK_HARD, mediums);
      return countIn(catalog, pattern, "easy") === 0 || solvedIn(catalog, progress, pattern, "easy") >= 1;
    }
  }
}

export function unlockHint(catalog: Catalog, progress: Progress, problem: Problem): string {
  const pattern = catalog.patterns.find((p) => p.id === problem.pattern)!;
  if (!isPatternUnlocked(catalog, progress, problem.pattern)) {
    const names = pattern.requires.map((r) => catalog.patterns.find((p) => p.id === r)!.name);
    return `Solve ${SOLVES_TO_UNLOCK_NEXT_PATTERN} problems in ${names.join(" and ")} first`;
  }
  return problem.difficulty === "medium" ? "Solve an easy problem in this pattern first" : `Solve ${MEDIUMS_TO_UNLOCK_HARD} mediums in this pattern first`;
}

export function dueReviews(catalog: Catalog, progress: Progress, now: Date): Problem[] {
  return catalog.problems
    .filter((p) => isDue(progress.problems[p.id], now))
    .sort((a, b) => progress.problems[a.id].nextReviewAt.localeCompare(progress.problems[b.id].nextReviewAt));
}

const DIFFICULTY_ORDER: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

/** A pattern's problems, easiest first. */
export function problemsInPattern(catalog: Catalog, pattern: PatternId): Problem[] {
  return catalog.problems.filter((p) => p.pattern === pattern).sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);
}

/** The next new problem to try: earliest pattern first, easiest first. */
export function nextNewProblem(catalog: Catalog, progress: Progress): Problem | undefined {
  const patternOrder = new Map(catalog.patterns.map((p, i) => [p.id, i]));
  return catalog.problems
    .filter((p) => !progress.problems[p.id] && isProblemUnlocked(catalog, progress, p))
    .sort(
      (a, b) =>
        patternOrder.get(a.pattern)! - patternOrder.get(b.pattern)! ||
        DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty],
    )[0];
}

/** Depth of each pattern in the prerequisite graph, for laying out the skill tree. */
export function patternTiers(patterns: Pattern[]): Map<PatternId, number> {
  const tiers = new Map<PatternId, number>();
  const byId = new Map(patterns.map((p) => [p.id, p]));
  const tierOf = (id: PatternId): number => {
    if (tiers.has(id)) return tiers.get(id)!;
    const reqs = byId.get(id)!.requires;
    const t = reqs.length ? Math.max(...reqs.map(tierOf)) + 1 : 0;
    tiers.set(id, t);
    return t;
  };
  patterns.forEach((p) => tierOf(p.id));
  return tiers;
}
