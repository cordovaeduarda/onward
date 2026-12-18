import type { Problem } from "@/lib/types";
import { lc, range } from "../helpers";

const rotated = [...range(70000, 100000), ...range(0, 70000)];

export const binarySearch: Problem[] = [
  {
    kind: "function",
    id: "binary-search",
    title: "Binary Search",
    pattern: "binary-search",
    difficulty: "easy",
    leetcode: lc("binary-search"),
    description: "Given a sorted (ascending) array of distinct integers `nums` and a `target`, return the index of `target`, or `-1` if it isn't there. Must run in O(log n).",
    constraints: ["1 ≤ nums.length ≤ 10^4", "All values are distinct", "nums is sorted ascending"],
    signature: "function search(nums: number[], target: number): number",
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4, example: true },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1, example: true },
      { args: [[5], 5], expected: 0 },
      { args: [[5], -5], expected: -1 },
      { args: [[1, 3], 3], expected: 1 },
      { args: [range(0, 10000).map((x) => x * 2), 19998] },
    ],
    hints: [
      "Compare target with the middle element; that tells you which half to throw away.",
      "Use `while (lo <= hi)` with `mid = lo + ((hi - lo) >> 1)`, and move lo to mid + 1 or hi to mid − 1.",
    ],
    approach: "Classic binary search on the closed range [lo, hi].",
    solution: `function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    complexity: { time: "O(log n)", space: "O(1)" },
    interview: [
      { q: "Why write mid = lo + (hi − lo) / 2 instead of (lo + hi) / 2?", a: "In fixed-width integer languages like Java or C++, lo + hi can overflow for large indices. lo + (hi − lo) / 2 never exceeds hi." },
      { q: "How do you know the loop terminates?", a: "Every iteration either returns or strictly shrinks [lo, hi] (lo increases or hi decreases), so eventually lo > hi." },
      { q: "How would you find the first index where nums[i] ≥ target (lower bound)?", a: "Use the half-open range [lo, hi) with hi = n: if nums[mid] < target, lo = mid + 1, else hi = mid. When lo == hi, that's the answer (n if none)." },
    ],
  },
  {
    kind: "function",
    id: "find-minimum-in-rotated-sorted-array",
    title: "Find Minimum in Rotated Sorted Array",
    pattern: "binary-search",
    difficulty: "medium",
    leetcode: lc("find-minimum-in-rotated-sorted-array"),
    description:
      "A sorted array of distinct integers was rotated some number of times (e.g. `[0,1,2,4,5,6,7]` → `[4,5,6,7,0,1,2]`). Given the rotated array `nums`, return its minimum element in O(log n).",
    constraints: ["1 ≤ nums.length ≤ 5000", "All values are distinct"],
    signature: "function findMin(nums: number[]): number",
    tests: [
      { args: [[3, 4, 5, 1, 2]], expected: 1, example: true },
      { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0, example: true },
      { args: [[11, 13, 15, 17]], expected: 11, example: true, explanation: "Rotated a full cycle — it's sorted." },
      { args: [[2, 1]], expected: 1 },
      { args: [[1]], expected: 1 },
      { args: [rotated] },
    ],
    hints: [
      "Compare the middle element with the rightmost element. Which half must contain the minimum?",
      "If nums[mid] > nums[hi], the minimum is right of mid; otherwise it's at mid or to its left.",
    ],
    approach: "Binary search comparing nums[mid] with nums[hi]: the drop (minimum) is in the right half if nums[mid] > nums[hi], else in the left half including mid.",
    solution: `function findMin(nums: number[]): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}`,
    complexity: { time: "O(log n)", space: "O(1)" },
    interview: [
      { q: "Why compare with nums[hi] rather than nums[lo]?", a: "Comparing with hi cleanly separates the cases: nums[mid] > nums[hi] means the rotation point is to the right. Comparing with lo is ambiguous when the range isn't rotated (e.g. sorted [1,2,3] — mid > lo, but the minimum is on the left)." },
      { q: "Why `hi = mid` and not `hi = mid − 1`?", a: "When nums[mid] ≤ nums[hi], mid itself might be the minimum, so we can't discard it." },
      { q: "What changes if duplicates are allowed?", a: "When nums[mid] == nums[hi] you can't tell which side holds the minimum, so just do hi−−. Worst case becomes O(n), e.g. [1,1,1,0,1]." },
    ],
  },
  {
    kind: "function",
    id: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    pattern: "binary-search",
    difficulty: "medium",
    leetcode: lc("search-in-rotated-sorted-array"),
    description: "Given a rotated sorted array of distinct integers `nums` and a `target`, return the index of `target`, or `-1` if it's not present. Must run in O(log n).",
    constraints: ["1 ≤ nums.length ≤ 5000", "All values are distinct"],
    signature: "function search(nums: number[], target: number): number",
    tests: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4, example: true },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1, example: true },
      { args: [[1], 0], expected: -1, example: true },
      { args: [[3, 1], 1], expected: 1 },
      { args: [[5, 1, 3], 5], expected: 0 },
      { args: [[1, 3], 3], expected: 1 },
      { args: [rotated, 69999] },
    ],
    hints: [
      "After picking mid, at least one of the halves [lo, mid] or [mid, hi] is normally sorted.",
      "Check if the target lies within the sorted half's range; if so search there, otherwise search the other half.",
    ],
    approach: "Binary search where at each step you find which half is sorted, and check whether the target falls in that half's value range.",
    solution: `function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    complexity: { time: "O(log n)", space: "O(1)" },
    interview: [
      { q: "Why is one half always sorted?", a: "The array has at most one \"drop\" point. The midpoint splits it into two parts, and the drop can be in at most one of them, so the other part is sorted." },
      { q: "Why `nums[lo] <= nums[mid]` with ≤ instead of <?", a: "When lo == mid (two-element ranges), the left half is a single element and counts as sorted. Using < would misclassify it and can skip the target, e.g. [3,1] searching for 1." },
      { q: "Another valid approach?", a: "First find the rotation point with the find-minimum binary search, then do a normal binary search in the correct half. Two O(log n) passes." },
    ],
  },
];
