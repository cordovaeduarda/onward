import { transform } from "sucrase";

/**
 * Strips TypeScript types from `source`, evaluates it with the given globals in scope,
 * and returns the function or class named `exportName`.
 */
export function compile(source: string, exportName: string, globals: Record<string, unknown>): unknown {
  let js: string;
  try {
    js = transform(source, { transforms: ["typescript"], disableESTransforms: true }).code;
  } catch (e) {
    throw new CompileError(e instanceof Error ? e.message : String(e));
  }
  const names = Object.keys(globals);
  let factory: (...args: unknown[]) => unknown;
  try {
    factory = new Function(
      ...names,
      `"use strict";\n${js}\nreturn typeof ${exportName} !== "undefined" ? ${exportName} : undefined;`,
    ) as typeof factory;
  } catch (e) {
    throw new CompileError(e instanceof Error ? e.message : String(e));
  }
  const result = factory(...names.map((n) => globals[n]));
  if (typeof result !== "function") {
    throw new CompileError(`Could not find \`${exportName}\`. Keep the original function/class name.`);
  }
  return result;
}

export class CompileError extends Error {
  name = "CompileError";
}

/** Extracts parameter names from a signature like "function f(a: number[], b: number): T". */
export function paramNames(signature: string): string[] {
  const open = signature.indexOf("(");
  let depth = 0;
  let close = open;
  for (let i = open; i < signature.length; i++) {
    if (signature[i] === "(") depth++;
    if (signature[i] === ")" && --depth === 0) {
      close = i;
      break;
    }
  }
  const inner = signature.slice(open + 1, close);
  return [...inner.matchAll(/(\w+)\s*\??\s*:/g)].map((m) => m[1]);
}

export function functionName(signature: string): string {
  const m = signature.match(/function\s+(\w+)/);
  if (!m) throw new Error(`Bad signature: ${signature}`);
  return m[1];
}
