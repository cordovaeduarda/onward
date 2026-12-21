export type TokenKind = "plain" | "keyword" | "type" | "string" | "number" | "comment";
export interface Token {
  kind: TokenKind;
  text: string;
}

/** The words the Monaco editor colors as keywords, so read-only code looks the same as in the editor. */
const KEYWORDS = new Set(
  (
    "abstract any as asserts async await bigint boolean break case catch class const constructor continue debugger declare default delete do " +
    "else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let namespace " +
    "never new null number object of out override private protected public readonly return satisfies set static string super switch symbol " +
    "this throw true try type typeof undefined unique unknown var void while with yield"
  ).split(" "),
);

const TOKEN = new RegExp(
  [
    /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))/,
    /(?<template>`(?:\\[\s\S]|[^`\\])*(?:`|$))/,
    // A slash starts a regular expression only where a value can start; elsewhere it's a division.
    /(?<string>"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|(?<=(?:^|[(,=:[!&|?{};]|\breturn)\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*)/,
    /(?<number>\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)n?\b)/,
    /(?<word>[A-Za-z_$][\w$]*)/,
  ]
    .map((r) => r.source)
    .join("|"),
  "g",
);

/** Splits TypeScript into colored pieces. Joining every `text` gives back exactly the same code. */
export function highlight(code: string): Token[] {
  const tokens: Token[] = [];
  const push = (kind: TokenKind, text: string) => {
    const last = tokens.at(-1);
    if (!text) return;
    if (last?.kind === kind) last.text += text;
    else tokens.push({ kind, text });
  };

  let end = 0;
  for (const match of code.matchAll(TOKEN)) {
    push("plain", code.slice(end, match.index));
    end = match.index + match[0].length;
    const { comment, template, string, number, word } = match.groups!;
    if (comment) push("comment", comment);
    else if (string) push("string", string);
    else if (number) push("number", number);
    else if (template) {
      // Code inside ${…} is colored as code.
      for (const part of template.split(/(\$\{[^{}]*\})/)) {
        if (!part.startsWith("${") || !part.endsWith("}")) push("string", part);
        else {
          push("plain", "${");
          highlight(part.slice(2, -1)).forEach((t) => push(t.kind, t.text));
          push("plain", "}");
        }
      }
    } else if (KEYWORDS.has(word) && code[match.index - 1] !== ".") push("keyword", word);
    else push(/^[A-Z]/.test(word) ? "type" : "plain", word);
  }
  push("plain", code.slice(end));
  return tokens;
}
