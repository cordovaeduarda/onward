"use client";

import { useEffect, useRef, useState } from "react";
import { HighlightedCode } from "@/components/HighlightedCode";
import { Markdown } from "@/components/Markdown";
import { buttonStyles, CodeIcon, ExternalIcon, PlayIcon, SendIcon, Tabs } from "@/components/ui";
import type { Plan } from "@/lib/progress/journal";
import { markRevealed } from "@/lib/progress/model";
import { setProgress, useProgress } from "@/lib/progress/store";
import { describeInput, format, type RunMode } from "@/lib/runner/harness";
import { starterCode } from "@/lib/starter";
import type { Problem } from "@/lib/types";
import { CodeEditor, type CodeEditorHandle } from "./CodeEditor";
import { CodeKeys } from "./CodeKeys";
import { PLAN_PROMPTS, ProblemMeta } from "./ProblemInfo";
import { TestPanel } from "./TestPanel";
import { PlanField } from "./UnderstandStep";
import type { TestRun } from "./Workspace";

type Tab = "description" | "plan" | "hints" | "solution";
const TABS: { id: Tab; label: string }[] = [
  { id: "description", label: "Description" },
  { id: "plan", label: "My plan" },
  { id: "hints", label: "Hints" },
  { id: "solution", label: "Solution" },
];

type Pane = "problem" | "code" | "tests";
const PANES: { id: Pane; label: string }[] = [
  { id: "problem", label: "Problem" },
  { id: "code", label: "Code" },
  { id: "tests", label: "Tests" },
];

/** Step 2: the problem on the left, the editor and its tests on the right. Small screens show one of the three at a time. */
export function SolveStep({
  problem,
  reviewMode,
  code,
  onCode,
  plan,
  onPlan,
  run,
  running,
  onRun,
  onContinue,
}: {
  problem: Problem;
  reviewMode: boolean;
  code: string;
  onCode: (code: string) => void;
  plan: Plan;
  onPlan: (plan: Plan) => void;
  run: TestRun | null;
  running: RunMode | null;
  onRun: (mode: RunMode) => void;
  onContinue: () => void;
}) {
  const editor = useRef<CodeEditorHandle>(null);
  const [tab, setTab] = useState<Tab>("description");
  const [pane, setPane] = useState<Pane>("code");
  const start = (mode: RunMode) => {
    setPane("tests");
    onRun(mode);
  };
  const reset = () => editor.current?.replace(starterCode(problem));
  // The editor binds its shortcuts once, so they go through a ref to the latest callback.
  const runRef = useRef(start);
  useEffect(() => {
    runRef.current = start;
  });

  const runButtons = (
    <>
      <button className={buttonStyles.quiet} disabled={!!running} onClick={() => start("examples")} title="Run the examples (Ctrl+Enter)">
        <PlayIcon className="size-3.5 text-good" /> Run
      </button>
      <button className={buttonStyles.quiet} disabled={!!running} onClick={() => start("all")} title="Check every test and finish the problem (Ctrl+Shift+Enter)">
        <SendIcon className="size-3.5 text-accent" /> Submit
      </button>
    </>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="flex h-11 shrink-0 items-end justify-between border-b border-line pl-4 pr-1 lg:hidden">
        <Tabs small tabs={PANES} value={pane} onChange={setPane} />
        <div className="flex h-full items-center">{runButtons}</div>
      </div>

      <section className={`${pane === "problem" ? "flex" : "hidden"} min-h-0 flex-1 flex-col overflow-y-auto border-line lg:flex lg:w-2/5 lg:flex-none lg:overflow-hidden lg:border-r`}>
        <div className="border-b border-line px-4 pt-5 sm:px-6">
          <h1 className="text-[22px] font-semibold leading-tight text-ink">{problem.title}</h1>
          <ProblemMeta problem={problem} reviewMode={reviewMode} />
          <Tabs tabs={TABS} value={tab} onChange={setTab} />
        </div>
        <div className="flex-1 px-4 py-[22px] sm:px-6 lg:overflow-y-auto">
          {tab === "description" && <Description problem={problem} />}
          {tab === "plan" && (
            <div className="space-y-5">
              {PLAN_PROMPTS.map((prompt, i) => (
                <div key={prompt.title}>
                  <label htmlFor={`my-plan-${i}`} className="font-semibold text-ink">
                    {prompt.title}
                  </label>
                  <PlanField id={`my-plan-${i}`} index={i} plan={plan} onPlan={onPlan} />
                </div>
              ))}
            </div>
          )}
          {tab === "hints" && <Hints problem={problem} />}
          {tab === "solution" && <Solution problem={problem} reviewMode={reviewMode} />}
        </div>
      </section>

      <section className={`${pane === "problem" ? "hidden" : "flex"} min-h-0 min-w-0 flex-1 flex-col bg-inset lg:flex`}>
        <div className="hidden h-11 shrink-0 items-center border-b border-line bg-side pr-3.5 lg:flex">
          {/* One pixel taller than the bar, so the tab runs into the editor. */}
          <div className="-mb-px flex h-[45px] min-w-0 items-center gap-2 border-r border-line bg-inset font-mono text-[13px] text-ink shadow-[inset_0_2px_var(--accent)] px-[18px]">
            <CodeIcon className="size-3.5 text-accent" />
            <span className="truncate">{problem.id}.ts</span>
          </div>
          <div className="ml-auto flex items-center gap-0.5">
            <button className={`${buttonStyles.quiet} !text-muted`} onClick={reset} title="Back to the starter code. Ctrl+Z undoes it.">
              Reset
            </button>
            {runButtons}
          </div>
        </div>
        <div className={`${pane === "code" ? "block" : "hidden"} min-h-0 flex-1 lg:block`}>
          <CodeEditor ref={editor} initialValue={code} onChange={onCode} onRun={() => runRef.current("examples")} onSubmit={() => runRef.current("all")} />
        </div>
        {pane === "code" && <CodeKeys editor={editor} onReset={reset} />}
        <div className={`${pane === "tests" ? "flex" : "hidden"} min-h-0 flex-1 flex-col lg:contents`}>
          <TestPanel run={run} running={running} onContinue={onContinue} />
        </div>
      </section>
    </div>
  );
}

