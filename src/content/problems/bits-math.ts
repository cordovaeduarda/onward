import type { Problem } from "@/lib/types";
import { lc, range } from "../helpers";

const missingBig = range(0, 10001).filter((x) => x !== 4321).reverse();

export const bitsAndMath: Problem[] = [
  {
    kind: "function",
    id: "number-of-1-bits",
    title: "Number of 1 Bits",
    pattern: "bit-manipulation",
    difficulty: "easy",
    leetcode: lc("number-of-1-bits"),
    description: "Given a positive integer `n`, return how many 1 bits its binary representation has (its Hamming weight).",
    constraints: ["1 ≤ n ≤ 2^31 − 1"],
    signature: "function hammingWeight(n: number): number",
    tests: [
      { args: [11], expected: 3, example: true, explanation: "1011 in binary." },
      { args: [128], expected: 1, example: true },
      { args: [2147483645], expected: 30, example: true },
      { args: [1], expected: 1 },
      { args: [2147483647] },
    ],
    hints: ["Check the lowest bit with `n & 1`, then shift right.", "Faster trick: `n & (n - 1)` clears the lowest set bit. Count how many times you can do that."],
    approach: "Brian Kernighan's trick: n &= n − 1 removes the lowest set bit, so the loop runs once per 1 bit.",
    solution: `function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}`,
    complexity: { time: "O(number of set bits) ≤ O(32)", space: "O(1)" },
    interview: [
      { q: "Why does n & (n − 1) clear the lowest set bit?", a: "Subtracting 1 flips the lowest set bit to 0 and all the zeros below it to 1. ANDing with the original keeps the higher bits and zeroes out everything from that bit down." },
      { q: "In JavaScript, what's special about bitwise operators?", a: "They convert operands to 32-bit signed integers. Values ≥ 2^31 become negative, and `>>` keeps the sign while `>>>` shifts in zeros (and returns an unsigned result). In Java, ints are 32-bit and `>>>` is also the unsigned shift." },
      { q: "If this were called billions of times, how would you speed it up?", a: "Use a lookup table for 8 or 16 bits at a time, or the hardware popcount instruction (Integer.bitCount in Java compiles to it)." },
    ],
  },
  {
    kind: "function",
    id: "counting-bits",
    title: "Counting Bits",
    pattern: "bit-manipulation",
    difficulty: "easy",
    leetcode: lc("counting-bits"),
    description: "Given an integer `n`, return an array `ans` of length n + 1 where `ans[i]` is the number of 1 bits in i. Aim for O(n).",
    constraints: ["0 ≤ n ≤ 10^5"],
    signature: "function countBits(n: number): number[]",
    tests: [
      { args: [2], expected: [0, 1, 1], example: true },
      { args: [5], expected: [0, 1, 1, 2, 1, 2], example: true },
      { args: [0], expected: [0] },
      { args: [100000] },
    ],
    hints: ["i >> 1 is i without its lowest bit, and you've already computed it.", "ans[i] = ans[i >> 1] + (i & 1)."],
    approach: "DP on bits: the count for i equals the count for i >> 1 (already computed) plus i's lowest bit.",
    solution: `function countBits(n: number): number[] {
  const ans = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1);
  return ans;
}`,
    complexity: { time: "O(n)", space: "O(1) besides the output" },
    interview: [
      { q: "What's the simple solution and its complexity?", a: "Count bits of each number independently: O(n log n) (or O(32n)). The DP reuses smaller answers to get O(n)." },
      { q: "Give another valid recurrence.", a: "ans[i] = ans[i & (i − 1)] + 1, since i & (i − 1) is i with its lowest set bit removed — a smaller number already computed." },
      { q: "What's the pattern in the output?", a: "Each block [2^k, 2^(k+1)) equals the block [0, 2^k) plus one, because those numbers just add a leading 1 bit." },
    ],
  },
  {
    kind: "function",
    id: "missing-number",
    title: "Missing Number",
    pattern: "bit-manipulation",
    difficulty: "easy",
    leetcode: lc("missing-number"),
    description: "`nums` contains n distinct numbers taken from the range [0, n] — so exactly one number in that range is missing. Return it, using O(1) extra space.",
    constraints: ["1 ≤ n ≤ 10^4", "All numbers are distinct"],
    signature: "function missingNumber(nums: number[]): number",
    tests: [
      { args: [[3, 0, 1]], expected: 2, example: true },
      { args: [[0, 1]], expected: 2, example: true },
      { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8, example: true },
      { args: [[1]], expected: 0 },
      { args: [missingBig] },
    ],
    hints: ["XOR of a number with itself is 0, and XOR is order-independent.", "XOR all indices 0..n and all values together — everything cancels except the missing number."],
    approach: "XOR every index and every value plus n. Pairs cancel, leaving the missing number.",
    solution: `function missingNumber(nums: number[]): number {
  let x = nums.length;
  for (let i = 0; i < nums.length; i++) x ^= i ^ nums[i];
  return x;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "What's the sum-based alternative and its risk?", a: "Missing = n(n + 1)/2 − sum(nums). It's also O(n)/O(1), but in fixed-width languages the sum can overflow for large n; XOR never overflows." },
      { q: "What properties of XOR make this work?", a: "a ^ a = 0, a ^ 0 = a, and XOR is commutative and associative — so the order doesn't matter and every value that appears twice cancels out." },
      { q: "What if two numbers were missing?", a: "XOR everything to get a ^ b. Pick any set bit of that result; it splits the numbers into two groups that each contain one missing number. XOR within each group to recover a and b." },
    ],
  },
  {
    kind: "function",
    id: "reverse-bits",
    title: "Reverse Bits",
    pattern: "bit-manipulation",
    difficulty: "easy",
    leetcode: lc("reverse-bits"),
    description: "Given a 32-bit unsigned integer `n`, reverse its 32 bits and return the result as an unsigned integer (a non-negative number).",
    constraints: ["0 ≤ n < 2^32"],
    signature: "function reverseBits(n: number): number",
    tests: [
      { args: [43261596], expected: 964176192, example: true, explanation: "00000010100101000001111010011100 → 00111001011110000010100101000000." },
      { args: [4294967293], expected: 3221225471, example: true },
      { args: [0], expected: 0 },
      { args: [1], expected: 2147483648 },
      { args: [2147483648], expected: 1 },
    ],
    hints: ["Repeat 32 times: shift the result left, add n's lowest bit, shift n right.", "JavaScript bitwise results are signed 32-bit. Finish with `>>> 0` to make the result unsigned."],
    approach: "Pull bits off the low end of n and push them onto the low end of the result, 32 times; convert to unsigned at the end.",
    solution: `function reverseBits(n: number): number {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0;
}`,
    complexity: { time: "O(32) = O(1)", space: "O(1)" },
    interview: [
      { q: "Why `>>> 0` at the end in JavaScript?", a: "Bitwise operators produce signed 32-bit integers, so a result with the top bit set would be negative. `>>> 0` reinterprets it as unsigned." },
      { q: "How would you optimize for many calls?", a: "Precompute reversed values for all 256 bytes, then reverse each of the 4 bytes with the table and place them in swapped positions." },
      { q: "Is there a branch-free, loop-free way?", a: "Divide and conquer with masks: swap the 16-bit halves, then 8-bit groups, 4, 2 and 1 bits using masks like 0x55555555 — five steps." },
    ],
  },
  {
    kind: "function",
    id: "sum-of-two-integers",
    title: "Sum of Two Integers",
    pattern: "bit-manipulation",
    difficulty: "medium",
    leetcode: lc("sum-of-two-integers"),
    description: "Given integers `a` and `b`, return their sum **without using the `+` or `-` operators**. (The tests can't check which operators you used — that part is on your honour.)",
    constraints: ["-1000 ≤ a, b ≤ 1000"],
    signature: "function getSum(a: number, b: number): number",
    tests: [
      { args: [1, 2], expected: 3, example: true },
      { args: [2, 3], expected: 5, example: true },
      { args: [-1, 1], expected: 0 },
      { args: [-12, -8], expected: -20 },
      { args: [1000, -1000], expected: 0 },
      { args: [-1000, 7] },
    ],
    hints: ["XOR adds bits without carrying. AND finds where carries happen.", "Loop: carry = (a & b) << 1; a = a ^ b; b = carry — until there's no carry."],
    approach: "Simulate binary addition: XOR gives the sum without carries, AND shifted left gives the carries; repeat until no carries remain.",
    solution: `function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a = a ^ b;
    b = carry;
  }
  return a;
}`,
    complexity: { time: "O(32) = O(1)", space: "O(1)" },
    interview: [
      { q: "Why does the loop terminate for negative numbers?", a: "With 32-bit two's complement, each round shifts the carry left by one, so after at most 32 rounds it's shifted out and becomes 0. (In Python, with unbounded ints, you'd need to mask to 32 bits or it would loop forever.)" },
      { q: "How would you do subtraction?", a: "a − b = a + (~b + 1): negate b with two's complement, then add with the same routine." },
      { q: "Why is this relevant beyond trivia?", a: "It's exactly how a ripple-carry adder works in hardware: XOR for the sum bit and AND for the carry bit." },
    ],
  },
  {
    kind: "function",
    id: "rotate-image",
    title: "Rotate Image",
    pattern: "math-geometry",
    difficulty: "medium",
    leetcode: lc("rotate-image"),
    description: "Given an `n × n` matrix, rotate it 90° clockwise **in place** (don't allocate another matrix). The function returns nothing; the tests check `matrix` afterwards.",
    constraints: ["1 ≤ n ≤ 20", "-1000 ≤ matrix[i][j] ≤ 1000"],
    signature: "function rotate(matrix: number[][]): void",
    returns: { mutates: 0 },
    tests: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]], example: true },
      {
        args: [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]],
        expected: [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]],
        example: true,
      },
      { args: [[[1]]], expected: [[1]] },
      { args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]] },
      { args: [Array.from({ length: 20 }, (_, r) => range(r * 20, r * 20 + 20))] },
    ],
    hints: ["A clockwise rotation = transpose (swap across the main diagonal) + reverse each row.", "When transposing, only swap for j > i, or you'll swap every pair twice."],
    approach: "Transpose the matrix in place, then reverse each row.",
    solution: `function rotate(matrix: number[][]): void {
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const t = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = t;
    }
  }
  for (const row of matrix) row.reverse();
}`,
    complexity: { time: "O(n²)", space: "O(1)" },
    interview: [
      { q: "How would you rotate counter-clockwise?", a: "Transpose, then reverse each column (or reverse each row first, then transpose)." },
      { q: "Describe the layer-by-layer approach.", a: "Process concentric rings; for each position in a ring, rotate four cells at once (top ← left ← bottom ← right ← top) with one temp variable. Same O(n²)/O(1), one pass, but trickier index math." },
      { q: "Why is \"rotate(matrix): void\" an important detail?", a: "The caller expects the original object to change. Assigning a new matrix to the parameter (matrix = rotated) only rebinds the local variable and the caller sees no change — the same in Java and JavaScript, since references are passed by value." },
    ],
  },
  {
    kind: "function",
    id: "spiral-matrix",
    title: "Spiral Matrix",
    pattern: "math-geometry",
    difficulty: "medium",
    leetcode: lc("spiral-matrix"),
    description: "Given an `m × n` matrix, return all its elements in spiral order: along the top row, down the right column, back along the bottom row, up the left column, then inward.",
    constraints: ["1 ≤ m, n ≤ 10"],
    signature: "function spiralOrder(matrix: number[][]): number[]",
    tests: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5], example: true },
      { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7], example: true },
      { args: [[[1], [2], [3]]], expected: [1, 2, 3] },
      { args: [[[1, 2, 3]]], expected: [1, 2, 3] },
      { args: [[[1, 2], [3, 4], [5, 6], [7, 8]]] },
    ],
    hints: [
      "Keep four boundaries: top, bottom, left, right. After walking one side, move that boundary inward.",
      "Before walking the bottom row or left column, check the boundaries haven't crossed — that's where single-row/column bugs come from.",
    ],
    approach: "Walk the four sides of the current boundary box, shrinking it after each side, and guard the bottom/left walks for single rows or columns.",
    solution: `function spiralOrder(matrix: number[][]): number[] {
  const result: number[] = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) result.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) result.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) result.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) result.push(matrix[r][left]);
      left++;
    }
  }
  return result;
}`,
    complexity: { time: "O(m·n)", space: "O(1) besides the output" },
    interview: [
      { q: "What bug do the two `if` checks prevent?", a: "When the remaining area is a single row or column, walking back along the bottom or up the left side would revisit elements already output. The checks skip those walks once the boundaries cross." },
      { q: "What's an alternative approach?", a: "Simulate movement with a direction vector, turning right whenever the next cell is out of bounds or already visited. Simpler logic but needs an O(m·n) visited grid (or marking cells in the matrix)." },
      { q: "How would you generate a spiral matrix from 1 to n² (Spiral Matrix II)?", a: "Same boundary walk, but write an incrementing counter into the cells instead of reading them." },
    ],
  },
  {
    kind: "function",
    id: "set-matrix-zeroes",
    title: "Set Matrix Zeroes",
    pattern: "math-geometry",
    difficulty: "medium",
    leetcode: lc("set-matrix-zeroes"),
    description:
      "Given an `m × n` integer matrix, if a cell is 0, set its entire row and column to 0. Do it **in place**. The function returns nothing; the tests check `matrix` afterwards.\n\nFollow-up: can you use O(1) extra space?",
    constraints: ["1 ≤ m, n ≤ 200", "-2^31 ≤ matrix[i][j] ≤ 2^31 − 1"],
    signature: "function setZeroes(matrix: number[][]): void",
    returns: { mutates: 0 },
    tests: [
      { args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], expected: [[1, 0, 1], [0, 0, 0], [1, 0, 1]], example: true },
      { args: [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], expected: [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]], example: true },
      { args: [[[1]]], expected: [[1]] },
      { args: [[[1, 0]]], expected: [[0, 0]] },
      { args: [[[1, 2, 3, 4], [5, 0, 7, 8], [0, 10, 11, 12], [13, 14, 15, 0]]] },
    ],
    hints: [
      "Zeroing cells as you find zeros creates new zeros that spread wrongly. First record which rows and columns to clear.",
      "For O(1) space, use the first row and first column as the markers — with one extra flag for whether the first column itself must be cleared.",
    ],
    approach: "Use the first row and column as zero markers, plus a flag for the first column. Fill markers, clear inner cells from the markers, then clear the first row and column if needed.",
    solution: `function setZeroes(matrix: number[][]): void {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let firstColZero = false;
  for (let r = 0; r < rows; r++) {
    if (matrix[r][0] === 0) firstColZero = true;
    for (let c = 1; c < cols; c++) {
      if (matrix[r][c] === 0) {
        matrix[r][0] = 0;
        matrix[0][c] = 0;
      }
    }
  }
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = cols - 1; c >= 1; c--) {
      if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
    }
    if (firstColZero) matrix[r][0] = 0;
  }
}`,
    complexity: { time: "O(m·n)", space: "O(1)" },
    interview: [
      { q: "What's the simple O(m + n) space approach?", a: "Two boolean arrays: zeroRow[m] and zeroCol[n]. First pass marks them, second pass zeroes any cell whose row or column is marked." },
      { q: "Why the separate flag for the first column?", a: "matrix[0][0] can only mark one thing. It's used as the marker for row 0, so a separate variable records whether column 0 needs clearing." },
      { q: "Why does the second pass go from the bottom-right?", a: "The markers live in row 0 and column 0. Processing them last (bottom-up) ensures you don't overwrite a marker before it's been used to clear the cells that depend on it." },
    ],
  },
];
