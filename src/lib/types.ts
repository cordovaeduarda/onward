export type Difficulty = "easy" | "medium" | "hard";

export type PatternId =
  | "arrays-hashing"
  | "two-pointers"
  | "stack"
  | "sliding-window"
  | "binary-search"
  | "linked-list"
  | "trees"
  | "tries"
  | "heap"
  | "backtracking"
  | "intervals"
  | "greedy"
  | "graphs"
  | "dp-1d"
  | "dp-2d"
  | "bit-manipulation"
  | "math-geometry";

export interface Pattern {
  id: PatternId;
  name: string;
  blurb: string;
  /** Patterns that must be practised before this one unlocks. */
  requires: PatternId[];
}

/** How a raw JSON test value is converted before being passed to the solution. */
export type ParamKind = "raw" | "list" | "tree" | "list[]";

/**
 * How the solution's output is compared to the expected value.
 * - exact: deep equality
 * - unordered: top-level array order doesn't matter
 * - nested: order doesn't matter at either level (e.g. list of groups)
 * - float: numbers compared with a small tolerance
 */
export type CompareMode = "exact" | "unordered" | "nested" | "float";

export interface InterviewQuestion {
  q: string;
  a: string;
}

interface BaseProblem {
  id: string;
  title: string;
  pattern: PatternId;
  difficulty: Difficulty;
  /** Link to the original problem for reference. */
  leetcode: string;
  /** Problem statement in our own words. Supports `code`, **bold** and "- " bullets. */
  description: string;
  constraints: string[];
  hints: string[];
  /** Reference solution source (TypeScript). Also used to compute expected outputs. */
  solution: string;
  /** Short explanation of the approach in the reference solution. */
  approach: string;
  complexity: { time: string; space: string };
  interview: InterviewQuestion[];
  compare?: CompareMode;
}

export interface FunctionTest {
  args: unknown[];
  /** If omitted, computed from the reference solution. Always set for examples. */
  expected?: unknown;
  /** Shown in the description and run by "Run". */
  example?: boolean;
  explanation?: string;
}

export interface FunctionProblem extends BaseProblem {
  kind: "function";
  /** e.g. "function twoSum(nums: number[], target: number): number[]" */
  signature: string;
  params?: ParamKind[];
  /** Output conversion, or the index of an argument that is modified in place. */
  returns?: ParamKind | { mutates: number };
  tests: FunctionTest[];
}

export interface DesignTest {
  ops: string[];
  args: unknown[][];
  expected?: unknown[];
  example?: boolean;
  explanation?: string;
}

export interface DesignProblem extends BaseProblem {
  kind: "design";
  className: string;
  starter: string;
  tests: DesignTest[];
}

export type Problem = FunctionProblem | DesignProblem;
