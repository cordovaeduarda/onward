import { useEffect, useState } from "react";
import { Confetti } from "@/components/Confetti";
import { buttonStyles, CheckIcon, ProgressBar } from "@/components/ui";
import type { Milestone } from "@/lib/progress/milestones";
import { levelInfo } from "@/lib/progress/model";

export interface Win {
  xp: number;
  /** Total XP before and after, for the bar. */
  from: number;
  to: number;
  message: string;
  milestones: Milestone[];
}

/** Fills from the old XP to the new one. A new level fills the bar from the start. */
function XpBar({ win }: { win: Win }) {
  const after = levelInfo(win.to);
  const before = levelInfo(win.from);
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setFilled(true), 250);
    return () => clearTimeout(id);
  }, []);
  const value = filled ? after.current : before.level === after.level ? before.current : 0;
  return (
    <div>
      <ProgressBar value={value} max={after.needed} label={`Progress to level ${after.level + 1}`} />
      <div className="mt-1.5 flex justify-between text-[12.5px] tabular-nums text-muted">
        <span>Level {after.level}</span>
        <span>
          {after.current} / {after.needed} XP
        </span>
      </div>
    </div>
  );
}

/** A small note in the corner for every win, and a card with confetti for the milestones. */
export function Celebration({ win, onClose }: { win: Win; onClose: () => void }) {
  const [main, ...others] = win.milestones;
  if (!main) {
    return (
      <div role="status" className="animate-toast-in fixed bottom-5 right-5 z-50 w-[min(320px,calc(100vw-40px))] rounded-[10px] border border-line bg-card px-4 py-3 shadow-lg shadow-black/20">
        <div className="flex gap-3">
          {win.xp > 0 && <span className="animate-pop whitespace-nowrap font-semibold text-accent">+{win.xp} XP</span>}
          <span className="text-ink">{win.message}</span>
        </div>
        {win.xp > 0 && (
          <div className="mt-3">
            <XpBar win={win} />
          </div>
        )}
      </div>
    );
  }
  return (
    <>
      <Confetti />
      <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-5">
        <div role="status" className="animate-card-in pointer-events-auto w-full max-w-[360px] rounded-2xl border border-line bg-card px-7 pb-6 pt-8 text-center shadow-2xl shadow-black/40">
          <span className="animate-pop mx-auto grid size-16 place-items-center rounded-full bg-primary text-2xl font-semibold text-white">{main.badge ?? <CheckIcon className="draw-check size-8" />}</span>
          <h2 className="mt-4 text-2xl font-semibold text-ink">{main.title}</h2>
          <p className="mt-1">{main.text}</p>
          {others.map((m) => (
            <p key={m.title} className="mt-1 flex items-center justify-center gap-1.5 text-ink">
              <CheckIcon className="size-3.5 text-good" /> {m.title}
            </p>
          ))}
          <div className="mt-5 text-left">
            <XpBar win={win} />
          </div>
          <p className="mt-4 text-[13px] text-muted">
            {win.xp > 0 && <span className="font-semibold text-accent">+{win.xp} XP </span>}
            {win.message}
          </p>
          <button className={`${buttonStyles.secondary} mt-5`} onClick={onClose}>
            Continue
          </button>
        </div>
      </div>
    </>
  );
}
