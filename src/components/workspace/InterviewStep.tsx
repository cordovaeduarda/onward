"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATALOG } from "@/content";
import { HighlightedCode } from "@/components/HighlightedCode";
import { ArrowUpIcon, buttonStyles, CheckIcon, CrossIcon, Fold, FoldArrow, MinusIcon, StepNode } from "@/components/ui";
import { getInterview, saveInterview, type InterviewNotes, type Rating } from "@/lib/progress/journal";
import { completeInterview, interviewXp, type Progress } from "@/lib/progress/model";
import { getProgress, setProgress, useProgress } from "@/lib/progress/store";
import { nextNewProblem } from "@/lib/progress/unlocks";
import type { Problem } from "@/lib/types";

const RATINGS = [
  { id: "missed", label: "Missed it", selected: "border-bad bg-bad text-canvas", line: "bg-bad", Icon: CrossIcon },
  { id: "partly", label: "Partly", selected: "border-[#dcb055] bg-[#dcb055] text-[#252523]", line: "bg-[#dcb055]", Icon: MinusIcon },
  { id: "got", label: "Got it", selected: "border-good bg-good text-canvas", line: "bg-good", Icon: CheckIcon },
] satisfies { id: Rating; [key: string]: unknown }[];
const NO_ANSWER = "I don't know yet.";

const firstSentence = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z])/)[0];
const firstWords = (text: string) => text.split(" ").slice(0, 6).join(" ");

/**
 * Step 3: the follow-up questions an interviewer would ask, one at a time. You answer, compare
 * with a strong answer, and rate yourself.
 */
