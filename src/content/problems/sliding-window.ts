import type { Problem } from "@/lib/types";
import { lc, randomInts } from "../helpers";

const randomString = (n: number, alphabet: string, seed: number) =>
  randomInts(n, 0, alphabet.length - 1, seed).map((i) => alphabet[i]).join("");

export const slidingWindow: Problem[] = [
  {
    kind: "function",
    id: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    pattern: "sliding-window",
    difficulty: "easy",
    leetcode: lc("best-time-to-buy-and-sell-stock"),
    description:
      "`prices[i]` is a stock's price on day i. Choose one day to buy and a **later** day to sell. Return the maximum profit possible, or `0` if no profit can be made.",
    constraints: ["1 ≤ prices.length ≤ 10^5", "0 ≤ prices[i] ≤ 10^4"],
    signature: "function maxProfit(prices: number[]): number",
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5, example: true, explanation: "Buy at 1 (day 1), sell at 6 (day 4)." },
      { args: [[7, 6, 4, 3, 1]], expected: 0, example: true },
      { args: [[1]], expected: 0 },
      { args: [[2, 4, 1]], expected: 2 },
      { args: [[3, 2, 6, 5, 0, 3]], expected: 4 },
      { args: [randomInts(100000, 0, 10000, 11)] },
    ],
    hints: [
      "For each selling day, the best buying day is the cheapest day before it.",
      "Track the minimum price seen so far as you scan.",
    ],
    approach: "Scan once, tracking the lowest price so far; the best profit is the max of (price − lowest so far).",
    solution: `function maxProfit(prices: number[]): number {
  let lowest = Infinity;
  let best = 0;
  for (const p of prices) {
    lowest = Math.min(lowest, p);
    best = Math.max(best, p - lowest);
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "How is this a sliding window?", a: "The window is [buy day, sell day]. The left edge jumps to a new day whenever that day's price is lower than the current buy price, and the right edge moves forward every step." },
      { q: "What if you could make unlimited transactions?", a: "Sum every positive day-to-day difference: profit = Σ max(0, prices[i] − prices[i−1]). Greedy, O(n)." },
      { q: "What if you could make at most two transactions?", a: "Dynamic programming with four states (after first buy, first sell, second buy, second sell), updated per day in O(n) time and O(1) space." },
    ],
  },
  {
    kind: "function",
    id: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    pattern: "sliding-window",
    difficulty: "medium",
    leetcode: lc("longest-substring-without-repeating-characters"),
    description: "Given a string `s`, return the length of the longest substring (contiguous) that contains no repeated characters.",
    constraints: ["0 ≤ s.length ≤ 5·10^4", "Letters, digits, symbols and spaces"],
    signature: "function lengthOfLongestSubstring(s: string): number",
    tests: [
      { args: ["abcabcbb"], expected: 3, example: true, explanation: "\"abc\"." },
      { args: ["bbbbb"], expected: 1, example: true },
      { args: ["pwwkew"], expected: 3, example: true, explanation: "\"wke\" — \"pwke\" isn't contiguous." },
      { args: [""], expected: 0 },
      { args: ["abba"], expected: 2 },
      { args: [" "], expected: 1 },
      { args: ["dvdf"], expected: 3 },
      { args: [randomString(50000, "abcdefghijklmnopqrstuvwxyz0123456789", 5)] },
    ],
    hints: [
      "Keep a window [left, right] with no repeats. Extend right one character at a time.",
      "Store each character's last index. When you see a repeat inside the window, jump left past its previous position.",
    ],
    approach: "Expand the window to the right; remember each character's last index. On a repeat inside the window, move the left edge just past the previous occurrence.",
    solution: `function lengthOfLongestSubstring(s: string): number {
  const lastIndex = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const prev = lastIndex.get(s[right]);
    if (prev !== undefined && prev >= left) left = prev + 1;
    lastIndex.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(min(n, alphabet))" },
    interview: [
      { q: "Why do you check `prev >= left`? What breaks without it?", a: "The previous occurrence may be outside the current window. Without the check, left could jump backwards — e.g. \"abba\": at the last 'a', its previous index 0 is left of the window, and moving left to 1 would wrongly include both b's." },
      { q: "What's the complexity of the Set-based version that shrinks one step at a time?", a: "Still O(n): each character is added once and removed at most once, so the two pointers move at most 2n steps total." },
      { q: "How does space depend on the input?", a: "The map holds at most one entry per distinct character, so O(min(n, k)) for alphabet size k — effectively O(1) for ASCII." },
    ],
  },
  {
    kind: "function",
    id: "longest-repeating-character-replacement",
    title: "Longest Repeating Character Replacement",
    pattern: "sliding-window",
    difficulty: "medium",
    leetcode: lc("longest-repeating-character-replacement"),
    description:
      "Given a string `s` of uppercase letters and an integer `k`, you may change any character to any other uppercase letter, at most `k` times in total.\n\nReturn the length of the longest substring of one repeated letter you can get.",
    constraints: ["1 ≤ s.length ≤ 10^5", "0 ≤ k ≤ s.length"],
    signature: "function characterReplacement(s: string, k: number): number",
    tests: [
      { args: ["ABAB", 2], expected: 4, example: true, explanation: "Replace both A's (or both B's)." },
      { args: ["AABABBA", 1], expected: 4, example: true },
      { args: ["A", 0], expected: 1 },
      { args: ["ABCDE", 1], expected: 2 },
      { args: ["AAAA", 0], expected: 4 },
      { args: [randomString(100000, "ABCD", 9), 50] },
    ],
    hints: [
      "A window is fixable if (window length − count of its most frequent letter) ≤ k.",
      "Grow the window; when it stops being fixable, slide the left edge forward by one. The window never needs to shrink further than that.",
    ],
    approach: "Sliding window with letter counts and the highest count seen. If the window needs more than k replacements, move the left edge forward by one.",
    solution: `function characterReplacement(s: string, k: number): number {
  const counts = new Array(26).fill(0);
  let left = 0;
  let maxCount = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s.charCodeAt(right) - 65;
    counts[c]++;
    maxCount = Math.max(maxCount, counts[c]);
    while (right - left + 1 - maxCount > k) {
      counts[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(1) — 26 counters" },
    interview: [
      { q: "You never decrease maxCount when the window shrinks. Why is the answer still correct?", a: "The answer can only improve when a window has a higher max count than before. A stale (too high) maxCount only stops the window from shrinking more than necessary; the window size never grows past a valid size achieved earlier, so the recorded best is always achievable." },
      { q: "What's the condition for a window to be valid, in words?", a: "Everything except the most common letter has to be replaced, so the number of non-majority letters (length − maxCount) must be at most k." },
      { q: "What's a slower but obviously correct alternative?", a: "For each of the 26 letters, run a sliding window allowing at most k non-target letters. O(26·n), easy to reason about." },
    ],
  },
  {
    kind: "function",
    id: "minimum-window-substring",
    title: "Minimum Window Substring",
    pattern: "sliding-window",
    difficulty: "hard",
    leetcode: lc("minimum-window-substring"),
    description:
      "Given strings `s` and `t`, return the shortest substring of `s` that contains every character of `t` (including duplicates). If there's no such substring, return `\"\"`. The answer is unique when it exists.",
    constraints: ["1 ≤ s.length, t.length ≤ 10^5", "Upper- and lowercase English letters"],
    signature: "function minWindow(s: string, t: string): string",
    tests: [
      { args: ["ADOBECODEBANC", "ABC"], expected: "BANC", example: true },
      { args: ["a", "a"], expected: "a", example: true },
      { args: ["a", "aa"], expected: "", example: true, explanation: "t needs two a's but s has one." },
      { args: ["ab", "b"], expected: "b" },
      { args: ["aaflslflsldkalskaaa", "aaa"], expected: "aaa" },
      { args: [randomString(100000, "abcdefghij", 21) + "XYZ", "XYZ"] },
    ],
    hints: [
      "Count what you need from t. Expand right until the window has everything; then shrink from the left while it still does.",
      "Track how many distinct characters are fully satisfied, so checking \"window is valid\" is O(1).",
    ],
    approach: "Count the needed characters. Expand right, tracking how many required characters reach their needed count. While all are met, record the window and shrink from the left.",
    solution: `function minWindow(s: string, t: string): string {
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  const have = new Map<string, number>();
  let satisfied = 0;
  let bestStart = 0;
  let bestLen = Infinity;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (!need.has(c)) continue;
    have.set(c, (have.get(c) ?? 0) + 1);
    if (have.get(c) === need.get(c)) satisfied++;
    while (satisfied === need.size) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const d = s[left++];
      if (need.has(d)) {
        if (have.get(d) === need.get(d)) satisfied--;
        have.set(d, have.get(d)! - 1);
      }
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestStart, bestStart + bestLen);
}`,
    complexity: { time: "O(|s| + |t|)", space: "O(alphabet)" },
    interview: [
      { q: "Why is this O(|s| + |t|) despite the nested while loop?", a: "Each index of s enters the window once (right pointer) and leaves at most once (left pointer), so the total pointer movement is at most 2|s|. Counting t is O(|t|)." },
      { q: "How do you check whether the window is valid in O(1)?", a: "Keep a `satisfied` counter of distinct characters whose window count reached the needed count. It changes only when a count crosses that threshold, and the window is valid when it equals the number of distinct needed characters." },
      { q: "How could you speed it up when s has many characters that aren't in t?", a: "Pre-filter s into a list of (index, char) for chars in t and run the window over that list. Same big-O, but much less work when t's characters are rare." },
    ],
  },
];
