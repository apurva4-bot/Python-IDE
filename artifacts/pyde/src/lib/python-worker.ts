// Python (Pyodide) running in a background thread, so long training never freezes the page.
import runnerSource from './pyde_runner.py?raw';
import backendSource from './pyde_backend.py?raw';

// The "pyc" build has its libraries compiled already, so importing pandas or scikit-learn is about four times faster than with "full".
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/pyc/';
const MAX_TEXT = 200_000;
// Also a line limit: a loop printing short lines forever would otherwise give the page so many lines to draw that it freezes.
const MAX_LINES = 5_000;
const scope = self as unknown as { postMessage: (message: unknown, transfer?: Transferable[]) => void; onmessage: ((event: MessageEvent) => void) | null };

/** `stdin: null` carries on from the line the previous cell stopped at. Cells with the same `session` share variables. */
/** `interactive`: when the answers run out, input() pauses and the page asks for one (the Studio does; the Practice checker does not). */
export type RunRequest = { code: string; stdin: string | null; label: string; fileName: string; session: string; files: { name: string; data: Uint8Array }[]; packages: string[]; interactive?: boolean };
/** The visitor's answer to an input() the run is waiting on; null ends the input (Ctrl+D). */
export type AnswerMessage = { answer: string | null };
/** Gets Python and the libraries these cells import ready ahead of a run. */
export type WarmRequest = { warm: string[] };

// Import names whose package on PyPI is called something else, or needs company.
const pipNames: Record<string, string[]> = {
  plotly: ['plotly', 'numpy', 'pandas'], imblearn: ['imbalanced-learn'], bs4: ['beautifulsoup4'], mpl_toolkits: ['matplotlib'],
  yaml: ['pyyaml'], skimage: ['scikit-image'], dateutil: ['python-dateutil'], docx: ['python-docx'],
};
const tooBig = 'needs native code that browsers cannot run, and the free server is too small for it. scikit-learn, XGBoost and LightGBM work here.';
const noWindow = 'opens a desktop window, which a web page cannot do. Use matplotlib or plotly to draw here.';
const unsupported: Record<string, string> = {
  torch: tooBig, torchvision: tooBig, tensorflow: tooBig, keras: tooBig, jax: tooBig, transformers: tooBig, catboost: tooBig,
  tkinter: noWindow, turtle: noWindow, pygame: noWindow, PyQt5: noWindow, PyQt6: noWindow, PySide6: noWindow, wx: noWindow,
};

let sent = 0;
let lines = 0;
let cut = false;
let preparing = false; // the package installer's own chatter is not the user's output
const cutHere = () => { cut = true; scope.postMessage({ type: 'text', stream: 'stderr', text: `\n… output cut here: more than ${MAX_LINES.toLocaleString('en')} lines or ${MAX_TEXT.toLocaleString('en')} characters.\n` }); };
const write = (stream: 'stdout' | 'stderr', text: string) => {
  if (!text || cut) return;
  if (sent >= MAX_TEXT || lines >= MAX_LINES) return cutHere();
  // Keep only what fits: up to the character limit, and up to the line limit counting the line breaks.
  let end = Math.min(text.length, MAX_TEXT - sent);
  for (let at = text.indexOf('\n'); at !== -1 && at < end; at = text.indexOf('\n', at + 1)) {
    if (++lines === MAX_LINES) { end = at + 1; break; }
  }
  sent += end;
  scope.postMessage({ type: 'text', stream, text: text.slice(0, end) });
  if (end < text.length) cutHere();
};
const status = (text: string) => scope.postMessage({ type: 'status', text });
const writer = (stream: 'stdout' | 'stderr') => {
  const decoder = new TextDecoder();
  return { isatty: true, write: (bytes: Uint8Array) => { if (!preparing) write(stream, decoder.decode(bytes, { stream: true })); return bytes.length; } };
};
// Python hands over bytes as a proxy; copy them out before it is released.
const toBytes = (value: any): Uint8Array => { const bytes: Uint8Array = value.toJs ? value.toJs() : value; return bytes.slice(); };

