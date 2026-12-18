"use client";

import { useState } from "react";
import { CheckIcon, Count, Tabs } from "@/components/ui";

const CrossIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
import type { CaseResult } from "@/lib/runner/harness";
import { TIME_LIMIT_MS, type WorkerOutcome } from "@/lib/runner/runInWorker";

const STATUS = {
  accepted: { label: "Accepted", color: "text-emerald-300", badge: "bg-emerald-400/15 text-emerald-300" },
  "wrong-answer": { label: "Wrong answer", color: "text-rose-300", badge: "bg-rose-400/15 text-rose-300" },
  "runtime-error": { label: "Runtime error", color: "text-rose-300", badge: "bg-rose-400/15 text-rose-300" },
  "compile-error": { label: "Compile error", color: "text-rose-300", badge: "bg-rose-400/15 text-rose-300" },
} as const;

export function ResultsPanel({ outcome, running }: { outcome: WorkerOutcome | null; running: "examples" | "all" | null }) {
  const [tab, setTab] = useState<"results" | "console">("results");
  const logs = outcome?.kind === "result" ? outcome.result.logs : [];

  return (
    <>
      <div className="flex h-12 shrink-0 items-center border-b border-line px-4">
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "results", label: "Test results" },
          { id: "console", label: <>Console {logs.length > 0 && <Count>{logs.length}</Count>}</> },
        ]}
      />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5 text-sm">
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
      <div className="max-w-lg leading-relaxed text-zinc-500">
        <b className="font-medium text-zinc-200">Run</b> checks the examples (Ctrl+Enter). <b className="font-medium text-zinc-200">Submit</b> runs every test
        and counts toward your progress (Ctrl+Shift+Enter).
      </div>
    );
  }
  if (outcome.kind === "timeout") {
    return (
      <div>
        <div className="text-base font-semibold text-rose-300">Time limit exceeded</div>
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
      <div className="flex items-center gap-3">
        <span className={`grid size-8 place-items-center rounded-lg ${status.badge}`}>
          {result.status === "accepted" ? <CheckIcon className="size-4" /> : <CrossIcon className="size-4" />}
        </span>
        <div>
          <div className={`text-base font-semibold leading-tight ${status.color}`}>{status.label}</div>
          {result.status !== "compile-error" && (
            <div className="text-xs text-zinc-500">
              {result.passed} / {result.total} tests passed · {result.ms.toFixed(0)} ms
            </div>
          )}
        </div>
      </div>

      {result.compileError && <pre className="whitespace-pre-wrap rounded-md border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs text-rose-300">{result.compileError}</pre>}

      {result.cases.length > 0 && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {result.cases.map((c, i) => (
              <button
                key={c.index}
                onClick={() => setSelected(i)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition-colors ${
                  current === c ? "bg-white/[0.08] text-zinc-100 ring-white/[0.12]" : "text-zinc-400 ring-line hover:bg-white/[0.04]"
                }`}
              >
                <span className={`size-1.5 rounded-full ${c.passed ? "bg-emerald-400" : "bg-rose-400"}`} />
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
          tone ? "bg-rose-500/10 text-rose-300 ring-rose-500/25" : "bg-editor text-zinc-200 ring-line"
        }`}
      >
        {value}
      </pre>
    </div>
  );
}
