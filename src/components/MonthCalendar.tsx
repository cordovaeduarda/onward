"use client";

import { useState, type ReactNode } from "react";
import { monthGrid, parseDay } from "@/lib/progress/calendar";
import { ChevronLeftIcon, ChevronRightIcon } from "./ui";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const monthName = (day: string) => parseDay(day).toLocaleDateString("en-US", { month: "long" });
export const longDay = (day: string) => parseDay(day).toLocaleDateString("en-US", { month: "long", day: "numeric" });

export function useMonth(today: string) {
  const [offset, setOffset] = useState(0);
  const base = parseDay(today);
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const name = first.toLocaleDateString("en-US", { month: "long", ...(first.getFullYear() !== base.getFullYear() && { year: "numeric" }) });
  return { name, days: monthGrid(first.getFullYear(), first.getMonth()), move: (by: number) => setOffset((o) => o + by) };
}

/** Month name with arrows to move between months. */
export function MonthSwitch({ month }: { month: ReturnType<typeof useMonth> }) {
  const arrow = "grid size-6 place-items-center rounded-md text-muted transition-colors hover:bg-hover hover:text-ink";
  return (
    <span className="flex items-center gap-1">
      <span className="mr-1">{month.name}</span>
      <button className={arrow} aria-label="Previous month" onClick={() => month.move(-1)}>
        <ChevronLeftIcon className="size-3.5" />
      </button>
      <button className={arrow} aria-label="Next month" onClick={() => month.move(1)}>
        <ChevronRightIcon className="size-3.5" />
      </button>
    </span>
  );
}

export function MonthGrid({ days, className = "", children }: { days: (string | null)[]; className?: string; children: (day: string) => ReactNode }) {
  return (
    <div className={`grid grid-cols-7 text-center ${className}`}>
      {WEEKDAYS.map((d) => (
        <abbr key={d} title={d} className="text-[12.5px] text-muted no-underline">
          {d[0]}
        </abbr>
      ))}
      {days.map((day, i) => (day ? <div key={day}>{children(day)}</div> : <span key={i} />))}
    </div>
  );
}
