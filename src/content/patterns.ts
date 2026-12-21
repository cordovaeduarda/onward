import type { Pattern } from "@/lib/types";

/** Names of the stages on the path, one per depth in the prerequisite graph. */
export const STAGES = [
  "Start here",
  "Two ways to scan",
  "Move through a sequence",
  "Branch out",
  "Going deeper",
  "Search and optimize",
  "Advanced",
  "Last step",
];

/** Ordered roughly by how they're usually learned; `requires` drives the skill tree. */
export const PATTERNS: Pattern[] = [
  { id: "arrays-hashing", name: "Arrays & Hashing", blurb: "Trade memory for speed with sets, maps and counting.", requires: [] },
  { id: "two-pointers", name: "Two Pointers", blurb: "Walk inward or in lockstep instead of nesting loops.", requires: ["arrays-hashing"] },
  { id: "stack", name: "Stack", blurb: "Last in, first out: matching, undo, and monotonic tricks.", requires: ["arrays-hashing"] },
  { id: "sliding-window", name: "Sliding Window", blurb: "Grow and shrink a window over a sequence.", requires: ["two-pointers"] },
  { id: "binary-search", name: "Binary Search", blurb: "Halve the search space on anything monotonic.", requires: ["two-pointers"] },
  { id: "linked-list", name: "Linked List", blurb: "Pointer surgery, dummy heads and fast/slow runners.", requires: ["two-pointers"] },
  { id: "trees", name: "Trees", blurb: "Recursion, DFS and BFS on hierarchical data.", requires: ["binary-search", "linked-list"] },
  { id: "tries", name: "Tries", blurb: "Prefix trees for fast word and prefix lookups.", requires: ["trees"] },
  { id: "heap", name: "Heap / Priority Queue", blurb: "Always know the smallest (or largest) item.", requires: ["trees"] },
  { id: "backtracking", name: "Backtracking", blurb: "Build candidates step by step, undo, and try again.", requires: ["trees"] },
  { id: "intervals", name: "Intervals", blurb: "Sort by start, then merge or count overlaps.", requires: ["heap"] },
  { id: "greedy", name: "Greedy", blurb: "Make the locally best choice and prove it's enough.", requires: ["heap"] },
  { id: "graphs", name: "Graphs", blurb: "Grids and dependencies: BFS, DFS, topological sort.", requires: ["backtracking"] },
  { id: "dp-1d", name: "1-D Dynamic Programming", blurb: "Reuse answers to smaller prefixes of the problem.", requires: ["backtracking"] },
  { id: "dp-2d", name: "2-D Dynamic Programming", blurb: "Tables indexed by two positions or dimensions.", requires: ["graphs", "dp-1d"] },
  { id: "bit-manipulation", name: "Bit Manipulation", blurb: "XOR, masks and shifts.", requires: ["dp-1d"] },
  { id: "math-geometry", name: "Math & Geometry", blurb: "Matrix walks and in-place transforms.", requires: ["bit-manipulation"] },
];
