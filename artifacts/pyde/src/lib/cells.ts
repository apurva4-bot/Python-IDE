// A Python file is split into cells by "# %%" lines, the same marker VS Code and Spyder use.
// The saved file stays an ordinary .py file that runs anywhere.
// A text cell is "# %% [markdown]" with its lines written as comments, as VS Code and Jupytext do.
import cellsBefore from './pyde_cells.py?raw';

export type CellKind = 'code' | 'markdown';
/** For a text cell, `code` is its markdown, without the "# " in front of each line. */
export type Cell = { id: string; title: string; code: string; kind: CellKind };
type Located = { cell: number; line: number };

const MARKER = /(^|\n|(?<=\n))#[ \t]*%%([^\n]*)(?:\n|$)/g;
let made = 0;
export const newCell = (code = '', title = '', kind: CellKind = 'code'): Cell => ({ id: `cell-${++made}`, title, code, kind });

const MARKDOWN = /\s*\[(?:markdown|md)\]/i;
// A text line that starts with %% would read back as a new cell, so it is saved with a \ in front.
const looksLikeMarker = /^[ \t]*\\*%%/;
const toComments = (text: string) => text.split('\n').map(line => line ? `# ${looksLikeMarker.test(line) ? '\\' : ''}${line}` : '#').join('\n');
function fromComments(body: string): string {
  const text = body.trim();
  // VS Code also allows the text inside triple quotes instead of comments.
  const quote = text.slice(0, 3);
  if ((quote === '"""' || quote === "'''") && text.length >= 6 && text.endsWith(quote)) return text.slice(3, -3).replace(/^\n|\n$/g, '');
  return body.split('\n').map(line => line.replace(/^#[ ]?/, '').replace(/^\\(?=[ \t]*\\*%%)/, '')).join('\n');
}
const cellFrom = (body: string, title: string) =>
  MARKDOWN.test(title) ? newCell(fromComments(body), title.replace(MARKDOWN, ''), 'markdown') : newCell(body, title);

/** Data and text files open in a plain editor instead of cells. */
export const isPlainFile = (name: string) => /\.(csv|tsv|txt|md|json|ya?ml|toml|ini|html|css|js)$/i.test(name);

export function splitCells(text: string): Cell[] {
  const source = text.replace(/\r\n?/g, '\n');
  const cells: Cell[] = [];
  let title = '';
  let from = 0;
  for (const found of source.matchAll(MARKER)) {
    // A file that opens with a marker has nothing before it, so that isn't a cell.
    if (found.index > 0 || found[1]) cells.push(cellFrom(source.slice(from, found.index), title));
    title = found[2].trimEnd();
    from = found.index + found[0].length;
  }
  cells.push(cellFrom(source.slice(from), title));
  return cells;
}

const marked = (cell: Cell) => cell.kind === 'markdown' || !!cell.title;
export const joinCells = (cells: Cell[]) => cells.map((cell, i) => {
  if (cell.kind === 'markdown') return `${i ? '\n' : ''}# %%${cell.title} [markdown]\n${toComments(cell.code)}`;
  return i || cell.title ? `${i ? '\n' : ''}# %%${cell.title}\n${cell.code}` : cell.code;
}).join('');

/** Names the other cells define, for autocomplete. */
export function namesIn(cells: Cell[]): string[] {
  const names = new Set<string>();
  for (const { code, kind } of cells) {
    if (kind === 'markdown') continue;
    for (const [, name] of code.matchAll(/^[ \t]*(?:def|class)[ \t]+(\w+)/gm)) names.add(name);
    for (const [, list] of code.matchAll(/^([A-Za-z_]\w*(?:[ \t]*,[ \t]*[A-Za-z_]\w*)*)[ \t]*=(?!=)/gm)) list.split(',').forEach(name => names.add(name.trim()));
    for (const [, list] of code.matchAll(/^(?:from[ \t]+[\w.]+[ \t]+)?import[ \t]+([^\n#(]+)/gm)) list.split(',').forEach(part => { const name = part.trim().split(/\s+as\s+/).at(-1)!.split('.')[0]; if (/^\w+$/.test(name)) names.add(name); });
  }
  return [...names];
}

/** Turns a line of the whole file into "line 2 of cell 3". */
export function locate(cells: Cell[], line: number): Located {
  let start = 1;
  for (let i = 0; i < cells.length; i++) {
    if (i || marked(cells[i])) start++;
    const lines = cells[i].code.split('\n').length;
    if (line < start + lines || i === cells.length - 1) return { cell: i + 1, line: Math.max(1, line - start + 1) };
    start += lines;
  }
  return { cell: 1, line };
}

/** The server forgets everything between runs, so the cells above are quietly run again first. */
export const serverCode = (cells: Cell[], index: number) =>
  `${cellsBefore}\n_pyde_run(${JSON.stringify(cells.slice(0, index + 1).flatMap((cell, i) => cell.kind === 'markdown' ? [] : [[`Cell ${i + 1}`, cell.code]]))})`;
