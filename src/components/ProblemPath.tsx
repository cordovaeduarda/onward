"use client";

import Link from "next/link";
import { useState } from "react";
import { CATALOG, getPattern, STAGES } from "@/content";
import { isDue, type Progress } from "@/lib/progress/model";
import { useNow, useProgress } from "@/lib/progress/store";
import { isPatternUnlocked, isProblemUnlocked, nextNewProblem, patternTiers, problemsInPattern, unlockHint } from "@/lib/progress/unlocks";
import type { Pattern, PatternId, Problem } from "@/lib/types";
import { buttonStyles, Card, CheckIcon, CircleIcon, DifficultyLabel, Fold, FoldArrow, LockIcon, Page, PageTitle, ReviewIcon, StepNode } from "./ui";

export function ProblemPath() {
  const now = useNow();
  if (!now) return <Page>{null}</Page>;
  return <Path now={now} />;
}

const stages = (() => {
  const tiers = patternTiers(CATALOG.patterns);
  return STAGES.map((name, tier) => ({ name, patterns: CATALOG.patterns.filter((p) => tiers.get(p.id) === tier) }));
})();

function Path({ now }: { now: Date }) {
  const progress = useProgress();
  const next = nextNewProblem(CATALOG, progress);
  const [openId, setOpenId] = useState<PatternId | null>(next?.pattern ?? null);

  return (
    <Page>
      <PageTitle
        title="Your path"
        action={
          next && (
            <Link href={`/problems/${next.id}`} className={`${buttonStyles.primary} max-w-full`}>
              <span className="truncate">Continue with {next.title}</span>
            </Link>
          )
        }
      >
        Click a pattern to open its problems. Two solves open the next ones.
      </PageTitle>
      <ol>
        {stages.map(({ name, patterns }, i) => {
          const reached = (stage: { patterns: Pattern[] } | undefined) => !!stage?.patterns.some((p) => isPatternUnlocked(CATALOG, progress, p.id));
          const problems = patterns.flatMap((p) => problemsInPattern(CATALOG, p.id));
          const solved = problems.filter((p) => progress.problems[p.id]).length;
          return (
            <li key={name} className="flex gap-3 sm:gap-[18px]">
              <div className="flex flex-col items-center">
                <StepNode state={reached(stages[i]) ? "current" : "todo"}>{i + 1}</StepNode>
                {i < stages.length - 1 && <span className={`w-0.5 flex-1 ${reached(stages[i + 1]) ? "bg-accent" : "bg-line"}`} />}
              </div>
              <div className="min-w-0 flex-1 pb-6">
                <div className="mb-2.5 flex min-h-[30px] items-center gap-2.5">
                  <h2 className="text-base font-semibold text-ink">{name}</h2>
                  <span className="text-[12.5px] text-muted">{reached(stages[i]) ? `${solved} of ${problems.length} solved` : "Locked"}</span>
                </div>
                {/* Always three columns, so a card is the same size however many share its stage. */}
                <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {patterns.map((p) => (
                    <PatternCard
                      key={p.id}
                      pattern={p}
                      progress={progress}
                      now={now}
                      next={next}
                      open={openId === p.id}
                      onToggle={() => setOpenId(openId === p.id ? null : p.id)}
                    />
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}

function PatternCard({
  pattern,
  progress,
  now,
  next,
  open,
  onToggle,
}: {
  pattern: Pattern;
  progress: Progress;
  now: Date;
  next: Problem | undefined;
  open: boolean;
  onToggle: () => void;
}) {
  const problems = problemsInPattern(CATALOG, pattern.id);
  const solved = problems.filter((p) => progress.problems[p.id]).length;
  const unlocked = isPatternUnlocked(CATALOG, progress, pattern.id);
  const here = next?.pattern === pattern.id;

  const header = (
    <>
      <span className="flex items-start gap-2.5">
        <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">{pattern.name}</span>
        <span className="mt-1 text-muted">{unlocked ? <FoldArrow open={open} /> : <LockIcon />}</span>
      </span>
      <span className="mb-3 mt-0.5 block text-[12.5px] text-muted">
        {here && <span className="font-semibold text-accent">You&apos;re here · </span>}
        {unlocked ? `${solved} of ${problems.length} solved` : `Needs ${pattern.requires.map((id) => getPattern(id).name).join(" and ")}`}
      </span>
      <span className="flex gap-[3px]" aria-hidden>
        {problems.map((p, i) => (
          <i key={p.id} className={`h-[5px] flex-1 rounded-sm transition-colors ${i < solved ? "bg-accent" : "bg-track"}`} />
        ))}
      </span>
    </>
  );

  if (!unlocked) {
    return (
      <Card>
        <div className="px-4 py-[15px] opacity-55">{header}</div>
      </Card>
    );
  }
  return (
    <Card className="overflow-hidden">
      <button aria-expanded={open} onClick={onToggle} className="block w-full px-4 py-[15px] text-left transition-colors hover:bg-hover">
        {header}
      </button>
      <Fold open={open}>
        <ul className="border-t border-soft px-2 pb-2 pt-1.5">
          {problems.map((p) => (
            <ProblemRow key={p.id} problem={p} progress={progress} now={now} isNext={p.id === next?.id} />
          ))}
        </ul>
      </Fold>
    </Card>
  );
}

function ProblemRow({ problem, progress, now, isNext }: { problem: Problem; progress: Progress; now: Date; isNext: boolean }) {
  const entry = progress.problems[problem.id];
  const open = isProblemUnlocked(CATALOG, progress, problem);
  const [Icon, color, status] = isDue(entry, now)
    ? [ReviewIcon, "text-warn", "Review due"]
    : entry
      ? [CheckIcon, "text-good", "Solved"]
      : open
        ? [CircleIcon, "text-muted", "Not solved yet"]
        : [LockIcon, "text-muted", unlockHint(CATALOG, progress, problem)];

  const row = (
    <>
      <Icon className={`mt-0.5 size-4 ${color}`} />
      <span className="sr-only">{status}: </span>
      <span className="min-w-0 flex-1 text-ink">{problem.title}</span>
      {isNext ? <span className="text-[12.5px] font-semibold text-accent">Next</span> : <DifficultyLabel difficulty={problem.difficulty} />}
    </>
  );
  const style = "flex items-start gap-[9px] rounded-lg p-2 text-[13.5px]";
  return (
    <li title={status}>
      {open ? (
        <Link href={`/problems/${problem.id}`} className={`${style} transition-colors hover:bg-hover`}>
          {row}
        </Link>
      ) : (
        <div className={`${style} opacity-55`}>{row}</div>
      )}
    </li>
  );
}
