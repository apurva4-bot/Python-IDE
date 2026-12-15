import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChartNoAxesCombined, Download, Maximize2, X } from 'lucide-react';
import type { RunResult } from '@/lib/python-runner';

// Tables and interactive charts come from the code being run, so they get a locked-down frame of their own.
const frame = (html: string) => `<!doctype html><meta charset="utf-8"><style>
body{margin:10px;font:13px system-ui,sans-serif;color:#2c1d14;background:#fff}
table.dataframe{border-collapse:collapse}.dataframe th,.dataframe td{border:1px solid #e0d3c4;padding:5px 9px;text-align:right;white-space:nowrap}
.dataframe thead th{background:#f4eadf;position:sticky;top:0}.dataframe tbody tr:nth-child(even){background:#fbf7f2}</style>${html}`;

const size = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;

export function VisualOutput({ result, running }: { result: RunResult; running: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState('');
  const { images, pages, files } = result;
  const visible = images.length + pages.length + files.length > 0;
  useEffect(() => { if (visible && !running) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [visible, running]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(''); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  if (!visible) return null;
  return <section ref={ref} data-testid="visual-output" aria-label="Visual output" className="surface rounded-2xl p-4 fade-up">
    <div className="mb-3 flex items-center gap-2 text-xs font-bold"><ChartNoAxesCombined size={15} className="text-[hsl(var(--primary))]" /> Visual output</div>
    <div className="grid gap-4">
      {images.map((image, i) => <figure key={image.dataUrl} className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-white">
        <button type="button" aria-label={`Enlarge ${image.name}`} onClick={() => setOpen(image.dataUrl)} className="block w-full cursor-zoom-in"><img src={image.dataUrl} alt={`Output ${i + 1}: ${image.name}`} className="mx-auto max-h-[520px] max-w-full object-contain" /></button>
        <figcaption className="flex items-center gap-3 border-t border-[hsl(var(--border))] bg-[hsl(var(--editor))] px-3 py-2 text-[11px] text-[hsl(var(--muted-foreground))]"><span className="min-w-0 flex-1 truncate">{image.name}</span><Maximize2 size={12} aria-hidden /><a href={image.dataUrl} download={/\.\w+$/.test(image.name) ? image.name.split('/').at(-1) : `${image.name}.png`} className="flex items-center gap-1 text-[hsl(var(--primary))]"><Download size={12} /> Save</a></figcaption>
      </figure>)}
      {pages.map((html, i) => <iframe key={i} title={`Output table or chart ${i + 1}`} sandbox="allow-scripts" srcDoc={frame(html)} className={`w-full rounded-xl border border-[hsl(var(--border))] bg-white ${html.includes('plotly') ? 'h-[480px]' : 'h-[300px]'}`} />)}
      {files.length > 0 && <div className="flex flex-wrap items-center gap-2 text-xs"><span className="text-[hsl(var(--muted-foreground))]">Files your code saved:</span>{files.map(file => <a key={file.url} href={file.url} download={file.name.split('/').at(-1)} className="button-soft flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[hsl(var(--primary))]"><Download size={12} /> {file.name} <span className="text-[10px] text-[hsl(var(--muted-foreground))]">{size(file.sizeBytes)}</span></a>)}</div>}
    </div>
    {open && createPortal(<div role="dialog" aria-label="Enlarged picture" onClick={() => setOpen('')} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"><img src={open} alt="Enlarged output" className="max-h-full max-w-full bg-white object-contain" /><button type="button" autoFocus aria-label="Close picture" className="absolute right-4 top-4 rounded-full bg-white p-2 text-black"><X size={18} /></button></div>, document.body)}
  </section>;
}
