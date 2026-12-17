import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, FileCode2, LoaderCircle, LogIn, MessageSquareText, SendHorizontal, Square, Trash2, X } from 'lucide-react';
import { authHeaders, useAccount } from '@/lib/account';
import { apiOrigin } from '@/lib/api-origin';

type Message = { role: 'user' | 'assistant'; content: string; error?: string };
type Props = { fileName: string; code: string; output: string; failed: boolean; onUseCode: (code: string) => void; onClose: () => void };

// Keep within the limits in api-server/src/routes/assistant.ts
const MAX_MESSAGES = 16;
const MAX_CHARS = 5000;
const MAX_HISTORY_CHARS = 36_000;
// The chat is remembered in this browser for each account, also after closing the panel or a refresh.
const KEPT_MESSAGES = 40;
const memoryKey = (userId: string) => `pyde:assistant:${userId}`;
const recall = (userId: string): Message[] => {
  try { return (JSON.parse(localStorage.getItem(memoryKey(userId)) ?? '[]') as Message[]).filter(message => message.content.trim()); } catch { return []; }
};
const remember = (userId: string, messages: Message[]) => {
  try {
    const kept = messages.filter(message => message.content.trim()).slice(-KEPT_MESSAGES).map(({ role, content }) => ({ role, content }));
    if (kept.length) localStorage.setItem(memoryKey(userId), JSON.stringify(kept)); else localStorage.removeItem(memoryKey(userId));
  } catch { /* storage full or off: the chat lasts for this page only */ }
};

/** The recent conversation that fits the server's limits: newest first, older answers shortened. */
function historyFor(messages: Message[]) {
  const picked: { role: Message['role']; content: string }[] = [];
  let used = 0;
  for (let i = messages.length - 1; i >= 0 && picked.length < MAX_MESSAGES; i--) {
    const old = i < messages.length - 3;
    const content = messages[i].content.slice(0, old ? 2000 : MAX_CHARS);
    if (used + content.length > MAX_HISTORY_CHARS) break;
    used += content.length;
    picked.unshift({ role: messages[i].role, content });
  }
  while (picked[0]?.role === 'assistant') picked.shift(); // the server wants the talk to start with the user
  return picked;
}

