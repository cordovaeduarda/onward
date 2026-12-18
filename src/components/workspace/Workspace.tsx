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
  DifficultyBadge,
  ExternalIcon,
  FileIcon,
  LockIcon,
} from "@/components/ui";
import { Sidebar, SidebarItem, SidebarSection } from "@/components/Sidebar";
import { describeInput, format } from "@/lib/runner/harness";
import { runInWorker, type WorkerOutcome } from "@/lib/runner/runInWorker";
import { isDue, markRevealed, recordPass, REVIEW_INTERVALS_DAYS } from "@/lib/progress/model";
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
const DOT = { easy: "bg-emerald-400", medium: "bg-amber-400", hard: "bg-rose-400" };

function Meta({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-[11px] text-zinc-600">{children}</span>;
}

export function Workspace({ problem }: { problem: Problem }) {
  const hydrated = useHydrated();
  const progress = useProgress();

  if (!hydrated) return null;
  if (!isProblemUnlocked(CATALOG, progress, problem)) {
    return (
      <div className="mx-auto mt-32 max-w-sm text-center">
        <div className="mx-auto grid size-10 place-items-center rounded-full bg-surface ring-1 ring-line">
          <LockIcon className="size-4 text-zinc-500" />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-zinc-100">{problem.title} is locked</h1>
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
                      <span className={`size-1.5 rounded-full ${DOT[p.difficulty]}`} />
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
          <div className="flex h-11 shrink-0 items-center gap-3 border-b border-line px-5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">{tabTitle}</span>
            <span className="text-zinc-700">/</span>
            <h1 className="truncate text-sm font-semibold text-zinc-100">{problem.title}</h1>
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>
          {reviewMode && (
            <div className="border-b border-line bg-accent/10 px-5 py-2 text-xs text-zinc-300">
              <span className="font-semibold text-zinc-100">Review.</span> Solve it again from a blank editor without looking at the solution.
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 text-[14px] text-zinc-300">
            {tab === "description" && <Description problem={problem} />}
            {tab === "hints" && <Hints problem={problem} />}
            {tab === "solution" && <Solution problem={problem} reviewMode={reviewMode} />}
            {tab === "interview" && <InterviewPanel problem={problem} onXp={showToast} />}
          </div>
        </section>

        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-11 shrink-0 items-stretch border-b border-line bg-canvas pr-2">
            <div className="flex items-center gap-2 border-r border-line border-t-2 border-t-accent bg-[#1e1e1e] px-4 font-mono text-xs text-zinc-200">
              <CodeIcon className="size-3.5 text-blue-400" />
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
                Run
              </button>
              <button disabled={!!running} onClick={() => run("all")} className={`${buttonStyles.primary} py-1 text-xs`} title="Ctrl+Shift+Enter">
                Submit
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-[3] bg-[#1e1e1e]">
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
        {entry && !reviewMode && (
          <span className="flex items-center gap-1 text-emerald-400">
            <CheckIcon className="size-3" /> solved
          </span>
        )}
      </StatusBar>

      {toast && (
        <div className="fixed bottom-10 right-4 z-50 flex items-center gap-3 rounded-md border border-line bg-raised px-4 py-2.5 text-sm shadow-2xl shadow-black/50">
          <span className="rounded bg-accent px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">+{toast.xp} xp</span>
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
          <div className="space-y-1.5 rounded-md border border-line bg-canvas p-3.5 font-mono text-[13px]">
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
        <div key={i} className="rounded-md border border-line bg-canvas p-4 text-sm">
          <div className="mb-1 text-xs font-medium text-zinc-500">Hint {i + 1}</div>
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
        <div className="rounded-md border border-line bg-canvas p-3">
          <div className="text-xs text-zinc-500">Time</div>
          <div className="mt-0.5 font-mono text-zinc-100">{problem.complexity.time}</div>
        </div>
        <div className="rounded-md border border-line bg-canvas p-3">
          <div className="text-xs text-zinc-500">Space</div>
          <div className="mt-0.5 font-mono text-zinc-100">{problem.complexity.space}</div>
        </div>
      </div>
      <pre className="overflow-x-auto rounded-md border border-line bg-[#1e1e1e] p-4 font-mono text-[13px] leading-relaxed text-zinc-200">{problem.solution}</pre>
    </div>
  );
}
