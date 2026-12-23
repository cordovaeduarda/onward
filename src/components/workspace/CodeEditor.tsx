"use client";

import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { useTheme } from "@/lib/prefs";
import { EDITOR_GLOBALS } from "@/lib/starter";

/** TS diagnostics that are just noise for an empty starter function body. */
const IGNORED_DIAGNOSTICS = [2355, 2366, 2564, 6133];

/** Same palette as globals.css; Monaco can't read CSS variables. */
const PALETTES = {
  dark: { base: "vs-dark", bg: "#1e1e1c", ink: "#f1f0ec", muted: "#8b8980", line: "#41413c", card: "#2c2c29", keyword: "f0857c", type: "7db4f2", string: "a5cf9a", number: "e2b86b", overlay: "#ffffff" },
  light: { base: "vs", bg: "#ffffff", ink: "#1d1d1b", muted: "#74736b", line: "#d5d5d0", card: "#ffffff", keyword: "b3292b", type: "1a5fb4", string: "2b6a36", number: "8a5a00", overlay: "#000000" },
} as const;

const beforeMount: BeforeMount = (monaco) => {
  const ts = monaco.languages.typescript.typescriptDefaults;
  ts.setCompilerOptions({
    // Monaco has no ES2022 target, and an unknown one silently falls back to ES5.
    target: monaco.languages.typescript.ScriptTarget.ESNext,
    lib: ["es2022"],
    strict: true,
    noImplicitAny: false,
    allowNonTsExtensions: true,
  });
  ts.setDiagnosticsOptions({ diagnosticCodesToIgnore: IGNORED_DIAGNOSTICS });
  ts.setExtraLibs([{ content: EDITOR_GLOBALS, filePath: "file:///onward-globals.d.ts" }]);

  for (const [name, p] of Object.entries(PALETTES)) {
    monaco.editor.defineTheme(`onward-${name}`, {
      base: p.base,
      inherit: true,
      rules: [
        { token: "", foreground: p.ink.slice(1) },
        { token: "comment", foreground: p.muted.slice(1) },
        { token: "keyword", foreground: p.keyword },
        { token: "string", foreground: p.string },
        { token: "number", foreground: p.number },
        { token: "type", foreground: p.type },
        { token: "type.identifier", foreground: p.type },
      ],
      colors: {
        "editor.background": p.bg,
        "editor.foreground": p.ink,
        "editorLineNumber.foreground": p.muted,
        "editorLineNumber.activeForeground": p.ink,
        "editor.selectionBackground": "#5b93ee4d",
        "editor.inactiveSelectionBackground": "#5b93ee26",
        "editorCursor.foreground": p.ink,
        "editorIndentGuide.background1": `${p.overlay}10`,
        "editorIndentGuide.activeBackground1": `${p.overlay}26`,
        "editorBracketMatch.background": "#5b93ee33",
        "editorBracketMatch.border": "#00000000",
        // Brackets in the text color instead of a rainbow.
        ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`editorBracketHighlight.foreground${n}`, p.ink])),
        "editorWidget.background": p.card,
        "editorWidget.border": p.line,
        "scrollbarSlider.background": `${p.overlay}18`,
        "scrollbarSlider.hoverBackground": `${p.overlay}2a`,
      },
    });
  }
};

type CodeEditorInstance = Parameters<OnMount>[0];

const keyboardIsOpen = () => document.documentElement.hasAttribute("data-keyboard");

/** iOS only opens the keyboard when a field gains focus during a tap, so a field that kept its focus lets go first. */
function openKeyboard(editor: CodeEditorInstance) {
  if (editor.hasTextFocus()) (document.activeElement as HTMLElement | null)?.blur();
  editor.focus();
}

/** Phone keyboards replace straight quotes and double hyphens with typographic ones, which aren't valid code. */
const PLAIN: Record<string, string> = { "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2014": "--", "\u2026": "..." };

/** Puts the cursor on the empty line inside a function that has no code yet. */
function goToBlankLine(editor: CodeEditorInstance) {
  const model = editor.getModel();
  const blank = model?.getLinesContent().findIndex((line, i) => i > 0 && line !== "" && !line.trim()) ?? -1;
  if (model && blank > 0) editor.setPosition({ lineNumber: blank + 1, column: model.getLineMaxColumn(blank + 1) });
}

