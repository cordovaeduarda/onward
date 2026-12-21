import type { Pattern, PatternId, Problem } from "@/lib/types";
import { arraysHashing } from "./problems/arrays-hashing";
import { backtrackingAndGraphs } from "./problems/backtracking-graphs";
import { binarySearch } from "./problems/binary-search";
import { bitsAndMath } from "./problems/bits-math";
import { dynamicProgramming } from "./problems/dp";
import { greedyAndIntervals } from "./problems/greedy-intervals";
import { linkedList } from "./problems/linked-list";
import { slidingWindow } from "./problems/sliding-window";
import { stack } from "./problems/stack";
import { trees } from "./problems/trees";
import { triesAndHeap } from "./problems/tries-heap";
import { twoPointers } from "./problems/two-pointers";
import { PATTERNS, STAGES } from "./patterns";

export { PATTERNS, STAGES };

export const PROBLEMS: Problem[] = [
  ...arraysHashing,
  ...twoPointers,
  ...stack,
  ...slidingWindow,
  ...binarySearch,
  ...linkedList,
  ...trees,
  ...triesAndHeap,
  ...backtrackingAndGraphs,
  ...greedyAndIntervals,
  ...dynamicProgramming,
  ...bitsAndMath,
];

export const CATALOG = { patterns: PATTERNS, problems: PROBLEMS };

export const getProblem = (id: string) => PROBLEMS.find((p) => p.id === id);
export const getPattern = (id: PatternId): Pattern => PATTERNS.find((p) => p.id === id)!;
