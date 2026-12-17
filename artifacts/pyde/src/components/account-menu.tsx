import { useEffect, useRef, useState, type FormEvent } from 'react';
import { UserButton, useUser } from '@clerk/react';
import { LoaderCircle, LogIn, LogOut, X } from 'lucide-react';
import { Link } from 'wouter';
import { CatAvatar, CatPicker } from '@/components/cat-avatar';
import { useAccount } from '@/lib/account';
import { clerkEnabled } from '@/lib/auth';

const loginButton = 'shrink-0 whitespace-nowrap button-primary flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold';

const field = 'mt-1 w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--input))] px-3 py-2.5 text-sm outline-none focus:border-[hsl(var(--primary))]';
// The same rule as the server: the whole address, ending in @gmail.com.
const gmailRule = { type: 'email', pattern: ' *[A-Za-z0-9.]{6,30}@[Gg][Mm][Aa][Ii][Ll]\\.[Cc][Oo][Mm] *', title: 'Your full Gmail address, like yourname@gmail.com', placeholder: 'yourname@gmail.com', maxLength: 60 };

export function AccountMenu() {
  return clerkEnabled ? <ClerkAccount /> : <PydeAccount />;
}

function ClerkAccount() {
  const { isSignedIn } = useUser();
  return isSignedIn ? <UserButton /> : <Link href="/sign-in" className={loginButton}><LogIn size={14} /> Log in</Link>;
}

function PydeAccount() {
  const { user, setDialogOpen, changeAvatar, logout } = useAccount();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);

  if (!user) return <button type="button" onClick={() => setDialogOpen(true)} className={loginButton}><LogIn size={14} /> Log in</button>;

  const pick = async (avatar: string) => {
    if (avatar === user.avatar) return;
    setSaving(true); setError('');
    try { await changeAvatar(avatar); } catch (reason) { setError((reason as Error).message); } finally { setSaving(false); }
  };
  return <div ref={ref} className="relative">
    <button type="button" aria-label="Your account" aria-expanded={open} onClick={() => setOpen(!open)} className="flex rounded-full ring-2 ring-[hsl(var(--border))] transition hover:ring-[hsl(var(--primary))]"><CatAvatar cat={user.avatar} size={34} /></button>
    {open && <div className="absolute right-0 top-12 z-50 w-[290px] rounded-2xl border border-[hsl(var(--card-border))] bg-[hsl(var(--card))] p-4 shadow-[var(--shadow)]">
      <div className="mb-4 flex flex-col items-center gap-2 text-center"><CatAvatar cat={user.avatar} size={84} /><p className="studio-title text-lg font-bold">Hi, {user.username.split('@')[0]}</p>{user.username.includes('@') && <p className="-mt-1.5 max-w-full truncate text-[11px] text-[hsl(var(--muted-foreground))]">{user.username}</p>}</div>
      {!user.username.includes('@') && <AddGmail />}
      <p className="mb-2 text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">Change your picture</p>
      <CatPicker value={user.avatar} onChange={pick} disabled={saving} />
      {error && <p role="alert" className="mt-2 text-xs text-[hsl(var(--destructive))]">{error}</p>}
      <button type="button" onClick={() => { setOpen(false); logout(); }} className="button-soft mt-4 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold"><LogOut size={13} /> Log out</button>
    </div>}
  </div>;
}

// Accounts made before Gmail sign-in can swap their username for a Gmail address and keep everything.
function AddGmail() {
  const { addGmail } = useAccount();
  const [gmail, setGmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError('');
    try { await addGmail(gmail, password); } catch (reason) { setError((reason as Error).message); setBusy(false); }
  };
  return <form onSubmit={onSubmit} className="mb-4 rounded-xl border border-[hsl(var(--border))] p-3">
    <p className="text-xs font-semibold">Log in with Gmail from now on</p>
    <p className="mt-1 text-[11px] text-[hsl(var(--muted-foreground))]">This replaces your username. Your files and password stay the same.</p>
    <input {...gmailRule} required aria-label="Gmail address" autoComplete="email" value={gmail} onChange={event => setGmail(event.target.value)} className={field} />
    <input required type="password" aria-label="Your pyDE password" placeholder="Your pyDE password" autoComplete="current-password" maxLength={200} value={password} onChange={event => setPassword(event.target.value)} className={field} />
    {error && <p role="alert" className="mt-2 text-xs text-[hsl(var(--destructive))]">{error}</p>}
    <button type="submit" disabled={busy} className="button-primary mt-2 w-full rounded-lg py-2 text-xs font-bold">Save Gmail</button>
  </form>;
}

export function AccountDialog() {
  const { dialogOpen } = useAccount();
  return dialogOpen ? <AccountForm /> : null;
}

function AccountForm() {
  const { submit, setDialogOpen } = useAccount();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('ginger');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signup = mode === 'signup';
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setDialogOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setDialogOpen]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError('');
    try { await submit(mode, username, password, avatar); }
    catch (reason) { setError((reason as Error).message); setBusy(false); }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4" onPointerDown={event => { if (event.target === event.currentTarget) setDialogOpen(false); }}>
    <form role="dialog" aria-modal="true" aria-label={signup ? 'Create account' : 'Log in'} onSubmit={onSubmit} className="w-full max-w-[370px] rounded-2xl border border-[hsl(var(--card-border))] bg-[hsl(var(--card))] p-6 shadow-[var(--shadow)]">
      <div className="mb-4 flex items-start justify-between"><div><h2 className="studio-title text-2xl font-bold">{signup ? 'Create account' : 'Log in'}</h2><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{signup ? 'New projects and notes will be private to you.' : 'Open your own projects and notes.'}</p></div>
        <button type="button" aria-label="Close" onClick={() => setDialogOpen(false)} className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))]"><X size={16} /></button></div>
      <label className="mb-3 block text-xs font-semibold">Gmail address<input {...gmailRule} {...(signup ? {} : { type: 'text', pattern: undefined })} autoFocus required name="username" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={username} onChange={event => setUsername(event.target.value)} className={field} /></label>
      <label className="mb-3 block text-xs font-semibold">Password<input required type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} maxLength={200} value={password} onChange={event => setPassword(event.target.value)} className={field} /></label>
      {signup && <><p className="mb-3 text-[11px] text-[hsl(var(--muted-foreground))]">Make a new password just for pyDE, not your Google one. At least 8 characters. Save it somewhere: it can't be reset.</p><p className="mb-2 text-xs font-semibold">Pick your cat</p><CatPicker value={avatar} onChange={setAvatar} /></>}
      {!signup && <p className="text-[11px] text-[hsl(var(--muted-foreground))]">Use your pyDE password, not your Google one. Older account? Your username still works here.</p>}
      {error && <p role="alert" className="mt-3 text-xs text-[hsl(var(--destructive))]">{error}</p>}
      <button type="submit" disabled={busy} className="button-primary mt-4 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold">{busy && <LoaderCircle size={14} className="animate-spin" />}{signup ? 'Create account' : 'Log in'}</button>
      <p className="mt-4 text-center text-xs text-[hsl(var(--muted-foreground))]">{signup ? 'Already have an account?' : 'New here?'} <button type="button" onClick={() => { setMode(signup ? 'login' : 'signup'); setError(''); }} className="font-semibold text-[hsl(var(--primary))] underline">{signup ? 'Log in' : 'Create account'}</button></p>
    </form>
  </div>;
}