export function InterviewStep({
  problem,
  code,
  solved,
  onFinish,
  onSolve,
}: {
  problem: Problem;
  code: string;
  solved: boolean;
  onFinish: (next: Progress, message: string) => void;
  onSolve: () => void;
}) {
  const progress = useProgress();
  const questions = problem.interview;
  const notes = getInterview(progress, problem.id);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const answered = notes.answers.length;
  const waitingForRating = answered > 0 && !notes.ratings[answered - 1];
  const allRated = answered === questions.length && !waitingForRating;
  // The next question appears once the previous answer is rated.
  const shown = waitingForRating ? answered : Math.min(answered + 1, questions.length);
  const next = nextNewProblem(CATALOG, progress);

  useEffect(() => {
    if (answered) end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [answered, shown, allRated, notes.finished]);

  const save = (patch: Partial<InterviewNotes>) =>
    setProgress((p) => saveInterview(p, problem.id, { ...getInterview(p, problem.id), ...patch }));

  const answer = (text: string) => {
    if (waitingForRating || answered >= questions.length || !text.trim()) return;
    save({ answers: [...notes.answers, text.trim()] });
    setDraft("");
    setHint(false);
  };

  const rate = (index: number, rating: Rating) => {
    const ratings = notes.answers.map((_, i) => (i === index ? rating : (notes.ratings[i] ?? null)));
    save({ ratings });
    if (index === answered - 1) input.current?.focus();
  };

  const finish = () => {
    const out = completeInterview(getProgress(), problem.id, new Date());
    const good = notes.ratings.filter((r) => r === "got").length;
    onFinish(out.progress, `Interview finished. ${good} of ${questions.length} answered well.`);
  };

  const left = questions.length - answered;
  const xp = progress.problems[problem.id]?.interviewDone ? 0 : interviewXp(notes.ratings);

  return (
    <div className="flex min-h-0 flex-1">
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0 px-4 pt-[18px] sm:px-6">
          <div className="mx-auto max-w-[700px] overflow-hidden rounded-xl border border-line bg-card">
            <button aria-expanded={showCode} onClick={() => setShowCode(!showCode)} className="flex w-full items-center gap-2.5 px-4 py-[11px] text-left transition-colors hover:bg-hover sm:pl-5">
              <span className="rounded-[3px] border border-syntax-type px-[3px] text-[10px] font-bold leading-[14px] text-syntax-type">TS</span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{problem.id}.ts</span>
              <span className="text-[12.5px] text-muted">Your solution</span>
              <FoldArrow open={showCode} />
            </button>
            <Fold open={showCode}>
              <pre className="max-h-[42vh] overflow-auto border-t border-line bg-inset px-5 py-4 font-mono text-[13px] leading-[1.65] text-ink"><HighlightedCode code={code.trimEnd()} /></pre>
            </Fold>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid max-w-[700px] gap-[22px] px-4 pb-5 pt-8 text-[15px] leading-relaxed text-ink sm:px-10">
            {!solved && (
              <p className="text-sm text-muted">
                You can practice these now, but they only earn XP once the problem is solved.{" "}
                <button className="text-ink underline underline-offset-2" onClick={onSolve}>
                  Back to Solve
                </button>
              </p>
            )}
            {questions.slice(0, shown).map((question, i) => (
              <div key={question.q} className="grid gap-[22px]">
                <h2 className="text-lg font-semibold leading-snug">{question.q}</h2>
                {i < answered && (
                  <>
                    <p className="max-w-[80%] justify-self-end whitespace-pre-wrap rounded-2xl bg-selected px-[17px] py-[11px] [overflow-wrap:anywhere]">{notes.answers[i]}</p>
                    <div>
                      <div className="border-l-2 border-accent py-0.5 pl-3.5">
                        <div className="mb-0.5 text-[12.5px] text-muted">A strong answer</div>
                        {question.a}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="How close were you?">
                        <span className="text-[12.5px] text-muted">How close were you?</span>
                        {RATINGS.map((r) => (
                          <button
                            key={r.id}
                            disabled={notes.finished}
                            aria-pressed={notes.ratings[i] === r.id}
                            onClick={() => rate(i, r.id)}
                            className={`rounded-full border px-3 py-[3px] text-[13px] transition-colors ${
                              notes.ratings[i] === r.id ? r.selected : "border-line enabled:hover:bg-selected"
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
            {allRated && (
              <div className="flex flex-wrap items-center gap-3 border-t border-soft pt-5">
                {notes.finished ? (
                  <>
                    <p className="flex-1 text-sm text-muted">Interview finished. The ones you missed come back in your next review.</p>
                    {next && (
                      <Link href={`/problems/${next.id}`} className={`${buttonStyles.primary} text-sm`}>
                        Next: {next.title}
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <p className="flex-1 text-sm text-muted">That was the last question.</p>
                    {solved && (
                      <button className={`${buttonStyles.primary} text-sm`} onClick={finish}>
                        Finish interview{xp > 0 && `, +${xp} XP`}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
            <div ref={end} />
          </div>
        </div>

        {!allRated && (
          <div className="shrink-0 px-4 pb-5 sm:px-6">
            <form
              className="mx-auto max-w-[700px] rounded-2xl border border-line bg-card pb-2.5 pl-[18px] pr-3 pt-3.5 transition-colors focus-within:border-muted"
              onSubmit={(e) => {
                e.preventDefault();
                answer(draft);
              }}
            >
              <textarea
                ref={input}
                rows={2}
                value={draft}
                aria-label="Your answer"
                placeholder={waitingForRating ? "Rate your answer to see the next question" : "Answer as if you were saying it out loud"}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    answer(draft);
                  }
                }}
                className="block max-h-40 w-full resize-none bg-transparent text-[15px] text-ink outline-none [field-sizing:content]"
              />
              <div className="mt-1.5 flex items-center gap-2 text-[12.5px] text-muted">
                <span className="min-w-0 flex-1">
                  {hint && !waitingForRating ? `A strong answer starts with "${firstWords(questions[answered].a)}…"` : `${left} question${left === 1 ? "" : "s"} left`}
                </span>
                {!waitingForRating && (
                  <button type="button" className={`${buttonStyles.quiet} !text-[12.5px] !font-normal`} onClick={() => (hint ? answer(draft || NO_ANSWER) : setHint(true))}>
                    {hint ? "Show the answer" : "Give me a hint"}
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Send"
                  title="Send (Enter)"
                  disabled={waitingForRating || !draft.trim()}
                  className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-primary text-white transition-opacity disabled:opacity-40"
                >
                  <ArrowUpIcon />
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      <aside className="hidden w-[300px] shrink-0 overflow-y-auto border-l border-line px-[22px] py-7 xl:block">
        <h2 className="text-base font-semibold text-ink">What to remember</h2>
        <p className="mb-5 text-[12.5px] text-muted">Comes back when you review this problem.</p>
        <ol>
          {questions.map((question, i) => {
            const rating = RATINGS.find((r) => r.id === notes.ratings[i]);
            const current = i === shown - 1 && !rating;
            return (
              <li key={question.q} className="flex gap-3">
                <div className="flex flex-col items-center">
                  {rating ? (
                    <span role="img" aria-label={rating.label} title={rating.label} className={`grid size-6 shrink-0 place-items-center rounded-full border transition-colors ${rating.selected}`}>
                      <rating.Icon className="size-3.5" />
                    </span>
                  ) : (
                    <StepNode size={24} state={current ? "current" : "todo"}>
                      {i + 1}
                    </StepNode>
                  )}
                  {i < questions.length - 1 && <span className={`min-h-4 w-0.5 flex-1 transition-colors ${rating ? rating.line : "bg-line"}`} />}
                </div>
                <div className="min-w-0 pb-[18px] pt-0.5">
                  <div className={rating || current ? "font-semibold text-ink" : "line-clamp-2 text-muted"}>{question.q}</div>
                  {rating && <p className="mt-0.5 text-[12.5px] text-muted">{firstSentence(question.a)}</p>}
                  {current && <p className="text-[12.5px] text-muted">{waitingForRating ? "Rate your answer" : "Answering now"}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}
