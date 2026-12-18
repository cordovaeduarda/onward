import type { Problem } from "../types";
import type { RunMode, RunResult } from "./harness";

export const TIME_LIMIT_MS = 5000;

export type WorkerOutcome =
  | { kind: "result"; result: RunResult }
  | { kind: "timeout" }
  | { kind: "crash"; error: string };

/**
 * Runs user code in a fresh Web Worker so an infinite loop can't freeze the page:
 * if it doesn't answer within the time limit, the worker is terminated.
 */
export function runInWorker(problem: Problem, source: string, mode: RunMode): Promise<WorkerOutcome> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.worker.ts", import.meta.url), { type: "module" });
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ kind: "timeout" });
    }, TIME_LIMIT_MS);

    worker.onmessage = (e: MessageEvent<{ ok: boolean; result?: RunResult; error?: string }>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data.ok ? { kind: "result", result: e.data.result! } : { kind: "crash", error: e.data.error ?? "Unknown error" });
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ kind: "crash", error: e.message || "Worker crashed" });
    };
    worker.postMessage({ problem, source, mode });
  });
}
