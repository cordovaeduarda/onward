import type { Problem } from "@/lib/types";
import { lc, randomInts } from "../helpers";

const randomIntervals = (n: number, seed: number) => {
  const starts = randomInts(n, 0, 100000, seed);
  const lens = randomInts(n, 0, 500, seed + 1);
  return starts.map((s, i) => [s, s + lens[i]]);
};

export const greedyAndIntervals: Problem[] = [
  {
    kind: "function",
    id: "maximum-subarray",
    title: "Maximum Subarray",
    pattern: "greedy",
    difficulty: "medium",
    leetcode: lc("maximum-subarray"),
    description: "Given an integer array `nums`, return the largest sum of any non-empty **contiguous** subarray.",
    constraints: ["1 ≤ nums.length ≤ 10^5", "-10^4 ≤ nums[i] ≤ 10^4"],
    signature: "function maxSubArray(nums: number[]): number",
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, example: true, explanation: "[4, -1, 2, 1]." },
      { args: [[1]], expected: 1, example: true },
      { args: [[5, 4, -1, 7, 8]], expected: 23, example: true },
      { args: [[-3, -1, -2]], expected: -1 },
      { args: [randomInts(100000, -10000, 10000, 31)] },
    ],
    hints: [
      "If the running sum of the current subarray goes negative, does it ever help to keep it?",
      "Kadane's algorithm: current = max(n, current + n); best = max(best, current).",
    ],
    approach: "Kadane's algorithm: extend the current subarray or restart at the current element, whichever is larger, and track the best sum.",
    solution: `function maxSubArray(nums: number[]): number {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Why is it safe to drop a negative running sum?", a: "Any subarray that starts with a negative-sum prefix would be strictly better without it. So the best subarray ending here either starts fresh or extends a non-negative running sum." },
      { q: "What edge case breaks the version that starts with best = 0?", a: "An all-negative array: the answer is the largest (least negative) element, but initializing best to 0 would return 0, which corresponds to an empty subarray." },
      { q: "Describe the divide-and-conquer approach.", a: "The best subarray is in the left half, the right half, or crosses the middle (best suffix of left + best prefix of right). O(n log n), or O(n) with a segment-tree-style merge that also supports updates." },
    ],
  },
  {
    kind: "function",
    id: "jump-game",
    title: "Jump Game",
    pattern: "greedy",
    difficulty: "medium",
    leetcode: lc("jump-game"),
    description: "You start at index 0 of `nums`, where `nums[i]` is the **maximum** jump length from index i. Return `true` if you can reach the last index.",
    constraints: ["1 ≤ nums.length ≤ 10^4", "0 ≤ nums[i] ≤ 10^5"],
    signature: "function canJump(nums: number[]): boolean",
    tests: [
      { args: [[2, 3, 1, 1, 4]], expected: true, example: true },
      { args: [[3, 2, 1, 0, 4]], expected: false, example: true, explanation: "Every path lands on index 3, whose jump length is 0." },
      { args: [[0]], expected: true },
      { args: [[2, 0, 0]], expected: true },
      { args: [[1, 0, 1, 0]], expected: false },
      { args: [[...new Array(9999).fill(1), 0]] },
    ],
    hints: ["Track the furthest index you can reach so far.", "If you ever stand at an index beyond that furthest reach, you're stuck."],
    approach: "Greedy: scan left to right tracking the furthest reachable index; fail if the current index is past it.",
    solution: `function canJump(nums: number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Why is the greedy approach correct?", a: "The set of reachable indices is always a prefix [0, reach]: if you can reach index j, you can reach every index before it. So tracking the single number `reach` captures everything." },
      { q: "What would a DP solution look like, and why is it worse?", a: "canReach[i] = any j < i with canReach[j] and j + nums[j] ≥ i. That's O(n²) time and O(n) space versus O(n) and O(1)." },
      { q: "How would you find the minimum number of jumps (Jump Game II)?", a: "Greedy BFS by levels: within the current jump's range, compute the furthest next reach; when you pass the end of the current range, count a jump and move to the next range. O(n)." },
    ],
  },
  {
    kind: "function",
    id: "merge-intervals",
    title: "Merge Intervals",
    pattern: "intervals",
    difficulty: "medium",
    leetcode: lc("merge-intervals"),
    description: "Given an array of `intervals` where `intervals[i] = [start, end]`, merge all overlapping intervals and return the result sorted by start. Intervals that touch (like [1,4] and [4,5]) count as overlapping.",
    constraints: ["1 ≤ intervals.length ≤ 10^4", "0 ≤ start ≤ end ≤ 10^4"],
    signature: "function merge(intervals: number[][]): number[][]",
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]], example: true },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]], example: true },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
      { args: [[[5, 5]]], expected: [[5, 5]] },
      { args: [randomIntervals(10000, 41)] },
    ],
    hints: ["Sort by start time first.", "Walk the sorted list: if an interval starts at or before the last merged interval's end, extend that end; otherwise start a new merged interval."],
    approach: "Sort by start; merge each interval into the last output interval if it overlaps, otherwise append it.",
    solution: `function merge(intervals: number[][]): number[][] {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const result: number[][] = [];
  for (const [start, end] of sorted) {
    const last = result[result.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else result.push([start, end]);
  }
  return result;
}`,
    complexity: { time: "O(n log n)", space: "O(n) for the output (plus sorting)" },
    interview: [
      { q: "Why Math.max when extending the end?", a: "The new interval might be entirely contained in the last one, e.g. [1,4] then [2,3]. Simply taking the new end would shrink it to [1,3]." },
      { q: "Why sort by start and not by end?", a: "After sorting by start, an interval can only overlap the most recent merged interval, so a single pass suffices. Sorting by end doesn't give that guarantee: [3,4] then [1,10]." },
      { q: "In JavaScript, what's the classic sorting bug?", a: "Calling sort() without a comparator sorts by string value, so [10, 9] stays as is and [[10,..],[9,..]] are ordered as strings. Always pass (a, b) => a[0] − b[0]." },
    ],
  },
  {
    kind: "function",
    id: "insert-interval",
    title: "Insert Interval",
    pattern: "intervals",
    difficulty: "medium",
    leetcode: lc("insert-interval"),
    description:
      "You're given non-overlapping `intervals` sorted by start, and a `newInterval`. Insert it so the list stays sorted and non-overlapping (merge where needed) and return the result.",
    constraints: ["0 ≤ intervals.length ≤ 10^4", "intervals is sorted and non-overlapping"],
    signature: "function insert(intervals: number[][], newInterval: number[]): number[][]",
    tests: [
      { args: [[[1, 3], [6, 9]], [2, 5]], expected: [[1, 5], [6, 9]], example: true },
      { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], expected: [[1, 2], [3, 10], [12, 16]], example: true },
      { args: [[], [5, 7]], expected: [[5, 7]] },
      { args: [[[1, 5]], [6, 8]], expected: [[1, 5], [6, 8]] },
      { args: [[[3, 5]], [1, 2]], expected: [[1, 2], [3, 5]] },
      { args: [[[1, 5]], [2, 3]], expected: [[1, 5]] },
    ],
    hints: [
      "Three phases: intervals entirely before the new one, intervals that overlap it, and intervals entirely after it.",
      "While intervals overlap, grow newInterval to cover them; then add it, followed by the rest.",
    ],
    approach: "Copy intervals ending before the new one; merge every overlapping interval into the new one; push it; copy the rest. No sorting needed.",
    solution: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  const result: number[][] = [];
  let [start, end] = newInterval;
  let i = 0;
  while (i < intervals.length && intervals[i][1] < start) result.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  result.push([start, end]);
  while (i < intervals.length) result.push(intervals[i++]);
  return result;
}`,
    complexity: { time: "O(n)", space: "O(n) for the output" },
    interview: [
      { q: "Why is this O(n) when Merge Intervals is O(n log n)?", a: "The input is already sorted, so you don't sort — a single linear pass places and merges the new interval." },
      { q: "Could binary search help?", a: "It can find where the overlap starts and ends in O(log n), but building the output array is still O(n). It helps if you're modifying a structure in place, like a balanced tree of intervals." },
      { q: "What data structure supports many insertions efficiently?", a: "A balanced BST / ordered map keyed by start (e.g. Java's TreeMap): find neighbours with floor/ceiling, remove overlapped entries and insert the merged one — O(log n) amortized per insert." },
    ],
  },
  {
    kind: "function",
    id: "non-overlapping-intervals",
    title: "Non-overlapping Intervals",
    pattern: "intervals",
    difficulty: "medium",
    leetcode: lc("non-overlapping-intervals"),
    description: "Given an array of `intervals`, return the minimum number of intervals to remove so the rest don't overlap. Intervals that only touch (like [1,2] and [2,3]) do not overlap.",
    constraints: ["1 ≤ intervals.length ≤ 10^5", "-5·10^4 ≤ start < end ≤ 5·10^4"],
    signature: "function eraseOverlapIntervals(intervals: number[][]): number",
    tests: [
      { args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], expected: 1, example: true, explanation: "Remove [1,3]." },
      { args: [[[1, 2], [1, 2], [1, 2]]], expected: 2, example: true },
      { args: [[[1, 2], [2, 3]]], expected: 0, example: true },
      { args: [[[1, 100], [11, 22], [1, 11], [2, 12]]], expected: 2 },
      { args: [randomIntervals(100000, 43).map(([s, e]) => [s, e + 1])] },
    ],
    hints: [
      "Equivalent question: what's the maximum number of non-overlapping intervals you can keep?",
      "Sort by end time and greedily keep each interval that starts at or after the last kept end.",
    ],
    approach: "Sort by end; greedily keep an interval when it starts at or after the end of the last kept one. Everything else is removed.",
    solution: `function eraseOverlapIntervals(intervals: number[][]): number {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of sorted) {
    if (start >= lastEnd) {
      kept++;
      lastEnd = end;
    }
  }
  return intervals.length - kept;
}`,
    complexity: { time: "O(n log n)", space: "O(n) for the sorted copy" },
    interview: [
      { q: "Why does choosing the earliest end time work?", a: "Exchange argument: in any optimal solution, swap its first interval for the one that ends earliest. That leaves at least as much room for the rest, so the greedy choice is never worse." },
      { q: "Why does sorting by start time fail with the same greedy?", a: "A long interval starting first, like [1,100], would be kept and block many short ones ([11,22], [30,40], …)." },
      { q: "What classic problem is this the same as?", a: "Activity selection / interval scheduling — and also Minimum Number of Arrows to Burst Balloons (with touching intervals treated as overlapping)." },
    ],
  },
];
