"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATALOG } from "@/content";
import { buttonStyles, ChevronLeftIcon, LockIcon, StepNode } from "@/components/ui";
import { emptyPlan, getPlan, questionsToRevisit, savePlan, type Plan } from "@/lib/progress/journal";
import { milestones } from "@/lib/progress/milestones";
import { isDue, recordPass, type Progress } from "@/lib/progress/model";
import { getSchedule } from "@/lib/progress/schedule";
import { getProgress, setProgress, useHydrated, useProgress } from "@/lib/progress/store";
import { clock, finishAttempt } from "@/lib/progress/timing";
import { isProblemUnlocked, unlockHint } from "@/lib/progress/unlocks";
import type { RunMode } from "@/lib/runner/harness";
import { runInWorker, type WorkerOutcome } from "@/lib/runner/runInWorker";
import { starterCode } from "@/lib/starter";
import type { Problem } from "@/lib/types";
import { Celebration, type Win } from "./Celebration";
import { InterviewStep } from "./InterviewStep";
import { SolveStep } from "./SolveStep";
import { TimerBar } from "./TimerBar";
import { UnderstandStep } from "./UnderstandStep";
import { useSolveTimer } from "./useSolveTimer";

const STEPS = [
  { id: "understand", label: "Understand" },
  { id: "solve", label: "Solve" },
  { id: "interview", label: "Interview" },
] as const;
type Step = (typeof STEPS)[number]["id"];

export interface TestRun {
  mode: RunMode;
  outcome: WorkerOutcome;
}

export const isAccepted = (run: TestRun | null): boolean =>
  run?.mode === "all" && run.outcome.kind === "result" && run.outcome.result.status === "accepted";

export function Workspace({ problem }: { problem: Problem }) {
  const hydrated = useHydrated();
  const progress = useProgress();

  if (!hydrated) return <main className="flex-1" />;
  if (!isProblemUnlocked(CATALOG, progress, problem)) {
    return (
      <main className="grid flex-1 place-items-center px-6 text-center">
        <div className="max-w-sm">
          <LockIcon className="mx-auto size-6 text-muted" />
          <h1 className="mt-4 text-2xl font-semibold text-ink">{problem.title} is locked</h1>
          <p className="mb-6 mt-1.5 text-muted">{unlockHint(CATALOG, progress, problem)}.</p>
          <Link href="/problems" className={buttonStyles.secondary}>
            Back to problems
          </Link>
        </div>
      </main>
    );
  }
  return <Steps key={problem.id} problem={problem} />;
}

