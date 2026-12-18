import type { Problem } from "@/lib/types";
import { lc, randomInts } from "../helpers";

export const twoPointers: Problem[] = [
  {
    kind: "function",
    id: "valid-palindrome",
    title: "Valid Palindrome",
    pattern: "two-pointers",
    difficulty: "easy",
    leetcode: lc("valid-palindrome"),
    description:
      "A phrase is a palindrome if, after lowercasing it and removing everything that isn't a letter or digit, it reads the same forwards and backwards.\n\nGiven a string `s`, return `true` if it is a palindrome.",
    constraints: ["1 ≤ s.length ≤ 2·10^5", "s consists of printable ASCII characters"],
    signature: "function isPalindrome(s: string): boolean",
    tests: [
      { args: ["A man, a plan, a canal: Panama"], expected: true, example: true, explanation: "Cleaned up it's \"amanaplanacanalpanama\"." },
      { args: ["race a car"], expected: false, example: true },
      { args: [" "], expected: true, explanation: "Empty after cleaning, which counts as a palindrome." },
      { args: ["0P"], expected: false },
      { args: ["ab_a"], expected: true },
      { args: ["Was it a car or a cat I saw?"] },
    ],
    hints: [
      "Building a cleaned copy is O(n) extra space. Can you compare in place?",
      "Use a pointer at each end; skip non-alphanumeric characters, then compare lowercased characters and move inward.",
    ],
    approach: "Two pointers from both ends. Skip characters that aren't letters or digits; compare the rest case-insensitively.",
    solution: `function isPalindrome(s: string): boolean {
  const isAlnum = (c: string) => /[a-z0-9]/i.test(c);
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (!isAlnum(s[left])) left++;
    else if (!isAlnum(s[right])) right--;
    else if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
    else {
      left++;
      right--;
    }
  }
  return true;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "What's the advantage of two pointers over building a cleaned, reversed string?", a: "Same O(n) time but O(1) extra space instead of O(n), and it can stop early at the first mismatch." },
      { q: "Which edge cases did you consider?", a: "Strings with no alphanumerics at all (true), a single character, mixed case, digits next to letters (\"0P\"), and punctuation at both ends." },
      { q: "Follow-up: what if you may delete at most one character?", a: "Run the same two pointers; at the first mismatch, check whether either s[left+1..right] or s[left..right-1] is a palindrome. Still O(n)." },
    ],
  },
  {
    kind: "function",
    id: "3sum",
    title: "3Sum",
    pattern: "two-pointers",
    difficulty: "medium",
    leetcode: lc("3sum"),
    description:
      "Given an integer array `nums`, return every **unique** triplet `[a, b, c]` of values at distinct indices with `a + b + c = 0`.\n\nThe result must not contain duplicate triplets. Order of triplets and order within a triplet don't matter.",
    constraints: ["3 ≤ nums.length ≤ 3000", "-10^5 ≤ nums[i] ≤ 10^5"],
    signature: "function threeSum(nums: number[]): number[][]",
    compare: "nested",
    tests: [
      { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]], example: true },
      { args: [[0, 1, 1]], expected: [], example: true },
      { args: [[0, 0, 0]], expected: [[0, 0, 0]], example: true },
      { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
      { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [randomInts(3000, -1000, 1000, 7)] },
    ],
    hints: [
      "Sort the array first. Then fix the first number and the problem becomes Two Sum on a sorted array.",
      "To avoid duplicates, skip a fixed number equal to the previous one, and after a match skip equal values on the left pointer.",
    ],
    approach: "Sort. For each index i (skipping repeated values), run two pointers on the rest looking for -nums[i]. After each match, move past duplicates.",
    solution: `function threeSum(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y);
  const result: number[][] = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;
    if (i > 0 && a[i] === a[i - 1]) continue;
    let lo = i + 1;
    let hi = a.length - 1;
    while (lo < hi) {
      const sum = a[i] + a[lo] + a[hi];
      if (sum < 0) lo++;
      else if (sum > 0) hi--;
      else {
        result.push([a[i], a[lo], a[hi]]);
        lo++;
        hi--;
        while (lo < hi && a[lo] === a[lo - 1]) lo++;
      }
    }
  }
  return result;
}`,
    complexity: { time: "O(n²)", space: "O(1) extra besides sorting and the output" },
    interview: [
      { q: "Walk me through how you avoid duplicate triplets.", a: "After sorting, equal values are adjacent. Skip a fixed value equal to the previous fixed value, and after recording a triplet advance the left pointer past equal values. Since the sum is fixed, the right side then can't repeat either." },
      { q: "Why sort — doesn't that cost O(n log n)?", a: "Sorting is O(n log n), which is dominated by the O(n²) two-pointer phase, and it enables both two pointers and easy duplicate skipping." },
      { q: "Can you beat O(n²)?", a: "Not in general — 3Sum is believed to need roughly quadratic time (it's the basis of the \"3SUM-hard\" class). Small log-factor improvements exist but aren't expected in interviews." },
      { q: "Why the early break when a[i] > 0?", a: "The array is sorted, so if the smallest of the three is positive, all three are positive and can't sum to zero." },
    ],
  },
  {
    kind: "function",
    id: "container-with-most-water",
    title: "Container With Most Water",
    pattern: "two-pointers",
    difficulty: "medium",
    leetcode: lc("container-with-most-water"),
    description:
      "You're given `height`, where `height[i]` is the height of a vertical line at x = i. Pick two lines that, together with the x-axis, form a container. Return the maximum amount of water such a container can hold (width × the shorter height).",
    constraints: ["2 ≤ height.length ≤ 10^5", "0 ≤ height[i] ≤ 10^4"],
    signature: "function maxArea(height: number[]): number",
    tests: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49, example: true, explanation: "Lines at index 1 (8) and 8 (7): width 7 × height 7." },
      { args: [[1, 1]], expected: 1, example: true },
      { args: [[4, 3, 2, 1, 4]], expected: 16 },
      { args: [[1, 2, 1]], expected: 2 },
      { args: [randomInts(100000, 0, 10000, 3)] },
    ],
    hints: [
      "Start with the widest container: pointers at both ends.",
      "Moving the taller line inward can never help (width shrinks, height is capped by the shorter line). So always move the shorter one.",
    ],
    approach: "Two pointers at both ends; record the area, then move the pointer at the shorter line inward.",
    solution: `function maxArea(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  while (left < right) {
    const h = Math.min(height[left], height[right]);
    best = Math.max(best, h * (right - left));
    if (height[left] < height[right]) left++;
    else right--;
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Prove that moving the shorter line is safe — why can't we miss the optimum?", a: "Every container that keeps the shorter line and uses any line between has smaller width and height at most the shorter line, so its area is no larger than the current one. We can discard the shorter line entirely without losing the best answer." },
      { q: "What's the brute force and its complexity?", a: "Try every pair: O(n²) time, O(1) space. With n up to 10^5 that's ~5·10^9 pairs — too slow." },
      { q: "What do you do when both heights are equal?", a: "Move either one. Any container using one of them with a closer line is capped by that height and has less width, so neither can be part of a better answer." },
    ],
  },
];
