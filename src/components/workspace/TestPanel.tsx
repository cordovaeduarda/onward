"use client";

import { useState, type ReactNode } from "react";
import { AlertIcon, buttonStyles, CheckIcon, ChevronRightIcon, CrossIcon, Fold, FoldArrow, Tabs } from "@/components/ui";
import type { CaseResult, RunMode, RunResult } from "@/lib/runner/harness";
import { TIME_LIMIT_MS } from "@/lib/runner/runInWorker";
import { isAccepted, type TestRun } from "./Workspace";

/** Fixed panel under the editor: a one-line summary that opens into the output of each test. */
export function TestPanel({ run, running, onContinue }: { run: TestRun | null; running: RunMode | null; onContinue: () => void }) {
  const [tab, setTab] = useState<"results" | "console">("results");
  const logs = run?.outcome.kind === "result" ? run.outcome.result.logs : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col border-line bg-canvas lg:h-[38%] lg:flex-none lg:border-t">
      <div className="flex h-[42px] shrink-0 items-end gap-3 border-b border-line pl-4 pr-3.5 sm:pl-6">
        <Tabs
          small
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "results", label: "Test results" },
            { id: "console", label: logs.length ? `Console (${logs.length})` : "Console" },
          ]}
        />
        {isAccepted(run) && !running && (
          <button className={`${buttonStyles.quiet} mb-1.5 ml-auto !text-accent`} onClick={onContinue}>
            Continue to interview <ChevronRightIcon className="size-3.5" />
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3.5 pt-2 text-[13px] sm:px-4" aria-live="polite">
        {running ? (
          <p className="flex items-center gap-2.5 p-2 text-muted">
            <span className="size-3 animate-spin rounded-full border-2 border-track border-t-ink" />
            Running {running === "all" ? "every test" : "the examples"}…
          </p>
        ) : tab === "console" ? (
          <pre className="whitespace-pre-wrap p-2 font-mono text-[12.5px] text-ink">{logs.join("\n") || <span className="font-sans text-[13px] text-muted">What you print with console.log shows up here.</span>}</pre>
        ) : (
          <Results run={run} />
        )}
      </div>
    </div>
  );
}

function Results({ run }: { run: TestRun | null }) {
  if (!run) {
    return (
      <div className="space-y-1 p-2 text-muted">
        <p>
          <b className="font-semibold text-ink">Run</b> tries your code on the examples. Use it as often as you want. (Ctrl+Enter)
        </p>
        <p>
          <b className="font-semibold text-ink">Submit</b> checks every test and finishes the problem. (Ctrl+Shift+Enter)
        </p>
      </div>
    );
  }
  const { outcome, mode } = run;
  if (outcome.kind === "timeout") {
    return (
      <Failure title={`Stopped after ${TIME_LIMIT_MS / 1000} seconds`}>
        Look for a loop that never ends, or an approach that&apos;s too slow for the large tests.
      </Failure>
    );
  }
  if (outcome.kind === "crash") return <Failure title="The test runner stopped">{outcome.error}</Failure>;
  if (outcome.result.compileError) {
    return (
      <Failure title="Your code has a syntax error">
        <pre className="whitespace-pre-wrap font-mono text-[12.5px] text-bad">{outcome.result.compileError}</pre>
      </Failure>
    );
  }
  // A new run starts closed, so the summary is the first thing you see.
  return <Summary key={`${outcome.result.ms}`} result={outcome.result} mode={mode} />;
}

function Failure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="p-2">
      <p className="flex items-center gap-2.5 text-bad">
        <CrossIcon className="size-3.5" /> {title}
      </p>
      <div className="mt-1.5 pl-6 text-muted">{children}</div>
    </div>
  );
}

function Summary({ result, mode }: { result: RunResult; mode: RunMode }) {
  const [open, setOpen] = useState(false);
  const { passed, total, cases } = result;
  const [openCase, setOpenCase] = useState<number | null>(() => cases.find((c) => !c.passed)?.index ?? null);
  const [Icon, color] = passed === total ? [CheckIcon, "text-good"] : passed === 0 ? [CrossIcon, "text-bad"] : [AlertIcon, "text-warn"];
  const noun = mode === "all" ? "tests" : total === 1 ? "example" : "examples";

  return (
    <>
      <div className="flex flex-wrap items-center">
        <button aria-expanded={open} onClick={() => setOpen(!open)} className={`flex items-center gap-2.5 p-2 ${color}`}>
          <Icon className={`size-3.5 ${passed === total ? "draw-check" : ""}`} />
          {passed === total && total > 1 ? `All ${total} ${noun} passed` : `${passed} of ${total} ${noun} passed`}
          <FoldArrow open={open} className="size-3.5" />
        </button>
        {mode === "examples" && passed === total && <span className="px-2 text-muted">Submit to check every test</span>}
      </div>
      <Fold open={open}>
        <div className="mb-2.5 ml-3.5 mt-0.5 border-l border-muted/45 pl-[18px] font-mono text-[12.5px] leading-[1.6]">
          {cases.map((c, i) => (
            <Case key={c.index} result={c} name={caseName(cases, i)} open={openCase === c.index} onToggle={() => setOpenCase(openCase === c.index ? null : c.index)} />
          ))}
        </div>
      </Fold>
    </>
  );
}

/** "Example 1", "Example 2", then "Test 1", "Test 2" for the hidden ones. */
function caseName(cases: CaseResult[], index: number): string {
  const { example } = cases[index];
  const number = cases.slice(0, index + 1).filter((c) => c.example === example).length;
  return `${example ? "Example" : "Test"} ${number}`;
}

const clip = (text: string, max = 800) => (text.length > max ? `${text.slice(0, max)}… (${text.length} characters)` : text);

/** One test, printed like Node's test runner. */
function Case({ result: c, name, open, onToggle }: { result: CaseResult; name: string; open: boolean; onToggle: () => void }) {
  const actual = clip(c.actual ?? "");
  const expected = clip(c.expected);
  const dim = "text-muted";
  return (
    <div>
      <button aria-expanded={open} onClick={onToggle} className="block w-full py-0.5 text-left transition-colors hover:bg-hover">
        <span className={c.passed ? "text-good" : "text-bad"}>{c.passed ? "✔" : "✖"}</span>{" "}
        <span className={c.passed ? "text-ink" : "text-bad"}>{name}</span> <span className={dim}>({c.ms.toFixed(2)}ms)</span>
      </button>
      <Fold open={open}>
        <pre className="whitespace-pre-wrap pb-3 pl-5 pt-0.5 text-ink [overflow-wrap:anywhere]">
          <span className={dim}>input: </span>   {clip(c.input)}
          {"\n"}
          {c.error ? (
            <>
              <span className={dim}>error: </span>   <span className="text-bad">{c.error}</span>
              {"\n"}
              <span className={dim}>expected:</span> <span className="text-good">{expected}</span>
            </>
          ) : (
            <>
              <span className={dim}>actual: </span>  <span className="text-good">{actual}</span>
              {"\n"}
              <span className={dim}>expected:</span> <span className="text-good">{expected}</span>
              {!c.passed && (
                <>
                  {"\n\n"}Expected values to be equal:{"\n"}
                  <span className="text-good">+ actual</span> <span className="text-bad">- expected</span>
                  {"\n"}
                  <span className="text-good">+ {actual}</span>
                  {"\n"}
                  <span className="text-bad">- {expected}</span>
                </>
              )}
            </>
          )}
        </pre>
      </Fold>
    </div>
  );
}
