"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/ui";
import { completeInterview, INTERVIEW_XP_PER_QUESTION } from "@/lib/progress/model";
import { setProgress, useProgress } from "@/lib/progress/store";
import type { Problem } from "@/lib/types";

type Rating = "got" | "missed";

/**
 * Mock interviewer: answer each follow-up in your own words, then compare with the
 * model answer and rate yourself. (Planned: have Claude grade the answers instead.)
 */
export function InterviewPanel({ problem, onXp }: { problem: Problem; onXp: (xp: number, message: string) => void }) {
  const progress = useProgress();
  const entry = progress.problems[problem.id];
  const [answers, setAnswers] = useState<string[]>(() => problem.interview.map(() => ""));
  const [revealed, setRevealed] = useState<boolean[]>(() => problem.interview.map(() => false));
  const [ratings, setRatings] = useState<(Rating | null)[]>(() => problem.interview.map(() => null));

  const allRated = ratings.every(Boolean);
  const correct = ratings.filter((r) => r === "got").length;
  const canClaim = !!entry && !entry.interviewDone && allRated;

  const update = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, i: number, value: NoInfer<T>) =>
    setter((prev) => prev.map((v, j) => (j === i ? value : v)));

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">
        These are the follow-up questions an interviewer is likely to ask. Answer each one before you reveal the model answer. Explaining your solution counts as much as writing it.
      </p>
      {!entry && <Notice>Solve the problem first to earn interview XP. You can still practise the questions.</Notice>}
      {entry?.interviewDone && <Notice>You&apos;ve already earned the interview XP for this problem. Practise as much as you like.</Notice>}

      {problem.interview.map((item, i) => (
        <div key={i} className="rounded-md border border-line bg-canvas p-4">
          <div className="mb-3 flex gap-3 text-sm font-medium text-zinc-100">
            <span className="font-mono text-zinc-500">{i + 1}.</span>
            <span>{item.q}</span>
          </div>
          <textarea
            className="w-full resize-y rounded-md border border-line bg-surface p-2.5 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-accent"
            rows={3}
            placeholder="Your answer…"
            value={answers[i]}
            onChange={(e) => update(setAnswers, i, e.target.value)}
          />
          {!revealed[i] ? (
            <button className={`${buttonStyles.ghost} mt-2 -ml-2.5`} onClick={() => update(setRevealed, i, true)}>
              Reveal model answer
            </button>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="rounded-md border-l-2 border-accent bg-surface p-3 text-sm leading-relaxed text-zinc-300">{item.a}</div>
              <div className="flex items-center gap-2 text-sm">
                <span className="mr-1 text-zinc-500">How did you do?</span>
                {(["got", "missed"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => update(setRatings, i, r)}
                    className={`rounded-md px-3 py-1 text-sm font-medium ring-1 transition-colors ${
                      ratings[i] === r ? "bg-accent text-white ring-accent" : "text-zinc-300 ring-line hover:bg-raised"
                    }`}
                  >
                    {r === "got" ? "Got it" : "Missed it"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      {canClaim && (
        <button
          className={`${buttonStyles.primary} w-full justify-center py-2`}
          onClick={() => {
            let gained = 0;
            setProgress((p) => {
              const out = completeInterview(p, problem.id, correct);
              gained = out.xpGained;
              return out.progress;
            });
            onXp(gained, `Interview finished: ${correct} of ${problem.interview.length} answered well.`);
          }}
        >
          Finish interview · +{correct * INTERVIEW_XP_PER_QUESTION} XP
        </button>
      )}
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-line bg-canvas px-3.5 py-2.5 text-sm text-zinc-400">{children}</div>;
}
