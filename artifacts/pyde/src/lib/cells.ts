// A Python file is split into cells by "# %%" lines, the same marker VS Code and Spyder use.
// The saved file stays an ordinary .py file that runs anywhere.
import cellsBefore from './pyde_cells.py?raw';

export type Cell = { id: string; title: string; code: string };
type Located = { cell: number; line: number };

const MARKER = /(^|\n|(?<=\n))#[ \t]*%%([^\n]*)(?:\n|$)/g;
let made = 0;
export const newCell = (code = '', title = ''): Cell => ({ id: `cell-${++made}`, title, code });

/** Data and text files open in a plain editor instead of cells. */
export const isPlainFile = (name: string) => /\.(csv|tsv|txt|md|json|ya?ml|toml|ini|html|css|js)$/i.test(name);

export function splitCells(text: string): Cell[] {
  const source = text.replace(/\r\n?/g, '\n');
  const cells: Cell[] = [];
  let title = '';
  let from = 0;
  for (const found of source.matchAll(MARKER)) {
    // A file that opens with a marker has nothing before it, so that isn't a cell.
    if (found.index > 0 || found[1]) cells.push(newCell(source.slice(from, found.index), title));
    title = found[2].trimEnd();
    from = found.index + found[0].length;
  }
  cells.push(newCell(source.slice(from), title));
  return cells;
}

export const joinCells = (cells: Cell[]) => cells.map((cell, i) => i || cell.title ? `${i ? '\n' : ''}# %%${cell.title}\n${cell.code}` : cell.code).join('');

/** Names the other cells define, for autocomplete. */
export function namesIn(cells: Cell[]): string[] {
  const names = new Set<string>();
  for (const { code } of cells) {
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
    if (i || cells[i].title) start++;
    const lines = cells[i].code.split('\n').length;
    if (line < start + lines || i === cells.length - 1) return { cell: i + 1, line: Math.max(1, line - start + 1) };
    start += lines;
  }
  return { cell: 1, line };
}

/** The server forgets everything between runs, so the cells above are quietly run again first. */
export const serverCode = (cells: Cell[], index: number) =>
  `${cellsBefore}\n_pyde_run(${JSON.stringify(cells.slice(0, index + 1).map((cell, i) => [`Cell ${i + 1}`, cell.code]))})`;