function Description({ problem }: { problem: Problem }) {
  return (
    <div className="space-y-4">
      <Markdown text={problem.description} />
      {problem.tests
        .filter((t) => t.example)
        .map((t, i) => (
          <div key={i} className="rounded-md border border-soft bg-inset px-3.5 py-3">
            <pre className="whitespace-pre-wrap font-mono text-[13px] text-ink [overflow-wrap:anywhere]">
              <span className="text-muted">Input: </span> {describeInput(problem, t)}
              {"\n"}
              <span className="text-muted">Output:</span> {format(t.expected)}
            </pre>
            {t.explanation && <p className="mt-1.5 text-[13px] text-muted">{t.explanation}</p>}
          </div>
        ))}
      <div>
        <h2 className="mb-1 font-semibold text-ink">Constraints</h2>
        <ul className="list-disc space-y-0.5 pl-5">
          {problem.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <a href={problem.leetcode} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink">
        Original problem on LeetCode <ExternalIcon className="size-3.5" />
      </a>
    </div>
  );
}

function Hints({ problem }: { problem: Problem }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="space-y-3">
      <p className="text-muted">Hints are free. Take one, then try again before the next.</p>
      {problem.hints.slice(0, shown).map((hint, i) => (
        <div key={i} className="border-l-2 border-accent py-0.5 pl-3.5">
          <div className="text-[12.5px] text-muted">Hint {i + 1}</div>
          <Markdown text={hint} />
        </div>
      ))}
      {shown < problem.hints.length && (
        <button className={buttonStyles.secondary} onClick={() => setShown(shown + 1)}>
          Show hint {shown + 1} of {problem.hints.length}
        </button>
      )}
    </div>
  );
}

function Solution({ problem, reviewMode }: { problem: Problem; reviewMode: boolean }) {
  const progress = useProgress();
  const solved = !!progress.problems[problem.id];
  // Reading the solution after solving is encouraged; before solving (or during a review) it costs the XP.
  const costly = !solved || reviewMode;
  const [open, setOpen] = useState(!costly || !!progress.revealed[problem.id]);

  if (!open) {
    return (
      <div className="space-y-4">
        <p>
          If you open the solution now, your next submit earns <b className="font-semibold text-ink">no XP</b>
          {solved ? " and the reviews start over" : ""}. Try the hints first.
        </p>
        <button
          className={buttonStyles.secondary}
          onClick={() => {
            setProgress((p) => markRevealed(p, problem.id));
            setOpen(true);
          }}
        >
          Show the solution
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <Markdown text={problem.approach} />
      <dl className="flex flex-wrap gap-x-8 gap-y-1">
        {Object.entries(problem.complexity).map(([name, value]) => (
          <div key={name} className="flex gap-2">
            <dt className="capitalize text-muted">{name}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <pre className="overflow-x-auto rounded-md border border-soft bg-inset px-3.5 py-3 font-mono text-[13px] leading-relaxed text-ink"><HighlightedCode code={problem.solution.trim()} /></pre>
    </div>
  );
}
