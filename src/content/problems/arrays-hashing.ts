import type { Problem } from "@/lib/types";
import { lc, randomInts, range } from "../helpers";

const twoSumBig = range(0, 5000).map((x) => x * 4);
twoSumBig.splice(1234, 0, 1);
twoSumBig.push(2);

export const arraysHashing: Problem[] = [
  {
    kind: "function",
    id: "contains-duplicate",
    title: "Contains Duplicate",
    pattern: "arrays-hashing",
    difficulty: "easy",
    leetcode: lc("contains-duplicate"),
    description: "Given an integer array `nums`, return `true` if any value appears **at least twice**, and `false` if every element is distinct.",
    constraints: ["1 ≤ nums.length ≤ 10^5", "-10^9 ≤ nums[i] ≤ 10^9"],
    signature: "function containsDuplicate(nums: number[]): boolean",
    tests: [
      { args: [[1, 2, 3, 1]], expected: true, example: true, explanation: "1 appears at index 0 and 3." },
      { args: [[1, 2, 3, 4]], expected: false, example: true },
      { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
      { args: [[7]], expected: false },
      { args: [[-1, 0, 1, -1]] },
      { args: [range(0, 100000)] },
    ],
    hints: [
      "The brute force compares every pair. What data structure answers \"have I seen this before?\" in O(1)?",
      "Add each number to a Set; if it's already there, you've found a duplicate.",
    ],
    approach: "Walk the array once and keep a Set of values seen so far. The first value already in the set is a duplicate.",
    solution: `function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}`,
    complexity: { time: "O(n)", space: "O(n)" },
    interview: [
      { q: "What are the time and space complexity of your solution?", a: "O(n) time — one pass with O(1) average set operations — and O(n) space for the set in the worst case (all distinct)." },
      { q: "Can you solve it with O(1) extra space? What's the trade-off?", a: "Sort the array and compare neighbours: O(n log n) time, O(1) extra space if sorting in place. The trade-off is slower time and mutating the input — ask the interviewer whether modifying `nums` is allowed." },
      { q: "What if the values were guaranteed to be in a small range, like 0–1000?", a: "Use a boolean array (or bitset) indexed by value instead of a hash set: still O(n) time, but O(range) memory with no hashing overhead." },
    ],
  },
  {
    kind: "function",
    id: "valid-anagram",
    title: "Valid Anagram",
    pattern: "arrays-hashing",
    difficulty: "easy",
    leetcode: lc("valid-anagram"),
    description: "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s` — the same letters with the same counts, possibly in a different order.",
    constraints: ["1 ≤ s.length, t.length ≤ 5·10^4", "s and t contain lowercase English letters"],
    signature: "function isAnagram(s: string, t: string): boolean",
    tests: [
      { args: ["anagram", "nagaram"], expected: true, example: true },
      { args: ["rat", "car"], expected: false, example: true },
      { args: ["a", "ab"], expected: false },
      { args: ["aacc", "ccac"], expected: false },
      { args: ["listen", "silent"] },
      { args: ["ab", "ba"] },
    ],
    hints: [
      "If the lengths differ, the answer is immediately false.",
      "Count letters in `s`, then subtract the counts for `t`. Every count must end at zero.",
    ],
    approach: "Count each letter of `s` in a 26-slot array, decrement for each letter of `t`, and check every slot is back to zero.",
    solution: `function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const counts = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    counts[s.charCodeAt(i) - 97]++;
    counts[t.charCodeAt(i) - 97]--;
  }
  return counts.every((c) => c === 0);
}`,
    complexity: { time: "O(n)", space: "O(1) — 26 counters" },
    interview: [
      { q: "Why is the space O(1) and not O(n)?", a: "The counter array has a fixed 26 slots regardless of input size. Space depends on the alphabet size, not on n." },
      { q: "How would you change it if the input could contain any Unicode characters?", a: "Use a Map from character to count instead of a fixed array, and iterate by code point (e.g. `for...of`) so surrogate pairs aren't split. Space becomes O(k) for k distinct characters." },
      { q: "What about sorting both strings and comparing?", a: "Works and is simple, but it's O(n log n) time and needs O(n) space for the sorted copies — strictly worse than counting." },
    ],
  },
  {
    kind: "function",
    id: "two-sum",
    title: "Two Sum",
    pattern: "arrays-hashing",
    difficulty: "easy",
    leetcode: lc("two-sum"),
    description:
      "Given an array of integers `nums` and an integer `target`, return the **indices** of the two numbers that add up to `target`.\n\nExactly one valid pair exists, and you can't use the same element twice. Return the two indices in any order.",
    constraints: ["2 ≤ nums.length ≤ 10^4", "-10^9 ≤ nums[i], target ≤ 10^9", "Exactly one answer exists"],
    signature: "function twoSum(nums: number[], target: number): number[]",
    compare: "unordered",
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], example: true, explanation: "nums[0] + nums[1] = 2 + 7 = 9." },
      { args: [[3, 2, 4], 6], expected: [1, 2], example: true },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { args: [twoSumBig, 3] },
    ],
    hints: [
      "For each number x, the number you need is `target - x`. How can you check if you've already seen it in O(1)?",
      "Store value → index in a Map as you go. Look up the complement *before* inserting the current number.",
    ],
    approach: "One pass with a Map from value to index. For each number, if its complement is already in the map, return both indices; otherwise record the number.",
    solution: `function twoSum(nums: number[], target: number): number[] {
  const indexOf = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = indexOf.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    indexOf.set(nums[i], i);
  }
  return [];
}`,
    complexity: { time: "O(n)", space: "O(n)" },
    interview: [
      { q: "Why do you check for the complement before adding the current number to the map?", a: "So an element can't pair with itself — e.g. nums = [3], target = 6 would otherwise wrongly match index 0 with itself. Checking first also handles duplicates like [3, 3] correctly." },
      { q: "If the array were sorted, could you do better on space?", a: "Yes: two pointers at both ends. If the sum is too small move the left pointer right, if too large move the right pointer left. O(n) time, O(1) space. (Sorting an unsorted array first costs O(n log n) and loses the original indices unless you sort index pairs.)" },
      { q: "How would you return all pairs that sum to target, without duplicates?", a: "Sort, then two pointers; after finding a pair, skip over equal values on both sides before continuing. Or with a hash map, count occurrences and emit each value pair once." },
    ],
  },
  {
    kind: "function",
    id: "group-anagrams",
    title: "Group Anagrams",
    pattern: "arrays-hashing",
    difficulty: "medium",
    leetcode: lc("group-anagrams"),
    description: "Given an array of strings `strs`, group the words that are anagrams of each other. Return the groups in any order; the words inside a group can be in any order too.",
    constraints: ["1 ≤ strs.length ≤ 10^4", "0 ≤ strs[i].length ≤ 100", "Lowercase English letters"],
    signature: "function groupAnagrams(strs: string[]): string[][]",
    compare: "nested",
    tests: [
      { args: [["eat", "tea", "tan", "ate", "nat", "bat"]], expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]], example: true },
      { args: [[""]], expected: [[""]], example: true },
      { args: [["a"]], expected: [["a"]] },
      { args: [["abc", "bca", "cab", "xyz", "zyx", "q"]] },
      { args: [["", "b", ""]] },
    ],
    hints: [
      "Two words are anagrams exactly when they share some canonical \"signature\". What could it be?",
      "Use the sorted word (or a 26-letter count string) as a Map key, and collect words under it.",
    ],
    approach: "Build a key for each word from its letter counts, and group words with the same key in a Map.",
    solution: `function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of strs) {
    const counts = new Array(26).fill(0);
    for (let i = 0; i < word.length; i++) counts[word.charCodeAt(i) - 97]++;
    const key = counts.join(",");
    const group = groups.get(key);
    if (group) group.push(word);
    else groups.set(key, [word]);
  }
  return [...groups.values()];
}`,
    complexity: { time: "O(n·k) with count keys (n words, length k)", space: "O(n·k)" },
    interview: [
      { q: "Compare using the sorted word as a key versus a letter-count key.", a: "Sorting each word costs O(k log k), giving O(n·k log k) total. A count key is built in O(k) (plus a constant 26), giving O(n·k). Sorted keys are simpler to write and often fine for short words." },
      { q: "Why do you join the counts into a string instead of using the array as the Map key?", a: "JavaScript Maps compare object keys by reference, so two equal arrays would be different keys. A string (or other primitive) compares by value. In Java you'd hit a similar issue — arrays don't override equals/hashCode, but a String or List does." },
      { q: "Why separate the counts with a delimiter?", a: "Without one, counts like [1, 11] and [11, 1] could produce the same string \"111\". A delimiter keeps the encoding unambiguous." },
    ],
  },
  {
    kind: "function",
    id: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    pattern: "arrays-hashing",
    difficulty: "medium",
    leetcode: lc("top-k-frequent-elements"),
    description: "Given an integer array `nums` and an integer `k`, return the `k` most frequent elements, in any order. The answer is guaranteed to be unique.",
    constraints: ["1 ≤ nums.length ≤ 10^5", "1 ≤ k ≤ number of distinct elements", "Better than O(n log n) is the goal"],
    signature: "function topKFrequent(nums: number[], k: number): number[]",
    compare: "unordered",
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2], example: true },
      { args: [[1], 1], expected: [1], example: true },
      { args: [[4, 4, -1, -1, -1, 2], 2], expected: [-1, 4] },
      { args: [[5, 3, 5, 3, 5, 7, 7, 7, 7], 2], expected: [7, 5] },
      { args: [[...range(0, 1000), ...range(0, 3).flatMap((x) => Array(5).fill(x))], 3] },
    ],
    hints: [
      "First count each number's frequency with a Map.",
      "A frequency can't exceed n. Put each number into a bucket indexed by its frequency, then read buckets from high to low.",
    ],
    approach: "Count frequencies, then bucket numbers by frequency (bucket i holds numbers seen i times). Walk buckets from the highest until k numbers are collected.",
    solution: `function topKFrequent(nums: number[], k: number): number[] {
  const freq = new Map<number, number>();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, f] of freq) buckets[f].push(n);
  const result: number[] = [];
  for (let f = buckets.length - 1; f >= 0 && result.length < k; f--) {
    for (const n of buckets[f]) {
      result.push(n);
      if (result.length === k) break;
    }
  }
  return result;
}`,
    complexity: { time: "O(n)", space: "O(n)" },
    interview: [
      { q: "What's the heap-based approach and its complexity?", a: "Count frequencies, then keep a min-heap of size k keyed by frequency; push each element and pop when size exceeds k. O(n log k) time, O(n + k) space. Good when k is much smaller than n." },
      { q: "Why does bucket sort give O(n) here?", a: "Frequencies are bounded by n, so there are at most n + 1 buckets. Filling them and scanning them are both linear." },
      { q: "What if the data came as a huge stream you can't store?", a: "Exact answers need the counts. For approximate top-k with bounded memory, use algorithms like Misra–Gries / Space-Saving or a Count-Min Sketch plus a heap." },
    ],
  },
  {
    kind: "function",
    id: "product-of-array-except-self",
    title: "Product of Array Except Self",
    pattern: "arrays-hashing",
    difficulty: "medium",
    leetcode: lc("product-of-array-except-self"),
    description:
      "Given an integer array `nums`, return an array `answer` where `answer[i]` is the product of every element of `nums` except `nums[i]`.\n\nSolve it in O(n) time **without using division**.",
    constraints: ["2 ≤ nums.length ≤ 10^5", "-30 ≤ nums[i] ≤ 30", "All products fit in a 32-bit integer"],
    signature: "function productExceptSelf(nums: number[]): number[]",
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6], example: true },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0], example: true },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[5, 0, 2, 1]] },
    ],
    hints: [
      "answer[i] = (product of everything left of i) × (product of everything right of i).",
      "Fill the output with prefix products in one pass, then multiply in suffix products in a second pass going backwards.",
    ],
    approach: "First pass stores the product of all elements to the left of each index; second pass walks backwards with a running product of elements to the right and multiplies it in.",
    solution: `function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const answer = new Array(n).fill(1);
  for (let i = 1; i < n; i++) answer[i] = answer[i - 1] * nums[i - 1];
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    answer[i] *= right;
    right *= nums[i];
  }
  return answer;
}`,
    complexity: { time: "O(n)", space: "O(1) extra (the output array doesn't count)" },
    interview: [
      { q: "Why is division a problem, even if it were allowed?", a: "Zeros. With one zero, every position except the zero's gets 0 and you'd divide by zero for the zero's own slot; with two or more zeros, everything is 0. You'd need special-case counting of zeros." },
      { q: "Can you explain why your extra space is O(1)?", a: "The prefix products are stored directly in the output array, and the suffix product is a single running variable. By convention the output array doesn't count as extra space." },
      { q: "What could go wrong with overflow in a language like Java?", a: "Products can exceed 32-bit int range in general. The problem guarantees they fit, but in production you'd use long or BigInteger, or check bounds." },
    ],
  },
  {
    kind: "function",
    id: "longest-consecutive-sequence",
    title: "Longest Consecutive Sequence",
    pattern: "arrays-hashing",
    difficulty: "medium",
    leetcode: lc("longest-consecutive-sequence"),
    description: "Given an unsorted array of integers `nums`, return the length of the longest run of consecutive integers (like 4, 5, 6, 7) that can be formed from its values. Must run in O(n) time.",
    constraints: ["0 ≤ nums.length ≤ 10^5", "-10^9 ≤ nums[i] ≤ 10^9"],
    signature: "function longestConsecutive(nums: number[]): number",
    tests: [
      { args: [[100, 4, 200, 1, 3, 2]], expected: 4, example: true, explanation: "The run is 1, 2, 3, 4." },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9, example: true },
      { args: [[]], expected: 0 },
      { args: [[1, 2, 0, 1]], expected: 3 },
      { args: [[9, 1, -3, 2, 4, 8, 3, -1, 6, -2, -4, 7]] },
      { args: [randomInts(100000, -1000000, 1000000, 42)] },
    ],
    hints: [
      "Sorting works but is O(n log n). Put everything in a Set for O(1) lookups.",
      "Only start counting from a number x when x − 1 is NOT in the set — that's the start of a run.",
    ],
    approach: "Put all numbers in a Set. For each number that starts a run (its predecessor isn't in the set), count upward while the next number exists.",
    solution: `function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (set.has(n - 1)) continue;
    let length = 1;
    while (set.has(n + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(n)" },
    interview: [
      { q: "There's a while loop inside a for loop — why is this still O(n)?", a: "The inner loop only runs from the start of a run, and each number is visited by the inner loop at most once across all runs. Total work is O(n) amortized." },
      { q: "Why iterate over the set rather than the original array?", a: "If the array has many duplicates of a run's starting value, iterating the array would re-walk the same run each time, which can degrade to O(n²). The set has each value once." },
      { q: "What's the simpler O(n log n) solution, and when might you prefer it?", a: "Sort, then scan counting runs and skipping duplicates. It uses O(1) extra space with in-place sort and has better cache behaviour, which can be faster in practice for moderate n." },
    ],
  },
];
