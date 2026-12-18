/** LeetCode-style data structures, injected into user code as globals. */

export class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

export class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

const MAX_NODES = 100_000;

export function toList(values: number[]): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  for (const v of values) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
}

export function fromList(head: unknown): number[] {
  const out: number[] = [];
  let node = head as ListNode | null;
  while (node) {
    out.push(node.val);
    if (out.length > MAX_NODES) throw new Error("Linked list has a cycle (or is far too long).");
    node = node.next;
  }
  return out;
}

/** Builds a tree from level-order values, where null marks a missing child. */
export function toTree(values: (number | null)[]): TreeNode | null {
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  for (let head = 0; head < queue.length && i < values.length; head++) {
    const node = queue[head];
    const left = values[i++];
    if (left !== null && left !== undefined) {
      node.left = new TreeNode(left);
      queue.push(node.left);
    }
    const right = values[i++];
    if (right !== null && right !== undefined) {
      node.right = new TreeNode(right);
      queue.push(node.right);
    }
  }
  return root;
}

/** Serialises a tree to level-order values with trailing nulls trimmed. */
export function fromTree(root: unknown): (number | null)[] {
  const out: (number | null)[] = [];
  const queue: (TreeNode | null)[] = [root as TreeNode | null];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    if (queue.length > MAX_NODES) throw new Error("Tree has a cycle (or is far too large).");
    if (node) {
      out.push(node.val);
      queue.push(node.left, node.right);
    } else {
      out.push(null);
    }
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
