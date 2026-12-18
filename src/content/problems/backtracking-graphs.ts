import type { Problem } from "@/lib/types";
import { lc, randomInts } from "../helpers";

const gridFrom = (rows: number, cols: number, seed: number) => {
  const bits = randomInts(rows * cols, 0, 2, seed);
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (bits[r * cols + c] === 0 ? "1" : "0")));
};

const heights = (rows: number, cols: number, seed: number) => {
  const v = randomInts(rows * cols, 0, 50, seed);
  return Array.from({ length: rows }, (_, r) => v.slice(r * cols, (r + 1) * cols));
};

export const backtrackingAndGraphs: Problem[] = [
  {
    kind: "function",
    id: "subsets",
    title: "Subsets",
    pattern: "backtracking",
    difficulty: "medium",
    leetcode: lc("subsets"),
    description: "Given an array `nums` of **distinct** integers, return all possible subsets (the power set), without duplicates, in any order.",
    constraints: ["1 ≤ nums.length ≤ 10", "All values are distinct"],
    signature: "function subsets(nums: number[]): number[][]",
    compare: "nested",
    tests: [
      { args: [[1, 2, 3]], expected: [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]], example: true },
      { args: [[0]], expected: [[], [0]], example: true },
      { args: [[5, -1]], expected: [[], [5], [-1], [5, -1]] },
      { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]] },
    ],
    hints: [
      "For each element, there are two choices: include it or not.",
      "Backtrack: at index i, recurse once with nums[i] added to the current subset and once without it. Record the subset when i reaches the end.",
    ],
    approach: "Backtracking: for each index, branch on including or excluding that element, and record a copy of the current subset at the end of each branch.",
    solution: `function subsets(nums: number[]): number[][] {
  const result: number[][] = [];
  const current: number[] = [];
  const backtrack = (i: number) => {
    if (i === nums.length) {
      result.push([...current]);
      return;
    }
    current.push(nums[i]);
    backtrack(i + 1);
    current.pop();
    backtrack(i + 1);
  };
  backtrack(0);
  return result;
}`,
    complexity: { time: "O(n · 2^n)", space: "O(n) recursion, plus the output" },
    interview: [
      { q: "Why do you push a copy ([...current]) instead of current?", a: "current is one array that keeps being mutated. Pushing the reference would leave every entry in result pointing to the same (finally empty) array." },
      { q: "Describe the bitmask approach.", a: "Each number from 0 to 2^n − 1 is a subset: bit i set means include nums[i]. Loop over masks and build each subset. Same O(n · 2^n), no recursion." },
      { q: "How do you change it if nums can contain duplicates?", a: "Sort first. In the \"exclude\" branch, skip ahead past all copies of nums[i]; equivalently, in loop-style backtracking skip nums[j] when j > start and nums[j] == nums[j − 1]." },
    ],
  },
  {
    kind: "function",
    id: "combination-sum",
    title: "Combination Sum",
    pattern: "backtracking",
    difficulty: "medium",
    leetcode: lc("combination-sum"),
    description:
      "Given an array of **distinct** positive integers `candidates` and a `target`, return all unique combinations of candidates that sum to `target`. Each candidate may be used any number of times. Two combinations are the same if they use the same numbers with the same counts. Return them in any order.",
    constraints: ["1 ≤ candidates.length ≤ 30", "2 ≤ candidates[i] ≤ 40", "1 ≤ target ≤ 40"],
    signature: "function combinationSum(candidates: number[], target: number): number[][]",
    compare: "nested",
    tests: [
      { args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]], example: true },
      { args: [[2, 3, 5], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]], example: true },
      { args: [[2], 1], expected: [], example: true },
      { args: [[7, 3, 2], 18] },
      { args: [[2, 3, 4, 5, 6, 7, 8, 9, 10], 30] },
    ],
    hints: [
      "To avoid producing [2,3] and [3,2] separately, only ever pick candidates at or after the current index.",
      "Recurse with the same index (you may reuse it) and a reduced remaining target. Stop when remaining hits 0 (record) or goes negative.",
    ],
    approach: "Backtracking over candidates from a start index; reuse is allowed by recursing with the same index. Sorting lets you stop early once a candidate exceeds the remaining target.",
    solution: `function combinationSum(candidates: number[], target: number): number[][] {
  const nums = [...candidates].sort((a, b) => a - b);
  const result: number[][] = [];
  const current: number[] = [];
  const backtrack = (start: number, remaining: number) => {
    if (remaining === 0) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < nums.length && nums[i] <= remaining; i++) {
      current.push(nums[i]);
      backtrack(i, remaining - nums[i]);
      current.pop();
    }
  };
  backtrack(0, target);
  return result;
}`,
    complexity: { time: "Exponential — roughly O(N^(T/M)) for N candidates, target T, smallest candidate M", space: "O(T/M) recursion depth" },
    interview: [
      { q: "How does the start index prevent duplicate combinations?", a: "It forces combinations to be built in non-decreasing index order, so each multiset of numbers is generated exactly once." },
      { q: "Why does sorting help?", a: "Once nums[i] > remaining, every later candidate is too big as well, so the loop can stop — this prunes a lot of the search tree." },
      { q: "What if each candidate could be used only once and there were duplicates (Combination Sum II)?", a: "Recurse with i + 1 instead of i, and skip nums[i] if i > start and nums[i] == nums[i − 1] to avoid duplicate combinations." },
      { q: "What if you only needed the number of combinations?", a: "That's the unbounded knapsack / coin change II DP: dp[0] = 1, for each coin, for s from coin to target: dp[s] += dp[s − coin]. O(N·T)." },
    ],
  },
  {
    kind: "function",
    id: "word-search",
    title: "Word Search",
    pattern: "backtracking",
    difficulty: "medium",
    leetcode: lc("word-search"),
    description:
      "Given an `m × n` grid of letters `board` and a string `word`, return `true` if `word` can be spelled by moving between horizontally or vertically adjacent cells. A cell can be used at most once per word.",
    constraints: ["1 ≤ m, n ≤ 6", "1 ≤ word.length ≤ 15", "Upper- and lowercase English letters"],
    signature: "function exist(board: string[][], word: string): boolean",
    tests: [
      { args: [[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"], expected: true, example: true },
      { args: [[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE"], expected: true, example: true },
      { args: [[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"], expected: false, example: true, explanation: "Would need to reuse the B." },
      { args: [[["a"]], "a"], expected: true },
      { args: [[["a", "b"], ["c", "d"]], "abdc"], expected: true },
      { args: [[["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"]], "AAAAAAAAAB"] },
    ],
    hints: [
      "Start a DFS from every cell matching word[0].",
      "Mark a cell as visited (e.g. overwrite it with '#') before exploring neighbours, and restore it afterwards — that's the backtracking step.",
    ],
    approach: "DFS from each cell; temporarily mark the cell as used, explore the four neighbours for the next letter, then restore it.",
    solution: `function exist(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const dfs = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = "#";
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = saved;
    return found;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}`,
    complexity: { time: "O(m·n·3^L) — after the first step, each cell has at most 3 unvisited neighbours", space: "O(L) recursion" },
    interview: [
      { q: "Why is the branching factor 3 and not 4?", a: "You never step back into the cell you came from (it's marked as used), so after the first letter each step has at most 3 new directions." },
      { q: "What pruning can make this much faster in practice?", a: "Check that the board has enough of each letter before searching. And if the last letter of the word is rarer on the board than the first, search for the reversed word — fewer starting points." },
      { q: "Is it OK to mutate the board? What's the alternative?", a: "It's a common trick since it's restored before returning, but it's side-effectful (and not thread-safe). The alternative is a separate visited boolean grid, at O(m·n) extra space." },
    ],
  },
  {
    kind: "function",
    id: "number-of-islands",
    title: "Number of Islands",
    pattern: "graphs",
    difficulty: "medium",
    leetcode: lc("number-of-islands"),
    description:
      "Given an `m × n` grid of `\"1\"` (land) and `\"0\"` (water), return the number of islands. An island is a group of land cells connected horizontally or vertically. Everything outside the grid is water.",
    constraints: ["1 ≤ m, n ≤ 300"],
    signature: "function numIslands(grid: string[][]): number",
    tests: [
      {
        args: [[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]],
        expected: 1,
        example: true,
      },
      {
        args: [[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]],
        expected: 3,
        example: true,
      },
      { args: [[["0"]]], expected: 0 },
      { args: [[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]], expected: 5, explanation: "Diagonal cells aren't connected." },
      { args: [gridFrom(300, 300, 99)] },
      { args: [Array.from({ length: 300 }, () => new Array(300).fill("1"))] },
    ],
    hints: [
      "Each time you find an unvisited land cell, that's a new island. Then \"sink\" the whole island so you don't count it again.",
      "Use BFS or DFS from that cell to mark all connected land as visited.",
    ],
    approach: "Scan the grid; on each land cell, count an island and flood-fill (iterative DFS with a stack) to turn its connected land into water.",
    solution: `function numIslands(grid: string[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "1") continue;
      count++;
      grid[r][c] = "0";
      const stack: number[][] = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop()!;
        const neighbours = [[cr + 1, cc], [cr - 1, cc], [cr, cc + 1], [cr, cc - 1]];
        for (const [nr, nc] of neighbours) {
          if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === "1") {
            grid[nr][nc] = "0";
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
  return count;
}`,
    complexity: { time: "O(m·n)", space: "O(m·n) worst case for the stack" },
    interview: [
      { q: "Why might recursive DFS fail on large inputs here?", a: "A 300×300 grid that's all land creates a 90,000-deep recursion, which can overflow the call stack. An explicit stack or a BFS queue avoids that (one of the tests is exactly that grid)." },
      { q: "Why mark cells as visited when pushing, rather than when popping?", a: "Marking on push guarantees each cell is added to the stack at most once. Marking on pop allows the same cell to be pushed several times by different neighbours, wasting time and memory." },
      { q: "How would Union-Find solve it, and when is it the better choice?", a: "Union each land cell with its land neighbours and count distinct roots. It shines for the dynamic version (Number of Islands II), where land is added cell by cell and you need the count after each addition — near O(1) amortized per operation." },
    ],
  },
  {
    kind: "function",
    id: "pacific-atlantic-water-flow",
    title: "Pacific Atlantic Water Flow",
    pattern: "graphs",
    difficulty: "medium",
    leetcode: lc("pacific-atlantic-water-flow"),
    description:
      "An `m × n` island has heights `heights[r][c]`. The Pacific Ocean touches the top and left edges; the Atlantic touches the bottom and right edges. Rain water flows from a cell to a neighbour (up/down/left/right) whose height is **less than or equal** to its own, and from edge cells into the adjacent ocean.\n\nReturn the coordinates `[r, c]` of every cell from which water can reach **both** oceans, in any order.",
    constraints: ["1 ≤ m, n ≤ 200", "0 ≤ heights[r][c] ≤ 10^5"],
    signature: "function pacificAtlantic(heights: number[][]): number[][]",
    compare: "unordered",
    tests: [
      {
        args: [[[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]],
        expected: [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]],
        example: true,
      },
      { args: [[[1]]], expected: [[0, 0]], example: true },
      { args: [[[1, 1], [1, 1]]], expected: [[0, 0], [0, 1], [1, 0], [1, 1]] },
      { args: [[[3, 3, 3], [3, 1, 3], [0, 2, 4]]] },
      { args: [heights(200, 200, 5)] },
    ],
    hints: [
      "Searching from every cell toward the oceans repeats lots of work. Reverse the direction.",
      "From each ocean's border, flood \"uphill\" (to neighbours with height ≥ current). The answer is the cells reached from both oceans.",
    ],
    approach: "Two reverse flood-fills: from the Pacific border and from the Atlantic border, moving to neighbours that are at least as high. Return cells reached by both.",
    solution: `function pacificAtlantic(heights: number[][]): number[][] {
  const rows = heights.length;
  const cols = heights[0].length;
  const flood = (starts: number[][]) => {
    const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));
    const stack = starts.filter(([r, c]) => {
      if (seen[r][c]) return false;
      seen[r][c] = true;
      return true;
    });
    while (stack.length) {
      const [r, c] = stack.pop()!;
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || seen[nr][nc]) continue;
        if (heights[nr][nc] < heights[r][c]) continue;
        seen[nr][nc] = true;
        stack.push([nr, nc]);
      }
    }
    return seen;
  };
  const pacificStarts: number[][] = [];
  const atlanticStarts: number[][] = [];
  for (let r = 0; r < rows; r++) {
    pacificStarts.push([r, 0]);
    atlanticStarts.push([r, cols - 1]);
  }
  for (let c = 0; c < cols; c++) {
    pacificStarts.push([0, c]);
    atlanticStarts.push([rows - 1, c]);
  }
  const pacific = flood(pacificStarts);
  const atlantic = flood(atlanticStarts);
  const result: number[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pacific[r][c] && atlantic[r][c]) result.push([r, c]);
    }
  }
  return result;
}`,
    complexity: { time: "O(m·n)", space: "O(m·n)" },
    interview: [
      { q: "Why search from the oceans instead of from each cell?", a: "Searching from every cell is O((m·n)²) in the worst case because searches overlap. Two floods from the borders visit each cell at most twice in total: O(m·n)." },
      { q: "Why is the condition reversed (≥) in the flood?", a: "Water flows downhill from a cell to a lower-or-equal neighbour. Walking backwards from the ocean, you can only go to cells at least as high as the current one." },
      { q: "What's the general lesson?", a: "When many sources share a few targets, search backwards from the targets (multi-source BFS/DFS). Same idea as \"rotting oranges\" or distances from all gates." },
    ],
  },
  {
    kind: "function",
    id: "course-schedule",
    title: "Course Schedule",
    pattern: "graphs",
    difficulty: "medium",
    leetcode: lc("course-schedule"),
    description:
      "There are `numCourses` courses labelled 0 to numCourses − 1. Each pair `[a, b]` in `prerequisites` means you must take course b before course a.\n\nReturn `true` if it's possible to finish all courses.",
    constraints: ["1 ≤ numCourses ≤ 2000", "0 ≤ prerequisites.length ≤ 5000", "All pairs are distinct"],
    signature: "function canFinish(numCourses: number, prerequisites: number[][]): boolean",
    tests: [
      { args: [2, [[1, 0]]], expected: true, example: true },
      { args: [2, [[1, 0], [0, 1]]], expected: false, example: true, explanation: "Each course requires the other." },
      { args: [3, []], expected: true },
      { args: [4, [[1, 0], [2, 1], [3, 2], [1, 3]]], expected: false },
      { args: [5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]]], expected: true },
      { args: [2000, Array.from({ length: 1999 }, (_, i) => [i + 1, i])] },
    ],
    hints: [
      "Model courses as a directed graph. When is it impossible to finish?",
      "It's impossible exactly when there's a cycle. Kahn's algorithm: repeatedly take courses with no remaining prerequisites; if you can't take them all, there's a cycle.",
    ],
    approach: "Kahn's topological sort: count incoming edges, start from courses with none, and \"take\" courses by decrementing their dependents' counts. All courses taken ⇔ no cycle.",
    solution: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  const unlocks: number[][] = Array.from({ length: numCourses }, () => []);
  const remaining = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    unlocks[pre].push(course);
    remaining[course]++;
  }
  const ready: number[] = [];
  for (let i = 0; i < numCourses; i++) if (remaining[i] === 0) ready.push(i);
  let taken = 0;
  while (ready.length) {
    const course = ready.pop()!;
    taken++;
    for (const next of unlocks[course]) {
      if (--remaining[next] === 0) ready.push(next);
    }
  }
  return taken === numCourses;
}`,
    complexity: { time: "O(V + E)", space: "O(V + E)" },
    interview: [
      { q: "How would you detect the cycle with DFS instead?", a: "Three colours: unvisited, visiting (on the current DFS path), done. Reaching a \"visiting\" node means a back edge, i.e. a cycle. O(V + E)." },
      { q: "How would you return an actual order to take the courses (Course Schedule II)?", a: "Record the order in which Kahn's algorithm takes courses. If it includes all courses, that's a valid order; otherwise return an empty array. With DFS, it's the reverse post-order." },
      { q: "Where does topological sorting come up in real systems?", a: "Build systems and package managers (dependency order), task schedulers, spreadsheet recalculation, and database migrations." },
    ],
  },
];
