"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getTime, saveSpent } from "@/lib/progress/timing";
import { getProgress, setProgress } from "@/lib/progress/store";

export interface SolveTimer {
  ms: number;
  /** Idle: nothing to time until someone starts a new attempt. */
  state: "running" | "paused" | "idle";
  toggle: () => void;
  /** Ends the attempt and returns its time, or null if none was being timed. */
  stop: () => number | null;
}

/** Counts the time spent looking at the Solve step. It waits while the page is hidden and is kept between visits. */
export function useSolveTimer(problemId: string, { visible, fresh, solved }: { visible: boolean; fresh: boolean; solved: boolean }): SolveTimer {
  const [ms, setMs] = useState(() => (fresh || solved ? 0 : (getTime(getProgress(), problemId).spent ?? 0)));
  const [state, setState] = useState<SolveTimer["state"]>(solved ? "idle" : "running");
  const latest = useRef(ms);

  useEffect(() => {
    if (!visible || state !== "running") return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      // The cap skips time asleep, when no ticks arrive.
      if (document.visibilityState === "visible") {
        latest.current += Math.min(now - last, 2000);
        setMs(latest.current);
      }
      last = now;
    }, 250);
    const save = () => {
      if (latest.current > 0) setProgress((p) => saveSpent(p, problemId, latest.current));
    };
    const onHide = () => document.visibilityState === "hidden" && save();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      save();
    };
  }, [visible, state, problemId]);

  const toggle = () => {
    if (state === "idle") {
      latest.current = 0;
      setMs(0);
    }
    setState(state === "running" ? "paused" : "running");
  };

  const stop = useCallback(() => {
    if (state === "idle") return null;
    const total = latest.current;
    latest.current = 0; // so the cleanup above doesn't save a finished attempt
    setState("idle");
    return total;
  }, [state]);

  return { ms, state, toggle, stop };
}