export function AssistantPanel({ fileName, code, output, failed, onUseCode, onClose }: Props) {
  const { user, setDialogOpen } = useAccount();
  const [messages, setMessages] = useState<Message[]>(() => user ? recall(user.id) : []);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { setMessages(user ? recall(user.id) : []); }, [user?.id]);
  useEffect(() => { if (user && !busy) remember(user.id, messages); }, [user, messages, busy]);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); }, [messages]);

  const ask = async (question: string) => {
    const content = question.trim();
    if (!content || busy) return;
    const history = messages.filter(message => message.content.trim()).concat({ role: 'user', content });
    setMessages([...messages, { role: 'user', content }, { role: 'assistant', content: '' }]);
    setDraft('');
    setBusy(true);
    const update = (change: (message: Message) => Message) => setMessages(current => [...current.slice(0, -1), change(current[current.length - 1])]);
    const abort = new AbortController();
    abortRef.current = abort;
    try {
      const response = await fetch(`${apiOrigin}/api/assistant`, {
        method: 'POST', signal: abort.signal, headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          fileName, code: code.slice(0, 24000), output: output.slice(-3000),
          messages: historyFor(history),
        }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? 'The Assistant couldn’t answer. Please try again.');
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      let finished = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines.filter(Boolean)) {
          const event = JSON.parse(line) as { text?: string; error?: string; done?: boolean; reset?: boolean };
          if (event.reset) update(message => ({ ...message, content: '' }));
          if (event.text) update(message => ({ ...message, content: message.content + event.text }));
          if (event.error) update(message => ({ ...message, error: event.error }));
          if (event.error || event.done) finished = true;
        }
      }
      if (!finished) throw new Error('The answer stopped early. Please try again.');
    } catch (reason) {
      const stopped = abort.signal.aborted;
      const text = reason instanceof TypeError ? 'Could not reach the server. Please try again.' : (reason as Error).message;
      update(message => ({ ...message, error: stopped ? 'Stopped.' : text }));
    } finally {
      setBusy(false);
    }
  };

  const suggestions = [
    ...(failed ? ['Why did my last run fail, and how do I fix it?'] : []),
    'Review my code and suggest improvements',
    'Explain this code step by step',
    'Find and fix any bugs',
  ];
  const submit = (event: FormEvent) => { event.preventDefault(); void ask(draft); };

  return <aside aria-label="Assistant" className="fixed bottom-0 right-0 top-[62px] z-40 flex w-full flex-col border-l border-[hsl(var(--card-border))] bg-[hsl(var(--card))] shadow-[var(--shadow)] sm:w-[420px]">
    <header className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5"><MessageSquareText size={17} className="shrink-0 text-[hsl(var(--primary))]" /><h2 className="studio-title text-base font-bold">Assistant</h2><span className="code-text truncate text-[11px] text-[hsl(var(--muted-foreground))]">{fileName}</span></div>
      <div className="flex text-[hsl(var(--muted-foreground))]">
        {messages.length > 0 && <button type="button" aria-label="Clear chat" title="Clear chat" disabled={busy} onClick={() => setMessages([])} className="rounded-lg p-2 hover:bg-[hsl(var(--secondary))]"><Trash2 size={15} /></button>}
        <button type="button" aria-label="Close Assistant" title="Close" onClick={onClose} className="rounded-lg p-2 hover:bg-[hsl(var(--secondary))]"><X size={16} /></button>
      </div>
    </header>
    {user && messages.length > 0 && <p data-testid="assistant-memory" className="border-b border-[hsl(var(--border))] px-4 py-1.5 text-[10.5px] text-[hsl(var(--muted-foreground))]">Remembers this chat ({Math.min(messages.length, KEPT_MESSAGES)} messages) in this browser. The bin icon clears it.</p>}
    <div ref={scrollRef} aria-live="polite" className="scrollbar-thin min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
      {!user ? <div className="flex h-full flex-col items-center justify-center text-center"><p className="studio-title text-lg font-bold">Log in to ask the Assistant</p><p className="mt-1.5 max-w-[270px] text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">It can explain your code, find bugs and suggest fixes.</p><button type="button" onClick={() => setDialogOpen(true)} className="button-primary mt-4 flex items-center gap-2 rounded-lg px-4 py-2"><LogIn size={14} /><span className="text-xs font-bold">Log in</span></button></div>
        : !messages.length ? <div><p className="text-sm">Ask anything about <b>{fileName}</b>.</p><div className="mt-3 space-y-2">{suggestions.map(text => <button key={text} type="button" onClick={() => ask(text)} className="button-soft block w-full rounded-xl px-3 py-2.5 text-left"><span className="text-xs">{text}</span></button>)}</div></div>
          : messages.map((message, index) => message.role === 'user'
            ? <div key={index} className="ml-10 whitespace-pre-wrap break-words rounded-2xl bg-[hsl(var(--secondary))] px-3.5 py-2.5 text-[13px]">{message.content}</div>
            : <div key={index} className="text-[13px] leading-relaxed"><Answer text={message.content} onUseCode={onUseCode} canUse={!busy || index < messages.length - 1} />
              {busy && index === messages.length - 1 && !message.content && <p className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><LoaderCircle size={13} className="animate-spin" /> Thinking…</p>}
              {message.error && <p role="alert" className="mt-2 text-xs text-[hsl(var(--destructive))]">{message.error}</p>}</div>)}
    </div>
    {user && <form onSubmit={submit} className="border-t border-[hsl(var(--border))] p-3">
      <div className="flex items-end gap-2">
        <textarea autoFocus aria-label="Message the Assistant" rows={2} maxLength={MAX_CHARS} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ask about your code…"
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }}
          className="min-w-0 flex-1 resize-none rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--input))] px-3 py-2 outline-none focus:border-[hsl(var(--primary))]" style={{ fontSize: 13 }} />
        {busy ? <button type="button" aria-label="Stop" title="Stop" onClick={() => abortRef.current?.abort()} className="button-soft rounded-xl p-3"><Square size={15} /></button>
          : <button type="submit" aria-label="Send" title="Send" disabled={!draft.trim()} className="button-primary rounded-xl p-3"><SendHorizontal size={15} /></button>}
      </div>
      <p className="mt-2 text-[10px] text-[hsl(var(--muted-foreground))]">Your question, open file and last output go to a free AI service (Google Gemini or Groq). Google may use them to improve its products, so leave out anything private. Answers can be wrong.</p>
    </form>}
  </aside>;
}