function setUpTouch(editor: CodeEditorInstance) {
  // Start inside the function instead of on its first line.
  goToBlankLine(editor);
  if (!matchMedia("(pointer: coarse)").matches) return;

  const node = editor.getDomNode();
  let start: { x: number; y: number; at: number } | null = null;
  node?.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: e.timeStamp } : null;
  }, { passive: true });
  node?.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    const tapped = start && e.timeStamp - start.at < 400 && Math.hypot(t.clientX - start.x, t.clientY - start.y) < 10;
    if (!tapped) return;
    if (!keyboardIsOpen()) openKeyboard(editor);
    // Below the code, a tap means "start writing". Wait until Monaco has moved the cursor itself.
    const lines = editor.getModel()?.getLineCount() ?? 0;
    const end = node.getBoundingClientRect().top + editor.getBottomForLineNumber(lines) - editor.getScrollTop();
    if (t.clientY > end) setTimeout(() => goToBlankLine(editor), 0);
  }, { passive: true });

  editor.onDidChangeModelContent((e) => {
    const typed = e.changes.filter((c) => c.text in PLAIN);
    if (!typed.length || e.isUndoing || e.isRedoing) return;
    queueMicrotask(() => {
      editor.executeEdits(
        "plain-text",
        typed.map((c) => ({
          range: { startLineNumber: c.range.startLineNumber, startColumn: c.range.startColumn, endLineNumber: c.range.startLineNumber, endColumn: c.range.startColumn + c.text.length },
          text: PLAIN[c.text],
          forceMoveMarkers: true,
        })),
      );
    });
  });
}

export interface CodeEditorHandle {
  /** Replaces all the code as one step that Ctrl+Z can undo. */
  replace: (code: string) => void;
  /** Types text at the cursor, as if it came from the keyboard. */
  type: (text: string) => void;
  indent: () => void;
  undo: () => void;
  /** Opens the on-screen keyboard, or closes it. */
  toggleKeyboard: () => void;
}

/**
 * The editor owns its text and reports changes. Passing the text back in on every render would
 * overwrite keystrokes typed while React was still rendering the previous one.
 */
export function CodeEditor({
  ref,
  initialValue,
  onChange,
  onRun,
  onSubmit,
}: {
  ref?: Ref<CodeEditorHandle>;
  initialValue: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
}) {
  const theme = useTheme();
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  useImperativeHandle(ref, () => ({
    replace: (code) => {
      const editor = editorRef.current;
      const model = editor?.getModel();
      if (!editor || !model) return;
      editor.pushUndoStop();
      editor.executeEdits("reset", [{ range: model.getFullModelRange(), text: code }]);
      editor.pushUndoStop();
      editor.focus();
    },
    type: (text) => {
      editorRef.current?.focus();
      editorRef.current?.trigger("keys", "type", { text });
    },
    indent: () => {
      editorRef.current?.focus();
      editorRef.current?.trigger("keys", "tab", null);
    },
    undo: () => {
      editorRef.current?.focus();
      editorRef.current?.trigger("keys", "undo", null);
    },
    toggleKeyboard: () => {
      const editor = editorRef.current;
      if (!editor) return;
      if (keyboardIsOpen()) (document.activeElement as HTMLElement | null)?.blur();
      else openKeyboard(editor);
    },
  }));
  // Read once: Monaco takes these when it's created.
  const [small] = useState(() => matchMedia("(max-width: 1023px)").matches);
  const onMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    setUpTouch(editor);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRun());
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => onSubmit());
  };
  return (
    <Editor
      height="100%"
      defaultLanguage="typescript"
      theme={`onward-${theme}`}
      defaultValue={initialValue}
      onChange={(v) => onChange(v ?? "")}
      beforeMount={beforeMount}
      onMount={onMount}
      loading={<div className="p-4 text-muted">Loading editor…</div>}
      options={{
        fontSize: 14,
        lineHeight: 22,
        fontFamily: '"Cascadia Code", ui-monospace, Menlo, Consolas, monospace',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 2,
        automaticLayout: true,
        padding: { top: 14 },
        cursorBlinking: "smooth",
        smoothScrolling: true,
        bracketPairColorization: { enabled: false },
        renderLineHighlight: "none",
        lineNumbersMinChars: small ? 2 : 3,
        // Phones: long lines wrap, and the space goes to the code.
        ...(small && { wordWrap: "on", wrappingIndent: "indent", folding: false, glyphMargin: false, lineDecorationsWidth: 10 }),
        overviewRulerLanes: 0,
      }}
    />
  );
}
