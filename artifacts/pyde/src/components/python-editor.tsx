import { useEffect, useRef } from "react";
import { autocompletion, completionStatus, type CompletionContext, closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, foldGutter, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { search, searchKeymap, highlightSelectionMatches } from "@codemirror/search";
import { EditorState } from "@codemirror/state";
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

type PythonEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Set when the editor is one cell of a notebook: it grows with its code and has the notebook shortcuts. */
  cell?: CellActions;
  /** A new object moves the cursor here. */
  focus?: { at: 'start' | 'end' } | null;
};
export type CellActions = { run: () => void; runAndNext: () => void; runAndInsert: () => void; leave: (direction: -1 | 1) => boolean; names: () => string[] };

const atEdge = (view: EditorView, direction: -1 | 1) => {
  const { main } = view.state.selection;
  const { doc } = view.state;
  return main.empty && completionStatus(view.state) === null && doc.lineAt(main.head).number === (direction < 0 ? 1 : doc.lines);
};

const editorTheme = EditorView.theme({
  "&": {
    color: "hsl(var(--editor-foreground))",
    backgroundColor: "hsl(var(--editor))",
  },
  ".cm-content": {
    caretColor: "hsl(var(--primary))",
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "hsl(var(--primary))",
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "hsl(var(--primary) / .25)",
  },
  ".cm-gutters": {
    color: "hsl(var(--muted-foreground))",
    backgroundColor: "hsl(var(--editor))",
    borderRight: "1px solid hsl(var(--border))",
  },
  ".cm-activeLine, .cm-activeLineGutter": {
    backgroundColor: "hsl(var(--primary) / .12)",
  },
}, { dark: true });

// The colours live in index.css: soft ones for the dark theme, deep ones for the light theme.
const codeColors = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: "var(--syn-keyword)", fontWeight: "700" },
  { tag: [t.string, t.special(t.string), t.character, t.escape], color: "var(--syn-string)" },
  { tag: t.number, color: "var(--syn-number)" },
  { tag: [t.bool, t.null, t.self], color: "var(--syn-constant)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--syn-comment)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName)], color: "var(--syn-function)" },
  { tag: [t.className, t.definition(t.className), t.typeName], color: "var(--syn-class)" },
  { tag: t.propertyName, color: "var(--syn-property)" },
  { tag: [t.operator, t.meta, t.punctuation, t.bracket], color: "var(--syn-operator)" },
  { tag: t.invalid, color: "hsl(var(--destructive))" },
]);

export function PythonEditor({ value, onChange, placeholder, cell, focus }: PythonEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  onChangeRef.current = onChange;
  const cellRef = useRef(cell);
  cellRef.current = cell;

  useEffect(() => {
    if (!hostRef.current) return;
    // Made once: the editor ignores answers from a source that has been replaced.
    const otherCells = [{ autocomplete: (context: CompletionContext) => {
      const word = context.matchBefore(/(?:^|[^\w.])[A-Za-z_]\w*/);
      const from = word && word.from + word.text.search(/[A-Za-z_]\w*$/);
      return from === null || !cellRef.current ? null : { from, options: cellRef.current.names().map((label) => ({ label, type: "variable" })), validFor: /^\w*$/ };
    } }];
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        foldGutter(),
        history(),
        bracketMatching(),
        closeBrackets(),
        indentOnInput(),
        python(),
        EditorState.languageData.of(() => otherCells),
        syntaxHighlighting(codeColors),
        search(),
        highlightSelectionMatches(),
        autocompletion(),
        cell ? keymap.of([
          { key: "Shift-Enter", run: () => { cellRef.current?.runAndNext(); return true; } },
          { key: "Mod-Enter", run: () => { cellRef.current?.run(); return true; } },
          { key: "Alt-Enter", run: () => { cellRef.current?.runAndInsert(); return true; } },
          { key: "ArrowUp", run: (view) => atEdge(view, -1) && !!cellRef.current?.leave(-1) },
          { key: "ArrowDown", run: (view) => atEdge(view, 1) && !!cellRef.current?.leave(1) },
        ]) : [],
        EditorView.contentAttributes.of({ "aria-label": placeholder ?? "Python code editor" }),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          indentWithTab,
        ]),
        editorTheme,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (!update.docChanged) return;
          const next = update.state.doc.toString();
          if (next === valueRef.current) return;
          valueRef.current = next;
          onChangeRef.current(next);
        }),
      ],
    });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    valueRef.current = value;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || value === valueRef.current) return;
    valueRef.current = value;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    });
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !focus) return;
    view.dispatch({ selection: { anchor: focus.at === "start" ? 0 : view.state.doc.length } });
    view.contentDOM.focus({ preventScroll: true });
    hostRef.current?.scrollIntoView({ block: "nearest" });
  }, [focus]);

  return (
    <div
      ref={hostRef}
      data-testid="code-editor"
      className={cell ? "cell-editor" : "h-full overflow-hidden"}
    />
  );
}
