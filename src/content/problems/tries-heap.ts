import type { Problem } from "@/lib/types";
import { lc, randomInts } from "../helpers";

const DESIGN_NOTE =
  "Tests call the methods in order: the first operation is the constructor, and each later one is a method call with the arguments in the matching position. Methods that return nothing show `null`.";

const medianOps = ["MedianFinder", ...randomInts(400, 0, 1, 77).map((b) => (b ? "addNum" : "findMedian"))];
medianOps[1] = "addNum";
const medianArgs = medianOps.map((op, i) => (op === "addNum" ? [randomInts(1, -100000, 100000, 1000 + i)[0]] : []));

export const triesAndHeap: Problem[] = [
  {
    kind: "design",
    id: "implement-trie-prefix-tree",
    title: "Implement Trie (Prefix Tree)",
    pattern: "tries",
    difficulty: "medium",
    leetcode: lc("implement-trie-prefix-tree"),
    description: `Implement a \`Trie\` class with:\n- \`insert(word)\` — adds a word\n- \`search(word)\` — \`true\` if that exact word was inserted\n- \`startsWith(prefix)\` — \`true\` if any inserted word starts with \`prefix\`\n\n${DESIGN_NOTE}`,
    constraints: ["1 ≤ word.length, prefix.length ≤ 2000", "Lowercase English letters", "At most 3·10^4 calls"],
    className: "Trie",
    starter: `class Trie {
  constructor() {

  }

  insert(word: string): void {

  }

  search(word: string): boolean {

  }

  startsWith(prefix: string): boolean {

  }
}
`,
    tests: [
      {
        ops: ["Trie", "insert", "search", "search", "startsWith", "insert", "search"],
        args: [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]],
        expected: [null, null, true, false, true, null, true],
        example: true,
      },
      {
        ops: ["Trie", "search", "startsWith", "insert", "startsWith", "search", "search"],
        args: [[], ["a"], ["a"], ["ab"], ["a"], ["a"], ["abc"]],
        expected: [null, false, false, null, true, false, false],
      },
      {
        ops: ["Trie", "insert", "insert", "insert", "search", "search", "startsWith", "startsWith", "search"],
        args: [[], ["car"], ["card"], ["care"], ["car"], ["ca"], ["card"], ["cart"], ["care"]],
      },
    ],
    hints: [
      "Each node holds its children (one per next letter) and a flag marking the end of a word.",
      "search and startsWith both walk the same path; they only differ in whether the final node must be a word end.",
    ],
    approach: "Each node has a map of children and an end-of-word flag. Insert creates missing nodes along the path; search and startsWith walk the path and check the flag (search) or just existence (startsWith).",
    solution: `class TrieNode {
  children = new Map<string, TrieNode>();
  isWord = false;
}

class Trie {
  private root = new TrieNode();

  insert(word: string): void {
    let node = this.root;
    for (const c of word) {
      if (!node.children.has(c)) node.children.set(c, new TrieNode());
      node = node.children.get(c)!;
    }
    node.isWord = true;
  }

  private walk(s: string): TrieNode | null {
    let node: TrieNode | undefined = this.root;
    for (const c of s) {
      node = node.children.get(c);
      if (!node) return null;
    }
    return node;
  }

  search(word: string): boolean {
    return this.walk(word)?.isWord ?? false;
  }

  startsWith(prefix: string): boolean {
    return this.walk(prefix) !== null;
  }
}`,
    complexity: { time: "O(L) per operation, L = word length", space: "O(total characters inserted)" },
    interview: [
      { q: "When is a trie better than a hash set of words?", a: "For prefix queries (autocomplete, \"any word starting with…\"), a trie answers in O(prefix length) while a set would need to scan all words. Tries also share storage between words with common prefixes." },
      { q: "Map vs. fixed array of 26 children — trade-offs?", a: "An array gives faster access and is simpler but wastes memory for sparse nodes (26 slots each). A Map uses memory proportional to actual children and supports any alphabet, with slightly slower access." },
      { q: "How would you add delete(word)?", a: "Walk to the word's end and clear isWord. Then, optionally, prune on the way back up: remove child nodes that have no children and aren't word ends. Recursion makes the pruning easy." },
    ],
  },
  {
    kind: "design",
    id: "design-add-and-search-words-data-structure",
    title: "Design Add and Search Words Data Structure",
    pattern: "tries",
    difficulty: "medium",
    leetcode: lc("design-add-and-search-words-data-structure"),
    description: `Implement a \`WordDictionary\` with:\n- \`addWord(word)\` — stores a word\n- \`search(word)\` — \`true\` if any stored word matches, where \`.\` in the query matches any single letter\n\n${DESIGN_NOTE}`,
    constraints: ["1 ≤ word.length ≤ 25", "Queries contain at most 2 dots", "At most 10^4 calls"],
    className: "WordDictionary",
    starter: `class WordDictionary {
  constructor() {

  }

  addWord(word: string): void {

  }

  search(word: string): boolean {

  }
}
`,
    tests: [
      {
        ops: ["WordDictionary", "addWord", "addWord", "addWord", "search", "search", "search", "search"],
        args: [[], ["bad"], ["dad"], ["mad"], ["pad"], ["bad"], [".ad"], ["b.."]],
        expected: [null, null, null, null, false, true, true, true],
        example: true,
      },
      {
        ops: ["WordDictionary", "addWord", "search", "search", "search", "search"],
        args: [[], ["a"], ["."], [".."], ["a"], ["b"]],
        expected: [null, null, true, false, true, false],
      },
      {
        ops: ["WordDictionary", "addWord", "addWord", "search", "search", "search", "search"],
        args: [[], ["at"], ["and"], ["a."], ["a.d"], [".t"], ["..."]],
      },
    ],
    hints: [
      "Store words in a trie. Normal letters follow one child.",
      "On a `.`, try every child recursively — return true if any branch matches the rest of the word.",
    ],
    approach: "A trie with a DFS search: letters follow the matching child, and a dot branches into every child.",
    solution: `class WordNode {
  children = new Map<string, WordNode>();
  isWord = false;
}

class WordDictionary {
  private root = new WordNode();

  addWord(word: string): void {
    let node = this.root;
    for (const c of word) {
      if (!node.children.has(c)) node.children.set(c, new WordNode());
      node = node.children.get(c)!;
    }
    node.isWord = true;
  }

  search(word: string): boolean {
    const dfs = (node: WordNode, i: number): boolean => {
      if (i === word.length) return node.isWord;
      const c = word[i];
      if (c === ".") {
        for (const child of node.children.values()) if (dfs(child, i + 1)) return true;
        return false;
      }
      const child = node.children.get(c);
      return child ? dfs(child, i + 1) : false;
    };
    return dfs(this.root, 0);
  }
}`,
    complexity: { time: "addWord O(L); search O(L) without dots, up to O(26^d · L) with d dots", space: "O(total characters)" },
    interview: [
      { q: "What's the worst-case cost of search with wildcards?", a: "Each dot can branch into up to 26 children, so with d dots it's O(26^d · L). The constraint of at most 2 dots keeps it bounded." },
      { q: "An alternative without a trie?", a: "Group words by length in a map and compare the query against each word of the same length, character by character. Simple, but O(number of words × L) per search." },
      { q: "How would you support '*' meaning any sequence of letters?", a: "At '*', the DFS either skips it (move to i + 1 at the same node) or consumes one letter (stay on '*', move to each child). Memoize on (node, i) to avoid exponential blow-up." },
    ],
  },
  {
    kind: "function",
    id: "kth-largest-element-in-an-array",
    title: "Kth Largest Element in an Array",
    pattern: "heap",
    difficulty: "medium",
    leetcode: lc("kth-largest-element-in-an-array"),
    description: "Given an integer array `nums` and an integer `k`, return the k-th largest element in sorted order (not the k-th distinct one). Try to do better than sorting.",
    constraints: ["1 ≤ k ≤ nums.length ≤ 10^5", "-10^4 ≤ nums[i] ≤ 10^4"],
    signature: "function findKthLargest(nums: number[], k: number): number",
    tests: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5, example: true },
      { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, example: true },
      { args: [[1], 1], expected: 1 },
      { args: [[2, 1], 2], expected: 1 },
      { args: [randomInts(100000, -10000, 10000, 13), 50000] },
      { args: [new Array(100000).fill(1), 777] },
    ],
    hints: [
      "Keep a min-heap of the k largest values seen so far. Its top is the answer.",
      "JavaScript has no built-in heap — write a small one (push with sift-up, pop with sift-down). Quickselect is another option.",
    ],
    approach: "A min-heap capped at size k: push each number and pop the smallest when the heap grows past k. The heap's root is the k-th largest.",
    solution: `function findKthLargest(nums: number[], k: number): number {
  const heap: number[] = [];
  const swap = (i: number, j: number) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };
  const push = (v: number) => {
    heap.push(v);
    let i = heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heap[parent] <= heap[i]) break;
      swap(i, parent);
      i = parent;
    }
  };
  const pop = () => {
    const last = heap.pop()!;
    if (heap.length === 0) return;
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let smallest = i;
      if (l < heap.length && heap[l] < heap[smallest]) smallest = l;
      if (r < heap.length && heap[r] < heap[smallest]) smallest = r;
      if (smallest === i) break;
      swap(i, smallest);
      i = smallest;
    }
  };
  for (const n of nums) {
    push(n);
    if (heap.length > k) pop();
  }
  return heap[0];
}`,
    complexity: { time: "O(n log k)", space: "O(k)" },
    interview: [
      { q: "Why a min-heap rather than a max-heap?", a: "A min-heap of size k keeps the k largest values seen, with the smallest of them on top — exactly the k-th largest. A max-heap of all n elements would work too (pop k times) but uses O(n) space and O(n + k log n) time." },
      { q: "Explain quickselect and its complexity.", a: "Partition around a pivot as in quicksort, then recurse only into the side that contains the target index. Average O(n), worst case O(n²) with bad pivots — mitigated by random pivots or median-of-medians (guaranteed O(n), larger constant). Use three-way partitioning when there are many duplicates." },
      { q: "When is the heap approach better than quickselect?", a: "When data arrives as a stream or doesn't fit in memory: the heap only needs O(k) memory and handles one element at a time. Quickselect needs all data in memory and mutates it." },
    ],
  },
  {
    kind: "design",
    id: "find-median-from-data-stream",
    title: "Find Median from Data Stream",
    pattern: "heap",
    difficulty: "hard",
    leetcode: lc("find-median-from-data-stream"),
    description: `Implement a \`MedianFinder\` class:\n- \`addNum(num)\` — adds an integer from the stream\n- \`findMedian()\` — returns the median of everything added so far (the mean of the two middle values if the count is even)\n\nAnswers within 10^-5 of the true median are accepted.\n\n${DESIGN_NOTE}`,
    constraints: ["-10^5 ≤ num ≤ 10^5", "findMedian is called only after at least one addNum", "At most 5·10^4 calls"],
    className: "MedianFinder",
    compare: "float",
    starter: `class MedianFinder {
  constructor() {

  }

  addNum(num: number): void {

  }

  findMedian(): number {

  }
}
`,
    tests: [
      {
        ops: ["MedianFinder", "addNum", "addNum", "findMedian", "addNum", "findMedian"],
        args: [[], [1], [2], [], [3], []],
        expected: [null, null, null, 1.5, null, 2],
        example: true,
      },
      {
        ops: ["MedianFinder", "addNum", "findMedian", "addNum", "findMedian", "addNum", "findMedian", "addNum", "findMedian"],
        args: [[], [-1], [], [-2], [], [-3], [], [-4], []],
        expected: [null, null, -1, null, -1.5, null, -2, null, -2.5],
      },
      { ops: medianOps, args: medianArgs },
    ],
    hints: [
      "Split the numbers into a lower half and an upper half. The median only depends on the largest of the lower half and the smallest of the upper half.",
      "Use a max-heap for the lower half and a min-heap for the upper half, keeping their sizes equal or the lower one bigger by one.",
    ],
    approach: "Two heaps: a max-heap for the smaller half and a min-heap for the larger half, rebalanced after each insert so their sizes differ by at most one.",
    solution: `class Heap {
  private items: number[] = [];
  constructor(private less: (a: number, b: number) => boolean) {}
  get size() { return this.items.length; }
  peek() { return this.items[0]; }
  push(v: number) {
    const a = this.items;
    a.push(v);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let best = i;
        if (l < a.length && this.less(a[l], a[best])) best = l;
        if (r < a.length && this.less(a[r], a[best])) best = r;
        if (best === i) break;
        [a[i], a[best]] = [a[best], a[i]];
        i = best;
      }
    }
    return top;
  }
}

class MedianFinder {
  private low = new Heap((a, b) => a > b);
  private high = new Heap((a, b) => a < b);

  addNum(num: number): void {
    this.low.push(num);
    this.high.push(this.low.pop());
    if (this.high.size > this.low.size) this.low.push(this.high.pop());
  }

  findMedian(): number {
    if (this.low.size > this.high.size) return this.low.peek();
    return (this.low.peek() + this.high.peek()) / 2;
  }
}`,
    complexity: { time: "addNum O(log n), findMedian O(1)", space: "O(n)" },
    interview: [
      { q: "Why does pushing into low, then moving low's max into high, keep the halves correct?", a: "It guarantees every element of low is ≤ every element of high: the new number is filtered through low's max before reaching high. Then a size check moves one element back if high got bigger." },
      { q: "Follow-up: all numbers are in the range 0–100. How would you optimize?", a: "Keep a count array of 101 buckets and the total count. findMedian walks the buckets to the middle position(s): O(100) = O(1) per query, O(1) per add." },
      { q: "Follow-up: 99% of numbers are in 0–100 but some are outside.", a: "Use the 101 buckets plus two counters (or small sorted structures) for values below 0 and above 100. The median almost always falls in the buckets; only consult the outliers if it doesn't." },
      { q: "How would you support a sliding-window median (only the last k numbers)?", a: "Two heaps with lazy deletion (a map of values to remove when they surface at the top), or a balanced BST / sorted multiset with order statistics. O(log k) per step." },
    ],
  },
];
