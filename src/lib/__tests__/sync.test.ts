import { describe, expect, it } from "vitest";
import { getProblem } from "@/content";
import { getDayLog } from "../progress/journal";
import { emptyProgress, localDay, recordPass } from "../progress/model";
import { getSchedule, setSchedule } from "../progress/schedule";
import type { Problem } from "../types";
import { diffProgress, fromRemote, hasChanges, isEmpty, mergeProgress, toProblemRow } from "../sync/model";

const t0 = new Date("2026-01-10T12:00:00Z");
const later = new Date("2026-01-12T12:00:00Z");
const p = (id: string) => getProblem(id) as Problem;

describe("diffProgress", () => {
  it("finds nothing to write when unchanged", () => {
    const a = recordPass(emptyProgress(), p("two-sum"), t0).progress;
    expect(hasChanges(diffProgress(a, a))).toBe(false);
  });

  it("writes the solved problem, the day and the profile after a pass", () => {
    const before = emptyProgress();
    const after = recordPass(before, p("two-sum"), t0).progress;
    const c = diffProgress(before, after);
    expect(c.upsertProblems).toEqual(["two-sum"]);
    expect(c.addDays).toHaveLength(1);
    expect(c.profile?.xp).toBe(10);
  });

  it("only writes the draft that changed", () => {
    const a = { ...emptyProgress(), drafts: { x: "1", y: "2" } };
    const b = { ...a, drafts: { x: "1", y: "3" } };
    const c = diffProgress(a, b);
    expect(c.upsertDrafts).toEqual(["y"]);
    expect(c.profile).toBeNull();
  });

  it("turns a reset into deletes", () => {
    const a = { ...recordPass(emptyProgress(), p("two-sum"), t0).progress, drafts: { "two-sum": "code" } };
    const c = diffProgress(a, emptyProgress());
    expect(c.deleteProblems).toEqual(["two-sum"]);
    expect(c.deleteDays).toHaveLength(1);
    expect(c.deleteDrafts).toEqual(["two-sum"]);
    expect(c.profile?.xp).toBe(0);
  });
});

describe("mergeProgress", () => {
  it("keeps the most recently passed entry per problem and never adds XP twice", () => {
    const local = recordPass(emptyProgress(), p("two-sum"), later).progress;
    const remote = recordPass(recordPass(emptyProgress(), p("two-sum"), t0).progress, p("contains-duplicate"), t0).progress;
    const merged = mergeProgress(local, remote);
    expect(Object.keys(merged.problems).sort()).toEqual(["contains-duplicate", "two-sum"]);
    expect(merged.problems["two-sum"].lastPassedAt).toBe(later.toISOString());
    expect(merged.xp).toBe(Math.max(local.xp, remote.xp));
    expect(merged.activeDays).toHaveLength(2);
  });
});

describe("row conversion", () => {
  it("round-trips through database rows", () => {
    const progress = recordPass(emptyProgress(), p("two-sum"), t0).progress;
    const back = fromRemote({
      profile: { user_id: "u", xp: progress.xp, unlock_all: false, revealed: [] },
      problems: [toProblemRow("u", "two-sum", progress.problems["two-sum"])],
      days: progress.activeDays,
      drafts: [],
    });
    expect(back.problems).toEqual(progress.problems);
    expect(back.xp).toBe(progress.xp);
    expect(isEmpty(back)).toBe(false);
    expect(isEmpty(emptyProgress())).toBe(true);
  });
});

describe("day logs", () => {
  it("keep the events of both devices", () => {
    const local = recordPass(emptyProgress(), p("two-sum"), t0).progress;
    const remote = recordPass(emptyProgress(), p("contains-duplicate"), t0).progress;
    const ids = getDayLog(mergeProgress(local, remote), localDay(t0)).map((e) => e.id);
    expect(ids.sort()).toEqual(["contains-duplicate", "two-sum"]);
  });
});

describe("merging review schedules", () => {
  const passed = (id: "dense" | "daily" | "spaced", when: Date) => recordPass(setSchedule(emptyProgress(), id), p("two-sum"), when).progress;

  it("uses the account's schedule and moves this browser's stages to it", () => {
    const later = new Date(t0.getTime() + 1000);
    const local = passed("spaced", later);
    local.problems["two-sum"] = { ...local.problems["two-sum"], stage: 2 }; // 7 days
    const merged = mergeProgress(local, passed("dense", t0));
    expect(getSchedule(merged).id).toBe("dense");
    expect(getSchedule(merged).days[merged.problems["two-sum"].stage]).toBe(7);
  });

  it("keeps this browser's schedule when the account is empty", () => {
    expect(getSchedule(mergeProgress(passed("daily", t0), emptyProgress())).id).toBe("daily");
  });
});
