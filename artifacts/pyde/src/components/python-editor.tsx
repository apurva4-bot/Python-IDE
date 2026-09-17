import { useEffect, useRef } from "react";
import { Image as ImageIcon } from "lucide-react";
import { autocompletion, closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, defaultHighlightStyle, foldGutter, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { search, searchKeymap, highlightSelectionMatches } from "@codemirror/search";
import { EditorState } from "@codemirror/state";
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";

type PythonEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
};

export type ExecutionImage = {
  name: string;
  mimeType: string;
  dataUrl: string;
  sizeBytes: number;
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
    backgroundColor: "hsl(var(--primary) / .07)",
  },
}, { dark: true });

export function PythonEditor({ value, onChange, placeholder, minHeight = 430 }: PythonEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;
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
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        search(),
        highlightSelectionMatches(),
        autocompletion(),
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
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    });
    valueRef.current = value;
  }, [value]);

  return (
    <div
      ref={hostRef}
      data-testid="code-editor"
      aria-label={placeholder ?? "Python code editor"}
      className="min-h-0 flex-1 overflow-hidden"
      style={{ minHeight }}
    />
  );
}

export function ExecutionImagePreview({ images }: { images: ExecutionImage[] }) {
  if (!images.length) return null;
  return (
    <section data-testid="execution-image-preview" className="mt-4 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--editor))] p-3">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold">
        <ImageIcon size={14} className="text-[hsl(var(--primary))]" />
        Image output
        <span className="ml-auto text-[10px] font-normal text-[hsl(var(--muted-foreground))]">
          {images.length} {images.length === 1 ? "file" : "files"}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {images.map((image) => (
          <figure key={`${image.name}:${image.sizeBytes}`} className="overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-black/20">
            <img src={image.dataUrl} alt={`Python output ${image.name}`} className="max-h-72 w-full object-contain" />
            <figcaption className="truncate border-t border-[hsl(var(--border))] px-2.5 py-2 text-[10px] text-[hsl(var(--muted-foreground))]" title={image.name}>
              {image.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}