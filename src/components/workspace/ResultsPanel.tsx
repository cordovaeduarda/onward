"use client";

import { useState } from "react";
import { Count, Tabs } from "@/components/ui";
import type { CaseResult } from "@/lib/runner/harness";
import { TIME_LIMIT_MS, type WorkerOutcome } from "@/lib/runner/runInWorker";

const STATUS = {
  accepted: { label: "Accepted", color: "text-emerald-400" },
  "wrong-answer": { label: "Wrong answer", color: "text-rose-400" },
  "runtime-error": { label: "Runtime error", color: "text-rose-400" },
  "compile-error": { label: "Compile error", color: "text-rose-400" },
} as const;

export function ResultsPanel({ outcome, running }: { outcome: WorkerOutcome | null; running: "examples" | "all" | null }) {
  const [tab, setTab] = useState<"results" | "console">("results");
  const logs = outcome?.kind === "result" ? outcome.result.logs : [];

  return (
    <>
      <Tabs
        className="px-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "results", label: "Test results" },
          { id: "console", label: <>Console {logs.length > 0 && <Count>{logs.length}</Count>}</> },
        ]}
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm">
        {running ? (
          <div className="flex items-center gap-2 text-zinc-500">
            <span className="size-3 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-200" />
            Running {running === "all" ? "all tests" : "examples"}…
          </div>
        ) : tab === "console" ? (
          logs.length ? (
            <pre className="font-mono text-xs leading-relaxed text-zinc-300">{logs.join("\n")}</pre>
          ) : (
            <div className="text-zinc-500">Output from console.log shows up here.</div>
          )
        ) : (
          <Results outcome={outcome} />
        )}
      </div>
    </>
  );
}

function Results({ outcome }: { outcome: WorkerOutcome | null }) {
  const [selected, setSelected] = useState<number | null>(null);
  // A new run resets the selection to the first failing test.
  const [shownOutcome, setShownOutcome] = useState(outcome);
  if (shownOutcome !== outcome) {
    setShownOutcome(outcome);
    setSelected(null);
  }

  if (!outcome) {
    return (
      <div className="text-zinc-500">
        <b className="font-medium text-zinc-200">Run</b> checks the examples (Ctrl+Enter). <b className="font-medium text-zinc-200">Submit</b> runs every test
        and counts toward your progress (Ctrl+Shift+Enter).
      </div>
    );
  }
  if (outcome.kind === "timeout") {
    return (
      <div>
        <div className="text-base font-semibold text-rose-400">Time limit exceeded</div>
        <p className="mt-1 text-zinc-500">
          Didn&apos;t finish within {TIME_LIMIT_MS / 1000} seconds. Look for an infinite loop, or an approach that&apos;s too slow for the large tests.
        </p>
      </div>
    );
  }
  if (outcome.kind === "crash") return <div className="text-rose-400">Runner error: {outcome.error}</div>;

  const { result } = outcome;
  const status = STATUS[result.status];
  const firstFailing = Math.max(0, result.cases.findIndex((c) => !c.passed));
  const current = result.cases[selected ?? firstFailing];

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <span className={`text-base font-semibold ${status.color}`}>{status.label}</span>
        {result.status !== "compile-error" && (
          <span className="text-zinc-500">
            {result.passed} / {result.total} passed · {result.ms.toFixed(0)} ms
          </span>
        )}
      </div>

      {result.compileError && <pre className="whitespace-pre-wrap rounded-md border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs text-rose-300">{result.compileError}</pre>}

      {result.cases.length > 0 && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {result.cases.map((c, i) => (
              <button
                key={c.index}
                onClick={() => setSelected(i)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ring-1 transition-colors ${
                  current === c ? "bg-raised text-zinc-100 ring-zinc-500" : "text-zinc-400 ring-line hover:bg-raised"
                }`}
              >
                <span className={`size-1.5 rounded-full ${c.passed ? "bg-emerald-500" : "bg-rose-500"}`} />
                Test {c.index + 1}
              </button>
            ))}
          </div>
          {current && <CaseView c={current} />}
        </>
      )}
    </div>
  );
}

const clip = (s: string, n = 800) => (s.length > n ? `${s.slice(0, n)}… (${s.length} characters)` : s);

function CaseView({ c }: { c: CaseResult }) {
  return (
    <div className="space-y-3">
      <Field label="Input" value={clip(c.input)} />
      <Field label="Expected" value={clip(c.expected)} />
      {c.error ? (
        <Field label="Error" value={c.error} tone="error" />
      ) : (
        <Field label="Your output" value={clip(c.actual ?? "")} tone={c.passed ? undefined : "error"} />
      )}
      <div className="text-xs text-zinc-500">
        {c.example ? "Example" : "Hidden test"} · {c.ms.toFixed(1)} ms
      </div>
    </div>
  );
}

function Field({ label, value, tone }: { label: string; value: string; tone?: "error" }) {
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-zinc-500">{label}</div>
      <pre
        className={`whitespace-pre-wrap break-all rounded-lg px-3 py-2 font-mono text-xs ring-1 ${
          tone ? "bg-rose-500/10 text-rose-300 ring-rose-500/30" : "bg-canvas text-zinc-200 ring-line"
        }`}
      >
        {value}
      </pre>
    </div>
  );
}
