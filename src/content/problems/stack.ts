import type { Problem } from "@/lib/types";
import { lc } from "../helpers";

export const stack: Problem[] = [
  {
    kind: "function",
    id: "valid-parentheses",
    title: "Valid Parentheses",
    pattern: "stack",
    difficulty: "easy",
    leetcode: lc("valid-parentheses"),
    description:
      "Given a string `s` containing only `()[]{}`, return `true` if it's valid: every opening bracket is closed by the same type of bracket, and brackets close in the correct order.",
    constraints: ["1 ≤ s.length ≤ 10^4"],
    signature: "function isValid(s: string): boolean",
    tests: [
      { args: ["()"], expected: true, example: true },
      { args: ["()[]{}"], expected: true, example: true },
      { args: ["(]"], expected: false, example: true },
      { args: ["([])"], expected: true },
      { args: ["([)]"], expected: false },
      { args: ["("], expected: false },
      { args: ["]"], expected: false },
      { args: ["{[()()]}[]"] },
    ],
    hints: [
      "The most recently opened bracket must be the first to close. Which data structure is last-in, first-out?",
      "Push opening brackets. On a closing bracket, the top of the stack must be its partner. At the end the stack must be empty.",
    ],
    approach: "Push each opening bracket; on a closing bracket, pop and check it matches. Valid only if every pop matched and the stack ends empty.",
    solution: `function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  for (const c of s) {
    if (c in pairs) {
      if (stack.pop() !== pairs[c]) return false;
    } else {
      stack.push(c);
    }
  }
  return stack.length === 0;
}`,
    complexity: { time: "O(n)", space: "O(n)" },
    interview: [
      { q: "Which edge cases break naive solutions?", a: "A closing bracket with an empty stack (\"]\"), leftover openers at the end (\"((\"), and correct counts in the wrong order (\"([)]\") — counting alone can't catch that one." },
      { q: "If there were only one bracket type, could you use less memory?", a: "Yes — a single counter: +1 on open, −1 on close, fail if it goes negative, and require 0 at the end. O(1) space." },
      { q: "A quick early exit you could add?", a: "If the length is odd, it can't be valid. It doesn't change the worst case but is a cheap check." },
    ],
  },
  {
    kind: "design",
    id: "min-stack",
    title: "Min Stack",
    pattern: "stack",
    difficulty: "medium",
    leetcode: lc("min-stack"),
    description:
      "Design a stack that supports `push(val)`, `pop()`, `top()` and `getMin()` — where `getMin` returns the smallest element currently in the stack — all in **O(1)** time.\n\nTests call the methods in order: the first operation is the constructor, and each later one is a method call with the arguments in the matching position.",
    constraints: ["pop, top and getMin are only called on a non-empty stack", "At most 3·10^4 calls"],
    className: "MinStack",
    starter: `class MinStack {
  constructor() {

  }

  push(val: number): void {

  }

  pop(): void {

  }

  top(): number {

  }

  getMin(): number {

  }
}
`,
    tests: [
      {
        ops: ["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"],
        args: [[], [-2], [0], [-3], [], [], [], []],
        expected: [null, null, null, null, -3, null, 0, -2],
        example: true,
      },
      {
        ops: ["MinStack", "push", "push", "getMin", "pop", "getMin"],
        args: [[], [1], [1], [], [], []],
        expected: [null, null, null, 1, null, 1],
      },
      {
        ops: ["MinStack", "push", "push", "push", "getMin", "pop", "getMin", "pop", "getMin", "top"],
        args: [[], [5], [3], [7], [], [], [], [], [], []],
      },
    ],
    hints: [
      "A single \"current minimum\" variable breaks when you pop the minimum. What would you need to remember?",
      "Store, alongside each element, the minimum of the stack at the moment it was pushed.",
    ],
    approach: "Keep a second stack where each entry is the minimum so far. Push min(val, previous min) on push; pop both stacks together.",
    solution: `class MinStack {
  private values: number[] = [];
  private mins: number[] = [];

  push(val: number): void {
    this.values.push(val);
    const currentMin = this.mins.length ? this.mins[this.mins.length - 1] : val;
    this.mins.push(Math.min(val, currentMin));
  }

  pop(): void {
    this.values.pop();
    this.mins.pop();
  }

  top(): number {
    return this.values[this.values.length - 1];
  }

  getMin(): number {
    return this.mins[this.mins.length - 1];
  }
}`,
    complexity: { time: "O(1) per operation", space: "O(n)" },
    interview: [
      { q: "Why doesn't a single min variable work?", a: "When you pop the current minimum, you'd need the previous minimum — which you no longer have without rescanning the stack (O(n))." },
      { q: "Can you reduce the extra memory?", a: "Only push onto the min stack when val ≤ current min, and pop it when the popped value equals the current min. Same O(1) operations, less memory when minimums are rare. (Note the ≤ — needed to handle duplicate minimums.)" },
      { q: "How would you also support getMax?", a: "Same idea with a parallel max stack. More generally, any associative aggregate (min, max, gcd) can be tracked per level." },
    ],
  },
];
