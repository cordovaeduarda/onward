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
      theme="vs-dark"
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
        padding: { top: 12 },
        renderLineHighlight: "none",
        lineNumbersMinChars: 3,
        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
      }}
    />
  );
}
