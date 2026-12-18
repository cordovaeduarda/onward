"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATALOG } from "@/content";
import { Markdown } from "@/components/Markdown";
import { StatusBar } from "@/components/StatusBar";
import {
  ArrowLeftIcon,
  BulbIcon,
  buttonStyles,
  ChatIcon,
  CheckIcon,
  CodeIcon,
  DIFFICULTY_DOT,
  DifficultyBadge,
  ExternalIcon,
  FileIcon,
  LockIcon,
  PlayIcon,
  BoltIcon,
  SendIcon,
} from "@/components/ui";
import { Sidebar, SidebarItem, SidebarSection } from "@/components/Sidebar";
import { describeInput, format } from "@/lib/runner/harness";
import { runInWorker, type WorkerOutcome } from "@/lib/runner/runInWorker";
import { isDue, markRevealed, recordPass, REVIEW_INTERVALS_DAYS, XP_BY_DIFFICULTY } from "@/lib/progress/model";
import { getProgress, setProgress, useHydrated, useProgress } from "@/lib/progress/store";
import { isProblemUnlocked, unlockHint } from "@/lib/progress/unlocks";
import { starterCode } from "@/lib/starter";
import type { Problem } from "@/lib/types";
import { CodeEditor } from "./CodeEditor";
import { InterviewPanel } from "./InterviewPanel";
import { ResultsPanel } from "./ResultsPanel";

type Tab = "description" | "hints" | "solution" | "interview";
type Toast = { xp: number; message: string };

const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 };

function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-[11px] tabular-nums text-zinc-600">{children}</span>;
}

export function Workspace({ problem }: { problem: Problem }) {
  const hydrated = useHydrated();
  const progress = useProgress();

  if (!hydrated) return null;
  if (!isProblemUnlocked(CATALOG, progress, problem)) {
    return (
      <div className="mx-auto mt-32 max-w-sm text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-accent/10 text-accent-soft ring-1 ring-inset ring-accent/20">
          <LockIcon className="size-5" />
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-zinc-50">{problem.title} is locked</h1>
        <p className="mt-1.5 text-sm text-zinc-500">{unlockHint(CATALOG, progress, problem)}.</p>
        <Link href="/#patterns" className={`${buttonStyles.secondary} mt-6`}>
          <ArrowLeftIcon className="size-3.5" /> Back to patterns
        </Link>
      </div>
    );
  }
  return <Solver key={problem.id} problem={problem} />;
}

