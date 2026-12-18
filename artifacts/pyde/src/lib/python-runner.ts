import type { RunRequest } from './python-worker';

export type SavedFile = { name: string; url: string; sizeBytes: number };
export type RunResult = {
  stdout: string; stderr: string; durationMs: number; exitCode: number; interpreter: string; runId: string | null;
  images: { name: string; mimeType: string; dataUrl: string; sizeBytes: number }[];
  pages: string[]; files: SavedFile[];
  /** True while the code waits at input() for the visitor to type a line. */
  asking?: boolean;
  /** Tips about the code itself: a while loop that can never stop, or a function nothing calls. */
  notes?: { endless?: string; uncalled?: string };
};
export const STOPPED = 130;
const FORGOTTEN = 'Your variables were cleared, so run the earlier cells again.';

const imageTypes: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };
const emptyResult = (): RunResult => ({ stdout: '', stderr: '', durationMs: 0, exitCode: 0, interpreter: 'Python in your browser', runId: null, images: [], pages: [], files: [] });

let worker: Worker | null = null;
let finish: ((exitCode: number, note?: string) => void) | null = null;
let respond: ((answer: string | null) => void) | null = null; // set while a run waits at input()
let sentFiles = new WeakSet<Uint8Array>(); // sending a data file again would undo changes an earlier cell made to it

function startWorker(): Worker {
  if (worker) return worker;
  sentFiles = new WeakSet();
  const started = worker = new Worker(new URL('./python-worker.ts', import.meta.url), { type: 'module' });
  started.onerror = () => { if (worker === started) worker = null; started.terminate(); }; // while warming up; a run sets its own
  return started;
}

let warmCells: string[] | null = null;
/** Starts Python and loads the libraries these cells import, so that Run has less to wait for. */
export function warmPython(cells: string[]): void {
  const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (device.connection?.saveData || (device.deviceMemory ?? 8) <= 2) return;
  warmCells = cells;
  startWorker().postMessage({ warm: cells });
}

/** Runs code in the visitor's own browser. `onUpdate` gets the output as it appears. */
export function runInBrowser(request: RunRequest, onUpdate: (result: RunResult, status: string) => void): Promise<RunResult> {
  const result = emptyResult();
  let status = 'Getting Python ready…';
  let frame = 0;
  const update = () => { frame ||= requestAnimationFrame(() => { frame = 0; if (finish) onUpdate({ ...result }, status); }); };
  const link = (data: Uint8Array, type: string) => { return URL.createObjectURL(new Blob([data as BlobPart], { type })); };
  const current = startWorker();

  return new Promise(resolve => {
    finish = (exitCode, note) => {
      finish = null;
      respond = null;
      result.asking = false;
      cancelAnimationFrame(frame);
      result.exitCode = exitCode;
      if (note) result.stderr += `${result.stderr ? '\n' : ''}${note}`;
      resolve({ ...result });
    };
    const crash = (message: string) => {
      if (worker !== current) return; // an older run that was already stopped
      current.terminate();
      worker = null;
      finish?.(1, `Python stopped: ${message || 'it may have run out of memory.'}\nCheck your connection and run again. Very large data may not fit in a browser tab.\n${FORGOTTEN}`);
    };
    current.onerror = event => crash(event.message);
    current.onmessage = ({ data }) => {
      if (!finish || worker !== current) return;
      if (data.type === 'status') status = data.text;
      else if (data.type === 'text') result[data.stream === 'stderr' ? 'stderr' : 'stdout'] += data.text;
      else if (data.type === 'note') result.notes = { ...result.notes, [data.kind]: data.text };
      else if (data.type === 'image') {
        const mimeType = imageTypes[String(data.name).split('.').at(-1)!.toLowerCase()] ?? 'image/png';
        result.images = [...result.images, { name: data.name, mimeType, dataUrl: link(data.data, mimeType), sizeBytes: data.data.length }];
      } else if (data.type === 'html') result.pages = [...result.pages, data.html].slice(0, 12);
      else if (data.type === 'file') result.files = [...result.files, { name: data.name, url: link(data.data, 'application/octet-stream'), sizeBytes: data.data.length }];
      else if (data.type === 'input') {
        result.asking = true;
        status = 'Waiting for your input…';
        respond = answer => {
          respond = null;
          result.asking = false;
          status = 'Running…';
          current.postMessage({ answer });
          update();
        };
      } else if (data.type === 'crash') return crash(data.message);
      else if (data.type === 'done') {
        result.durationMs = data.durationMs;
        result.interpreter = `Python ${data.version} in your browser`;
        return finish(data.exitCode);
      }
      update();
    };
    const files = request.files.filter(file => !sentFiles.has(file.data));
    files.forEach(file => sentFiles.add(file.data));
    current.postMessage({ ...request, files });
  });
}

/** Sends a line typed in the cell to the input() the run is waiting on; null ends the input, like Ctrl+D in a terminal. */
export function answerInBrowser(answer: string | null): void {
  respond?.(answer);
}

/** Whether this browser can pause Python at input() and ask in the cell. */
export const canAskForInput = typeof WebAssembly !== 'undefined' && 'Suspending' in WebAssembly;

/** Ends the run straight away, even in an endless loop. */
export function stopInBrowser(): void {
  worker?.terminate();
  worker = null;
  finish?.(STOPPED, `Stopped. ${FORGOTTEN}`);
  if (warmCells) setTimeout(() => { if (!worker && warmCells) warmPython(warmCells); }, 300);
}

/** False before the first run and after a stop or crash, when no variables are left. */
export const pythonIsAlive = () => worker !== null;

/** Frees the pictures and files of an output that is no longer shown. */
export function releaseResult(result: RunResult | null | undefined): void {
  for (const url of [...(result?.images.map(image => image.dataUrl) ?? []), ...(result?.files.map(file => file.url) ?? [])]) if (url.startsWith('blob:')) URL.revokeObjectURL(url);
}
