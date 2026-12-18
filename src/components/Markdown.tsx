import { Fragment, type ReactNode } from "react";

/** Tiny renderer for problem text: paragraphs, "- " bullets, `code` and **bold**. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded bg-raised px-1 py-px font-mono text-[0.85em] text-zinc-200">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-zinc-100">{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-3 leading-relaxed">
      {text.split("\n\n").map((block, i) => {
        const lines = block.split("\n");
        const bullets = (items: string[]) => (
          <ul className="list-disc space-y-1 pl-5 marker:text-zinc-600">
            {items.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}
          </ul>
        );
        if (lines.every((l) => l.startsWith("- "))) return <Fragment key={i}>{bullets(lines)}</Fragment>;
        const [first, ...rest] = lines;
        if (rest.length && rest.every((l) => l.startsWith("- "))) {
          return (
            <div key={i} className="space-y-1">
              <p>{inline(first)}</p>
              {bullets(rest)}
            </div>
          );
        }
        return <p key={i}>{inline(block)}</p>;
      })}
    </div>
  );
}
