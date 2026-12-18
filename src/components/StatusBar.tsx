"use client";

import type { ReactNode } from "react";
import { SyncIndicator } from "./AccountBox";

/** Thin editor-style status bar for context and shortcuts. */
export function StatusBar({ children, right }: { children?: ReactNode; right?: ReactNode }) {
  return (
    <footer className="flex h-7 shrink-0 items-center gap-4 border-t border-line bg-canvas px-4 font-mono text-[11px] text-zinc-500">
      {children}
      <div className="ml-auto flex items-center gap-4">
        {right}
        <SyncIndicator />
      </div>
    </footer>
  );
}
