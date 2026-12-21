import { useMemo } from "react";
import { highlight, type TokenKind } from "@/lib/highlight";

const COLORS: Record<TokenKind, string | undefined> = {
  plain: undefined,
  keyword: "text-syntax-keyword",
  type: "text-syntax-type",
  string: "text-syntax-string",
  number: "text-syntax-number",
  comment: "text-muted",
};

/** Read-only TypeScript in the editor's colors. Goes inside a <pre>. */
export function HighlightedCode({ code }: { code: string }) {
  const tokens = useMemo(() => highlight(code), [code]);
  return (
    <code>
      {tokens.map((t, i) => (
        <span key={i} className={COLORS[t.kind]}>
          {t.text}
        </span>
      ))}
    </code>
  );
}