function Solver({ problem }: { problem: Problem }) {
  const progress = useProgress();
  const entry = progress.problems[problem.id];
  // Decided once on open: a due review starts from a blank editor.
  const [reviewMode] = useState(() => isDue(getProgress().problems[problem.id], new Date()));
  const [code, setCode] = useState(() => (reviewMode ? undefined : getProgress().drafts[problem.id]) ?? starterCode(problem));
  const [tab, setTab] = useState<Tab>("description");
  const [outcome, setOutcome] = useState<WorkerOutcome | null>(null);
  const [running, setRunning] = useState<"examples" | "all" | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Latest editor text, so a run started right after typing never sees a stale render.
  const codeRef = useRef(code);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const onChange = (value: string) => {
    setCode(value);
    codeRef.current = value;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setProgress((p) => ({ ...p, drafts: { ...p.drafts, [problem.id]: value } })), 400);
  };

  const showToast = (xp: number, message: string) => {
    setToast({ xp, message });
    setTimeout(() => setToast(null), 5000);
  };

  const run = async (mode: "examples" | "all") => {
    if (running) return;
    setRunning(mode);
    const result = await runInWorker(problem, codeRef.current, mode);
    setOutcome(result);
    setRunning(null);
    if (mode === "all" && result.kind === "result" && result.result.status === "accepted") {
      const out = recordPass(getProgress(), problem, new Date());
      setProgress(out.progress);
      const days = REVIEW_INTERVALS_DAYS[out.progress.problems[problem.id].stage];
      const message =
        out.kind === "first-solve"
          ? `Solved. First review in ${days} day${days > 1 ? "s" : ""}.`
          : out.kind === "review"
            ? `Review passed. Next review in ${days} days.`
            : "Accepted. Extra practice earns no XP until the next review is due.";
      showToast(out.xpGained, message);
      if (out.kind !== "practice") setTab("interview");
    }
  };

  // Editor keyboard shortcuts are bound once, so route them through a ref to the latest `run`.
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });

  const pattern = CATALOG.patterns.find((p) => p.id === problem.pattern)!;
  const siblings = CATALOG.problems
    .filter((p) => p.pattern === problem.pattern)
    .sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]);
  const tabTitle = { description: "Description", hints: "Hints", solution: "Solution", interview: "Interview" }[tab];

  return (
    <div className="flex h-screen flex-col">
      <div className="flex min-h-0 flex-1">
        <Sidebar>
          <SidebarSection>
            <SidebarItem icon={ArrowLeftIcon} label="All patterns" href="/#patterns" />
          </SidebarSection>
          <SidebarSection title="Problem">
            <SidebarItem icon={FileIcon} label="Description" active={tab === "description"} onClick={() => setTab("description")} />
            <SidebarItem icon={BulbIcon} label="Hints" active={tab === "hints"} onClick={() => setTab("hints")} trailing={<Meta>{problem.hints.length}</Meta>} />
            <SidebarItem icon={CodeIcon} label="Solution" active={tab === "solution"} onClick={() => setTab("solution")} />
            <SidebarItem icon={ChatIcon} label="Interview" active={tab === "interview"} onClick={() => setTab("interview")} trailing={<Meta>{problem.interview.length}</Meta>} />
          </SidebarSection>
          <SidebarSection title={pattern.name}>
            {siblings.map((p) => {
              const open = isProblemUnlocked(CATALOG, progress, p);
              const done = !!progress.problems[p.id];
              return (
                <SidebarItem
                  key={p.id}
                  label={p.title}
                  active={p.id === problem.id}
                  href={open && p.id !== problem.id ? `/problems/${p.id}` : undefined}
                  muted={!open}
                  trailing={
                    done ? (
                      <CheckIcon className="size-3.5 text-emerald-400" />
                    ) : open ? (
                      <span className={`size-1.5 rounded-full ${DIFFICULTY_DOT[p.difficulty]}`} />
                    ) : (
                      <LockIcon className="size-3.5" />
                    )
                  }
                />
              );
            })}
          </SidebarSection>
        </Sidebar>

        <section className="flex w-[40%] min-w-[360px] max-w-[640px] shrink-0 flex-col border-r border-line bg-surface">
          <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-6 text-xs text-zinc-500">
            <span>{pattern.name}</span>
            <span className="text-zinc-700">/</span>
            <span className="font-medium text-zinc-300">{tabTitle}</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-6 text-[14px] text-zinc-300">
            <div className="mb-6">
              <h1 className="text-[22px] font-semibold leading-tight tracking-tight text-zinc-50">{problem.title}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <DifficultyBadge difficulty={problem.difficulty} />
                {entry && !reviewMode && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
                    <CheckIcon className="size-3" /> Solved
                  </span>
                )}
                {(!entry || reviewMode) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-zinc-300 ring-1 ring-inset ring-white/[0.06]">
                    <BoltIcon className="size-3 text-amber-300" />+{XP_BY_DIFFICULTY[problem.difficulty] / (reviewMode ? 2 : 1)} XP
                  </span>
                )}
              </div>
              {reviewMode && (
                <div className="mt-4 rounded-lg bg-accent/10 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-300 ring-1 ring-inset ring-accent/20">
                  <span className="font-semibold text-accent-soft">Review.</span> Solve it again from a blank editor without looking at the solution.
                </div>
              )}
            </div>
            {tab === "description" && <Description problem={problem} />}
            {tab === "hints" && <Hints problem={problem} />}
            {tab === "solution" && <Solution problem={problem} reviewMode={reviewMode} />}
            {tab === "interview" && <InterviewPanel problem={problem} onXp={showToast} />}
          </div>
        </section>

        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-12 shrink-0 items-center border-b border-line bg-canvas pl-3 pr-3">
            <div className="flex items-center gap-2 rounded-md bg-white/[0.05] px-2.5 py-1 font-mono text-xs text-zinc-300 ring-1 ring-inset ring-white/[0.05]">
              <CodeIcon className="size-3.5 text-accent-soft" />
              {problem.id}.ts
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                className={`${buttonStyles.ghost} text-xs`}
                onClick={() => {
                  if (window.confirm("Reset the editor to the starter code?")) onChange(starterCode(problem));
                }}
              >
                Reset
              </button>
              <button disabled={!!running} onClick={() => run("examples")} className={`${buttonStyles.secondary} py-1 text-xs`} title="Ctrl+Enter">
                <PlayIcon className="size-3.5" /> Run
              </button>
              <button disabled={!!running} onClick={() => run("all")} className={`${buttonStyles.primary} py-1 text-xs`} title="Ctrl+Shift+Enter">
                <SendIcon className="size-3.5" /> Submit
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-[3] bg-editor">
            <CodeEditor value={code} onChange={onChange} onRun={() => runRef.current("examples")} onSubmit={() => runRef.current("all")} />
          </div>
          <div className="flex min-h-0 flex-[2] flex-col border-t border-line bg-surface">
            <ResultsPanel outcome={outcome} running={running} />
          </div>
        </section>
      </div>

      <StatusBar right={<span>ctrl+enter run · ctrl+shift+enter submit</span>}>
        <span>{pattern.name}</span>
        <span className="text-zinc-300">{problem.title}</span>
      </StatusBar>

      {toast && (
        <div className="animate-toast-in fixed bottom-10 right-5 z-50 flex items-center gap-3 rounded-xl border border-line bg-raised/95 py-2.5 pl-2.5 pr-4 text-sm shadow-2xl shadow-black/60 backdrop-blur">
          <span className="bg-progress inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-white">
            <BoltIcon className="size-3.5" />+{toast.xp} XP
          </span>
          <span className="text-zinc-200">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

function Description({ problem }: { problem: Problem }) {
  const examples = problem.tests.filter((t) => t.example);
  return (
    <div className="space-y-6">
      <Markdown text={problem.description} />
      {examples.map((t, i) => (
        <div key={i}>
          <div className="mb-2 text-sm font-semibold text-zinc-100">Example {i + 1}</div>
          <div className="space-y-1.5 rounded-lg border border-line bg-editor p-4 font-mono text-[13px]">
            <div className="whitespace-pre-wrap break-all">
              <span className="text-zinc-500">Input </span>
              {describeInput(problem, t)}
            </div>
            <div className="break-all">
              <span className="text-zinc-500">Output </span>
              {format(t.expected)}
            </div>
            {t.explanation && <div className="pt-1 font-sans text-sm text-zinc-500">{t.explanation}</div>}
          </div>
        </div>
      ))}
      <div>
        <div className="mb-2 text-sm font-semibold text-zinc-100">Constraints</div>
        <ul className="list-disc space-y-1 pl-5 font-mono text-[13px] text-zinc-400 marker:text-zinc-600">
          {problem.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <a href={problem.leetcode} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-200">
        Original problem on LeetCode <ExternalIcon className="size-3.5" />
      </a>
    </div>
  );
}

function Hints({ problem }: { problem: Problem }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-500">Hints are free. Take one at a time and try again before taking the next.</p>
      {problem.hints.slice(0, shown).map((h, i) => (
        <div key={i} className="rounded-lg border border-line bg-canvas p-4 text-sm">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-300/90"><BulbIcon className="size-3.5" /> Hint {i + 1}</div>
          <Markdown text={h} />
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
        <p className="text-sm text-zinc-400">
          If you reveal the solution now, your next accepted submission earns <b className="font-medium text-zinc-100">no XP</b>
          {solved ? " and the review schedule starts over" : ""}. Try the hints first.
        </p>
        <button
          className={buttonStyles.secondary}
          onClick={() => {
            setProgress((p) => markRevealed(p, problem.id));
            setOpen(true);
          }}
        >
          Reveal solution
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div>
        <div className="mb-1.5 text-sm font-semibold text-zinc-100">Approach</div>
        <p className="text-sm leading-relaxed">{problem.approach}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg border border-line bg-canvas p-3">
          <div className="text-xs text-zinc-500">Time</div>
          <div className="mt-0.5 font-mono text-zinc-100">{problem.complexity.time}</div>
        </div>
        <div className="rounded-lg border border-line bg-canvas p-3">
          <div className="text-xs text-zinc-500">Space</div>
          <div className="mt-0.5 font-mono text-zinc-100">{problem.complexity.space}</div>
        </div>
      </div>
      <pre className="overflow-x-auto rounded-lg border border-line bg-editor p-4 font-mono text-[13px] leading-relaxed text-zinc-200">{problem.solution}</pre>
    </div>
  );
}
