import type { CompareMode } from "../types";

const EPSILON = 1e-5;

export function deepEqual(a: unknown, b: unknown, floatTolerance = false): boolean {
  if (a === undefined) a = null;
  if (b === undefined) b = null;
  if (typeof a === "number" && typeof b === "number") {
    if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
    return floatTolerance ? Math.abs(a - b) <= EPSILON : a === b;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => deepEqual(x, b[i], floatTolerance));
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return (
      ka.length === kb.length &&
      ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], floatTolerance))
    );
  }
  return a === b;
}

const sortKey = (v: unknown) => JSON.stringify(v);
const sorted = (arr: unknown[]) => [...arr].sort((x, y) => (sortKey(x) < sortKey(y) ? -1 : sortKey(x) > sortKey(y) ? 1 : 0));

export function matches(actual: unknown, expected: unknown, mode: CompareMode = "exact"): boolean {
  switch (mode) {
    case "exact":
      return deepEqual(actual, expected);
    case "float":
      return deepEqual(actual, expected, true);
    case "unordered":
      return Array.isArray(actual) && Array.isArray(expected) && deepEqual(sorted(actual), sorted(expected));
    case "nested": {
      if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
      const norm = (arr: unknown[]) => sorted(arr.map((x) => (Array.isArray(x) ? sorted(x) : x)));
      return deepEqual(norm(actual), norm(expected));
    }
  }
}
