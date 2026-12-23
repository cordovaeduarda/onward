import { Fragment } from "react";
import { getSchedule } from "@/lib/progress/schedule";
import { useProgress } from "@/lib/progress/store";

/** One dot per review in the schedule: done ones are filled, the next one is outlined. */
export function ReviewTrack({ stage }: { stage: number }) {
  const { days } = getSchedule(useProgress());
  const label = `Review ${stage + 1} of ${days.length}`;
  return (
    <span className="flex items-center" role="img" aria-label={label} title={label}>
      {days.map((_, i) => (
        <Fragment key={i}>
          {i > 0 && <i className={`h-0.5 ${days.length > 5 ? "w-1" : "w-2.5"} ${i <= stage ? "bg-accent" : "bg-line"}`} />}
          <i className={`size-2.5 rounded-full border-2 ${i < stage ? "border-accent bg-accent" : i === stage ? "border-accent" : "border-line"}`} />
        </Fragment>
      ))}
    </span>
  );
}
