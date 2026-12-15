import type { ReactNode } from 'react';

type Cat = { id: string; name: string; bg: string; fur: string; ear: string; eyes: string; muzzle?: string; nose?: string; line?: string; marks?: ReactNode };

const stripes = (color: string) => <g stroke={color} strokeWidth="2.6" strokeLinecap="round" fill="none">
  <path d="M32 18v7M26 19l1.5 5.5M38 19l-1.5 5.5M13.5 36l5 1M13.5 42l5-.6M50.5 36l-5 1M50.5 42l-5-.6" />
</g>;

// Ids are stored with the account; keep in step with api-server/src/routes/auth.ts
export const cats: Cat[] = [
  { id: 'ginger', name: 'Ginger', bg: '#f3cf9f', fur: '#e08a3e', ear: '#f6b98a', eyes: '#4f7a3a', muzzle: '#fbe6cd', marks: stripes('#b9622a') },
  { id: 'midnight', name: 'Midnight', bg: '#c9b6dc', fur: '#2d2933', ear: '#6b5570', eyes: '#f1c33c', nose: '#8d6b84', line: '#a79bb0' },
  { id: 'siamese', name: 'Siamese', bg: '#a9cbd6', fur: '#f0e2cb', ear: '#5a4234', eyes: '#3f8fc9', nose: '#33241c', line: '#d9c6ae',
    marks: <><path d="M12 12l14 9-11 12z M52 12l-14 9 11 12z" fill="#6b4f3f" /><ellipse cx="32" cy="43" rx="12.5" ry="11.5" fill="#6b4f3f" /></> },
  { id: 'calico', name: 'Calico', bg: '#e9b9ae', fur: '#fbf3e6', ear: '#f3b7a5', eyes: '#6b8e3d',
    marks: <><path d="M12 12l14 8c3 5 2 13-3 16-5 2-9-1-9-5z" fill="#df8a43" /><path d="M52 12l-14 8c-3 4-2 10 2 13 5 2 10 0 11-5z" fill="#3d3434" /></> },
  { id: 'smoky', name: 'Smoky', bg: '#e8d9a8', fur: '#8a95a3', ear: '#c9a7ab', eyes: '#e39a2d', muzzle: '#aeb7c2' },
  { id: 'tuxedo', name: 'Tuxedo', bg: '#b9cfa5', fur: '#2f2f36', ear: '#8b6f78', eyes: '#78b04a', muzzle: '#faf6ee',
    marks: <path d="M32 24c-4 6-9 12-11 19 3 8 7 11 11 11s8-3 11-11c-2-7-7-13-11-19z" fill="#faf6ee" /> },
  { id: 'snow', name: 'Snow', bg: '#c98f72', fur: '#fffaf1', ear: '#f4bfb4', eyes: '#4b9ac0' },
  { id: 'tabby', name: 'Tabby', bg: '#9fc0b2', fur: '#a58a6c', ear: '#d9ab94', eyes: '#5e8f45', muzzle: '#eadbc4', marks: stripes('#5f4935') },
];

export function CatAvatar({ cat, size = 32, className = '' }: { cat: string; size?: number; className?: string }) {
  const c = cats.find(item => item.id === cat) ?? cats[0];
  const line = c.line ?? '#4a352a';
  return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={`${c.name} cat`} className={`shrink-0 rounded-full ${className}`}>
    <rect width="64" height="64" fill={c.bg} />
    <path d="M14 66c1-12 8-16 18-16s17 4 18 16z" fill={c.fur} />
    <path d="M11 34V13c0-2 2-2.600 3.500-1.500L26 19.500h12l11.500-8C51 10.400 53 11 53 13v21c0 13-9 21-21 21s-21-8-21-21z" fill={c.fur} />
    {c.marks}
    <path d="M15 17l7 5-6 6z M49 17l-7 5 6 6z" fill={c.ear} />
    {c.muzzle && <ellipse cx="32" cy="44.500" rx="9.500" ry="7" fill={c.muzzle} />}
    <ellipse cx="23" cy="34" rx="4.600" ry="5" fill={c.eyes} /><ellipse cx="41" cy="34" rx="4.600" ry="5" fill={c.eyes} />
    <ellipse cx="23" cy="34" rx="1.700" ry="4" fill="#17110e" /><ellipse cx="41" cy="34" rx="1.700" ry="4" fill="#17110e" />
    <circle cx="24.500" cy="32" r="1.200" fill="#fff" /><circle cx="42.500" cy="32" r="1.200" fill="#fff" />
    <path d="M29.500 41h5L32 44z" fill={c.nose ?? '#d9786c'} />
    <path d="M32 44c0 3-4 4-6 2M32 44c0 3 4 4 6 2M20 43l-11-2M20 46l-10 2M44 43l11-2M44 46l10 2" fill="none" stroke={line} strokeWidth="1.200" strokeLinecap="round" />
  </svg>;
}

export function CatPicker({ value, onChange, disabled }: { value: string; onChange: (cat: string) => void; disabled?: boolean }) {
  return <div role="radiogroup" aria-label="Profile picture" className="grid grid-cols-4 gap-2">
    {cats.map(cat => <button key={cat.id} type="button" role="radio" aria-checked={value === cat.id} disabled={disabled} onClick={() => onChange(cat.id)}
      className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition ${value === cat.id ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/15 font-semibold' : 'border-transparent hover:bg-[hsl(var(--secondary))]'}`}>
      <CatAvatar cat={cat.id} size={44} /><span className="text-[11px]">{cat.name}</span>
    </button>)}
  </div>;
}
