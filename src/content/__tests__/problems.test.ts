import { describe, expect, it } from "vitest";
import { runProblem } from "@/lib/runner/harness";
import { PATTERNS } from "../patterns";
import { PROBLEMS } from "../index";

describe("problem catalog", () => {
  it("has unique ids and known patterns", () => {
    const ids = PROBLEMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const patterns = new Set(PATTERNS.map((p) => p.id));
    for (const p of PROBLEMS) expect(patterns.has(p.pattern), p.id).toBe(true);
  });

  it("every pattern has at least one problem", () => {
    for (const pattern of PATTERNS) expect(PROBLEMS.some((p) => p.pattern === pattern.id), pattern.id).toBe(true);
  });

  for (const problem of PROBLEMS) {
    describe(problem.id, () => {
      it("has examples with hand-written expected outputs", () => {
        const examples = problem.tests.filter((t) => t.example);
        expect(examples.length).toBeGreaterThan(0);
        for (const t of examples) expect(t.expected, "example without expected").toBeDefined();
        expect(problem.interview.length).toBeGreaterThanOrEqual(3);
        expect(problem.hints.length).toBeGreaterThanOrEqual(2);
      });

      it("reference solution passes every test (including hand-written expectations)", () => {
        // Force the reference to be checked against hand-written expected values.
        const result = runProblem(problem, problem.solution, "all");
        expect(result.compileError).toBeUndefined();
        const failures = result.cases.filter((c) => !c.passed).map((c) => ({ input: c.input.slice(0, 200), expected: c.expected, actual: c.actual, error: c.error }));
        expect(failures).toEqual([]);
      });
    });
  }
});
