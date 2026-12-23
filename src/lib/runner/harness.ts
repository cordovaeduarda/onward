import type { DesignProblem, FunctionProblem, ParamKind, Problem } from "../types";
import { matches } from "./compare";
import { compile, CompileError, functionName, paramNames } from "./compile";
import { inspect } from "./inspect";
import { fromList, fromTree, ListNode, toList, toTree, TreeNode } from "./structures";

export type RunMode = "examples" | "all";

export interface CaseResult {
  index: number;
  input: string;
  expected: string;
  actual?: string;
  passed: boolean;
  error?: string;
  ms: number;
  example: boolean;
}

export interface RunResult {
  status: "accepted" | "wrong-answer" | "runtime-error" | "compile-error";
  passed: number;
  total: number;
  cases: CaseResult[];
  compileError?: string;
  logs: string[];
  ms: number;
}

const MAX_LOGS = 200;

export function format(value: unknown): string {
  if (value === undefined) return "undefined";
  return JSON.stringify(value);
}

function errorMessage(e: unknown): string {
  return e instanceof Error ? `${e.name}: ${e.message}` : String(e);
}

function makeConsole(logs: string[]) {
  const push = (...args: unknown[]) => {
    if (logs.length < MAX_LOGS) logs.push(args.map((a) => (typeof a === "string" ? a : inspect(a))).join(" "));
    else if (logs.length === MAX_LOGS) logs.push("… output truncated");
  };
  return { log: push, info: push, warn: push, error: push, debug: push };
}

function convertIn(value: unknown, kind: ParamKind = "raw"): unknown {
  if (kind === "list") return toList(value as number[]);
  if (kind === "tree") return toTree(value as (number | null)[]);
  if (kind === "list[]") return (value as number[][]).map(toList);
  return value;
}

function convertOut(value: unknown, kind: ParamKind = "raw"): unknown {
  if (kind === "list") return fromList(value);
  if (kind === "tree") return fromTree(value);
  return value;
}

/** Calls a compiled solution on one test's raw args and returns a JSON-comparable output. */
function invoke(fn: (...a: unknown[]) => unknown, problem: FunctionProblem, rawArgs: unknown[]): unknown {
  const kinds = problem.params ?? [];
  const args = structuredClone(rawArgs).map((a, i) => convertIn(a, kinds[i]));
  const result = fn(...args);
  const ret = problem.returns ?? "raw";
  if (typeof ret === "object") return convertOut(args[ret.mutates], kinds[ret.mutates]);
  return convertOut(result, ret);
}

function invokeDesign(Cls: new (...a: unknown[]) => unknown, ops: string[], rawArgs: unknown[][]): unknown[] {
  const args = structuredClone(rawArgs);
  const instance = new Cls(...args[0]) as Record<string, (...a: unknown[]) => unknown>;
  const outputs: unknown[] = [null];
  for (let i = 1; i < ops.length; i++) {
    const method = instance[ops[i]];
    if (typeof method !== "function") throw new Error(`Method \`${ops[i]}\` is not defined.`);
    const out = method.apply(instance, args[i]);
    outputs.push(out === undefined ? null : out);
  }
  return outputs;
}

function globalsFor(logs: string[]) {
  return { ListNode, TreeNode, console: makeConsole(logs) };
}

export function exportNameOf(problem: Problem): string {
  return problem.kind === "design" ? problem.className : functionName(problem.signature);
}

export function describeInput(problem: Problem, test: Problem["tests"][number]): string {
  if (problem.kind === "design") {
    const t = test as DesignProblem["tests"][number];
    return `${format(t.ops)}\n${format(t.args)}`;
  }
  const names = paramNames(problem.signature);
  return (test as FunctionProblem["tests"][number]).args.map((a, i) => `${names[i] ?? `arg${i}`} = ${format(a)}`).join(", ");
}

/**
 * Runs `source` against the problem's tests. Expected outputs that aren't written in the
 * test data are computed from the reference solution (`problem.solution`).
 */
export function runProblem(problem: Problem, source: string, mode: RunMode): RunResult {
  const started = performance.now();
  const logs: string[] = [];
  const name = exportNameOf(problem);
  const tests = (problem.tests as Problem["tests"]).filter((t) => mode === "all" || t.example);

  let user: unknown;
  try {
    user = compile(source, name, globalsFor(logs));
  } catch (e) {
    return {
      status: "compile-error",
      passed: 0,
      total: tests.length,
      cases: [],
      compileError: e instanceof CompileError ? e.message : errorMessage(e),
      logs,
      ms: 0,
    };
  }

  let reference: unknown = null;
  const refFor = () => (reference ??= compile(problem.solution, name, globalsFor([])));

  const cases: CaseResult[] = tests.map((test, index) => {
    let expected: unknown;
    if (problem.kind === "design") {
      const t = test as DesignProblem["tests"][number];
      expected = t.expected ?? invokeDesign(refFor() as new (...a: unknown[]) => unknown, t.ops, t.args);
    } else {
      const t = test as FunctionProblem["tests"][number];
      expected = t.expected !== undefined ? t.expected : invoke(refFor() as (...a: unknown[]) => unknown, problem, t.args);
    }

    const base = { index, input: describeInput(problem, test), expected: format(expected), example: !!test.example };
    const t0 = performance.now();
    try {
      const actual =
        problem.kind === "design"
          ? invokeDesign(user as new (...a: unknown[]) => unknown, (test as DesignProblem["tests"][number]).ops, (test as DesignProblem["tests"][number]).args)
          : invoke(user as (...a: unknown[]) => unknown, problem, (test as FunctionProblem["tests"][number]).args);
      return { ...base, actual: format(actual), passed: matches(actual, expected, problem.compare), ms: performance.now() - t0 };
    } catch (e) {
      return { ...base, passed: false, error: errorMessage(e), ms: performance.now() - t0 };
    }
  });

  const passed = cases.filter((c) => c.passed).length;
  const status = passed === cases.length ? "accepted" : cases.some((c) => c.error) ? "runtime-error" : "wrong-answer";
  return { status, passed, total: cases.length, cases, logs, ms: performance.now() - started };
}
