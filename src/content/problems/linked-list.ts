import type { Problem } from "@/lib/types";
import { lc, range } from "../helpers";

export const linkedList: Problem[] = [
  {
    kind: "function",
    id: "reverse-linked-list",
    title: "Reverse Linked List",
    pattern: "linked-list",
    difficulty: "easy",
    leetcode: lc("reverse-linked-list"),
    description: "Given the `head` of a singly linked list, reverse the list and return the new head.\n\nLists are shown as arrays in tests, e.g. `[1,2,3]` means 1 → 2 → 3.",
    constraints: ["0 ≤ number of nodes ≤ 5000"],
    signature: "function reverseList(head: ListNode | null): ListNode | null",
    params: ["list"],
    returns: "list",
    tests: [
      { args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1], example: true },
      { args: [[1, 2]], expected: [2, 1], example: true },
      { args: [[]], expected: [], example: true },
      { args: [[7]], expected: [7] },
      { args: [range(0, 5000)] },
    ],
    hints: [
      "Walk the list and flip each `next` pointer to point backwards. What do you need to remember so you don't lose the rest of the list?",
      "Keep three references: prev, current, and next (saved before you overwrite current.next).",
    ],
    approach: "Iterate with prev and curr; save curr.next, point curr.next at prev, then advance both.",
    solution: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "Can you do it recursively? What's the trade-off?", a: "reverse(head): if head or head.next is null return head; newHead = reverse(head.next); head.next.next = head; head.next = null; return newHead. It's elegant but uses O(n) call-stack space and can overflow the stack for long lists." },
      { q: "What happens if you forget to save `next` before reassigning?", a: "You lose the reference to the rest of the list — curr.next now points backwards, so you can't advance." },
      { q: "How would you reverse only positions left..right?", a: "Walk to the node before `left` (use a dummy head for left = 1), then reverse the sublist of length right − left + 1 in place by repeatedly moving the next node to the front of the sublist, and reconnect both ends." },
    ],
  },
  {
    kind: "function",
    id: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    pattern: "linked-list",
    difficulty: "easy",
    leetcode: lc("merge-two-sorted-lists"),
    description: "Given the heads of two sorted linked lists `list1` and `list2`, merge them into one sorted list by splicing their nodes together, and return its head.",
    constraints: ["0 ≤ nodes in each list ≤ 50", "Both lists are sorted ascending"],
    signature: "function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null",
    params: ["list", "list"],
    returns: "list",
    tests: [
      { args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4], example: true },
      { args: [[], []], expected: [], example: true },
      { args: [[], [0]], expected: [0], example: true },
      { args: [[5], [1, 2, 3]], expected: [1, 2, 3, 5] },
      { args: [[-3, 0, 0, 9], [-5, 0, 10]] },
    ],
    hints: [
      "Create a dummy node so you don't need a special case for the first node of the result.",
      "Repeatedly attach the smaller head to the tail; when one list runs out, attach the rest of the other.",
    ],
    approach: "Use a dummy head and a tail pointer; repeatedly attach the smaller front node, then append whichever list remains.",
    solution: `function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  let a = list1;
  let b = list2;
  while (a && b) {
    if (a.val <= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a ?? b;
  return dummy.next;
}`,
    complexity: { time: "O(n + m)", space: "O(1)" },
    interview: [
      { q: "Why use a dummy node?", a: "It removes the special case of choosing the result's first node. You always append to tail.next and return dummy.next at the end." },
      { q: "Is your merge stable? Why might that matter?", a: "Yes — on ties (≤) it takes from list1 first, preserving the relative order of equal elements. That matters when nodes carry more data than the key, as in merge sort." },
      { q: "Where else is this routine used?", a: "It's the merge step of merge sort on linked lists (O(n log n), no random access needed) and a building block for merging k sorted lists." },
    ],
  },
  {
    kind: "function",
    id: "remove-nth-node-from-end-of-list",
    title: "Remove Nth Node From End of List",
    pattern: "linked-list",
    difficulty: "medium",
    leetcode: lc("remove-nth-node-from-end-of-list"),
    description: "Given the `head` of a linked list, remove the `n`-th node from the end and return the head. Try to do it in one pass.",
    constraints: ["1 ≤ number of nodes ≤ 30", "1 ≤ n ≤ number of nodes"],
    signature: "function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null",
    params: ["list", "raw"],
    returns: "list",
    tests: [
      { args: [[1, 2, 3, 4, 5], 2], expected: [1, 2, 3, 5], example: true },
      { args: [[1], 1], expected: [], example: true },
      { args: [[1, 2], 1], expected: [1], example: true },
      { args: [[1, 2], 2], expected: [2] },
      { args: [range(1, 31), 30] },
    ],
    hints: [
      "If one pointer is n nodes ahead of another, when the front one reaches the end, where is the back one?",
      "Start both at a dummy node before head, move `fast` n + 1 steps, then move both until fast is null. `slow.next` is the node to remove.",
    ],
    approach: "Two pointers spaced n + 1 apart starting from a dummy node; when the leader falls off the end, the follower sits just before the target.",
    solution: `function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let fast: ListNode | null = dummy;
  let slow: ListNode = dummy;
  for (let i = 0; i <= n; i++) fast = fast!.next;
  while (fast) {
    fast = fast.next;
    slow = slow.next!;
  }
  slow.next = slow.next!.next;
  return dummy.next;
}`,
    complexity: { time: "O(L)", space: "O(1)" },
    interview: [
      { q: "Why do you need the dummy node here?", a: "When n equals the list length, the head itself is removed. With a dummy, the node before the head exists, so removal works the same way and you return dummy.next." },
      { q: "Is the one-pass version actually faster than two passes (count length, then walk)?", a: "Both are O(L) and visit about the same number of nodes in total. The one-pass version mostly shows you know the gap technique; it matters for streams where you can't rewind." },
      { q: "What other problems use the same fast/slow idea?", a: "Finding the middle (fast moves 2, slow moves 1), detecting a cycle (Floyd's algorithm), and finding the start of a cycle." },
    ],
  },
  {
    kind: "function",
    id: "reorder-list",
    title: "Reorder List",
    pattern: "linked-list",
    difficulty: "medium",
    leetcode: lc("reorder-list"),
    description:
      "Given a list L0 → L1 → … → Ln−1 → Ln, reorder it **in place** to L0 → Ln → L1 → Ln−1 → L2 → Ln−2 → …\n\nOnly change the `next` pointers, not node values. The function returns nothing; the tests check the list starting at `head` afterwards.",
    constraints: ["1 ≤ number of nodes ≤ 5·10^4"],
    signature: "function reorderList(head: ListNode | null): void",
    params: ["list"],
    returns: { mutates: 0 },
    tests: [
      { args: [[1, 2, 3, 4]], expected: [1, 4, 2, 3], example: true },
      { args: [[1, 2, 3, 4, 5]], expected: [1, 5, 2, 4, 3], example: true },
      { args: [[1]], expected: [1] },
      { args: [[1, 2]], expected: [1, 2] },
      { args: [range(0, 50000)] },
    ],
    hints: [
      "Break it into three linked-list classics you already know.",
      "Find the middle (fast/slow), reverse the second half, then interleave the two halves.",
    ],
    approach: "Split at the middle with fast/slow pointers, reverse the second half, then merge the halves by alternating nodes.",
    solution: `function reorderList(head: ListNode | null): void {
  if (!head || !head.next) return;
  let slow: ListNode = head;
  let fast: ListNode | null = head;
  while (fast && fast.next && fast.next.next) {
    slow = slow.next!;
    fast = fast.next.next;
  }
  let prev: ListNode | null = null;
  let curr = slow.next;
  slow.next = null;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  let first: ListNode | null = head;
  let second = prev;
  while (second) {
    const n1: ListNode | null = first!.next;
    const n2: ListNode | null = second.next;
    first!.next = second;
    second.next = n1;
    first = n1;
    second = n2;
  }
}`,
    complexity: { time: "O(n)", space: "O(1)" },
    interview: [
      { q: "What's the easy O(n)-space solution, and why go further?", a: "Copy the nodes into an array and relink them with two indices from both ends. It's simpler but uses O(n) extra memory; the three-step approach is O(1)." },
      { q: "Why must you cut the list at the middle (slow.next = null)?", a: "Otherwise the first half's tail still points into the reversed second half, creating a cycle or duplicate links when you interleave." },
      { q: "For odd lengths, which half gets the extra node and why does it work?", a: "With this loop the first half gets it (slow stops at the middle). Interleaving stops when the second half runs out, and the extra middle node correctly stays at the end." },
    ],
  },
  {
    kind: "function",
    id: "merge-k-sorted-lists",
    title: "Merge k Sorted Lists",
    pattern: "linked-list",
    difficulty: "hard",
    leetcode: lc("merge-k-sorted-lists"),
    description: "You're given an array of `k` linked lists, each sorted ascending. Merge them all into one sorted linked list and return its head.",
    constraints: ["0 ≤ k ≤ 10^4", "0 ≤ each list's length ≤ 500", "Total nodes ≤ 10^4"],
    signature: "function mergeKLists(lists: Array<ListNode | null>): ListNode | null",
    params: ["list[]"],
    returns: "list",
    tests: [
      { args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6], example: true },
      { args: [[]], expected: [], example: true },
      { args: [[[]]], expected: [], example: true },
      { args: [[[], [1], []]], expected: [1] },
      { args: [range(0, 1000).map((i) => [i, i + 1000, i + 5000])] },
    ],
    hints: [
      "Merging lists one by one into a growing result is O(k·N). Can you merge them in pairs instead?",
      "Merge pairs (0,1), (2,3), … repeatedly until one list remains — like merge sort. Or use a min-heap of the k current heads.",
    ],
    approach: "Divide and conquer: repeatedly merge lists in pairs (each round halves the number of lists) using the two-list merge.",
    solution: `function mergeKLists(lists: Array<ListNode | null>): ListNode | null {
  if (lists.length === 0) return null;
  const mergeTwo = (a: ListNode | null, b: ListNode | null): ListNode | null => {
    const dummy = new ListNode();
    let tail = dummy;
    while (a && b) {
      if (a.val <= b.val) { tail.next = a; a = a.next; }
      else { tail.next = b; b = b.next; }
      tail = tail.next;
    }
    tail.next = a ?? b;
    return dummy.next;
  };
  let current = lists;
  while (current.length > 1) {
    const next: Array<ListNode | null> = [];
    for (let i = 0; i < current.length; i += 2) {
      next.push(mergeTwo(current[i], current[i + 1] ?? null));
    }
    current = next;
  }
  return current[0];
}`,
    complexity: { time: "O(N log k) for N total nodes", space: "O(k) for the list of heads (O(1) extra per merge)" },
    interview: [
      { q: "Compare the three approaches: one-by-one, pairwise, and heap.", a: "One-by-one: O(k·N), since the growing result is re-walked k times. Pairwise (divide and conquer): log k rounds, each touching all N nodes → O(N log k). Min-heap of k heads: each of N pops/pushes costs O(log k) → O(N log k), and works well for streams." },
      { q: "JavaScript has no built-in priority queue. How would you implement the heap version?", a: "Write a small binary heap on an array: push appends and sifts up, pop swaps the root with the last element, removes it, and sifts down. In Java you'd just use PriorityQueue with a comparator on node.val." },
      { q: "What if the lists were too large to fit in memory, e.g. sorted files on disk?", a: "That's external merge sort's k-way merge: keep a min-heap of the current element from each file, read sequentially with buffering, and write output as you go. Memory is O(k) plus buffers." },
    ],
  },
];
