import { describe, expect, it } from "vitest";
import { PROBLEMS } from "@/content";
import { highlight } from "../highlight";

const kindOf = (code: string, text: string) => highlight(code).find((t) => t.text.trim() === text)?.kind;

describe("highlight", () => {
  it("never changes the code", () => {
    for (const { solution } of PROBLEMS) expect(highlight(solution).map((t) => t.text).join("")).toBe(solution);
    for (const code of ["", "const s = 'open", "`open ${a", "/* open", "a / b / c", "\n\n"]) {
      expect(highlight(code).map((t) => t.text).join("")).toBe(code);
    }
  });

  it("recognizes keywords, types, numbers, strings and comments", () => {
    const code = "const seen = new Set<number>(); // note\nif (x === 10) y = 'for';";
    expect(kindOf(code, "const")).toBe("keyword");
    expect(kindOf(code, "number")).toBe("keyword");
    expect(kindOf(code, "Set")).toBe("type");
    expect(kindOf(code, "10")).toBe("number");
    expect(kindOf(code, "'for'")).toBe("string");
    expect(kindOf(code, "// note")).toBe("comment");
  });

  it("treats keyword-like property names as plain text", () => {
    expect(kindOf("map.get(a); map.set(a, b);", "get")).toBeUndefined();
    expect(highlight("map.delete(a)")).toEqual([{ kind: "plain", text: "map.delete(a)" }]);
  });

  it("tells a regular expression from a division", () => {
    expect(kindOf("s.replace(/[^a-z\"]/g, '')", "/[^a-z\"]/g")).toBe("string");
    expect(highlight("(a + b) / c / d").every((t) => t.kind === "plain")).toBe(true);
  });

  it("colors code inside template strings", () => {
    expect(highlight("`${row},${1}`").map((t) => t.kind)).toEqual(["string", "plain", "string", "plain", "number", "plain", "string"]);
  });
});