/** Holds everything that has to survive moving between the three steps. */
function Steps({ problem }: { problem: Problem }) {
  const progress = useProgress();
  const entry = progress.problems[problem.id];

  // Decided once on open: a due review starts from a blank editor and a blank plan.
  const [reviewMode] = useState(() => isDue(getProgress().problems[problem.id], new Date()));
  const [revisit] = useState(() => (reviewMode ? questionsToRevisit(getProgress(), problem.id) : []));
  const [firstStep] = useState<Step>(() => {
    const { problems, drafts } = getProgress();
    return !reviewMode && (problems[problem.id] || drafts[problem.id]) ? "solve" : "understand";
  });
  const [code, setCode] = useState(() => (reviewMode ? undefined : getProgress().drafts[problem.id]) ?? starterCode(problem));
  const [plan, setPlan] = useState<Plan>(() => (reviewMode ? emptyPlan() : getPlan(getProgress(), problem.id)));
  const [run, setRun] = useState<TestRun | null>(null);
  const [running, setRunning] = useState<RunMode | null>(null);
  const [win, setWin] = useState<Win | null>(null);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const winTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Latest editor text, so a run started right after typing never sees a stale render.
  const codeRef = useRef(code);
  useEffect(() => () => clearTimeout(winTimer.current), []);

  // The step lives in the URL, so the browser's back button moves between steps.
  const fromUrl = useSearchParams().get("step");
  const step = STEPS.find((s) => s.id === fromUrl)?.id ?? firstStep;
  const goTo = (id: Step) => window.history.pushState(null, "", `?step=${id}`);

  const timer = useSolveTimer(problem.id, { visible: step === "solve", fresh: reviewMode, solved: !!entry && !reviewMode });

  const changeCode = (value: string) => {
    setCode(value);
    codeRef.current = value;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setProgress((p) => ({ ...p, drafts: { ...p.drafts, [problem.id]: value } })), 400);
  };

  const changePlan = (next: Plan) => {
    setPlan(next);
    setProgress((p) => savePlan(p, problem.id, next));
  };

  /** Saves new progress and celebrates what changed. */
  const celebrate = (next: Progress, message: string) => {
    const before = getProgress();
    setProgress(next);
    const found = milestones(CATALOG, before, next, new Date());
    setWin({ xp: next.xp - before.xp, from: before.xp, to: next.xp, message, milestones: found });
    clearTimeout(winTimer.current);
    winTimer.current = setTimeout(() => setWin(null), found.length ? 9000 : 5000);
  };

  const runTests = async (mode: RunMode) => {
    if (running) return;
    setRunning(mode);
    const finished: TestRun = { mode, outcome: await runInWorker(problem, codeRef.current, mode) };
    setRun(finished);
    setRunning(null);
    if (!isAccepted(finished)) return;

    const time = timer.stop();
    const honest = !getProgress().revealed[problem.id];
    const { progress: passed, kind } = recordPass(getProgress(), problem, new Date());
    const { progress: next, isBest } = time === null ? { progress: passed, isBest: false } : finishAttempt(passed, problem.id, time, honest);
    const took = time === null ? "" : ` in ${clock(time)}${isBest ? ", your best yet" : ""}`;
    const days = getSchedule(next).days[next.problems[problem.id].stage];
    const back = `in ${days} day${days > 1 ? "s" : ""}`;
    celebrate(
      next,
      kind === "first-solve" ? `Solved${took}. First review ${back}.` : kind === "review" ? `Review passed${took}. Next one ${back}.` : `Passed${took}. Extra practice earns no XP until the next review.`,
    );
  };

  const solved = isAccepted(run) || (!!entry && !reviewMode);
  const done: Record<Step, boolean> = {
    understand: step !== "understand" || plan.every((answer) => answer.trim()),
    solve: solved,
    interview: false,
  };

  return (
    <div className="workspace bg-canvas flex min-w-0 flex-1 flex-col">
      <header className="hide-with-keyboard grid h-[53px] shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-line px-3 sm:px-5">
        <Link href="/problems" className="flex w-fit items-center gap-1 text-muted transition-colors hover:text-ink">
          <ChevronLeftIcon /> <span className="hidden sm:inline">Problems</span>
        </Link>
        <nav aria-label="Steps" className="flex items-center gap-2 sm:gap-3">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2 sm:gap-3">
              {i > 0 && <span className={`h-0.5 w-4 sm:w-9 ${done[STEPS[i - 1].id] ? "bg-accent" : "bg-line"}`} />}
              <button
                onClick={() => goTo(s.id)}
                aria-current={step === s.id ? "step" : undefined}
                className={`flex items-center gap-2 transition-colors ${step === s.id ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
              >
                <StepNode size={24} state={step === s.id ? "current" : done[s.id] ? "done" : "todo"}>
                  {i + 1}
                </StepNode>
                <span className={step === s.id ? "" : "hidden sm:inline"}>{s.label}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="justify-self-end">{step === "solve" && <TimerBar problem={problem} timer={timer} />}</div>
      </header>

      {step === "understand" && <UnderstandStep problem={problem} plan={plan} onPlan={changePlan} revisit={revisit} reviewMode={reviewMode} onDone={() => goTo("solve")} />}
      {step === "solve" && (
        <SolveStep
          problem={problem}
          reviewMode={reviewMode}
          code={code}
          onCode={changeCode}
          plan={plan}
          onPlan={changePlan}
          run={run}
          running={running}
          onRun={runTests}
          onContinue={() => goTo("interview")}
        />
      )}
      {step === "interview" && <InterviewStep key={entry?.reviews} problem={problem} code={code} solved={solved} onFinish={celebrate} onSolve={() => goTo("solve")} />}

      {win && <Celebration key={win.to + win.message} win={win} onClose={() => setWin(null)} />}
    </div>
  );
}
