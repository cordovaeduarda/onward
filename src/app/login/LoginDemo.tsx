"use client";

import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { HighlightedCode } from "@/components/HighlightedCode";
import { CheckIcon, StepNode } from "@/components/ui";

const CODE = `function twoSum(nums: number[], target: number) {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
}`.split("\n");

/** Appears after a delay; `typed` text is uncovered from left to right. Styles are in globals.css. */
const after = (seconds: number, length = 0) => ({ "--delay": `${seconds}s`, "--type": `${Math.max(0.25, length * 0.018)}s`, "--chars": Math.max(1, length) }) as CSSProperties;

const PLAN = [
  { title: "Say it in your own words", text: "Find two numbers that add up to the target." },
  { title: "How will you solve it?", text: "Remember what I've seen, look for the rest." },
  { title: "What could break it?", text: "Using the same number twice." },
];

function Understand() {
  return (
    <div className="grid content-center gap-5 px-7">
      {PLAN.map((p, i) => (
        <div key={p.title} className="reveal flex gap-4" style={after(0.2 + i * 1.3)}>
          <StepNode size={26} state="done">
            {i + 1}
          </StepNode>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-ink">{p.title}</div>
            <div className="mt-1.5 rounded-lg border border-soft bg-card px-3 py-2">
              <span className="typed" style={after(0.5 + i * 1.3, p.text.length)}>
                {p.text}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Solve() {
  return (
    <div className="flex flex-col">
      <div className="border-b border-line bg-side px-[18px] py-2.5 font-mono text-[13px]">two-sum.ts</div>
      <pre className="flex-1 overflow-hidden py-4 font-mono text-sm leading-[1.65] text-ink">
        {CODE.map((line, i) => (
          <div key={i}>
            <span className="mr-5 inline-block w-9 text-right text-muted opacity-70">{i + 1}</span>
            <span className="typed" style={after(0.2 + i * 0.5, line.length)}>
              <HighlightedCode code={line} />
            </span>
          </div>
        ))}
      </pre>
      <div className="reveal flex items-center gap-2.5 border-t border-line px-[18px] py-3" style={after(4.8)}>
        <span className="grid size-5 place-items-center rounded-full bg-good/20 text-good">
          <CheckIcon className="size-3" />
        </span>
        <span className="flex-1 font-semibold text-ink">All tests passed</span>
        <span className="font-semibold text-accent">+10 XP</span>
      </div>
    </div>
  );
}

function Interview() {
  return (
    <div className="grid content-center gap-4 px-7 text-ink">
      <h3 className="reveal text-base font-semibold" style={after(0.2)}>
        Why is a Map better than two loops here?
      </h3>
      <p className="reveal max-w-[80%] justify-self-end rounded-2xl bg-selected px-4 py-2.5" style={after(1.3)}>
        Looking up a value is O(1), so I only go through the list once.
      </p>
      <div className="reveal border-l-2 border-accent py-0.5 pl-3.5" style={after(2.8)}>
        <div className="text-[12.5px] text-muted">A strong answer</div>
        One pass with O(1) lookups is O(n) time. The price is O(n) memory for the Map.
      </div>
      <div className="reveal flex items-center gap-2 text-[13px]" style={after(3.8)}>
        <span className="text-[12.5px] text-muted">How close were you?</span>
        <span className="rounded-full border border-line px-3 py-[3px]">Missed it</span>
        <span className="rounded-full border border-line px-3 py-[3px]">Partly</span>
        <span className="relative rounded-full border border-line px-3 py-[3px]">
          Got it
          <span className="reveal absolute -inset-px grid place-items-center rounded-full bg-good text-canvas" style={after(4.8)}>
            Got it
          </span>
        </span>
      </div>
    </div>
  );
}

const SCENES: { label: string; seconds: number; title: string; text: string; view: ReactNode }[] = [
  { label: "Understand", seconds: 6.5, title: "Plan before you code", text: "Say the problem in your own words and think about what could break your idea.", view: <Understand /> },
  { label: "Solve", seconds: 7.5, title: "Practice until the pattern is obvious", text: "67 problems with real tests, and reviews that come back at the right time.", view: <Solve /> },
  { label: "Interview", seconds: 7.5, title: "Explain it out loud", text: "Answer what an interviewer would ask next, and compare with a strong answer.", view: <Interview /> },
];

/** Plays the three steps of a problem in a loop. Clicking a step stays on it. */
export function LoginDemo() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const scene = SCENES[index];

  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((index + 1) % SCENES.length), scene.seconds * 1000);
    return () => clearTimeout(id);
  }, [auto, index, scene.seconds]);

  return (
    <div className="w-full max-w-[560px]">
      <div className="mb-6 flex items-center justify-center gap-3">
        {SCENES.map((s, i) => (
          <Fragment key={s.label}>
            {i > 0 && (
              <span className="h-0.5 w-9 overflow-hidden bg-line">
                <span className={`block h-full origin-left bg-accent transition-transform duration-500 ${i <= index ? "" : "scale-x-0"}`} />
              </span>
            )}
            <button
              aria-pressed={i === index}
              onClick={() => {
                setAuto(false);
                setIndex(i);
              }}
              className={`flex items-center gap-2 transition-colors ${i === index ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
            >
              <StepNode size={26} state={i < index ? "done" : i === index ? "current" : "todo"}>
                {i + 1}
              </StepNode>
              {s.label}
            </button>
          </Fragment>
        ))}
      </div>
      {/* A fixed height keeps the page still between scenes. */}
      <div key={index} className="grid h-[326px] overflow-hidden rounded-xl border border-line bg-inset">
        {scene.view}
      </div>
      <div key={scene.title} className="reveal mt-7" style={after(0)}>
        <h2 className="text-xl font-semibold text-ink">{scene.title}</h2>
        <p className="mt-1 text-muted">{scene.text}</p>
      </div>
    </div>
  );
}
