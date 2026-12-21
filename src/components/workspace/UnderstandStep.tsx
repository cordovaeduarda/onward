"use client";

import { Markdown } from "@/components/Markdown";
import { buttonStyles, StepNode } from "@/components/ui";
import type { Plan } from "@/lib/progress/journal";
import { describeInput, format } from "@/lib/runner/harness";
import type { Problem } from "@/lib/types";
import { PLAN_PROMPTS, ProblemMeta } from "./ProblemInfo";

/** Step 1: read the problem and write a short plan before touching the editor. */
export function UnderstandStep({
  problem,
  plan,
  onPlan,
  revisit,
  reviewMode,
  onDone,
}: {
  problem: Problem;
  plan: Plan;
  onPlan: (plan: Plan) => void;
  /** Interview questions that didn't go well last time. */
  revisit: number[];
  reviewMode: boolean;
  onDone: () => void;
}) {
  const label = "mb-2.5 mt-7 text-[13px] font-semibold text-muted";
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <section className="min-w-0 flex-1 px-5 py-8 sm:px-12 lg:overflow-y-auto lg:py-11">
        <div className="mx-auto max-w-[560px]">
          <h1 className="text-[28px] font-semibold leading-tight text-ink">{problem.title}</h1>
          <ProblemMeta problem={problem} reviewMode={reviewMode} />
          <div className="text-base leading-[1.65] text-ink">
            <Markdown text={problem.description} />
          </div>

          <h2 className={label}>Examples</h2>
          {problem.tests
            .filter((t) => t.example)
            .map((t, i) => (
              <div key={i} className="mb-2.5 rounded-[10px] bg-inset px-[18px] py-3.5">
                <div className="grid grid-cols-[64px_1fr] gap-x-3 gap-y-1 font-mono text-[13px] text-ink">
                  <span className="text-muted">Input</span>
                  <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{describeInput(problem, t)}</span>
                  <span className="text-muted">Output</span>
                  <span className="[overflow-wrap:anywhere]">{format(t.expected)}</span>
                </div>
                {t.explanation && <p className="mt-2 text-[13px] text-muted">{t.explanation}</p>}
              </div>
            ))}

          <h2 className={label}>Good to know</h2>
          <ul className="flex flex-wrap gap-2">
            {problem.constraints.map((c) => (
              <li key={c} className="rounded-full border border-line px-3 py-1 text-[13px]">
                {c}
              </li>
            ))}
          </ul>

          {revisit.length > 0 && (
            <>
              <h2 className={label}>From your last interview</h2>
              <ul className="space-y-2">
                {revisit.map((i) => (
                  <li key={i}>
                    <details className="rounded-[10px] border border-line px-4 py-2.5">
                      <summary className="text-ink">{problem.interview[i]?.q}</summary>
                      <p className="mt-2">{problem.interview[i]?.a}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="flex shrink-0 flex-col px-4 pb-5 lg:w-[48%] lg:py-5 lg:pl-0 lg:pr-5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px] border border-line bg-card">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-7 sm:px-[34px]">
            <h2 className="mb-6 text-xl font-semibold text-ink">Your plan</h2>
            {PLAN_PROMPTS.map((prompt, i) => (
              <div key={prompt.title} className="flex gap-[18px]">
                <div className="flex flex-col items-center">
                  <StepNode state={plan[i].trim() ? "done" : "todo"}>{i + 1}</StepNode>
                  {i < PLAN_PROMPTS.length - 1 && <span className="w-0.5 flex-1 bg-line" />}
                </div>
                <div className="min-w-0 flex-1 pb-6 pt-[3px]">
                  <label htmlFor={`plan-${i}`} className="text-[15px] font-semibold text-ink">
                    {prompt.title}
                  </label>
                  <p className="text-[12.5px] text-muted">{prompt.help}</p>
                  <PlanField id={`plan-${i}`} index={i} plan={plan} onPlan={onPlan} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-soft py-3.5 pl-5 pr-5 sm:pl-[34px]">
            <span className="flex-1 text-[12.5px] text-muted">Saved in the My plan tab</span>
            <button className={`${buttonStyles.quiet} px-3.5 py-2 text-sm text-ink`} onClick={onDone}>
              Skip
            </button>
            <button className={`${buttonStyles.primary} px-[18px] py-2`} onClick={onDone}>
              Start solving
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PlanField({ id, index, plan, onPlan }: { id: string; index: number; plan: Plan; onPlan: (plan: Plan) => void }) {
  return (
    <textarea
      id={id}
      value={plan[index]}
      placeholder={PLAN_PROMPTS[index].placeholder}
      onChange={(e) => onPlan(plan.map((text, i) => (i === index ? e.target.value : text)) as Plan)}
      className="mt-2.5 block min-h-[74px] w-full resize-none rounded-[10px] border border-soft bg-inset px-3.5 py-2.5 text-[15px] leading-relaxed text-ink outline-none transition-colors [field-sizing:content] focus:border-muted"
    />
  );
}
