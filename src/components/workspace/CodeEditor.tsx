"use client";

import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { EDITOR_GLOBALS } from "@/lib/starter";

/** TS diagnostics that are just noise for an empty starter function body. */
const IGNORED_DIAGNOSTICS = [2355, 2366, 2564, 6133];

const beforeMount: BeforeMount = (monaco) => {
  const ts = monaco.languages.typescript.typescriptDefaults;
  ts.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES2022,
    lib: ["es2022"],
    strict: true,
    noImplicitAny: false,
    allowNonTsExtensions: true,
  });
  ts.setDiagnosticsOptions({ diagnosticCodesToIgnore: IGNORED_DIAGNOSTICS });
  ts.setExtraLibs([{ content: EDITOR_GLOBALS, filePath: "file:///algoquest-globals.d.ts" }]);
  // Matches the app palette (see globals.css) instead of the stock vs-dark gray.
  monaco.editor.defineTheme("algoquest", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "5c5c6b", fontStyle: "italic" },
      { token: "keyword", foreground: "a5a3ff" },
      { token: "string", foreground: "8bd5a8" },
      { token: "number", foreground: "f5b97a" },
      { token: "type", foreground: "7cc7ff" },
      { token: "type.identifier", foreground: "7cc7ff" },
    ],
    colors: {
      "editor.background": "#101014",
      "editor.foreground": "#e4e4e7",
      "editorLineNumber.foreground": "#3a3a44",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editor.selectionBackground": "#6d6aff40",
      "editor.inactiveSelectionBackground": "#6d6aff20",
      "editorCursor.foreground": "#a5a3ff",
      "editorIndentGuide.background1": "#ffffff0d",
      "editorIndentGuide.activeBackground1": "#ffffff1f",
      "editorBracketMatch.background": "#6d6aff26",
      "editorBracketMatch.border": "#6d6aff00",
      "editorWidget.background": "#1b1b21",
      "editorWidget.border": "#23232b",
      "editorSuggestWidget.selectedBackground": "#6d6aff33",
      "scrollbarSlider.background": "#ffffff12",
      "scrollbarSlider.hoverBackground": "#ffffff1f",
    },
  });
};

export function CodeEditor({
  value,
  onChange,
  onRun,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
}) {
  const onMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRun());
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => onSubmit());
  };
  return (
    <Editor
      height="100%"
      defaultLanguage="typescript"
      theme="algoquest"
      value={value}
      onChange={(v) => onChange(v ?? "")}
      beforeMount={beforeMount}
      onMount={onMount}
      loading={<div className="p-4 text-sm text-zinc-500">Loading editor…</div>}
      options={{
        fontSize: 14,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 2,
        automaticLayout: true,
        padding: { top: 16 },
        lineHeight: 22,
        cursorBlinking: "smooth",
        smoothScrolling: true,
        bracketPairColorization: { enabled: false },
        renderLineHighlight: "none",
        lineNumbersMinChars: 3,
        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
      }}
    />
  );
}
