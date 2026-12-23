import type { RefObject } from "react";
import type { CodeEditorHandle } from "./CodeEditor";

/** Symbols that take two or three taps to reach on a phone keyboard. */
const SYMBOLS = ["{", "}", "(", ")", "[", "]", "=", "<", ">", ";", ".", "'", "+", "-", "!", "&", "|"];
const KEY = "h-9 min-w-9 shrink-0 rounded-md px-2.5 text-ink transition-colors active:bg-selected";

/** A row of code keys above the on-screen keyboard. */
export function CodeKeys({ editor, onReset }: { editor: RefObject<CodeEditorHandle | null>; onReset: () => void }) {
  return (
    // Keeping the focus in the editor stops the keyboard from closing on every tap.
    <div role="toolbar" aria-label="Code keys" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} className="flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-t border-line bg-side px-1.5 font-mono text-sm [scrollbar-width:none] lg:hidden">
      <button className={`${KEY} font-sans text-[13px]`} onClick={() => editor.current?.indent()}>
        Tab
      </button>
      {SYMBOLS.map((s) => (
        <button key={s} className={KEY} onClick={() => editor.current?.type(s)}>
          {s}
        </button>
      ))}
      <button className={`${KEY} font-sans text-[13px]`} onClick={() => editor.current?.undo()}>
        Undo
      </button>
      <button className={`${KEY} font-sans text-[13px] !text-muted`} onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
