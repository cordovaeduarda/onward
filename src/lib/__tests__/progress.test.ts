import { describe, expect, it } from "vitest";
import { CATALOG, getProblem } from "@/content";
import type { Problem } from "@/lib/types";
import { daysBetween, monthGrid, reviewsByDay, summarizeDay } from "../progress/calendar";
import { getDayLog, getInterview, saveInterview, type Rating } from "../progress/journal";
import {
  completeInterview,
  emptyProgress,
  levelInfo,
  localDay,
  markRevealed,
  recordPass,
  REVIEW_INTERVALS_DAYS,
  type Progress,
} from "../progress/model";
import { dueReviews, isPatternUnlocked, isProblemUnlocked, nextNewProblem, patternTiers } from "../progress/unlocks";

const DAY = 24 * 60 * 60 * 1000;
const t0 = new Date("2026-01-10T12:00:00");
const at = (days: number) => new Date(t0.getTime() + days * DAY);
const p = (id: string) => getProblem(id) as Problem;

const solve = (progress: Progress, ...ids: string[]) => ids.reduce((acc, id) => recordPass(acc, p(id), t0).progress, progress);

describe("recordPass", () => {
  it("awards XP and schedules the first review on a first solve", () => {
    const out = recordPass(emptyProgress(), p("two-sum"), t0);
    expect(out.kind).toBe("first-solve");
    expect(out.xpGained).toBe(10);
    expect(out.progress.problems["two-sum"].nextReviewAt).toBe(at(REVIEW_INTERVALS_DAYS[0]).toISOString());
  });

  it("gives nothing for practice before the review is due", () => {
    const first = recordPass(emptyProgress(), p("two-sum"), t0).progress;
    const again = recordPass(first, p("two-sum"), at(0.25));
    expect(again.kind).toBe("practice");
    expect(again.xpGained).toBe(0);
    expect(again.progress.problems["two-sum"].nextReviewAt).toBe(first.problems["two-sum"].nextReviewAt);
  });

  it("advances the review stage when a due review is passed", () => {
    let progress = recordPass(emptyProgress(), p("3sum"), t0).progress;
    const review = recordPass(progress, p("3sum"), at(1));
    expect(review.kind).toBe("review");
    expect(review.xpGained).toBe(10);
    progress = review.progress;
    expect(progress.problems["3sum"].stage).toBe(1);
    expect(progress.problems["3sum"].nextReviewAt).toBe(at(1 + REVIEW_INTERVALS_DAYS[1]).toISOString());
  });

  it("gives no XP and resets the schedule if the solution was revealed", () => {
    let progress = recordPass(emptyProgress(), p("3sum"), t0).progress;
    progress = recordPass(progress, p("3sum"), at(1)).progress;
    progress = markRevealed(progress, "3sum");
    const review = recordPass(progress, p("3sum"), at(5));
    expect(review.xpGained).toBe(0);
    expect(review.progress.problems["3sum"].stage).toBe(0);
    expect(review.progress.revealed["3sum"]).toBeUndefined();
  });
});

describe("interview", () => {
  const rate = (progress: Progress, ...ratings: Rating[]) => saveInterview(progress, "two-sum", { answers: ratings.map(() => "…"), ratings });

  it("awards XP once, by how close each answer was", () => {
    const rated = rate(solve(emptyProgress(), "two-sum"), "got", "partly", "missed");
    const first = completeInterview(rated, "two-sum", t0);
    expect(first.xpGained).toBe(7);
    expect(completeInterview(first.progress, "two-sum", t0).xpGained).toBe(0);
  });

  it("starts over after a review, without earning XP twice", () => {
    let progress = completeInterview(rate(solve(emptyProgress(), "two-sum"), "got"), "two-sum", t0).progress;
    progress = recordPass(progress, p("two-sum"), at(1)).progress;
    expect(getInterview(progress, "two-sum").ratings).toEqual([]);
    const again = completeInterview(rate(progress, "got"), "two-sum", at(1));
    expect(again.xpGained).toBe(0);
    expect(getDayLog(again.progress, localDay(at(1))).map((e) => e.kind)).toEqual(["review", "interview"]);
  });
});

