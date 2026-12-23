import { ClockIcon, PauseIcon, PlayIcon } from "@/components/ui";
import { setTimerShown, useTimerShown } from "@/lib/prefs";
import { clock, getTime, TARGET_MINUTES } from "@/lib/progress/timing";
import { useProgress } from "@/lib/progress/store";
import type { Problem } from "@/lib/types";
import type { SolveTimer } from "./useSolveTimer";

const BUTTON = "grid size-7 shrink-0 place-items-center rounded-md transition-colors hover:bg-selected hover:text-ink";

/** The time on this attempt, next to your best time or a target. Going over costs nothing. */
export function TimerBar({ problem, timer }: { problem: Problem; timer: SolveTimer }) {
  const shown = useTimerShown();
  const { best } = getTime(useProgress(), problem.id);
  const goal = best ?? TARGET_MINUTES[problem.difficulty] * 60_000;
  const { ms, state, toggle } = timer;
  const action = state === "running" ? "Pause the timer" : state === "paused" ? "Resume the timer" : "Time a new attempt";

  return (
    <div className="flex items-center text-[13px] text-muted">
      <button className={BUTTON} onClick={() => setTimerShown(!shown)} aria-pressed={shown} aria-label={shown ? "Hide the timer" : "Show the timer"} title={shown ? "Hide the timer" : "Show the timer"}>
        <ClockIcon />
      </button>
      {shown && (
        <>
          {/* "timer" is a live region that screen readers don't read out every second. */}
          <span role="timer" className={`ml-0.5 tabular-nums ${state === "running" ? (ms > goal ? "text-warn" : "text-ink") : ""}`}>
            {clock(ms)}
          </span>
          <span className="ml-1.5 hidden whitespace-nowrap sm:inline">{best ? `best ${clock(best)}` : `of ${TARGET_MINUTES[problem.difficulty]} min`}</span>
          <button className={`${BUTTON} ml-0.5`} onClick={toggle} aria-label={action} title={action}>
            {state === "running" ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3" />}
          </button>
        </>
      )}
    </div>
  );
}