async function boot() {
  status('Getting Python ready… the first time takes a little longer.');
  const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE}pyodide.mjs`);
  const py = await loadPyodide({ indexURL: PYODIDE, env: { HOME: '/home/pyodide', MPLBACKEND: 'module://pyde_backend', MPLCONFIGDIR: '/tmp/matplotlib' } });
  py.registerJsModule('_pyde', {
    image: (name: string, data: any) => scope.postMessage({ type: 'image', name, data: toBytes(data) }),
    file: (name: string, data: any) => scope.postMessage({ type: 'file', name, data: toBytes(data) }),
    html: (html: string) => scope.postMessage({ type: 'html', html }),
    note: (kind: string, text: string) => scope.postMessage({ type: 'note', kind, text }),
    has_answer: () => answers.length > 0,
    can_ask: () => interactive,
    ask: () => new Promise<string | undefined>(resolve => {
      const since = performance.now();
      // undefined reaches Python as None (null would arrive as jsnull)
      reply = answer => { reply = null; waitedMs += performance.now() - since; resolve(answer ?? undefined); };
      scope.postMessage({ type: 'input' });
    }),
  });
  py.FS.mkdirTree('/opt/pyde');
  py.FS.writeFile('/opt/pyde/pyde_runner.py', runnerSource);
  py.FS.writeFile('/opt/pyde/pyde_backend.py', backendSource);
  py.runPython('import sys; sys.path.append("/opt/pyde"); import pyde_runner');
  py.setStdout(writer('stdout'));
  py.setStderr(writer('stderr'));
  return py;
}

async function pipInstall(py: any, names: string[]) {
  await py.loadPackage('micropip', { messageCallback: () => {} });
  const micropip = py.pyimport('micropip');
  try { await micropip.install(names); } finally { micropip.destroy(); }
}

const shortReason = (error: unknown) => (error instanceof Error ? error.message : String(error)).trim().split('\n').at(-1) ?? '';
const installed = new Set<string>();
const everImported = new Set<string>(); // a cell can use df.plot() when pandas was imported in an earlier one

async function prepare(py: any, { code, packages }: RunRequest): Promise<string[]> {
  let imports: string[] = [];
  const find = py.pyimport('pyodide.code').find_imports(code); // empty when the code has a syntax error
  imports = [...new Set<string>(find.toJs().map((name: string) => name.split('.')[0]))];
  find.destroy();
  imports.forEach(name => everImported.add(name));
  const has = (name: string) => everImported.has(name);

  const extra: string[] = [];
  // scikit-learn uses these behind the scenes without the code importing them.
  if (has('sklearn')) extra.push('pandas');
  if (has('sklearn') && /Display\b|plot_tree/.test(code)) extra.push('matplotlib');
  if ((has('pandas') || has('seaborn') || has('sklearn')) && /\.(plot|hist|boxplot)\b/.test(code)) extra.push('matplotlib');
  if (/\.style\b/.test(code) && has('pandas')) extra.push('jinja2');
  if (/read_html\b/.test(code)) extra.push('lxml');
  if (/https?:\/\/|load_dataset|fetch_|nltk/.test(code)) extra.push('pyodide-http');
  const quiet = { messageCallback: () => {}, errorCallback: () => {} };
  const missing = (names: string[]): string[] => {
    const check = py.runPython('import importlib.util\ndef _missing(names):\n    importlib.invalidate_caches()\n    return [n for n in names if n not in sys.modules and importlib.util.find_spec(n) is None]\nimport sys\n_missing');
    const list = check(py.toPy(names));
    const result: string[] = list.toJs();
    list.destroy(); check.destroy();
    return result;
  };
  let needed = missing(imports);
  if (needed.length) status(`Loading ${needed.slice(0, 4).join(', ')}…`);
  await py.loadPackagesFromImports(code, quiet);
  if (extra.length) await py.loadPackage(extra, quiet);
  if (extra.includes('pyodide-http')) py.runPython('import pyodide_http; pyodide_http.patch_urllib()');

  needed = missing(imports);
  for (const name of needed) if (unsupported[name]) write('stderr', `Note: ${name} ${unsupported[name]}\n`);
  const wanted = needed.filter(name => !unsupported[name]).map(name => pipNames[name] ?? [name]);
  if (/(read|to)_excel\b/.test(code)) wanted.push(['openpyxl']);
  wanted.push(...packages.map(name => [name]));
  for (const names of wanted) {
    const key = names.join();
    if (installed.has(key)) continue;
    status(`Installing ${names[0]}…`);
    try { await pipInstall(py, names); installed.add(key); }
    catch (error) { write('stderr', `Note: could not install ${names[0]}. ${shortReason(error)}\n`); }
  }
  return imports;
}

// Lines people paste from Colab: "!pip install x" installs x, and "%matplotlib inline" isn't needed here.
function readMagics(code: string): { code: string; names: string[] } {
  const names: string[] = [];
  const cleaned = code
    .replace(/^[ \t]*[!%]pip3?[ \t]+install[ \t]+(.+)$/gm, (line, list: string) => {
      names.push(...list.split(/\s+/).map(name => name.replace(/^['"]|['"]$/g, '')).filter(name => name && !name.startsWith('-')));
      return `# ${line.trim()}`;
    })
    .replace(/^%(?:matplotlib|config|load_ext|autoreload)\b.*$/gm, line => `# ${line}`);
  return { code: cleaned, names };
}