describe("calendar", () => {
  it("fills the ring by reviews done that day, even when the rest are done later", () => {
    let progress = solve(emptyProgress(), "two-sum", "contains-duplicate");
    progress = recordPass(progress, p("two-sum"), at(1)).progress;
    const day = localDay(at(1));
    expect(summarizeDay(progress, day)).toMatchObject({ reviewsDone: 1, reviewsTotal: 2, ring: 0.5 });
    progress = recordPass(progress, p("contains-duplicate"), at(2)).progress;
    expect(summarizeDay(progress, day).ring).toBe(0.5);
    expect(summarizeDay(progress, localDay(at(2))).ring).toBe(1);
  });

  it("shows a full ring for a day with new problems and nothing to review, and none for a day off", () => {
    const progress = solve(emptyProgress(), "two-sum");
    expect(summarizeDay(progress, localDay(t0)).ring).toBe(1);
    expect(summarizeDay(progress, localDay(at(-1))).ring).toBe(0);
  });

  it("moves overdue reviews to today", () => {
    const progress = solve(emptyProgress(), "two-sum");
    expect([...reviewsByDay(progress, localDay(at(4)))]).toEqual([[localDay(at(4)), ["two-sum"]]]);
  });

  it("starts weeks on Monday", () => {
    const grid = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(grid.slice(0, 2)).toEqual([null, "2026-12-01"]);
    expect(grid.filter(Boolean)).toHaveLength(31);
    expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
  });
});

describe("levels", () => {
  it("computes levels", () => {
    expect(levelInfo(0)).toEqual({ level: 1, current: 0, needed: 100 });
    expect(levelInfo(100).level).toBe(2);
    expect(levelInfo(299)).toEqual({ level: 2, current: 199, needed: 200 });
    expect(levelInfo(300).level).toBe(3);
  });
});

describe("unlocks", () => {
  it("starts with only the root pattern open", () => {
    const progress = emptyProgress();
    expect(isPatternUnlocked(CATALOG, progress, "arrays-hashing")).toBe(true);
    expect(isPatternUnlocked(CATALOG, progress, "two-pointers")).toBe(false);
    expect(isProblemUnlocked(CATALOG, progress, p("contains-duplicate"))).toBe(true);
    expect(isProblemUnlocked(CATALOG, progress, p("group-anagrams"))).toBe(false);
  });

  it("opens mediums after an easy, and the next patterns after two solves", () => {
    let progress = solve(emptyProgress(), "contains-duplicate");
    expect(isProblemUnlocked(CATALOG, progress, p("group-anagrams"))).toBe(true);
    expect(isPatternUnlocked(CATALOG, progress, "two-pointers")).toBe(false);
    progress = solve(progress, "two-sum");
    expect(isPatternUnlocked(CATALOG, progress, "two-pointers")).toBe(true);
    expect(isPatternUnlocked(CATALOG, progress, "stack")).toBe(true);
  });

  it("opens hards after two mediums in the pattern", () => {
    let progress: Progress = { ...emptyProgress(), settings: { unlockAll: false } };
    progress = solve(progress, "contains-duplicate", "two-sum", "valid-palindrome", "3sum");
    progress = solve(progress, "best-time-to-buy-and-sell-stock", "longest-substring-without-repeating-characters");
    expect(isProblemUnlocked(CATALOG, progress, p("minimum-window-substring"))).toBe(false);
    progress = solve(progress, "longest-repeating-character-replacement");
    expect(isProblemUnlocked(CATALOG, progress, p("minimum-window-substring"))).toBe(true);
  });

  it("unlockAll opens everything", () => {
    const progress = { ...emptyProgress(), settings: { unlockAll: true } };
    expect(CATALOG.problems.every((pr) => isProblemUnlocked(CATALOG, progress, pr))).toBe(true);
  });

  it("every problem is reachable by solving in recommended order", () => {
    let progress = emptyProgress();
    for (let i = 0; i < CATALOG.problems.length; i++) {
      const next = nextNewProblem(CATALOG, progress);
      expect(next, `stuck after ${i} solves`).toBeDefined();
      progress = recordPass(progress, next!, t0).progress;
    }
    expect(nextNewProblem(CATALOG, progress)).toBeUndefined();
  });

  it("lists due reviews", () => {
    const progress = solve(emptyProgress(), "two-sum", "contains-duplicate");
    expect(dueReviews(CATALOG, progress, t0)).toEqual([]);
    expect(dueReviews(CATALOG, progress, at(1)).map((x) => x.id).sort()).toEqual(["contains-duplicate", "two-sum"]);
  });

  it("assigns tiers from prerequisites", () => {
    const tiers = patternTiers(CATALOG.patterns);
    expect(tiers.get("arrays-hashing")).toBe(0);
    expect(tiers.get("two-pointers")).toBe(1);
    expect(tiers.get("trees")).toBe(3);
  });
});
