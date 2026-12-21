import { Fragment } from "react";
import { REVIEW_INTERVALS_DAYS } from "@/lib/progress/model";

/** Five dots, one per review interval: done ones are filled, the next one is outlined. */
export function ReviewTrack({ stage }: { stage: number }) {
  const label = `Review ${stage + 1} of ${REVIEW_INTERVALS_DAYS.length}`;
  return (
    <span className="flex items-center" role="img" aria-label={label} title={label}>
      {REVIEW_INTERVALS_DAYS.map((_, i) => (
        <Fragment key={i}>
          {i > 0 && <i className={`h-0.5 w-2.5 ${i <= stage ? "bg-accent" : "bg-line"}`} />}
          <i className={`size-2.5 rounded-full border-2 ${i < stage ? "border-accent bg-accent" : i === stage ? "border-accent" : "border-line"}`} />
        </Fragment>
      ))}
    </span>
  );
}
