import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { CheckIcon, StepNode } from "@/components/ui";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

const K = ({ children }: { children: ReactNode }) => <span className="text-syntax-keyword">{children}</span>;
const T = ({ children }: { children: ReactNode }) => <span className="text-syntax-type">{children}</span>;

const CODE: ReactNode[] = [
  <><K>function</K> twoSum(nums: <T>number</T>[], target: <T>number</T>) {"{"}</>,
  <>{"  "}<K>const</K> seen = <K>new</K> <T>Map</T>&lt;<T>number</T>, <T>number</T>&gt;();</>,
  <>{"  "}<K>for</K> (<K>let</K> i = 0; i &lt; nums.length; i++) {"{"}</>,
  <>{"    "}<K>const</K> j = seen.get(target - nums[i]);</>,
  <>{"    "}<K>if</K> (j !== <K>undefined</K>) <K>return</K> [j, i];</>,
  <>{"    "}seen.set(nums[i], i);</>,
  <>{"  }"}</>,
  <>{"}"}</>,
];

const STEPS = [
  { label: "Understand", state: "done" },
  { label: "Solve", state: "current" },
  { label: "Interview", state: "todo" },
] as const;

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh">
      <div className="grid flex-1 place-items-center px-6 py-10 lg:w-[44%] lg:flex-none">
        <LoginForm />
      </div>
      <div className="hidden flex-1 place-items-center border-l border-line bg-side px-10 py-8 lg:grid">
        <div className="w-full max-w-[560px]">
          <div className="mb-6 flex items-center justify-center gap-3">
            {STEPS.map((s, i) => (
              <Fragment key={s.label}>
                {i > 0 && <span className={`h-0.5 w-9 ${i === 1 ? "bg-accent" : "bg-line"}`} />}
                <span className={`flex items-center gap-2 ${s.state === "current" ? "font-semibold text-ink" : "text-muted"}`}>
                  <StepNode size={26} state={s.state}>
                    {i + 1}
                  </StepNode>
                  {s.label}
                </span>
              </Fragment>
            ))}
          </div>
          <div className="overflow-hidden rounded-xl border border-line bg-inset">
            <div className="border-b border-line bg-side px-[18px] py-2.5 font-mono text-[13px]">two-sum.ts</div>
            <pre className="overflow-x-auto py-4 font-mono text-sm leading-[1.65] text-ink">
              {CODE.map((line, i) => (
                <div key={i}>
                  <span className="mr-5 inline-block w-9 text-right text-muted opacity-70">{i + 1}</span>
                  {line}
                </div>
              ))}
            </pre>
            <div className="flex items-center gap-2.5 border-t border-line px-[18px] py-3">
              <span className="grid size-5 place-items-center rounded-full bg-good/20 text-good">
                <CheckIcon className="size-3" />
              </span>
              <span className="flex-1 font-semibold text-ink">All tests passed</span>
              <span className="font-semibold text-accent">+10 XP</span>
            </div>
          </div>
          <h2 className="mt-7 text-xl font-semibold text-ink">Practice until the pattern is obvious</h2>
          <p className="mt-1 text-muted">67 problems, reviews that come back at the right time, and the questions an interviewer would ask.</p>
        </div>
      </div>
    </main>
  );
}
