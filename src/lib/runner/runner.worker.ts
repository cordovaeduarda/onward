/// <reference lib="webworker" />
import type { Problem } from "../types";
import { runProblem, type RunMode } from "./harness";

export interface RunRequest {
  problem: Problem;
  source: string;
  mode: RunMode;
}

self.onmessage = (event: MessageEvent<RunRequest>) => {
  const { problem, source, mode } = event.data;
  try {
    self.postMessage({ ok: true, result: runProblem(problem, source, mode) });
  } catch (e) {
    self.postMessage({ ok: false, error: e instanceof Error ? e.message : String(e) });
  }
};
