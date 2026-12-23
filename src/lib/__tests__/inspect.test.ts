import { inspect as nodeInspect } from "node:util";
import { describe, expect, it } from "vitest";
import { getProblem } from "@/content";
import { runProblem } from "../runner/harness";
import { inspect } from "../runner/inspect";
import { toList } from "../runner/structures";

describe("inspect", () => {
  class Point {
    x = 1;
    y = -0;
  }
  const cases: [string, unknown][] = [
    ["map", new Map([[0, 0], [1, 0]])],
    ["empty map", new Map()],
    ["set", new Set(["a", "it's"])],
    ["map of arrays", new Map([["aet", ["eat", "tea"]]])],
    ["object", { a: 1, "b-c": [true, null, undefined], d: { e: NaN } }],
    ["class instance", new Point()],
    ["empty slots", new Array(3)],
    ["some empty slots", [1, , 3]],  
    ["empty array", []],
    ["nested array", [[1, 2], [3]]],
    ["numbers", [Infinity, -0, 10n]],
    ["typed array", new Uint8Array(2)],
    ["functions", [Math.max, Point]],
    ["escapes", ["a\nb", "\\"]],
    ["linked list", toList([1, 2])],
    ["null prototype", Object.assign(Object.create(null), { a: 1 })],
  ];
  it.each(cases)("prints like Node: %s", (_, value) => {
    expect(inspect(value)).toBe(nodeInspect(value));
  });

  it("survives cycles and cuts long values", () => {
    const list = toList([1, 2])!;
    list.next!.next = list;
    expect(inspect(list)).toContain("[Circular]");
    expect(inspect(Array.from({ length: 250 }, (_, i) => i))).toContain("... 150 more items");
    expect(inspect(toList(Array(5000).fill(1)))).toContain("[ListNode]");
  });

  it("shows a Map printed by a solution in the console", () => {
    const code = "function twoSum(nums, target) { console.log('map', new Map(nums.map((n, i) => [n, i]))); return []; }";
    expect(runProblem(getProblem("two-sum")!, code, "examples").logs[0]).toBe("map Map(4) { 2 => 0, 7 => 1, 11 => 2, 15 => 3 }");
  });
});
