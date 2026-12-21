import { getPattern } from "@/content";
import { DifficultyLabel } from "@/components/ui";
import { XP_BY_DIFFICULTY } from "@/lib/progress/model";
import type { Problem } from "@/lib/types";

/** Difficulty, pattern and XP on one line. */
export function ProblemMeta({ problem, reviewMode }: { problem: Problem; reviewMode: boolean }) {
  const xp = XP_BY_DIFFICULTY[problem.difficulty];
  return (
    <div className="mb-4 mt-1.5 flex flex-wrap gap-x-3.5 text-[12.5px] text-muted">
      <DifficultyLabel difficulty={problem.difficulty} />
      <span>{getPattern(problem.pattern).name}</span>
      <span>{reviewMode ? `Review, ${xp / 2} XP` : `${xp} XP`}</span>
    </div>
  );
}

/** The three questions of the Understand step, also shown in the My plan tab. */
export const PLAN_PROMPTS = [
  { title: "Say it in your own words", help: "If you can't, read the examples again.", placeholder: "Given… return…" },
  { title: "How will you solve it?", help: "A rough idea is enough.", placeholder: "First… then…" },
  { title: "What could break it?", help: "Empty input, one element, ties, a very large input.", placeholder: "With only one element…" },
] as const;