let answers: string[] = [];
let interactive = false;
let reply: ((answer: string | null) => void) | null = null; // set while input() waits for the page
let waitedMs = 0; // time spent waiting for the visitor to type, left out of how long the code took
let python: Promise<any> | undefined;
let runsWaiting = 0;
let warming = ''; // what is being made ready, shown when a run has to wait for it
let queue: Promise<void> = Promise.resolve(); // one thing at a time
scope.onmessage = ({ data }: MessageEvent<RunRequest | WarmRequest | AnswerMessage>) => {
  if ('answer' in data) { reply?.(data.answer); return; }
  if ('warm' in data) { queue = queue.then(() => warm(data.warm)); return; }
  runsWaiting++;
  if (warming) status(warming);
  queue = queue.then(() => { runsWaiting--; return runCell(data); });
};

// Only Pyodide's own packages are loaded here: half-typed names must not be looked up on PyPI.
// Problems are left for the real run to report.
async function warm(cells: string[]) {
  if (runsWaiting) return;
  try {
    warming = 'Getting Python ready…';
    const py = await (python ??= boot());
    preparing = true;
    const quiet = { messageCallback: () => {}, errorCallback: () => {} };
    const code = cells.map(cell => readMagics(cell).code);
    for (const cell of code) {
      if (runsWaiting) return;
      warming = 'Loading libraries…';
      await py.loadPackagesFromImports(cell, quiet); // does nothing for a cell with a syntax error
      if (/^\s*(from|import)\s+sklearn\b/m.test(cell)) await py.loadPackage(['pandas'], quiet);
    }
    const runner = py.pyimport('pyde_runner');
    const list = runner.library_imports(py.toPy(code));
    const names: string[] = list.toJs();
    list.destroy();
    for (const name of names) {
      await new Promise(resolve => setTimeout(resolve)); // lets a waiting run be noticed
      if (runsWaiting) break;
      warming = `Loading ${name.split('.')[0]}…`;
      runner.warm(name);
    }
    runner.destroy();
  } catch {
    if (!await python?.then(() => true, () => false)) python = undefined; // could not download Python: the next run tries again
  } finally {
    warming = '';
    preparing = false;
  }
}

async function runCell(request: RunRequest) {
  sent = 0;
  lines = 0;
  cut = false;
  const magics = readMagics(request.code);
  const data = { ...request, code: magics.code, packages: [...request.packages, ...magics.names] };
  try {
    const py = await (python ??= boot());
    preparing = true;
    const imports = await prepare(py, data).finally(() => { preparing = false; });
    for (const file of data.files) py.FS.writeFile(`/home/pyodide/${file.name}`, file.data);
    if (data.stdin !== null) answers = data.stdin ? data.stdin.replace(/\n$/, '').split('\n') : [];
    py.setStdin({ stdin: () => answers.shift(), autoEOF: true });
    // Pausing for typed input needs JSPI, the same browser feature that lets asyncio code wait.
    interactive = !!data.interactive && 'Suspending' in WebAssembly;
    waitedMs = 0;
    status('Running…');
    const runner = py.pyimport('pyde_runner');
    const startedAt = performance.now();
    // Where the browser supports it, let Python pause for async code (asyncio.run).
    const exitCode = 'Suspending' in WebAssembly
      ? await runner.run.callPromising(data.code, data.label, py.toPy(imports), data.session, data.fileName)
      : runner.run(data.code, data.label, py.toPy(imports), data.session, data.fileName);
    const durationMs = Math.round(performance.now() - startedAt - waitedMs);
    runner.destroy();
    scope.postMessage({ type: 'done', exitCode, durationMs, version: py.runPython('import sys; sys.version.split()[0]') });
  } catch (error) {
    // Only Pyodide itself failing lands here (a download problem or out of memory), not errors in the user's code.
    scope.postMessage({ type: 'crash', message: shortReason(error) });
  }
}
