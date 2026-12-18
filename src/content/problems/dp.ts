import type { Problem } from "@/lib/types";
import { lc, randomInts } from "../helpers";

export const dynamicProgramming: Problem[] = [
  {
    kind: "function",
    id: "climbing-stairs",
    title: "Climbing Stairs",
    pattern: "dp-1d",
    difficulty: "easy",
    leetcode: lc("climbing-stairs"),
    description: "You're climbing a staircase with `n` steps. Each move climbs 1 or 2 steps. In how many distinct ways can you reach the top?",
    constraints: ["1 ≤ n ≤ 45"],
    signature: "function climbStairs(n: number): number",
    tests: [
      { args: [2], expected: 2, example: true, explanation: "1+1 or 2." },
      { args: [3], expected: 3, example: true, explanation: "1+1+1, 1+2, 2+1." },
      { args: [1], expected: 1 },
      { args: [5], expected: 8 },
      { args: [45], expected: 1836311903, explanation: "Plain recursion without memoization times out here." },
    ],
    hints: [
      "To stand on step n, your last move came from step n − 1 or n − 2.",
      "ways(n) = ways(n − 1) + ways(n − 2). You only need the previous two values.",
    ],
    approach: "ways(n) = ways(n−1) + ways(n−2) — a Fibonacci sequence. Iterate keeping only the last two values.",
    solution: `function climbStairs(n: number): number {
  let prev = 1;
  let curr = 1;
  for (let i = 2; i <= n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "What's the complexity of the naive recursive solution, and why?", a: "O(2^n) (more precisely ~O(1.618^n)): each call branches into two, and the same subproblems are recomputed again and again. Memoization brings it to O(n)." },
      { q: "Explain top-down vs. bottom-up DP using this problem.", a: "Top-down: the recursive definition plus a memo cache — natural to write, uses the call stack. Bottom-up: fill a table from the base cases upward — no recursion, and often lets you shrink space (here to two variables)." },
      { q: "What if you could climb 1, 2 or 3 steps — or any steps from a given set?", a: "ways(n) = Σ ways(n − s) over allowed step sizes s, with ways(0) = 1. O(n·|steps|) time, O(max step) space with a rolling window." },
    ],
  },
  {
    kind: "function",
    id: "house-robber",
    title: "House Robber",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("house-robber"),
    description: "`nums[i]` is the money in house i along a street. You can't rob two **adjacent** houses. Return the maximum amount you can rob.",
    constraints: ["1 ≤ nums.length ≤ 100", "0 ≤ nums[i] ≤ 400"],
    signature: "function rob(nums: number[]): number",
    tests: [
      { args: [[1, 2, 3, 1]], expected: 4, example: true, explanation: "Houses 0 and 2: 1 + 3." },
      { args: [[2, 7, 9, 3, 1]], expected: 12, example: true, explanation: "Houses 0, 2, 4: 2 + 9 + 1." },
      { args: [[2, 1, 1, 2]], expected: 4 },
      { args: [[5]], expected: 5 },
      { args: [randomInts(100, 0, 400, 17)] },
    ],
    hints: [
      "At each house, either you rob it (and add the best up to two houses back) or you skip it (and keep the best up to the previous house).",
      "best(i) = max(best(i − 1), best(i − 2) + nums[i]). Two variables are enough.",
    ],
    approach: "best(i) = max(skip: best(i−1), rob: best(i−2) + nums[i]), keeping two rolling variables.",
    solution: `function rob(nums: number[]): number {
  let twoBack = 0;
  let oneBack = 0;
  for (const money of nums) {
    const best = Math.max(oneBack, twoBack + money);
    twoBack = oneBack;
    oneBack = best;
  }
  return oneBack;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Why doesn't a greedy choice (e.g. take all even or all odd indices) work?", a: "Counterexample: [2, 1, 1, 2] — evens give 3, odds give 3, but houses 0 and 3 give 4. Optimal choices can skip two houses in a row." },
      { q: "How would you also return which houses to rob?", a: "Keep the full dp array, then walk backwards: if dp[i] == dp[i − 1], house i was skipped; otherwise it was robbed and you jump to i − 2." },
      { q: "What if the houses were arranged in a circle?", a: "The first and last houses become adjacent. Solve twice — excluding the first house, and excluding the last — and take the max (House Robber II)." },
    ],
  },
  {
    kind: "function",
    id: "house-robber-ii",
    title: "House Robber II",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("house-robber-ii"),
    description: "Same as House Robber, but the houses are arranged in a **circle**: the first and last houses are neighbours. Return the maximum you can rob without robbing two adjacent houses.",
    constraints: ["1 ≤ nums.length ≤ 100", "0 ≤ nums[i] ≤ 1000"],
    signature: "function rob(nums: number[]): number",
    tests: [
      { args: [[2, 3, 2]], expected: 3, example: true },
      { args: [[1, 2, 3, 1]], expected: 4, example: true },
      { args: [[1, 2, 3]], expected: 3, example: true },
      { args: [[1]], expected: 1 },
      { args: [[200, 3, 140, 20, 10]], expected: 340 },
      { args: [randomInts(100, 0, 1000, 19)] },
    ],
    hints: [
      "You can never rob both the first and the last house. So at least one of them is excluded.",
      "Run the linear House Robber on nums[0..n−2] and on nums[1..n−1], and take the larger result. Watch out for n = 1.",
    ],
    approach: "Since the first and last houses can't both be robbed, take the best of the linear solution without the last house and without the first house.",
    solution: `function rob(nums: number[]): number {
  if (nums.length === 1) return nums[0];
  const linear = (from: number, to: number) => {
    let twoBack = 0;
    let oneBack = 0;
    for (let i = from; i <= to; i++) {
      const best = Math.max(oneBack, twoBack + nums[i]);
      twoBack = oneBack;
      oneBack = best;
    }
    return oneBack;
  };
  return Math.max(linear(0, nums.length - 2), linear(1, nums.length - 1));
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Why is splitting into two linear problems correct?", a: "Any valid robbery excludes the first house or the last house (or both). Each case is exactly a linear street, so the optimum is the better of the two." },
      { q: "Why is n = 1 a special case?", a: "Both ranges would be empty (giving 0), but with one house you can rob it — the house isn't adjacent to itself." },
      { q: "What if the houses formed a binary tree (House Robber III)?", a: "DFS returning a pair (best if this node is robbed, best if not): robbed = val + notRobbed(left) + notRobbed(right); notRobbed = max(left pair) + max(right pair). O(n)." },
    ],
  },
  {
    kind: "function",
    id: "coin-change",
    title: "Coin Change",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("coin-change"),
    description: "Given coin denominations `coins` (unlimited supply of each) and an `amount`, return the fewest coins that add up to `amount`, or `-1` if it can't be made.",
    constraints: ["1 ≤ coins.length ≤ 12", "1 ≤ coins[i] ≤ 2^31 − 1", "0 ≤ amount ≤ 10^4"],
    signature: "function coinChange(coins: number[], amount: number): number",
    tests: [
      { args: [[1, 2, 5], 11], expected: 3, example: true, explanation: "5 + 5 + 1." },
      { args: [[2], 3], expected: -1, example: true },
      { args: [[1], 0], expected: 0, example: true },
      { args: [[186, 419, 83, 408], 6249], expected: 20 },
      { args: [[1, 3, 4], 6], expected: 2, explanation: "Greedy picks 4+1+1; the best is 3+3." },
      { args: [[3, 7, 405, 436], 8839] },
    ],
    hints: [
      "Greedy (always take the biggest coin) fails — see the [1, 3, 4] test.",
      "Let dp[a] = fewest coins for amount a. dp[a] = 1 + min(dp[a − c]) over coins c ≤ a. Fill from 0 upward.",
    ],
    approach: "Bottom-up DP over amounts: dp[0] = 0 and dp[a] = min over coins of dp[a − coin] + 1. Unreachable amounts stay at infinity.",
    solution: `function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    complexity: { time: "O(amount × coins)", space: "O(amount)" },
    interview: [
      { q: "When does greedy work for coin change?", a: "For \"canonical\" systems like most real currencies (1, 5, 10, 25), but not in general — e.g. coins [1, 3, 4] and amount 6: greedy uses 4+1+1, optimal is 3+3." },
      { q: "How is this related to shortest paths?", a: "Amounts are nodes and each coin is an edge of weight 1 from a to a + c. The answer is the shortest path from 0 to amount, so BFS also works, stopping at the first level that reaches the amount." },
      { q: "How would you count the number of ways instead (Coin Change II)?", a: "dp[0] = 1; loop over coins on the outside and amounts on the inside: dp[a] += dp[a − c]. The coin-outer loop counts combinations rather than ordered sequences." },
    ],
  },
  {
    kind: "function",
    id: "word-break",
    title: "Word Break",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("word-break"),
    description: "Given a string `s` and a list of words `wordDict`, return `true` if `s` can be split into a sequence of one or more dictionary words. Words may be reused.",
    constraints: ["1 ≤ s.length ≤ 300", "1 ≤ wordDict.length ≤ 1000", "1 ≤ wordDict[i].length ≤ 20", "All dictionary words are unique"],
    signature: "function wordBreak(s: string, wordDict: string[]): boolean",
    tests: [
      { args: ["leetcode", ["leet", "code"]], expected: true, example: true },
      { args: ["applepenapple", ["apple", "pen"]], expected: true, example: true },
      { args: ["catsandog", ["cats", "dog", "sand", "and", "cat"]], expected: false, example: true },
      { args: ["a", ["b"]], expected: false },
      { args: ["a".repeat(150) + "b", ["a", "aa", "aaa", "aaaa", "aaaaa", "aaaaaa"]], expected: false, explanation: "Exponential without memoization." },
      { args: ["catsanddogsandcats", ["cats", "dog", "dogs", "sand", "and", "cat"]] },
    ],
    hints: [
      "Let ok[i] mean \"the first i characters can be segmented\". ok[0] is true.",
      "ok[i] is true if some ok[j] is true and s.slice(j, i) is a dictionary word. Use a Set for word lookups.",
    ],
    approach: "DP over prefixes: ok[i] is true if there's a j < i with ok[j] true and s[j..i) in the dictionary. Only try lengths up to the longest word.",
    solution: `function wordBreak(s: string, wordDict: string[]): boolean {
  const words = new Set(wordDict);
  const maxLen = Math.max(...wordDict.map((w) => w.length));
  const ok = new Array(s.length + 1).fill(false);
  ok[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let j = Math.max(0, i - maxLen); j < i; j++) {
      if (ok[j] && words.has(s.slice(j, i))) {
        ok[i] = true;
        break;
      }
    }
  }
  return ok[s.length];
}`,
    complexity: { time: "O(n · L²) with L = longest word (slicing costs O(L))", space: "O(n)" },
    interview: [
      { q: "Why does plain recursion blow up, and how does memoization fix it?", a: "The same suffix can be reached via many different splits (e.g. \"aaaa…\" with words a, aa, aaa), so naive recursion is exponential. Memoizing the answer per start index makes each suffix solved once: O(n²) checks." },
      { q: "How would a trie help?", a: "From each reachable index, walk the trie along s and mark every position where a word ends. That avoids creating substrings and stops as soon as no word has the current prefix." },
      { q: "How would you return all possible sentences (Word Break II)?", a: "DFS with memoization returning the list of sentences for each suffix. The output itself can be exponential, so no algorithm avoids that in the worst case — but checking wordBreak first avoids wasted work." },
    ],
  },
  {
    kind: "function",
    id: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("longest-increasing-subsequence"),
    description: "Given an integer array `nums`, return the length of the longest **strictly increasing** subsequence (elements in order, not necessarily contiguous).",
    constraints: ["1 ≤ nums.length ≤ 2500", "-10^4 ≤ nums[i] ≤ 10^4"],
    signature: "function lengthOfLIS(nums: number[]): number",
    tests: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4, example: true, explanation: "e.g. [2, 3, 7, 101]." },
      { args: [[0, 1, 0, 3, 2, 3]], expected: 4, example: true },
      { args: [[7, 7, 7, 7, 7, 7, 7]], expected: 1, example: true },
      { args: [[4, 10, 4, 3, 8, 9]], expected: 3 },
      { args: [randomInts(2500, -10000, 10000, 23)] },
    ],
    hints: [
      "O(n²) DP: len[i] = 1 + max(len[j]) over j < i with nums[j] < nums[i].",
      "O(n log n): keep tails[k] = the smallest possible tail of an increasing subsequence of length k + 1. Binary search where each number goes.",
    ],
    approach: "Patience sorting: maintain `tails`, where tails[k] is the smallest tail of any increasing subsequence of length k + 1. Each number replaces the first tail ≥ it (binary search) or extends the list.",
    solution: `function lengthOfLIS(nums: number[]): number {
  const tails: number[] = [];
  for (const n of nums) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < n) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = n;
  }
  return tails.length;
}`,
    complexity: { time: "O(n log n)", space: "O(n)" },
    interview: [
      { q: "Is `tails` itself a valid increasing subsequence of nums?", a: "Not necessarily — it mixes elements from different subsequences. Only its length is meaningful. To reconstruct an actual LIS, store for each element the index of its predecessor when placed." },
      { q: "Why is it correct to overwrite a tail with a smaller value?", a: "A smaller tail for the same length is always at least as good: anything that could extend the old tail can extend the new one. It keeps more future options open." },
      { q: "How would you handle non-decreasing (allowing equal) subsequences?", a: "Search for the first tail strictly greater than n (upper bound) instead of ≥ n (lower bound)." },
    ],
  },
  {
    kind: "function",
    id: "maximum-product-subarray",
    title: "Maximum Product Subarray",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("maximum-product-subarray"),
    description: "Given an integer array `nums`, return the largest product of any non-empty **contiguous** subarray.",
    constraints: ["1 ≤ nums.length ≤ 2·10^4", "-10 ≤ nums[i] ≤ 10", "The answer fits in a 32-bit integer"],
    signature: "function maxProduct(nums: number[]): number",
    tests: [
      { args: [[2, 3, -2, 4]], expected: 6, example: true, explanation: "[2, 3]." },
      { args: [[-2, 0, -1]], expected: 0, example: true },
      { args: [[-2, 3, -4]], expected: 24 },
      { args: [[-2]], expected: -2 },
      { args: [[0, 2]], expected: 2 },
      { args: [[2, -5, -2, -4, 3]], expected: 24 },
    ],
    hints: [
      "Unlike sums, a very negative product can become the largest after multiplying by another negative number.",
      "Track both the maximum and the minimum product of subarrays ending at the current index.",
    ],
    approach: "Track the max and min products ending at each index. A new element either starts fresh or multiplies the previous max or min (the min matters when the element is negative).",
    solution: `function maxProduct(nums: number[]): number {
  let best = nums[0];
  let hi = nums[0];
  let lo = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const n = nums[i];
    const candidates = [n, hi * n, lo * n];
    hi = Math.max(...candidates);
    lo = Math.min(...candidates);
    best = Math.max(best, hi);
  }
  return best;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Why do you need the minimum as well as the maximum?", a: "Multiplying by a negative flips signs: the most negative product so far becomes the largest positive one. E.g. [-2, 3, -4]: the min at index 1 is −6, and −6 × −4 = 24." },
      { q: "How are zeros handled?", a: "Including n itself as a candidate lets a subarray restart after a zero, since hi·0 and lo·0 are both 0." },
      { q: "Is there another way to think about it?", a: "Between zeros, the best product is either the whole segment (even number of negatives) or the segment minus a prefix or suffix up to the first/last negative. Computing prefix and suffix running products captures this — also O(n)." },
    ],
  },
  {
    kind: "function",
    id: "decode-ways",
    title: "Decode Ways",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("decode-ways"),
    description:
      "Letters are encoded as numbers: A → 1, B → 2, …, Z → 26. Given a string of digits `s`, return how many ways it can be decoded. Codes with a leading zero (like \"06\") are invalid.",
    constraints: ["1 ≤ s.length ≤ 100", "s contains only digits", "The answer fits in a 32-bit integer"],
    signature: "function numDecodings(s: string): number",
    tests: [
      { args: ["12"], expected: 2, example: true, explanation: "\"AB\" (1 2) or \"L\" (12)." },
      { args: ["226"], expected: 3, example: true, explanation: "2 2 6, 22 6, 2 26." },
      { args: ["06"], expected: 0, example: true },
      { args: ["10"], expected: 1 },
      { args: ["2101"], expected: 1 },
      { args: ["27"], expected: 1 },
      { args: ["1111111111111111111111111111111111111111"], explanation: "Exponential without memoization." },
    ],
    hints: [
      "Like climbing stairs: the last step decodes either one digit or two digits.",
      "ways(i) = (s[i−1] ≠ '0' ? ways(i−1) : 0) + (s[i−2..i) is between 10 and 26 ? ways(i−2) : 0).",
    ],
    approach: "DP over prefixes with two rolling values: add the previous count if the last digit is 1–9, and the count from two back if the last two digits form 10–26.",
    solution: `function numDecodings(s: string): number {
  let twoBack = 1;
  let oneBack = s[0] === "0" ? 0 : 1;
  for (let i = 2; i <= s.length; i++) {
    let ways = 0;
    if (s[i - 1] !== "0") ways += oneBack;
    const pair = Number(s.slice(i - 2, i));
    if (pair >= 10 && pair <= 26) ways += twoBack;
    twoBack = oneBack;
    oneBack = ways;
  }
  return oneBack;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Which inputs are tricky?", a: "Zeros. \"0\" alone can't be decoded, \"10\"/\"20\" force a two-digit decode, \"30\" or \"00\" make the whole string undecodable, and leading zeros (\"06\") are invalid." },
      { q: "Why check `pair >= 10` rather than just `pair <= 26`?", a: "A two-digit chunk starting with 0 (like \"06\" = 6) isn't a valid code. Requiring ≥ 10 rules out a leading zero." },
      { q: "How does this relate to Climbing Stairs?", a: "Same recurrence shape — each step consumes one or two units — but each transition is conditional on the digits forming a valid code." },
    ],
  },
  {
    kind: "function",
    id: "palindromic-substrings",
    title: "Palindromic Substrings",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("palindromic-substrings"),
    description: "Given a string `s`, return how many of its substrings are palindromes. Substrings at different positions count separately even if they're equal.",
    constraints: ["1 ≤ s.length ≤ 1000", "Lowercase English letters"],
    signature: "function countSubstrings(s: string): number",
    tests: [
      { args: ["abc"], expected: 3, example: true, explanation: "\"a\", \"b\", \"c\"." },
      { args: ["aaa"], expected: 6, example: true, explanation: "Three \"a\", two \"aa\", one \"aaa\"." },
      { args: ["a"], expected: 1 },
      { args: ["abba"], expected: 6 },
      { args: ["a".repeat(1000)] },
    ],
    hints: [
      "Every palindrome has a center: a character (odd length) or a gap between two characters (even length).",
      "For each of the 2n − 1 centers, expand outward while both ends match, counting each step.",
    ],
    approach: "Expand around each of the 2n − 1 centers, counting a palindrome for every successful expansion.",
    solution: `function countSubstrings(s: string): number {
  let count = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let left = center >> 1;
    let right = left + (center % 2);
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      count++;
      left--;
      right++;
    }
  }
  return count;
}`,
    complexity: { time: "O(n²)", space: "O(1)" },
    interview: [
      { q: "Compare expand-around-center with a DP table.", a: "DP: isPal[i][j] = s[i] == s[j] && isPal[i+1][j−1]. Both are O(n²) time, but DP uses O(n²) memory while expanding uses O(1)." },
      { q: "Is there a linear-time algorithm?", a: "Manacher's algorithm finds the palindrome radius at every center in O(n) by reusing information from mirrored centers. Rarely expected in interviews, but good to mention." },
      { q: "How would you adapt this to return the longest palindromic substring?", a: "Same expansion; instead of counting, track the start and length of the longest window found." },
    ],
  },
  {
    kind: "function",
    id: "longest-palindromic-substring",
    title: "Longest Palindromic Substring",
    pattern: "dp-1d",
    difficulty: "medium",
    leetcode: lc("longest-palindromic-substring"),
    description: "Given a string `s`, return its longest substring that is a palindrome. (All test cases here have a unique answer.)",
    constraints: ["1 ≤ s.length ≤ 1000", "Letters and digits"],
    signature: "function longestPalindrome(s: string): string",
    tests: [
      { args: ["cbbd"], expected: "bb", example: true },
      { args: ["forgeeksskeegfor"], expected: "geeksskeeg", example: true },
      { args: ["a"], expected: "a" },
      { args: ["abacdfgdcaba"], expected: "aba" },
      { args: ["xabcbay"], expected: "abcba" },
      { args: ["q" + "ab".repeat(400) + "z"] },
    ],
    hints: [
      "Every palindrome mirrors around its center — one character or between two characters.",
      "Expand around each center and remember the longest window.",
    ],
    approach: "Expand around all 2n − 1 centers, keeping the longest palindrome window found.",
    solution: `function longestPalindrome(s: string): string {
  let bestStart = 0;
  let bestLen = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let left = center >> 1;
    let right = left + (center % 2);
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    const len = right - left - 1;
    if (len > bestLen) {
      bestLen = len;
      bestStart = left + 1;
    }
  }
  return s.slice(bestStart, bestStart + bestLen);
}`,
    complexity: { time: "O(n²)", space: "O(1)" },
    interview: [
      { q: "Why must you check both odd and even centers?", a: "Odd palindromes (\"aba\") center on a character; even ones (\"abba\") center between two characters. Checking only characters misses every even-length palindrome." },
      { q: "Why isn't \"reverse the string and find the longest common substring\" correct on its own?", a: "It can match a substring with its mirrored copy elsewhere: \"abacdfgdcaba\" gives \"abacd\" in common with its reverse, but that's not a palindrome. You'd need to also check that the indices line up." },
      { q: "What's the brute force complexity?", a: "O(n³): O(n²) substrings, each checked in O(n)." },
    ],
  },
  {
    kind: "function",
    id: "unique-paths",
    title: "Unique Paths",
    pattern: "dp-2d",
    difficulty: "medium",
    leetcode: lc("unique-paths"),
    description: "A robot starts at the top-left of an `m × n` grid and can only move **right** or **down**. How many distinct paths reach the bottom-right corner?",
    constraints: ["1 ≤ m, n ≤ 100", "The answer is ≤ 2·10^9"],
    signature: "function uniquePaths(m: number, n: number): number",
    tests: [
      { args: [3, 7], expected: 28, example: true },
      { args: [3, 2], expected: 3, example: true, explanation: "Right→Down→Down, Down→Right→Down, Down→Down→Right." },
      { args: [1, 1], expected: 1 },
      { args: [23, 12], expected: 193536720 },
      { args: [10, 10] },
    ],
    hints: [
      "The number of ways to reach a cell = ways to reach the cell above + ways to reach the cell to its left.",
      "You only need one row of the table at a time: row[c] += row[c − 1].",
    ],
    approach: "DP on the grid with a single rolling row: each cell's count is the sum of the cell above (old row value) and the cell to its left.",
    solution: `function uniquePaths(m: number, n: number): number {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) row[c] += row[c - 1];
  }
  return row[n - 1];
}`,
    complexity: { time: "O(m·n)", space: "O(n)" },
    interview: [
      { q: "Is there a closed-form answer?", a: "Yes: every path is m − 1 downs and n − 1 rights in some order, so the answer is C(m + n − 2, m − 1). Compute it with a running product to avoid overflow — O(min(m, n))." },
      { q: "How does the one-row optimization work?", a: "Before updating, row[c] still holds the value from the row above; row[c − 1] already holds the current row's left neighbour. So row[c] += row[c − 1] is exactly above + left." },
      { q: "What if some cells are blocked (Unique Paths II)?", a: "Same DP, but set a blocked cell's count to 0. Take care with the first row and column — once blocked, everything after it in that row/column is unreachable." },
    ],
  },
  {
    kind: "function",
    id: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    pattern: "dp-2d",
    difficulty: "medium",
    leetcode: lc("longest-common-subsequence"),
    description: "Given strings `text1` and `text2`, return the length of their longest common subsequence: the longest sequence of characters that appears in both, in order, but not necessarily contiguously.",
    constraints: ["1 ≤ text1.length, text2.length ≤ 1000", "Lowercase English letters"],
    signature: "function longestCommonSubsequence(text1: string, text2: string): number",
    tests: [
      { args: ["abcde", "ace"], expected: 3, example: true, explanation: "\"ace\"." },
      { args: ["abc", "abc"], expected: 3, example: true },
      { args: ["abc", "def"], expected: 0, example: true },
      { args: ["bsbininm", "jmjkbkjkv"], expected: 1 },
      { args: ["abcba", "abcbcba"], expected: 5 },
      { args: ["xyzzyabcab".repeat(100), "abcabzyxzy".repeat(100)] },
    ],
    hints: [
      "Let dp[i][j] = LCS of the first i characters of text1 and the first j of text2.",
      "If the characters match, dp[i][j] = dp[i−1][j−1] + 1; otherwise max(dp[i−1][j], dp[i][j−1]).",
    ],
    approach: "Classic 2-D DP over prefixes, stored as two rolling rows.",
    solution: `function longestCommonSubsequence(text1: string, text2: string): number {
  let prev = new Array(text2.length + 1).fill(0);
  for (let i = 1; i <= text1.length; i++) {
    const curr = new Array(text2.length + 1).fill(0);
    for (let j = 1; j <= text2.length; j++) {
      curr[j] = text1[i - 1] === text2[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], curr[j - 1]);
    }
    prev = curr;
  }
  return prev[text2.length];
}`,
    complexity: { time: "O(m·n)", space: "O(min(m, n)) with rolling rows over the shorter string" },
    interview: [
      { q: "Explain the recurrence in words.", a: "If the last characters match, they can end the common subsequence: take the LCS of both prefixes without them, plus one. If not, at least one of them isn't used, so take the better of dropping either." },
      { q: "How do you reconstruct the actual subsequence?", a: "Keep the full table and walk back from dp[m][n]: on a match, take the character and go diagonally; otherwise move toward the larger of the top and left cells." },
      { q: "Where is LCS used in practice?", a: "Diff tools (git diff, line-based diffs), DNA sequence alignment, and as the basis for edit distance variants." },
    ],
  },
];
