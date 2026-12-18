import type { Problem } from "@/lib/types";
import { lc, range } from "../helpers";

/** Level-order array for a complete BST containing 1..n. */
function completeBst(n: number): number[] {
  const out: number[] = new Array(n);
  let next = 1;
  const fill = (i: number) => {
    if (i >= n) return;
    fill(2 * i + 1);
    out[i] = next++;
    fill(2 * i + 2);
  };
  fill(0);
  return out;
}

const NOTE = "Trees are shown in level order, with `null` for a missing child — e.g. `[1,null,2]` is a root 1 with only a right child 2.";

export const trees: Problem[] = [
  {
    kind: "function",
    id: "invert-binary-tree",
    title: "Invert Binary Tree",
    pattern: "trees",
    difficulty: "easy",
    leetcode: lc("invert-binary-tree"),
    description: `Given the \`root\` of a binary tree, mirror it (swap every node's left and right children) and return the root.\n\n${NOTE}`,
    constraints: ["0 ≤ number of nodes ≤ 100"],
    signature: "function invertTree(root: TreeNode | null): TreeNode | null",
    params: ["tree"],
    returns: "tree",
    tests: [
      { args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1], example: true },
      { args: [[2, 1, 3]], expected: [2, 3, 1], example: true },
      { args: [[]], expected: [], example: true },
      { args: [[1, 2]], expected: [1, null, 2] },
      { args: [[1, 2, 3, 4, null, null, 5]] },
    ],
    hints: ["Inverting a tree = swap the root's children, then invert each subtree.", "Base case: a null node inverts to null."],
    approach: "Recursively swap left and right at every node.",
    solution: `function invertTree(root: TreeNode | null): TreeNode | null {
  if (!root) return null;
  const left = invertTree(root.left);
  root.left = invertTree(root.right);
  root.right = left;
  return root;
}`,
    complexity: { time: "O(n)", space: "O(h) recursion, h = tree height" },
    interview: [
      { q: "What's the space complexity, and when is it worst?", a: "O(h) for the call stack. For a balanced tree that's O(log n); for a degenerate (linked-list-shaped) tree it's O(n)." },
      { q: "How would you do it iteratively?", a: "BFS with a queue (or DFS with a stack): pop a node, swap its children, push the non-null children. O(n) time, O(width) or O(h) space." },
      { q: "Does the traversal order matter here?", a: "No — pre-order, post-order or level-order all work, since each node's swap is independent. In-order is the trap: after swapping you'd recurse into the same subtree twice unless you're careful." },
    ],
  },
  {
    kind: "function",
    id: "maximum-depth-of-binary-tree",
    title: "Maximum Depth of Binary Tree",
    pattern: "trees",
    difficulty: "easy",
    leetcode: lc("maximum-depth-of-binary-tree"),
    description: `Given the \`root\` of a binary tree, return its maximum depth: the number of nodes on the longest path from the root down to a leaf.\n\n${NOTE}`,
    constraints: ["0 ≤ number of nodes ≤ 10^4"],
    signature: "function maxDepth(root: TreeNode | null): number",
    params: ["tree"],
    tests: [
      { args: [[3, 9, 20, null, null, 15, 7]], expected: 3, example: true },
      { args: [[1, null, 2]], expected: 2, example: true },
      { args: [[]], expected: 0 },
      { args: [[1, 2, 3, 4, null, null, null, 5]], expected: 4 },
      { args: [completeBst(10000)] },
    ],
    hints: ["The depth of a tree is 1 + the larger depth of its two subtrees.", "Or count levels with a BFS."],
    approach: "Recursion: depth(node) = 1 + max(depth(left), depth(right)), with depth(null) = 0.",
    solution: `function maxDepth(root: TreeNode | null): number {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    complexity: { time: "O(n)", space: "O(h)" },
    interview: [
      { q: "How would you do it without recursion?", a: "BFS level by level: process the queue's current size as one level and count levels. Or iterative DFS with a stack of (node, depth) pairs, tracking the max." },
      { q: "When could recursion be a problem in practice?", a: "Very deep, skewed trees (e.g. 10^5 nodes in a chain) can overflow the call stack. Iterative traversal avoids that." },
      { q: "How would minimum depth differ?", a: "A node with one child isn't a leaf, so you can't just take min(left, right) — if one side is null, use the other. BFS is natural here: return the level of the first leaf you see." },
    ],
  },
  {
    kind: "function",
    id: "same-tree",
    title: "Same Tree",
    pattern: "trees",
    difficulty: "easy",
    leetcode: lc("same-tree"),
    description: `Given the roots of two binary trees \`p\` and \`q\`, return \`true\` if they have the same shape and the same values at every node.\n\n${NOTE}`,
    constraints: ["0 ≤ number of nodes ≤ 100"],
    signature: "function isSameTree(p: TreeNode | null, q: TreeNode | null): boolean",
    params: ["tree", "tree"],
    tests: [
      { args: [[1, 2, 3], [1, 2, 3]], expected: true, example: true },
      { args: [[1, 2], [1, null, 2]], expected: false, example: true },
      { args: [[1, 2, 1], [1, 1, 2]], expected: false, example: true },
      { args: [[], []], expected: true },
      { args: [[1], []], expected: false },
    ],
    hints: ["Compare the roots, then recursively compare left with left and right with right.", "Handle the null cases first: both null → true; only one null → false."],
    approach: "Recursive comparison: both null is equal; one null or different values is not; otherwise compare both subtrees.",
    solution: `function isSameTree(p: TreeNode | null, q: TreeNode | null): boolean {
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`,
    complexity: { time: "O(min(n, m))", space: "O(min(h1, h2))" },
    interview: [
      { q: "Why is the time O(min(n, m)) rather than O(n + m)?", a: "The comparison stops at the first difference, and it can never go deeper than the smaller tree." },
      { q: "How would you check whether one tree is a subtree of another?", a: "For each node of the big tree, run isSameTree against the small one: O(n·m). A faster O(n + m) approach serializes both trees (with null markers) and does substring search, e.g. KMP." },
      { q: "Could you compare in-order traversals instead?", a: "Not alone — different shapes can have the same in-order sequence. You'd need null markers or two traversals (e.g. pre-order + in-order) to pin down the shape." },
    ],
  },
  {
    kind: "function",
    id: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    pattern: "trees",
    difficulty: "medium",
    leetcode: lc("binary-tree-level-order-traversal"),
    description: `Given the \`root\` of a binary tree, return its values level by level, left to right — one array per level.\n\n${NOTE}`,
    constraints: ["0 ≤ number of nodes ≤ 2000"],
    signature: "function levelOrder(root: TreeNode | null): number[][]",
    params: ["tree"],
    tests: [
      { args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]], example: true },
      { args: [[1]], expected: [[1]], example: true },
      { args: [[]], expected: [], example: true },
      { args: [[1, 2, 3, 4, null, null, 5]], expected: [[1], [2, 3], [4, 5]] },
      { args: [completeBst(2000)] },
    ],
    hints: ["Breadth-first search with a queue visits nodes level by level.", "At the start of each level, the queue holds exactly that level's nodes — record its size and process that many."],
    approach: "BFS: for each level, take the current queue size, pop that many nodes collecting their values, and enqueue their children.",
    solution: `function levelOrder(root: TreeNode | null): number[][] {
  const result: number[][] = [];
  let level: TreeNode[] = root ? [root] : [];
  while (level.length) {
    result.push(level.map((n) => n.val));
    const next: TreeNode[] = [];
    for (const n of level) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    level = next;
  }
  return result;
}`,
    complexity: { time: "O(n)", space: "O(w), w = max width (up to n/2)" },
    interview: [
      { q: "In JavaScript, why can `queue.shift()` be a performance trap?", a: "shift() is O(n) on arrays because it re-indexes everything. Use a head index, or process one level as an array and build the next level as a new array (as here). In Java you'd use ArrayDeque, which has O(1) poll." },
      { q: "Can you do this with DFS?", a: "Yes: DFS with a depth parameter, and push node.val into result[depth] (creating the array if needed). Pre-order left-to-right keeps each level ordered." },
      { q: "How would you return a zigzag order or just the right side view?", a: "Zigzag: reverse every other level (or add to the front/back of a deque). Right side view: take the last value of each level." },
    ],
  },
  {
    kind: "function",
    id: "validate-binary-search-tree",
    title: "Validate Binary Search Tree",
    pattern: "trees",
    difficulty: "medium",
    leetcode: lc("validate-binary-search-tree"),
    description: `Given the \`root\` of a binary tree, return \`true\` if it's a valid binary search tree: every value in a node's left subtree is strictly smaller than the node, every value in its right subtree is strictly larger, and both subtrees are BSTs too.\n\n${NOTE}`,
    constraints: ["1 ≤ number of nodes ≤ 10^4", "-2^31 ≤ Node.val ≤ 2^31 − 1"],
    signature: "function isValidBST(root: TreeNode | null): boolean",
    params: ["tree"],
    tests: [
      { args: [[2, 1, 3]], expected: true, example: true },
      { args: [[5, 1, 4, null, null, 3, 6]], expected: false, example: true, explanation: "4 is in the root's right subtree but smaller than 5." },
      { args: [[5, 4, 6, null, null, 3, 7]], expected: false, explanation: "3 is a valid child of 6, but it's in 5's right subtree." },
      { args: [[2, 2, 2]], expected: false },
      { args: [[1]], expected: true },
      { args: [[-2147483648, null, 2147483647]], expected: true },
      { args: [completeBst(10000)] },
    ],
    hints: [
      "Checking each node against just its direct children isn't enough. Look at the third test.",
      "Pass down an allowed (low, high) range: going left tightens the upper bound, going right tightens the lower bound.",
    ],
    approach: "DFS with value bounds: each node must lie strictly between the bounds inherited from its ancestors.",
    solution: `function isValidBST(root: TreeNode | null): boolean {
  const valid = (node: TreeNode | null, low: number, high: number): boolean => {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
  };
  return valid(root, -Infinity, Infinity);
}`,
    complexity: { time: "O(n)", space: "O(h)" },
    interview: [
      { q: "What's the classic bug in this problem?", a: "Only comparing a node with its immediate children. A node deep in the right subtree must still be greater than every ancestor it went right from — that's why you carry bounds down." },
      { q: "Describe the in-order traversal approach.", a: "An in-order traversal of a valid BST yields strictly increasing values. Traverse, keep the previous value, and fail if the current isn't greater. Same O(n) time, O(h) space." },
      { q: "Why use -Infinity/Infinity instead of the int min/max as initial bounds?", a: "Node values can be exactly −2^31 or 2^31 − 1, so those can't serve as exclusive bounds. In Java you'd use Long bounds or nullable Integer bounds for the same reason." },
    ],
  },
  {
    kind: "function",
    id: "kth-smallest-element-in-a-bst",
    title: "Kth Smallest Element in a BST",
    pattern: "trees",
    difficulty: "medium",
    leetcode: lc("kth-smallest-element-in-a-bst"),
    description: `Given the \`root\` of a binary search tree and an integer \`k\`, return the k-th smallest value (1-indexed).\n\n${NOTE}`,
    constraints: ["1 ≤ k ≤ number of nodes ≤ 10^4"],
    signature: "function kthSmallest(root: TreeNode | null, k: number): number",
    params: ["tree", "raw"],
    tests: [
      { args: [[3, 1, 4, null, 2], 1], expected: 1, example: true },
      { args: [[5, 3, 6, 2, 4, null, null, 1], 3], expected: 3, example: true },
      { args: [[1], 1], expected: 1 },
      { args: [completeBst(10000), 7777] },
    ],
    hints: ["An in-order traversal of a BST visits values in sorted order.", "Traverse in order and stop as soon as you've visited k nodes."],
    approach: "Iterative in-order traversal with an explicit stack, counting visited nodes and returning the k-th.",
    solution: `function kthSmallest(root: TreeNode | null, k: number): number {
  const stack: TreeNode[] = [];
  let node = root;
  while (node || stack.length) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop()!;
    if (--k === 0) return node.val;
    node = node.right;
  }
  return -1;
}`,
    complexity: { time: "O(h + k)", space: "O(h)" },
    interview: [
      { q: "Why is the time O(h + k) rather than O(n)?", a: "You descend to the smallest node (O(h)) and then visit only k nodes in order before stopping early." },
      { q: "Follow-up: the tree is modified often and kthSmallest is called often. How would you optimize?", a: "Augment each node with the size of its subtree. Then at each node compare k with leftSize + 1 to go left, return, or go right with k reduced — O(h) per query, and sizes are updated in O(h) per insert/delete." },
      { q: "Why might the iterative version be preferred over recursion here?", a: "It stops cleanly when the answer is found without threading a counter and a flag through recursive calls, and it avoids stack-depth limits on skewed trees." },
    ],
  },
  {
    kind: "function",
    id: "construct-binary-tree-from-preorder-and-inorder-traversal",
    title: "Construct Binary Tree from Preorder and Inorder Traversal",
    pattern: "trees",
    difficulty: "medium",
    leetcode: lc("construct-binary-tree-from-preorder-and-inorder-traversal"),
    description: `Given the pre-order and in-order traversals of a binary tree with **unique** values, rebuild the tree and return its root.\n\n${NOTE}`,
    constraints: ["1 ≤ preorder.length ≤ 3000", "inorder.length == preorder.length", "All values are unique"],
    signature: "function buildTree(preorder: number[], inorder: number[]): TreeNode | null",
    returns: "tree",
    tests: [
      { args: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], expected: [3, 9, 20, null, null, 15, 7], example: true },
      { args: [[-1], [-1]], expected: [-1], example: true },
      { args: [[1, 2], [2, 1]], expected: [1, 2] },
      { args: [[1, 2], [1, 2]], expected: [1, null, 2] },
      { args: [[1, 2, 4, 5, 3, 6], [4, 2, 5, 1, 6, 3]] },
      { args: [range(1, 3001), range(1, 3001)] },
    ],
    hints: [
      "The first pre-order value is the root. Where is it in the in-order list, and what's on each side of it?",
      "Map each value to its in-order index for O(1) lookups, and consume pre-order values with a moving index.",
    ],
    approach: "The next pre-order value is the current subtree's root; its in-order position splits the remaining values into left and right subtrees. Recurse with index bounds and a value → index map.",
    solution: `function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  const indexOf = new Map<number, number>();
  inorder.forEach((v, i) => indexOf.set(v, i));
  let next = 0;
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const val = preorder[next++];
    const mid = indexOf.get(val)!;
    const node = new TreeNode(val);
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}`,
    complexity: { time: "O(n)", space: "O(n) for the map, plus O(h) recursion" },
    interview: [
      { q: "Why must you build the left subtree before the right one?", a: "Pre-order lists root, then the entire left subtree, then the right subtree. Since you consume pre-order values with one moving index, you must recurse into the left first." },
      { q: "Why are unique values required?", a: "You locate the root in the in-order list by value. With duplicates, that position is ambiguous and several different trees can produce the same traversals." },
      { q: "Can you rebuild a tree from pre-order and post-order alone?", a: "Not uniquely in general — a node with a single child could have it on either side. It's unique for full binary trees (every node has 0 or 2 children)." },
    ],
  },
  {
    kind: "function",
    id: "binary-tree-maximum-path-sum",
    title: "Binary Tree Maximum Path Sum",
    pattern: "trees",
    difficulty: "hard",
    leetcode: lc("binary-tree-maximum-path-sum"),
    description: `A **path** is a sequence of nodes where each adjacent pair is connected by an edge; each node appears at most once, and the path doesn't need to pass through the root. Its sum is the total of its node values.\n\nGiven the \`root\` of a binary tree, return the maximum sum of any non-empty path.\n\n${NOTE}`,
    constraints: ["1 ≤ number of nodes ≤ 3·10^4", "-1000 ≤ Node.val ≤ 1000"],
    signature: "function maxPathSum(root: TreeNode | null): number",
    params: ["tree"],
    tests: [
      { args: [[1, 2, 3]], expected: 6, example: true, explanation: "2 → 1 → 3." },
      { args: [[-10, 9, 20, null, null, 15, 7]], expected: 42, example: true, explanation: "15 → 20 → 7." },
      { args: [[-3]], expected: -3 },
      { args: [[2, -1]], expected: 2 },
      { args: [[-1, -2, -3]], expected: -1 },
      { args: [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]] },
    ],
    hints: [
      "At each node, consider the best path that \"bends\" there: left gain + node + right gain.",
      "Return to the parent only the best single branch (node + max(left gain, right gain)) — a path can't fork upwards. Ignore negative gains (use 0).",
    ],
    approach: "Post-order DFS returning the best downward path from each node. At every node, update the global best with node + left gain + right gain, clamping negative gains to 0.",
    solution: `function maxPathSum(root: TreeNode | null): number {
  let best = -Infinity;
  const gain = (node: TreeNode | null): number => {
    if (!node) return 0;
    const left = Math.max(0, gain(node.left));
    const right = Math.max(0, gain(node.right));
    best = Math.max(best, node.val + left + right);
    return node.val + Math.max(left, right);
  };
  gain(root);
  return best;
}`,
    complexity: { time: "O(n)", space: "O(h)" },
    interview: [
      { q: "Why does the recursive function return something different from what it records?", a: "The recorded value is the best path that bends at this node (uses both children). But the parent can only extend a path through one child, so the function returns node + the better single branch." },
      { q: "Why clamp gains at 0, and why initialise best to −∞ rather than 0?", a: "A negative branch only lowers the sum, so it's better not to take it. But the path must contain at least one node, so with all-negative values the answer is the largest single value — starting at 0 would wrongly return 0." },
      { q: "Which other problems use the same \"return one thing, record another\" pattern?", a: "Diameter of a binary tree (record left + right heights, return 1 + max height), longest univalue path, and checking a balanced tree (return height, record imbalance)." },
    ],
  },
];
