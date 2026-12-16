import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

// Picks one of the five file colours. The same file always gets the same one.
export function tintOf(id: string): string {
  let sum = 0;
  for (const letter of id) sum = (sum * 31 + letter.charCodeAt(0)) >>> 0;
  return `tint-${sum % 5}`;
}

export function shortDate(value?: string): string {
  const date = value ? new Date(value) : new Date();
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(Number.isNaN(date.getTime()) ? new Date() : date);
}

export function NameBox({ name, maxLength, onDone }: { name: string; maxLength: number; onDone: (value: string | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const finished = useRef(false);
  const finish = (value: string | null) => {
    if (finished.current) return;
    finished.current = true;
    onDone(value);
  };
  useEffect(() => {
    const dot = name.lastIndexOf('.');
    input.current?.focus();
    input.current?.setSelectionRange(0, /\.[a-z0-9]{1,5}$/i.test(name) ? dot : name.length); // keep ".py" when typing over the name
  }, []);
  return <input ref={input} aria-label={`New name for ${name}`} defaultValue={name} maxLength={maxLength} style={{ fontSize: 11.5 }}
    className="tile-input" onBlur={event => finish(event.target.value)}
    onKeyDown={event => {
      if (event.key === 'Enter') finish(event.currentTarget.value);
      if (event.key === 'Escape') finish(null);
    }} />;
}

// One saved file or note with its name and date: a thin row in .tile-rows, a small box in .tile-grid.
export function Tile({ name, date, active, tint, renaming, maxLength = 80, testId, onRenaming, onSelect, onRename, onDelete }: {
  name: string; date?: string; active: boolean; tint: string; renaming: boolean; maxLength?: number; testId?: string;
  onRenaming: (on: boolean) => void; onSelect: () => void; onRename: (name: string) => void; onDelete?: () => void;
}) {
  return <div className={`tile ${tint}`} data-active={active} title={renaming ? undefined : name}>
    {renaming
      ? <NameBox name={name} maxLength={maxLength} onDone={value => { onRenaming(false); if (value?.trim() && value.trim() !== name) onRename(value.trim()); }} />
      : <button type="button" data-testid={testId} aria-current={active} style={{ fontSize: 11.5 }} className="tile-name" onClick={onSelect}
        onPointerDown={event => { if (event.pointerType === 'mouse' && event.button === 0) onSelect(); }} // at once: the list can move before the button is released
        onDoubleClick={() => onRenaming(true)} onKeyDown={event => { if (event.key === 'F2') onRenaming(true); }}><span>{name.split(/(?<=[_\-.])(?=\w{3,})|(?=\.\w+$)/).map((part, index) => <Fragment key={index}>{index > 0 && <wbr />}{part}</Fragment>)}</span></button>}
    <div className="tile-foot">
      <span className="tile-date">{shortDate(date)}</span>
      {!renaming && <span className="tile-tools">
        <TileAction label={`Rename ${name}`} onClick={() => onRenaming(true)}><Pencil size={11} /></TileAction>
        {onDelete && <TileAction label={`Delete file ${name}`} onClick={onDelete}><Trash2 size={11} /></TileAction>}
      </span>}
    </div>
  </div>;
}

function TileAction({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick}>{children}</button>;
}