/** Shows fenced code as blocks and keeps everything else as plain text (never as HTML). */
function Answer({ text, onUseCode, canUse }: { text: string; onUseCode: (code: string) => void; canUse: boolean }) {
  return <>{text.split(/^[ \t]*```/m).map((part, index) => {
    if (index % 2 === 0) return part.trim() ? <Prose key={index} text={part.trim()} /> : null;
    const newline = part.indexOf('\n');
    const language = (newline < 0 ? part : part.slice(0, newline)).trim().toLowerCase();
    const code = newline < 0 ? '' : part.slice(newline + 1).replace(/\s+$/, '');
    return <CodeBlock key={index} code={code} onUse={canUse && code && ['', 'python', 'py'].includes(language) ? () => onUseCode(`${code}\n`) : undefined} />;
  })}</>;
}

/** Plain text, with markdown tables drawn as real tables (models sometimes use them). */
function Prose({ text }: { text: string }) {
  const blocks: { table: boolean; lines: string[] }[] = [];
  for (const line of text.split('\n')) {
    const table = /^\s*\|.*\|\s*$/.test(line);
    const last = blocks.at(-1);
    if (last && last.table === table) last.lines.push(line); else blocks.push({ table, lines: [line] });
  }
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
  return <>{blocks.map((block, i) => {
    if (!block.table || block.lines.length < 2) return block.lines.join('\n').trim() ? <div key={i} className="whitespace-pre-wrap break-words">{inline(block.lines.join('\n').trim())}</div> : null;
    const rows = block.lines.filter(line => !/^\s*\|?[\s:|-]+\|?\s*$/.test(line)).map(cells);
    const [head, ...body] = rows;
    return <div key={i} className="scrollbar-thin my-2 overflow-x-auto"><table className="w-full border-collapse text-[12px]">
      <thead><tr>{head.map((cell, j) => <th key={j} className="border-b border-[hsl(var(--border))] px-2 py-1 text-left font-bold">{inline(cell)}</th>)}</tr></thead>
      <tbody>{body.map((row, r) => <tr key={r}>{row.map((cell, j) => <td key={j} className="border-b border-[hsl(var(--border))]/50 px-2 py-1 align-top">{inline(cell)}</td>)}</tr>)}</tbody>
    </table></div>;
  })}</>;
}

function inline(text: string) {
  return text.replace(/^#{1,6}\s+(.+)$/gm, '**$1**').split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part, index) =>
    part.startsWith('`') && part.length > 2 ? <code key={index} className="code-text rounded bg-[color:var(--pd-overlay,#fff)]/[.1] px-1 py-0.5 text-[12px]">{part.slice(1, -1)}</code>
      : part.startsWith('**') && part.length > 4 ? <strong key={index}>{part.slice(2, -2)}</strong> : part);
}

function CodeBlock({ code, onUse }: { code: string; onUse?: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => undefined);
  return <div className="my-3 overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--editor))]">
    <pre className="code-text scrollbar-thin overflow-x-auto p-3 text-[12px] leading-relaxed text-[hsl(var(--editor-foreground))]">{code}</pre>
    <div className="flex gap-1 border-t border-[hsl(var(--border))] p-1.5">
      <button type="button" onClick={copy} className="flex items-center gap-1.5 rounded-lg px-2 py-1 hover:bg-[hsl(var(--secondary))]">{copied ? <Check size={12} /> : <Copy size={12} />}<span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span></button>
      {onUse && <button type="button" onClick={onUse} className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[hsl(var(--primary))] hover:bg-[hsl(var(--secondary))]"><FileCode2 size={12} /><span className="text-[11px] font-semibold">Use in editor</span></button>}
    </div>
  </div>;
}
