import { describe, expect, it } from "vitest";
import { getProblem } from "@/content";
import { runProblem } from "../runner/harness";
import { matches } from "../runner/compare";
import { fromTree, toTree } from "../runner/structures";

const problem = (id: string) => {
  const p = getProblem(id);
  if (!p) throw new Error(`missing ${id}`);
  return p;
};

describe("runProblem", () => {
  it("accepts a correct solution and only runs examples in examples mode", () => {
    const p = problem("two-sum");
    const result = runProblem(p, p.solution, "examples");
    expect(result.status).toBe("accepted");
    expect(result.total).toBe(p.tests.filter((t) => t.example).length);
  });

  it("reports a wrong answer", () => {
    const result = runProblem(problem("climbing-stairs"), "function climbStairs(n: number): number { return n; }", "all");
    expect(result.status).toBe("wrong-answer");
    expect(result.passed).toBeLessThan(result.total);
  });

  it("reports compile errors and missing functions", () => {
    expect(runProblem(problem("two-sum"), "function twoSum( {", "all").status).toBe("compile-error");
    const renamed = runProblem(problem("two-sum"), "function other() { return []; }", "all");
    expect(renamed.status).toBe("compile-error");
    expect(renamed.compileError).toMatch(/twoSum/);
  });

  it("reports runtime errors and captures console output", () => {
    const result = runProblem(problem("climbing-stairs"), "function climbStairs(n) { console.log('n is', n); throw new Error('boom'); }", "examples");
    expect(result.status).toBe("runtime-error");
    expect(result.cases[0].error).toMatch(/boom/);
    expect(result.logs[0]).toBe("n is 2");
  });

  it("converts linked lists in and out", () => {
    const result = runProblem(problem("reverse-linked-list"), problem("reverse-linked-list").solution, "all");
    expect(result.status).toBe("accepted");
  });

  it("checks in-place mutations for void functions", () => {
    const noop = runProblem(problem("rotate-image"), "function rotate(matrix) {}", "examples");
    expect(noop.status).toBe("wrong-answer");
  });

  it("runs design problems operation by operation", () => {
    const broken = `class MinStack { s = []; push(v) { this.s.push(v); } pop() { this.s.pop(); } top() { return this.s.at(-1); } getMin() { return this.s[0]; } }`;
    expect(runProblem(problem("min-stack"), broken, "all").status).toBe("wrong-answer");
  });

  it("doesn't let one test's mutation leak into the next", () => {
    const p = problem("set-matrix-zeroes");
    expect(runProblem(p, p.solution, "all").status).toBe("accepted");
    expect(runProblem(p, p.solution, "all").status).toBe("accepted");
  });
});

describe("compare", () => {
  it("handles order-insensitive modes", () => {
    expect(matches([1, 0], [0, 1], "unordered")).toBe(true);
    expect(matches([[2, 1], [3]], [[3], [1, 2]], "nested")).toBe(true);
    expect(matches([[2, 1], [3]], [[3], [1, 2]], "exact")).toBe(false);
    expect(matches([1.500001], [1.5], "float")).toBe(true);
    expect(matches(null, undefined)).toBe(true);
  });
});

describe("tree serialisation", () => {
  it("round-trips level-order arrays", () => {
    for (const arr of [[], [1], [1, null, 2], [3, 9, 20, null, null, 15, 7], [5, 3, 6, 2, 4, null, null, 1]]) {
      expect(fromTree(toTree(arr))).toEqual(arr);
    }
  });
});
