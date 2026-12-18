import type { Problem } from "./types";

const LIST_DOC = `/**
 * Definition for singly-linked list (provided — don't redeclare it):
 * class ListNode {
 *   val: number; next: ListNode | null;
 *   constructor(val?: number, next?: ListNode | null)
 * }
 */
`;

const TREE_DOC = `/**
 * Definition for a binary tree node (provided — don't redeclare it):
 * class TreeNode {
 *   val: number; left: TreeNode | null; right: TreeNode | null;
 *   constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null)
 * }
 */
`;

export function starterCode(problem: Problem): string {
  if (problem.kind === "design") return problem.starter;
  const doc = problem.signature.includes("ListNode") ? LIST_DOC : problem.signature.includes("TreeNode") ? TREE_DOC : "";
  return `${doc}${problem.signature} {\n  \n}\n`;
}

/** Type declarations added to the editor so ListNode/TreeNode are known. */
export const EDITOR_GLOBALS = `
declare const console: {
  log(...args: unknown[]): void;
  info(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
  debug(...args: unknown[]): void;
};
declare class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val?: number, next?: ListNode | null);
}
declare class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null);
}
`;
