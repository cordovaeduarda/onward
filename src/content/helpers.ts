export const lc = (slug: string) => `https://leetcode.com/problems/${slug}/`;

/** Deterministic pseudo-random numbers so large tests are the same on every run. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export function randomInts(n: number, lo: number, hi: number, seed: number): number[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => lo + Math.floor(r() * (hi - lo + 1)));
}

export const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
