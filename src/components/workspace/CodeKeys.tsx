import type { RefObject } from "react";
import { KeyboardIcon } from "@/components/ui";
import type { CodeEditorHandle } from "./CodeEditor";

/** Symbols that take two or three taps to reach on a phone keyboard. */
const SYMBOLS = ["{", "}", "(", ")", "[", "]", "=", "<", ">", ";", ".", "'", "+", "-", "!", "&", "|"];
const KEY = "h-9 min-w-9 shrink-0 rounded-md px-2.5 text-ink transition-colors active:bg-selected";

/** A row of code keys above the on-screen keyboard. */
export function CodeKeys({ editor, onReset }: { editor: RefObject<CodeEditorHandle | null>; onReset: () => void }) {
  return (
    // Keeping the focus in the editor stops the keyboard from closing on every tap.
    <div role="toolbar" aria-label="Code keys" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} className="code-keys flex h-11 shrink-0 items-center border-t border-line bg-side font-mono text-sm lg:hidden">
      <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1.5 [scrollbar-width:none]">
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
      <button className={`${KEY} mx-1 grid place-items-center`} aria-label="Open or close the keyboard" onClick={() => editor.current?.toggleKeyboard()}>
        <KeyboardIcon className="size-5" />
      </button>
    </div>
  );
}
