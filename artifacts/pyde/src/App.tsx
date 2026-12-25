import { lazy, Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { LegacyClaim } from '@/components/legacy-claim';
import { ScreenTimePill } from '@/components/screen-time-pill';
import { ServerStatus, ServerWakeNotice } from '@/components/server-wake';
import { useServerWake } from '@/lib/server-wake';
import { useIsAuthor } from '@/lib/author';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ClerkProvider, SignIn, SignUp, useClerk } from '@clerk/react';
import { clerkEnabled, clerkPubKey } from '@/lib/auth';
import { AccountProvider, authHeaders, useAccount } from '@/lib/account';
import { apiOrigin } from '@/lib/api-origin';
import { AssistantPanel } from '@/components/assistant-panel';
import { AccountDialog, AccountMenu } from '@/components/account-menu';
import { shadcn } from '@clerk/themes';
import { Link, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import {
  AlertCircle, Archive, BookA, BookMarked, BookOpen, Braces, ChartNoAxesColumn, Check, Target, ChevronDown, ChevronRight,
  Code2, Command, Copy, FileCode2, FilePlus2, Folder, FolderOpen, Hash, Laptop2, List,
  LoaderCircle, Menu, Package, PanelLeftClose, PanelLeftOpen, Play, Plus, RefreshCw, Save, Search, Settings2, Sparkles,
  SquareTerminal, Trash2, WandSparkles, X, Zap, MessageSquareText, Pencil, Sun, Moon, MoonStar, Flower2, RotateCcw, Square, Upload, Volume2, VolumeX,
} from 'lucide-react';
import {
  getListFilesQueryKey, getListPackagesQueryKey, getListProjectsQueryKey,
  getListSnippetsQueryKey, useCreateFile, useCreateProject, useCreateSnippet, useDeleteFile,
  useDeleteProject, useDeleteSnippet, useExecutePython, useStopPythonExecution, useFormatPython,
  useLintPython, useListFiles, useListPackages, useListProjects, useListSnippets,
  useUpdateFile,
} from '@workspace/api-client-react';
import type { CodeFile, LintIssue, PackageInfo, Project, Snippet } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { ClickGlow } from '@/components/click-glow';
import { NameBox, Tile, tintOf } from '@/components/tile';
import { DictionaryPage } from '@/pages/dictionary-page';
// Loaded only when opened: the problems and the chart library are big.
const PracticePage = lazy(() => import('@/pages/practice-page').then(page => ({ default: page.PracticePage })));
const ProgressPage = lazy(() => import('@/pages/progress-page').then(page => ({ default: page.ProgressPage })));
const ManualPage = lazy(() => import('@/pages/manual-page').then(page => ({ default: page.ManualPage })));
import { placementCategories, placementSnippets } from '@/lib/placement-snippets';
import { loadDataFiles, saveDataFiles, type DataFile } from '@/lib/data-files';
import { PythonEditor } from '@/components/python-editor';
import { CellNotebook, changeRuns, currentRuns, openCells, useCellRuns, type CellFocus, type CellRun } from '@/components/cell-notebook';
import { isPlainFile, joinCells, locate, newCell, serverCode, splitCells, type Cell } from '@/lib/cells';
import { canAskForInput, pythonIsAlive, releaseResult, runInBrowser, stopInBrowser, STOPPED, warmPython, type RunResult } from '@/lib/python-runner';
import { playSound, setSoundOn, soundOn, wakeSound } from '@/lib/run-sounds';
import NotesPage from '@/pages/notes-page';
import NotFound from '@/pages/not-found';
import './index.css';

const queryClient = new QueryClient();
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || '/' : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#c58f6e',
    colorForeground: '#f0e7d8',
    colorMutedForeground: '#ad9a86',
    colorDanger: '#e77d70',
    colorBackground: '#2b1c14',
    colorInput: '#241811',
    colorInputForeground: '#f0e7d8',
    colorNeutral: '#61412f',
    fontFamily: 'Manrope, sans-serif',
    borderRadius: '0.85rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'bg-[#2b1c14] rounded-2xl w-[440px] max-w-full overflow-hidden border border-[#61412f]',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'text-[#f0e7d8]',
    headerSubtitle: 'text-[#ad9a86]',
    socialButtonsBlockButtonText: 'text-[#f0e7d8]',
    formFieldLabel: 'text-[#d8c5b3]',
    footerActionLink: 'text-[#d8a486]',
    footerActionText: 'text-[#ad9a86]',
    dividerText: 'text-[#ad9a86]',
    identityPreviewEditButton: 'text-[#d8a486]',
    formFieldSuccessText: 'text-[#a7bc7a]',
    alertText: 'text-[#e8c2b0]',
    logoBox: 'rounded-xl',
    logoImage: 'rounded-xl',
    socialButtonsBlockButton: 'border-[#61412f] bg-[#241811] hover:bg-[#39261b]',
    formButtonPrimary: 'bg-[#c58f6e] text-[#241811] hover:bg-[#d7a685]',
    formFieldInput: 'border-[#61412f] bg-[#241811] text-[#f0e7d8]',
    footerAction: 'border-[#61412f]',
    dividerLine: 'bg-[#61412f]',
    alert: 'border-[#724237] bg-[#39231c]',
    otpCodeFieldInput: 'border-[#61412f] bg-[#241811] text-[#f0e7d8]',
    formFieldRow: 'text-[#d8c5b3]',
    main: 'text-[#f0e7d8]',
  },
};

function IconButton({ label, hint, onClick, children, className = '', disabled = false }: { label: string; hint?: string; onClick: () => void; children: ReactNode; className?: string; disabled?: boolean }) {
  return <button type="button" aria-label={label} title={hint ? `${label} (${hint})` : label} data-testid={`button-${label.toLowerCase().replaceAll(' ', '-')}`} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center rounded-lg p-2 transition ${className}`}>{children}</button>;
}

// The theme button steps through these in order.
const THEMES = ['autumn', 'autumn-light', 'blossom', 'midnight'] as const;
type ShellTheme = typeof THEMES[number];
const nextTheme = (theme: ShellTheme) => THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
const THEME_BUTTON = { autumn: { label: 'Switch to dark theme', icon: Moon }, 'autumn-light': { label: 'Switch to light theme', icon: Sun }, blossom: { label: 'Switch to pink theme', icon: Flower2 }, midnight: { label: 'Switch to midnight theme', icon: MoonStar } };
const THEME_KEY = 'pyde:theme';
const NAV_KEY = 'pyde:sidebar';

function useShellTheme(): [ShellTheme, () => void] {
  const [theme, setTheme] = useState<ShellTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      // The sky blue theme became the pink one.
      return THEMES.find(name => name === (saved === 'sky' ? 'blossom' : saved)) ?? 'autumn';
    } catch { return 'autumn'; }
  });
  const toggle = () => setTheme(current => {
    const next = nextTheme(current);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* storage unavailable */ }
    return next;
  });
  return [theme, toggle];
}

function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(() => { try { return localStorage.getItem(NAV_KEY) === 'collapsed'; } catch { return false; } });
  const toggleNav = () => { const next = !navCollapsed; setNavCollapsed(next); try { localStorage.setItem(NAV_KEY, next ? 'collapsed' : 'open'); } catch { /* storage unavailable */ } };
  const [theme, toggleTheme] = useShellTheme();
  const { label: themeLabel, icon: ThemeIcon } = THEME_BUTTON[nextTheme(theme)];
  const { user } = useAccount();
  const author = useIsAuthor();
  const isHere = (href: string) => location === href || (href !== '/' && location.startsWith(`${href}/`));
  const nav = [
    { href: '/', label: 'Studio', icon: Code2 },
    { href: '/notes', label: 'Notes', icon: BookOpen },
    { href: '/snippets', label: 'Snippets', icon: Braces },
    { href: '/dictionary', label: 'Dictionary', icon: BookA },
    { href: '/practice', label: 'Practice', icon: Target },
    { href: '/progress', label: 'Progress', icon: ChartNoAxesColumn },
    // The project manual, only for pyDE's author (lib/author.ts).
    ...(author ? [{ href: '/manual', label: 'Manual', icon: BookMarked }] : []),
  ];
  return <div data-theme={theme} className="pyde-shell grain flex min-h-[100dvh]">
    <button className={`fixed inset-0 z-30 bg-black/40 md:hidden ${mobileOpen ? 'block' : 'hidden'}`} onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
    <aside data-collapsed={navCollapsed} className={`sidebar-wallpaper fixed inset-y-0 left-0 z-40 flex w-[245px] flex-col border-r border-[hsl(var(--sidebar-border))] overflow-y-auto overflow-x-hidden scrollbar-thin px-4 py-5 transition-[transform,width] duration-200 ${navCollapsed ? 'md:w-[68px] md:px-3' : ''} md:sticky md:top-0 md:z-auto md:h-[100dvh] md:shrink-0 md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className={`mb-8 flex items-center justify-between gap-2 pl-1 ${navCollapsed ? 'md:flex-col md:gap-3 md:px-0' : ''}`}>
        <Link href="/" data-testid="link-brand" className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-[0_8px_22px_rgba(229,126,45,.2)]"><Laptop2 size={19} /></span>
          <span className={navCollapsed ? 'md:hidden' : ''}><span className="studio-title block text-xl font-bold tracking-tight">pyDE</span><span className="code-text block whitespace-nowrap text-[10px] uppercase tracking-[.04em] text-[hsl(var(--muted-foreground))]">quietly powerful</span></span>
        </Link>
        <IconButton label="Close sidebar" className="text-[hsl(var(--muted-foreground))] md:hidden" onClick={() => setMobileOpen(false)}><X size={16} /></IconButton>
        <IconButton label={navCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="nav-toggle shrink-0 text-[hsl(var(--primary))] max-md:hidden" onClick={toggleNav}>{navCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</IconButton>
      </div>
      <div className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[hsl(var(--muted-foreground))] ${navCollapsed ? 'md:hidden' : ''}`}>Workspace</div>
      <nav className="space-y-1">
        {nav.map(({ href, label, icon: Icon }) => <Link href={href} key={href} aria-label={label} title={navCollapsed ? label : undefined} data-testid={`link-nav-${label.toLowerCase()}`} onClick={() => setMobileOpen(false)} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isHere(href) ? 'bg-[hsl(var(--secondary))] text-[hsl(var(--foreground))]' : 'text-[hsl(var(--muted-foreground))] hover:bg-[color:var(--pd-overlay,#fff)]/[.04] hover:text-[hsl(var(--foreground))]'}`}>
          <Icon size={17} className={isHere(href) ? 'text-[hsl(var(--primary))]' : ''} /><span className={navCollapsed ? 'md:hidden' : ''}>{label}</span>{isHere(href) && <span className={`ml-auto h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))] ${navCollapsed ? 'md:hidden' : ''}`} />}
        </Link>)}
      </nav>
      <div className={`sidebar-note mt-auto shrink-0 rounded-2xl border border-[hsl(var(--border))] bg-[color:var(--pd-overlay,#fff)]/[.025] p-4 ${navCollapsed ? 'md:hidden' : ''}`}>
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold"><Sparkles size={14} className="text-[hsl(var(--primary))]" /> Studio note</div>
        <p className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">A small room for big ideas. Your code stays close, your focus stays warm.</p>
        <ServerStatus />
      </div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-[62px] items-center justify-between border-b border-[hsl(var(--border))] px-4 md:px-7">
        <div className="flex min-w-0 items-center gap-3"><IconButton label="Open sidebar" className="text-[hsl(var(--muted-foreground))] md:hidden" onClick={() => setMobileOpen(true)}><Menu size={19} /></IconButton><div className="code-text min-w-0 truncate text-xs text-[hsl(var(--muted-foreground))]"><span className="text-[hsl(var(--primary))]">~/pyde</span> <span className="mx-1">/</span> {location === '/' ? 'studio' : location.slice(1)}</div></div>
         <div className="flex items-center gap-2"><IconButton label={themeLabel} onClick={toggleTheme} className="button-soft mr-1 text-[hsl(var(--primary))]"><ThemeIcon size={15} /></IconButton><AccountMenu /></div>
      </header>
      <ServerWakeNotice />
      <main key={user?.id ?? 'guest'} className="min-w-0 flex-1">{children}</main>
    </div>
    <AccountDialog />
    <ClickGlow />
  </div>;
}

// Logging in reloads the workspace; this keeps the Assistant open when that happens.
let assistantWasOpen = false;

type RunPlace = 'browser' | 'server';
const RUN_PLACE_KEY = 'pyde:run-on';
// Kept in this browser for each account (see data-files.ts). They never leave this computer.
let dataFilesInTab: DataFile[] = [];
let dataFilesOwner: string | null = null;
let dataFilesLoaded: Promise<void> = Promise.resolve();
let packagesInTab: string[] = [];
let placeInTab = { userId: '', projectId: '', fileId: '' }; // reopened when coming back from Notes or Snippets
// The folder and file last open on this computer, for each account. Knowing the folder at once lets the
// studio ask for its files at the same time as the folder list, instead of waiting for the list first.
const placeKey = (userId: string) => `pyde:place:${userId || 'guest'}`;
function lastPlace(userId: string): { projectId: string; fileId: string } {
  try {
    const kept = JSON.parse(localStorage.getItem(placeKey(userId)) ?? 'null');
    if (typeof kept?.projectId === 'string' && typeof kept?.fileId === 'string') return { projectId: kept.projectId, fileId: kept.fileId };
  } catch { /* storage unavailable or damaged */ }
  return { projectId: '', fileId: '' };
}
const runCount = new Map<string, number>(); // how many cells each file has run, for the [1] [2] [3] beside them
const forgetOrder = () => { runCount.clear(); changeRuns(runs => Object.fromEntries(Object.entries(runs).map(([id, run]) => [id, { ...run, count: null }]))); };
type LocatedIssue = LintIssue & { cell?: number };

function Workspace() {
  const qc = useQueryClient();
  const projectsQ = useListProjects({ query: { queryKey: getListProjectsQueryKey() } });
  const projects = projectsQ.data ?? [];
  const userId = useAccount().user?.id ?? '';
  const [start] = useState(() => placeInTab.userId === userId && placeInTab.projectId ? placeInTab : lastPlace(userId));
  const [projectId, setProjectId] = useState(start.projectId);
  const unconfirmed = useRef(start.projectId); // it may have been deleted since, perhaps on another computer
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  useEffect(() => {
    if (!projectsQ.data) return;
    const remembered = unconfirmed.current;
    unconfirmed.current = '';
    if (remembered && projectId === remembered && !projectsQ.data.some(p => p.id === remembered)) { setProjectId(projectsQ.data[0]?.id ?? ''); return; }
    if (!projectId && projectsQ.data[0]) setProjectId(projectsQ.data[0].id);
  }, [projectsQ.data, projectId]);
  const filesQ = useListFiles({ projectId: projectId || undefined }, { query: { queryKey: getListFilesQueryKey({ projectId: projectId || undefined }) } });
  const files = filesQ.data ?? [];
  const [fileId, setFileId] = useState(start.fileId);
  useEffect(() => {
    placeInTab = { userId, projectId, fileId };
    try { if (projectId) localStorage.setItem(placeKey(userId), JSON.stringify({ projectId, fileId })); } catch { /* storage unavailable */ }
  }, [userId, projectId, fileId]);
  useEffect(() => { if (files[0] && !files.some(f => f.id === fileId)) setFileId(files[0].id); }, [files, fileId]);
  const project = projects.find(p => p.id === projectId);
  const file = files.find(f => f.id === fileId);
  const plain = !!file && isPlainFile(file.name);
  const runs = useCellRuns();
  const [, redraw] = useState(0);
  // Read from the saved file once when it is opened. After that the cells on screen are the newest version.
  const opened = useRef('');
  if (file && (opened.current !== file.id || !openCells.has(file.id))) {
    opened.current = file.id;
    const kept = openCells.get(file.id);
    if (!kept || joinCells(kept) !== file.content) openCells.set(file.id, plain ? [newCell(file.content)] : splitCells(file.content));
  }
  const cells = (file && openCells.get(file.id)) ?? [];
  const code = joinCells(cells);
  // Get the imported libraries ready while the person is still writing.
  const importLines = plain ? '' : (code.match(/^[ \t]*(?:from|import)[ \t].*$/gm) ?? []).join('\n');
  const [activeCell, setActiveCell] = useState('');
  const [cellFocus, setCellFocus] = useState<CellFocus>(null);
  const [deleted, setDeleted] = useState<{ fileId: string; index: number; cell: Cell } | null>(null);
  const queue = useRef<{ cellId: string; fileId: string; fileName: string; carryInput: boolean }[]>([]);
  const busy = useRef(false);
  const stopOnLeave = useRef(() => {});
  const clearQueue = () => {
    const left = new Set(queue.current.splice(0).map(job => job.cellId));
    if (left.size) changeRuns(runs => Object.fromEntries(Object.entries(runs).flatMap(([id, run]) => !left.has(id) ? [[id, run]] : run.result ? [[id, { ...run, state: 'done' as const }]] : [])));
  };
  const [panel, setPanel] = useState<'output' | 'problems' | 'terminal' | 'packages'>('output');
  const [fileRailCollapsed, setFileRailCollapsed] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('');
  const [runPlace, setRunPlaceState] = useState<RunPlace>(() => { try { return localStorage.getItem(RUN_PLACE_KEY) === 'server' ? 'server' : 'browser'; } catch { return 'browser'; } });
  const setRunPlace = (place: RunPlace) => { setRunPlaceState(place); try { localStorage.setItem(RUN_PLACE_KEY, place); } catch { /* storage unavailable */ } };
  const [dataFiles, setDataFilesState] = useState(dataFilesOwner === userId ? dataFilesInTab : []);
  const setDataFiles = (next: DataFile[]) => {
    dataFilesInTab = next;
    setDataFilesState(next);
    void saveDataFiles(userId, next).then(kept => { if (!kept) setNotice('This browser would not keep the data files, so they will be gone after a refresh.'); });
  };
  useEffect(() => {
    if (dataFilesOwner === userId) return;
    dataFilesOwner = userId;
    dataFilesInTab = [];
    setDataFilesState([]);
    dataFilesLoaded = loadDataFiles(userId).then(saved => {
      if (dataFilesOwner !== userId) return;
      // Anything added while loading wins over a saved file with the same name.
      dataFilesInTab = [...saved.filter(old => !dataFilesInTab.some(item => item.name === old.name)), ...dataFilesInTab];
      setDataFilesState(dataFilesInTab);
    });
  }, [userId]);
  const [sound, setSound] = useState(soundOn);
  const serverRunId = useRef('');
  useEffect(() => () => stopOnLeave.current(), []);
  const [issues, setIssues] = useState<LocatedIssue[]>([]);
  const [stdin, setStdin] = useState('');
  const latestStdin = useRef(stdin);
  latestStdin.current = stdin;
  const runPlaceNow = useRef(runPlace);
  runPlaceNow.current = runPlace;
  useEffect(() => {
    if (!file || plain || runPlace !== 'browser') return;
    const timer = setTimeout(() => warmPython(cellsNow().map(cell => cell.code)), 900);
    return () => clearTimeout(timer);
  }, [file?.id, plain, runPlace, importLines]);
  const [notice, setNotice] = useState('');
  const [assistantOpen, setAssistantOpen] = useState(assistantWasOpen);
  useEffect(() => { assistantWasOpen = assistantOpen; }, [assistantOpen]);
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();
  const createFile = useCreateFile();
  const updateFile = useUpdateFile();
  const renameFile = useUpdateFile();
  const [renamingFile, setRenamingFile] = useState('');
  const deleteFile = useDeleteFile();
  const execute = useExecutePython();
  const stopExecution = useStopPythonExecution();
  const format = useFormatPython();
  const lint = useLintPython();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unsaved = useRef<{ id: string; content: string } | null>(null);
  const changeCachedFile = (id: string, next: Partial<CodeFile>) => qc.setQueriesData<CodeFile[]>({ queryKey: getListFilesQueryKey() }, old => old?.map(f => f.id === id ? { ...f, ...next } : f));
  // Runs after a pause in typing, and straight away when leaving the file.
  const saveNow = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    const waiting = unsaved.current;
    unsaved.current = null;
    if (!waiting) return;
    changeCachedFile(waiting.id, { content: waiting.content, updatedAt: new Date().toISOString() });
    updateFile.mutateAsync({ id: waiting.id, data: { content: waiting.content } }).catch(() => setNotice('Your last change was not saved. Check your connection, then type again.'));
  };
  useEffect(() => () => saveNow(), []);
  const snippetApplied = useRef('');
  useEffect(() => { const script = files.find(f => !isPlainFile(f.name)); if (plain && script && sessionStorage.getItem('pyde:snippet-code')) setFileId(script.id); }, [file?.id]);
  useEffect(() => {
    const pendingSnippet = sessionStorage.getItem('pyde:snippet-code');
    if (file && !plain && pendingSnippet && snippetApplied.current !== `${file.id}:${pendingSnippet}`) {
      snippetApplied.current = `${file.id}:${pendingSnippet}`;
      sessionStorage.removeItem('pyde:snippet-code');
      placeCode(pendingSnippet);
      setNotice('Snippet added as a cell');
    }
  }, [file?.id]);
  const changeCells = (next: Cell[]) => {
    if (!file) return;
    openCells.set(file.id, next);
    redraw(count => count + 1);
    if (unsaved.current && unsaved.current.id !== file.id) saveNow();
    unsaved.current = { id: file.id, content: joinCells(next) };
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, 650);
  };
  const cellsNow = () => (file && openCells.get(file.id)) ?? [];
  const editCell = (id: string, next: string) => changeCells(cellsNow().map(cell => cell.id === id ? { ...cell, code: next } : cell));
  const insertCells = (index: number, added: Cell[]) => { changeCells(cellsNow().toSpliced(index, 0, ...added)); setCellFocus({ id: added[0].id, at: 'start' }); };
  /** Puts code in the selected cell when that is empty, otherwise in new cells under it. */
  const placeCode = (text: string) => {
    const list = cellsNow();
    const found = list.findIndex(cell => cell.id === activeCell);
    const index = found < 0 ? list.length - 1 : found;
    const added = splitCells(text.trimEnd());
    if (list[index]?.code.trim()) { insertCells(index + 1, added); return; }
    changeCells(list.toSpliced(Math.max(index, 0), 1, ...added));
    setCellFocus({ id: added[0].id, at: 'start' });
  };
  const moveCell = (index: number, by: -1 | 1) => { const list = cellsNow(); changeCells(list.toSpliced(index, 1).toSpliced(index + by, 0, list[index])); };
  const clearOutput = (id: string) => changeRuns(({ [id]: old, ...others }) => { releaseResult(old?.result); return others; });
  const deleteCell = (id: string) => {
    if (!file) return;
    const list = cellsNow();
    const index = list.findIndex(cell => cell.id === id);
    if (currentRuns()[id]?.state === 'running') { setNotice('This cell is still running. Stop it first.'); return; }
    const left = list.toSpliced(index, 1);
    changeCells(left.length ? left : [newCell()]);
    clearOutput(id);
    if (!list[index].code.trim()) return;
    setDeleted({ fileId: file.id, index, cell: list[index] });
    setNotice('Cell deleted');
  };
  const undoDelete = () => { if (deleted && deleted.fileId === file?.id) insertCells(deleted.index, [deleted.cell]); setNotice(''); };
  useEffect(() => { if (notice !== 'Cell deleted') setDeleted(null); }, [notice]);
  const addProject = () => { if (!projectName.trim()) return; createProject.mutate({ data: { name: projectName.trim() } }, { onSuccess: p => { setProjectName(''); setNewProjectOpen(false); setProjectId(p.id); qc.invalidateQueries({ queryKey: getListProjectsQueryKey() }); } }); };
  const openFile = (id: string) => { saveNow(); setFileId(id); if (deleted) setNotice(''); };
  // Projects are the folders files live in: rename or delete one from the Studio header or the file list.
  const [renamingProject, setRenamingProject] = useState(false);
  const renameProject = async (typed: string | null) => {
    setRenamingProject(false);
    const name = typed?.trim();
    if (!project || !name || name === project.name) return;
    const response = await fetch(`${apiOrigin}/api/projects/${project.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ name: name.slice(0, 80) }),
    }).catch(() => null);
    if (response?.ok) await qc.invalidateQueries({ queryKey: getListProjectsQueryKey() });
    else setNotice('Could not rename the folder. Please try again.');
  };
  const removeProject = () => {
    if (!project) return;
    if (!confirm(`Delete the folder “${project.name}” and the ${files.length} file${files.length === 1 ? '' : 's'} in it? This can't be undone.`)) return;
    saveNow();
    deleteProject.mutate({ id: project.id }, { onSuccess: () => { setProjectId(''); setFileId(''); qc.invalidateQueries({ queryKey: getListProjectsQueryKey() }); } });
  };
  const addFile = () => {
    if (createFile.isPending) return;
    let number = files.length + 1;
    while (files.some(f => f.name === `untitled_${number}.py`)) number++;
    createFile.mutate({ data: { projectId: projectId || null, name: `untitled_${number}.py`, content: '' } }, {
      onSuccess: f => {
        qc.setQueryData<CodeFile[]>(getListFilesQueryKey({ projectId: projectId || undefined }), old => [...(old ?? []), f]);
        openFile(f.id);
        setFileRailCollapsed(false);
        setRenamingFile(f.id);
      },
      onError: () => setNotice('The file could not be added. Try again in a moment.'),
    });
  };
  const nameFile = (id: string, typed: string) => {
    // The box keeps ".py" while the first part is typed over, so "data.csv" arrives as "data.csv.py".
    const trimmed = typed.replace(/(\.(py|csv|tsv|txt|md|json|ya?ml|toml|ini|html|css|js))\.py$/i, '$1');
    const name = /\.[a-z0-9]+$/i.test(trimmed) ? trimmed : `${trimmed}.py`;
    if (/[\\/]/.test(name)) { setNotice('A file name cannot contain / or \\.'); return; }
    if (files.some(f => f.id !== id && f.name.toLowerCase() === name.toLowerCase())) { setNotice(`There is already a file called ${name}.`); return; }
    const before = files.find(f => f.id === id)?.name;
    changeCachedFile(id, { name });
    renameFile.mutateAsync({ id, data: { name } }).catch(() => { changeCachedFile(id, { name: before }); setNotice('The file could not be renamed. Try again in a moment.'); });
  };
  const removeFile = (id: string) => {
    if (!confirm(`Delete ${files.find(f => f.id === id)?.name ?? 'this file'}?`)) return;
    if (unsaved.current?.id === id) unsaved.current = null;
    queue.current = queue.current.filter(job => job.fileId !== id);
    deleteFile.mutate({ id }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListFilesQueryKey() }); if (id === fileId) setFileId(''); } });
  };
  const runCells = async (ids: string[], wholeFile = false) => {
    if (!file) return;
    const waiting = ids.filter(id => !queue.current.some(job => job.cellId === id) && currentRuns()[id]?.state !== 'running');
    queue.current.push(...waiting.map((cellId, i) => ({ cellId, fileId: file.id, fileName: file.name, carryInput: wholeFile && i > 0 })));
    changeRuns(runs => ({ ...runs, ...Object.fromEntries(waiting.map(id => [id, { state: 'waiting', count: runs[id]?.count ?? null, status: '', result: runs[id]?.result ?? null } satisfies CellRun])) }));
    if (busy.current) return;
    busy.current = true;
    setRunning(true);
    wakeSound();
    let exitCode = 0;
    let ran = 0;
    for (let job = queue.current.shift(); job; job = queue.current.shift()) {
      const { cellId, fileId: from, fileName } = job;
      const list = openCells.get(from) ?? [];
      const index = list.findIndex(cell => cell.id === cellId);
      const show = (next: CellRun | null) => changeRuns(({ [cellId]: old, ...others }) => {
        if (old?.result && old.result.runId !== next?.result?.runId) releaseResult(old.result);
        return next ? { ...others, [cellId]: next } : others;
      });
      if (index < 0 || list[index].kind === 'markdown' || !list[index].code.trim()) { show(null); continue; } // text cells have nothing to run
      const count = (runCount.get(from) ?? 0) + 1;
      const runId = crypto.randomUUID();
      const startedAt = Date.now();
      const update = (partial: RunResult | null, status: string) => { setResult(partial); setRunStatus(status); show({ state: 'running', count: null, status, result: partial && { ...partial, runId }, startedAt }); };
      let finished: RunResult;
      ran++;
      try {
        if (runPlaceNow.current === 'browser') {
          update(null, pythonIsAlive() ? 'Running…' : 'Getting Python ready…');
          await dataFilesLoaded;
          finished = await runInBrowser({ code: list[index].code, stdin: job.carryInput ? null : latestStdin.current, label: `Cell ${index + 1}`, fileName, session: from, files: dataFilesInTab, packages: packagesInTab, interactive: true }, update);
        } else {
          update(null, 'Running on the server…');
          serverRunId.current = runId;
          const reply = await execute.mutateAsync({ data: { code: serverCode(list, index), stdin: latestStdin.current, filePath: fileName, runId } });
          finished = { ...reply, runId, exitCode: serverRunId.current !== runId ? STOPPED : reply.exitCode, pages: [], files: [] };
          serverRunId.current = '';
        }
      } catch {
        finished = { stdout: '', stderr: 'Python could not start. Check your connection and try again in a moment.', durationMs: 0, exitCode: 1, interpreter: '', runId, images: [], pages: [], files: [] };
      }
      exitCode = finished.exitCode;
      setResult(finished);
      runCount.set(from, count);
      show({ state: 'done', count, status: '', result: { ...finished, runId }, startedAt, endedAt: Date.now() });
      if (runPlaceNow.current === 'browser' && !pythonIsAlive()) forgetOrder();
      if (exitCode !== 0) clearQueue(); // the cells after it usually need this one
    }
    busy.current = false;
    setRunning(false);
    if (ran && exitCode !== STOPPED) playSound(exitCode === 0 ? 'chime' : 'oops');
  };
  const runAll = () => runCells(cells.filter(cell => cell.kind === 'code' && cell.code.trim()).map(cell => cell.id), true);
  const stopCode = () => {
    clearQueue();
    if (serverRunId.current) {
      const runId = serverRunId.current;
      serverRunId.current = '';
      stopExecution.mutate({ data: { runId } });
    }
    if (busy.current) stopInBrowser();
  };
  const restartPython = () => {
    stopCode();
    stopInBrowser();
    forgetOrder();
    setNotice('Python restarted. All variables are cleared.');
  };
  stopOnLeave.current = () => { if (busy.current) stopCode(); };
  // Another tab may have changed it; the button should always show what is really set.
  useEffect(() => { const sync = () => setSound(soundOn()); window.addEventListener('storage', sync); return () => window.removeEventListener('storage', sync); }, []);
  // Ctrl+Enter runs the selected cell and Ctrl+Shift+Enter runs them all, wherever the cursor is in the Studio.
  const shortcut = useRef((_event: KeyboardEvent) => {});
  shortcut.current = event => {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey) || event.altKey || event.repeat || event.defaultPrevented) return;
    if (!file || plain || (event.target as Element).closest?.('[aria-label="Assistant"], [role="dialog"]')) return;
    event.preventDefault();
    if (event.shiftKey) { if (!running) void runAll(); } else void runCells([(cells.find(cell => cell.id === activeCell) ?? cells[0]).id]);
  };
  useEffect(() => { const press = (event: KeyboardEvent) => shortcut.current(event); window.addEventListener('keydown', press); return () => window.removeEventListener('keydown', press); }, []);
  const toggleSound = () => { const next = !sound; setSound(next); setSoundOn(next); };
  const placeIssues = (list: Cell[], found: LintIssue[]): LocatedIssue[] => found.map(issue => ({ ...issue, ...locate(list, issue.line) }));
  const formatCode = () => format.mutate({ data: { code } }, { onSuccess: r => {
    const old = cellsNow();
    const tidy = splitCells(r.code).map(cell => ({ ...cell, code: cell.code.replace(/^\n+|\s+$/g, '') }));
    const next = tidy.length === old.length ? tidy.map((cell, i) => ({ ...cell, id: old[i].id })) : tidy;
    changeCells(next);
    lint.mutate({ data: { code: joinCells(next) } }, {
      onSuccess: result => {
        setIssues(placeIssues(next, result));
        setPanel('problems');
        setNotice(`Formatted with ${r.formatter} · ${result.length} inspection ${result.length === 1 ? 'issue' : 'issues'}`);
      },
      onError: () => setNotice(`Formatted with ${r.formatter}; inspection could not finish.`),
    });
  }, onError: () => setNotice('Formatting failed. Check the code for mistakes, then try again.') });
  const lintCode = () => { setPanel('problems'); lint.mutate({ data: { code } }, { onSuccess: found => setIssues(placeIssues(cells, found)) }); };
  const applyAssistantCode = (next: string) => {
    if (!file || plain) { setNotice('Open a Python file first, then use this code.'); return; }
    placeCode(next);
    setNotice('Code added as a cell');
  };
  if (projectsQ.isLoading) return <LoadingState label="Opening your studio…" />;
  if (projectsQ.isError) return <ErrorState label="Could not load your projects." retry={() => projectsQ.refetch()} />;
  return <div className="panel-page flex min-h-[calc(100dvh-62px)] flex-col p-4 md:p-6">
    <LegacyClaim />
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 fade-up">
      <div><div className="mb-1 flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--accent))]" /> your coding studio</div><h1 className="studio-title text-3xl font-bold md:text-4xl">Make something <span className="text-[hsl(var(--primary))]">useful.</span></h1></div>
      <div className="flex flex-wrap items-center gap-2">
        <ScreenTimePill projectId={projectId} projectName={project?.name ?? 'Scratch files'} busy={running} />
        {renamingProject && project
          ? <span data-testid="rename-project" className="w-[190px] rounded-xl [--edge:hsl(var(--primary))]"><NameBox name={project.name} maxLength={80} onDone={value => void renameProject(value)} /></span>
          : <select data-testid="select-project" value={projectId} onChange={e => { saveNow(); setProjectId(e.target.value); setFileId(''); if (deleted) setNotice(''); }} className="button-soft max-w-[190px] rounded-xl px-3 py-2 text-sm text-[hsl(var(--foreground))] outline-none"><option value="" className="bg-[color:var(--pd-bg-3a241b,#3a241b)]">Scratch files</option>{projects.map(p => <option key={p.id} value={p.id} className="bg-[color:var(--pd-bg-3a241b,#3a241b)]">{p.name}</option>)}</select>}
        {project && !renamingProject && <>
          <IconButton label={`Rename folder ${project.name}`} onClick={() => setRenamingProject(true)} className="button-soft rounded-xl p-2.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"><Pencil size={14} /></IconButton>
        </>}
        <button data-testid="button-new-project" onClick={() => setNewProjectOpen(true)} className="button-primary flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold"><Plus size={16} /> <span className="hidden sm:inline">Project</span></button>
      </div>
    </div>
    {newProjectOpen && <div className="surface mb-4 flex max-w-xl items-center gap-2 rounded-xl p-3 fade-up"><input autoFocus data-testid="input-project-name" value={projectName} onChange={e => setProjectName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addProject()} placeholder="Name your next project" className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-[hsl(var(--muted-foreground))]" /><button data-testid="button-create-project" onClick={addProject} className="button-primary rounded-lg px-3 py-2 text-xs font-bold">{createProject.isPending ? 'Creating…' : 'Create'}</button><IconButton label="Cancel new project" onClick={() => setNewProjectOpen(false)} className="text-[hsl(var(--muted-foreground))]"><X size={15} /></IconButton></div>}
    {!project && !files.length ? <EmptyProjects onCreate={() => setNewProjectOpen(true)} /> : <div className={`grid min-h-0 flex-1 gap-4 transition-[grid-template-columns] duration-200 xl:grid-rows-[minmax(0,1fr)] ${fileRailCollapsed ? 'min-[56rem]:grid-cols-[60px_minmax(0,1fr)] xl:grid-cols-[60px_minmax(0,1fr)_275px]' : 'min-[56rem]:grid-cols-[215px_minmax(0,1fr)] xl:grid-cols-[215px_minmax(0,1fr)_275px]'}`}>
      <FileRail project={project} files={files} activeId={fileId} collapsed={fileRailCollapsed} onToggleCollapse={() => setFileRailCollapsed(value => !value)} renamingId={renamingFile} onRenaming={setRenamingFile} onSelect={id => { if (id !== fileId) openFile(id); }} onAdd={addFile} onRename={nameFile} onDelete={removeFile} loading={filesQ.isLoading} onDeleteProject={removeProject} onRenameProject={() => setRenamingProject(true)} />
      <div className="surface flex h-[70dvh] min-h-[400px] min-w-0 flex-col overflow-hidden rounded-2xl fade-up xl:h-full xl:min-h-0">
         <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[hsl(var(--border))] bg-[color:var(--pd-overlay,#fff)]/[.018] px-3 py-2.5"><div className="flex items-center gap-3 text-xs"><FileCode2 size={15} className="text-[hsl(var(--primary))]" /><span data-testid="text-active-file" className="code-text">{file?.name ?? 'no_file.py'}</span>{file?.name.endsWith('.py') && <span className="rounded-md bg-[hsl(var(--accent))]/10 px-1.5 py-0.5 text-[10px] text-[hsl(var(--accent))]">python</span>}</div><div className="flex items-center gap-1"><span data-testid="status-save" className="mr-2 hidden items-center gap-1 text-[10px] text-[hsl(var(--muted-foreground))] sm:flex">{updateFile.isPending ? <LoaderCircle size={11} className="animate-spin" /> : <Check size={11} className="text-[hsl(var(--accent))]" />} {updateFile.isPending ? 'saving' : 'saved'}</span><IconButton label="Format code" onClick={formatCode} disabled={!file || plain || format.isPending} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"><WandSparkles size={15} /></IconButton><IconButton label="Open Assistant" onClick={() => setAssistantOpen(open => !open)} className="button-soft flex items-center gap-1.5 px-2.5 text-[hsl(var(--primary))]"><MessageSquareText size={15} /><span className="hidden text-xs font-bold sm:inline">Assistant</span></IconButton><IconButton label="Restart Python" onClick={restartPython} disabled={!file || plain} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"><RotateCcw size={15} /></IconButton><IconButton label={sound ? 'Mute run sounds' : 'Turn run sounds on'} onClick={toggleSound} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]">{sound ? <Volume2 size={15} /> : <VolumeX size={15} />}</IconButton>{running ? <IconButton label="Stop Python" onClick={stopCode} className="button-primary px-3"><Square size={13} fill="currentColor" /><span className="ml-1 hidden text-xs font-bold sm:inline">Stop</span></IconButton> : <IconButton label="Run all cells" hint="Ctrl+Shift+Enter" onClick={runAll} disabled={!file || plain} className="button-primary px-3"><Play size={15} fill="currentColor" /><span className="ml-1 hidden whitespace-nowrap text-xs font-bold sm:inline">Run all</span></IconButton>}</div></div>
         {!file ? <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-[hsl(var(--muted-foreground))]">{filesQ.isLoading ? 'Opening your files…' : 'Add a file on the left to start writing.'}</div>
          : plain ? <div className="min-h-0 flex-1"><PythonEditor key={file.id} value={cells[0]?.code ?? ''} onChange={next => editCell(cells[0].id, next)} placeholder={`Text of ${file.name}`} /></div>
            : <CellNotebook key={file.id} cells={cells} runs={runs} activeId={activeCell} focus={cellFocus} onActive={setActiveCell} onFocus={setCellFocus} onChange={editCell} onRun={id => runCells([id])} onStop={stopCode}
              onAdd={(index, kind) => insertCells(index, [newCell('', '', kind)])} onMove={moveCell} onDelete={deleteCell} onClear={clearOutput} />}
      </div>
      <Inspector panel={panel} setPanel={setPanel} result={result} issues={issues} stdin={stdin} setStdin={setStdin} lintCode={lintCode} runStatus={running ? runStatus : ''} runPlace={runPlace} setRunPlace={setRunPlace} dataFiles={dataFiles} setDataFiles={setDataFiles} />
    </div>}
    {assistantOpen && <AssistantPanel fileName={file?.name ?? 'untitled.py'} code={code} output={result ? `${result.stdout}\n${result.stderr}`.trim() : ''} failed={!running && !!result && result.exitCode !== 0} onUseCode={applyAssistantCode} onClose={() => setAssistantOpen(false)} />}
    {notice && <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-xl border border-[hsl(var(--accent))]/30 bg-[color:var(--pd-bg-38402a,#38402a)] px-4 py-3 text-xs text-[color:var(--pd-text-e1e5b8,#e1e5b8)] shadow-2xl fade-up"><Check size={14} />{notice}{deleted && <button type="button" data-testid="button-undo-delete" onClick={undoDelete} className="font-bold underline">Undo</button>}<IconButton label="Dismiss notice" onClick={() => setNotice('')} className="ml-2 p-0"><X size={13} /></IconButton></div>}
  </div>;
}

function FileRail({ project, files, activeId, collapsed, renamingId, onRenaming, onToggleCollapse, onSelect, onAdd, onRename, onDelete, onDeleteProject, onRenameProject, loading }: { onRenameProject: () => void; renamingId: string; onRenaming: (id: string) => void; onRename: (id: string, name: string) => void; project: Project | undefined; files: CodeFile[]; activeId: string; collapsed: boolean; onToggleCollapse: () => void; onSelect: (id: string) => void; onAdd: () => void; onDelete: (id: string) => void; onDeleteProject: () => void; loading: boolean }) {
  const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  return <div className={`surface flex min-h-0 flex-col rounded-2xl p-3 fade-up min-[56rem]:h-[70dvh] min-[56rem]:min-h-[400px] xl:h-auto xl:min-h-0 ${collapsed ? 'items-center' : ''}`}>
    <div className={`mb-2 flex shrink-0 items-center ${collapsed ? 'justify-center' : 'justify-between'} px-1`}>
      {collapsed ? <IconButton label="Expand file sidebar" onClick={onToggleCollapse} className="p-1.5 text-[hsl(var(--primary))] hover:bg-[color:var(--pd-overlay,#fff)]/[.06]"><ChevronRight size={16} /></IconButton> : <><div className="flex min-w-0 items-center gap-2"><FolderOpen size={15} className="text-[hsl(var(--primary))]" /><span title={project ? 'Double-click to rename this folder' : undefined} onDoubleClick={() => project && onRenameProject()} className="truncate text-xs font-bold">{project?.name ?? 'Scratch'}</span></div><div className="flex items-center gap-0.5"><IconButton label="Collapse file sidebar" onClick={onToggleCollapse} className="hidden p-1.5 text-[hsl(var(--muted-foreground))] hover:bg-[color:var(--pd-overlay,#fff)]/[.06] min-[56rem]:inline-flex"><ChevronDown size={15} /></IconButton><IconButton label="Add file" onClick={onAdd} className="p-1.5 text-[hsl(var(--primary))] hover:bg-[color:var(--pd-overlay,#fff)]/[.06]"><FilePlus2 size={15} /></IconButton></div></>}
    </div>
    <div data-testid="list-files" className={`panel-scroll scrollbar-thin max-h-[230px] w-full min-[56rem]:max-h-none ${collapsed ? 'flex flex-wrap content-start justify-center gap-2 py-1' : 'tile-rows'}`}>{loading ? [1, 2].map(i => <div key={i} className="h-[32px] w-full animate-pulse rounded-lg bg-[color:var(--pd-overlay,#fff)]/[.05]" />)
      : sorted.map(f => collapsed
        ? <button key={f.id} type="button" data-testid={`button-select-file-${f.id}`} title={f.name} aria-label={f.name} data-active={f.id === activeId} onClick={() => onSelect(f.id)} style={{ fontSize: 11 }} className={`tile tile-mini code-text ${tintOf(f.id)}`}>{f.name.slice(0, 2)}</button>
        : <Tile key={f.id} name={f.name} date={f.updatedAt} active={f.id === activeId} tint={tintOf(f.id)} testId={`button-select-file-${f.id}`} renaming={renamingId === f.id}
          onRenaming={on => onRenaming(on ? f.id : '')} onSelect={() => onSelect(f.id)} onRename={name => onRename(f.id, name)} onDelete={() => onDelete(f.id)} />)}</div>
    {!collapsed && !loading && !files.length && <div className="rounded-xl border border-dashed border-[hsl(var(--border))] p-3 text-center text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">This project is a blank page.<button data-testid="button-create-first-file" onClick={onAdd} className="mt-2 block w-full text-[hsl(var(--primary))]">Add a Python file</button></div>}
    {!collapsed && project && <button data-testid="button-delete-project" onClick={onDeleteProject} style={{ fontSize: 12 }} className="mt-auto flex shrink-0 items-center gap-2 rounded-lg px-2 py-2 text-[11px] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--destructive))]/10 hover:text-[hsl(var(--destructive))]"><Trash2 size={13} /> Delete this folder</button>}
  </div>;
}

function Inspector({ panel, setPanel, result, issues, stdin, setStdin, lintCode, runStatus, runPlace, setRunPlace, dataFiles, setDataFiles }: { panel: string; setPanel: (p: 'output' | 'problems' | 'terminal' | 'packages') => void; result: RunResult | null; issues: LocatedIssue[]; stdin: string; setStdin: (s: string) => void; lintCode: () => void; runStatus: string; runPlace: RunPlace; setRunPlace: (place: RunPlace) => void; dataFiles: DataFile[]; setDataFiles: (files: DataFile[]) => void }) {
  const packagesQ = useListPackages({ query: { queryKey: getListPackagesQueryKey() } });
  const [packageName, setPackageName] = useState('');
  const [browserPackages, setBrowserPackagesState] = useState(packagesInTab);
  const setBrowserPackages = (next: string[]) => { packagesInTab = next; setBrowserPackagesState(next); };
  const addBrowserPackage = () => { const name = packageName.trim(); if (name && !browserPackages.includes(name)) setBrowserPackages([...browserPackages, name]); setPackageName(''); };
  const addDataFiles = async (chosen: FileList | null) => {
    const added = await Promise.all(Array.from(chosen ?? []).map(async item => ({ name: item.name, data: new Uint8Array(await item.arrayBuffer()) })));
    setDataFiles([...dataFiles.filter(old => !added.some(item => item.name === old.name)), ...added]);
  };
  const [renamingData, setRenamingData] = useState('');
  const [dataNotice, setDataNotice] = useState('');
  const renameDataFile = (item: DataFile, typed: string | null) => {
    setRenamingData('');
    const wanted = typed?.trim();
    if (!wanted || wanted === item.name) return;
    const name = /\.[a-z0-9]+$/i.test(wanted) ? wanted : `${wanted}${/\.[a-z0-9]+$/i.exec(item.name)?.[0] ?? ''}`;
    if (/[\\/]/.test(name)) { setDataNotice('A file name cannot contain / or \\.'); return; }
    if (dataFiles.some(other => other !== item && other.name.toLowerCase() === name.toLowerCase())) { setDataNotice(`There is already a file called ${name}.`); return; }
    // subarray() makes a new view of the same data, so a Python that is already running gets it under the new name.
    setDataFiles(dataFiles.map(other => other === item ? { name, data: item.data.subarray() } : other));
  };
  const panels = [{ id: 'output', label: 'Output', icon: SquareTerminal }, { id: 'problems', label: 'Problems', icon: AlertCircle }, { id: 'terminal', label: 'Input', icon: List }, { id: 'packages', label: 'Packages', icon: Package }];
  const packages = packagesQ.data ?? [];
  return <div className="surface flex min-h-[300px] flex-col overflow-hidden rounded-2xl min-[56rem]:col-span-2 xl:col-span-1 xl:min-h-0 fade-up"><div className="inspector-tabs flex shrink-0 overflow-x-auto border-b border-[hsl(var(--border))]">{panels.map(({ id, label, icon: Icon }) => <button data-testid={`button-panel-${id}`} key={id} data-active={panel === id} onClick={() => setPanel(id as 'output')} className={`inspector-tab flex items-center flex-1 justify-center gap-1 whitespace-nowrap border-b-2 px-1 py-3 text-[11px] transition ${panel === id ? 'border-[hsl(var(--primary))] text-[hsl(var(--primary))]' : 'border-transparent text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'}`}><Icon size={12} className="shrink-0" /><span className="text-[11px]">{label}</span>{id === 'problems' && issues.length > 0 && <span className="rounded-full bg-[hsl(var(--destructive))]/15 px-1.5 text-[9px]">{issues.length}</span>}</button>)}</div><div data-testid="inspector-content" className="panel-scroll min-h-0 flex-1 p-4">
    {panel === 'output' && <div className="h-full"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold">Latest output</span>{runStatus ? <span data-testid="status-running" className="flex min-w-0 items-center gap-1.5 text-[10px] text-[hsl(var(--primary))]"><LoaderCircle size={11} className="shrink-0 animate-spin" />{runStatus}</span> : result && <span data-testid="status-exit-code" className={`code-text text-[10px] ${result.exitCode === 0 ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--destructive))]'}`}>{result.exitCode === 0 ? 'finished cleanly' : result.exitCode === STOPPED ? 'stopped' : `exit ${result.exitCode}`}</span>}</div>{result ? <><pre data-testid="text-stdout" className="code-text min-h-[150px] whitespace-pre-wrap break-words rounded-xl bg-[color:var(--pd-bg-17101e,#17101e)] p-3 text-[13px] font-medium leading-relaxed text-[color:var(--pd-text-d7d0c5,#d7d0c5)]">{result.stdout || (result.stderr && !runStatus) ? result.stdout : <span className="text-[hsl(var(--muted-foreground))]">{runStatus ? '…' : 'No printed output'}</span>}{result.stderr && <span className="text-[hsl(var(--destructive))]">{`${result.stdout ? '\n' : ''}${result.stderr}`}</span>}</pre>{result.images.length + result.pages.length > 0 && <p className="mt-2 text-[11px] text-[hsl(var(--primary))]">Charts and tables are under the cell.</p>}<div className="mt-3 flex gap-3 text-[10px] text-[hsl(var(--muted-foreground))]"><span>{result.durationMs}ms</span><span>{result.interpreter}</span></div></> : <div className="flex min-h-[220px] flex-col items-center justify-center text-center"><div className="mb-3 rounded-2xl bg-[hsl(var(--primary))]/10 p-3 text-[hsl(var(--primary))]"><Play size={18} /></div><p className="text-xs text-[hsl(var(--muted-foreground))]">Run a cell to see what it says.</p><p className="mt-1 text-[10px] text-[hsl(var(--muted-foreground))]/70">Ctrl+Enter runs the selected cell</p><p className="mt-1 text-[10px] text-[hsl(var(--muted-foreground))]/70">Ctrl+Shift+Enter runs them all</p></div>}</div>}
    {panel === 'problems' && <div><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold">Lint problems</span><button data-testid="button-lint-code" onClick={lintCode} className="text-[10px] text-[hsl(var(--primary))]">Scan file</button></div>{issues.length ? issues.map((issue, i) => <div data-testid={`row-lint-issue-${i}`} key={i} className="mb-2 rounded-xl border border-[hsl(var(--border))] bg-[color:var(--pd-overlay,#fff)]/[.02] p-3"><div className="flex items-center justify-between text-[10px]"><span className={issue.severity === 'error' ? 'text-[hsl(var(--destructive))]' : 'text-[hsl(var(--primary))]'}>{issue.severity}</span><span className="code-text text-[hsl(var(--muted-foreground))]">{issue.cell ? `cell ${issue.cell}, ` : ''}line {issue.line}:{issue.column}</span></div><p className="mt-1 text-xs">{issue.message}</p></div>) : <div className="flex min-h-[220px] flex-col items-center justify-center text-center text-xs text-[hsl(var(--muted-foreground))]"><Check className="mb-3 text-[hsl(var(--accent))]" size={21} /><span>No findings yet.</span><span className="mt-1 text-[10px]">Scan when you are ready.</span></div>}</div>}
    {panel === 'terminal' && <div><div className="mb-3 flex items-center gap-2 text-xs font-bold"><SquareTerminal size={14} className="text-[hsl(var(--accent))]" /> stdin</div><p className="mb-3 text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">Answers for input(), one per line. A single cell starts from the first line. Run all goes down the lines in order.{canAskForInput && ' Leave it empty and the cell asks you as it runs, like a terminal: type, then Enter.'}</p><textarea data-testid="textarea-stdin" value={stdin} onChange={e => setStdin(e.target.value)} placeholder="Type input here…" className="code-text h-36 w-full resize-none rounded-xl border border-[hsl(var(--border))] bg-[color:var(--pd-bg-17101e,#17101e)] p-3 text-xs outline-none focus:border-[hsl(var(--primary))]" />
      <div className="mb-2 mt-5 flex items-center justify-between text-xs font-bold"><span>Data files</span><label className="button-soft flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[hsl(var(--primary))]"><Upload size={13} /> Add<input data-testid="input-data-files" type="file" multiple className="sr-only" onChange={e => { void addDataFiles(e.target.files); e.target.value = ''; }} /></label></div>
      <p className="mb-3 text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">{runPlace === 'browser' ? 'Add a CSV, Excel file or picture, then open it by name. They stay in this browser, also after a refresh, and are never uploaded.' : 'Data files only work when code runs in this browser. You can switch that in Packages.'}</p>
      {dataFiles.map(item => <div key={item.name} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs">{renamingData === item.name
        ? <span className="min-w-0 flex-1 [--edge:hsl(var(--primary))]"><NameBox name={item.name} maxLength={120} onDone={value => renameDataFile(item, value)} /></span>
        : <><code title={item.name} onDoubleClick={() => { setDataNotice(''); setRenamingData(item.name); }} className="code-text min-w-0 flex-1 truncate">{item.name}</code><IconButton label={`Rename ${item.name}`} onClick={() => { setDataNotice(''); setRenamingData(item.name); }} className="p-1 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"><Pencil size={12} /></IconButton></>}<IconButton label={`Remove ${item.name}`} onClick={() => setDataFiles(dataFiles.filter(other => other !== item))} className="p-1 text-[hsl(var(--muted-foreground))]"><X size={12} /></IconButton></div>)}
      {dataNotice && <p role="alert" className="mt-2 text-[11px] text-[hsl(var(--destructive))]">{dataNotice}</p>}
    </div>}
    {panel === 'packages' && <div><div className="mb-4"><label htmlFor="run-place" className="mb-1.5 block text-xs font-bold">Run code on</label><select id="run-place" data-testid="select-run-place" value={runPlace} onChange={e => setRunPlace(e.target.value as RunPlace)} className="button-soft w-full rounded-lg px-2.5 py-2 text-xs text-[hsl(var(--foreground))] outline-none"><option value="browser" className="bg-[color:var(--pd-bg-3a241b,#3a241b)]">This browser (best for ML)</option><option value="server" className="bg-[color:var(--pd-bg-3a241b,#3a241b)]">The server (small and slow)</option></select></div>
    {runPlace === 'browser' ? <div><p className="text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">Just import what you need. It loads by itself the first time you run.</p><div className="my-3 flex flex-wrap gap-1.5">{['numpy', 'pandas', 'matplotlib', 'seaborn', 'plotly', 'scikit-learn', 'scipy', 'statsmodels', 'xgboost', 'lightgbm', 'opencv', 'nltk', 'pillow'].map(name => <span key={name} className="code-text rounded-md bg-[hsl(var(--accent))]/10 px-2 py-1 text-[10px] text-[hsl(var(--accent))]">{name}</span>)}</div><p className="mb-2 text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">Need something else? Type its pip name. TensorFlow and PyTorch can't run in a browser.</p><div className="mb-2 flex gap-2"><input data-testid="input-browser-package" value={packageName} onChange={e => setPackageName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addBrowserPackage()} placeholder="package name" className="min-w-0 flex-1 rounded-lg border border-[hsl(var(--border))] bg-[color:var(--pd-bg-17101e,#17101e)] px-2.5 py-2 text-xs outline-none focus:border-[hsl(var(--primary))]" /><button data-testid="button-add-browser-package" aria-label="Add package" onClick={addBrowserPackage} className="button-soft rounded-lg px-2.5 text-xs"><Plus size={14} /></button></div>{browserPackages.map(name => <div key={name} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs"><span className="code-text">{name}</span><IconButton label={`Remove ${name}`} onClick={() => setBrowserPackages(browserPackages.filter(other => other !== name))} className="p-1 text-[hsl(var(--muted-foreground))]"><X size={12} /></IconButton></div>)}</div> : <><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold">Environment</span><span className="code-text text-[10px] text-[hsl(var(--muted-foreground))]">{packages.length} installed</span></div><p data-testid="text-packages-locked" className="mb-3 text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">These are fixed on the shared server, so nobody can change them for everyone. To add a package, run code in this browser instead.</p>{packagesQ.isLoading ? <LoadingLines /> : <div className="space-y-1">{packages.map((p: PackageInfo) => <div data-testid={`row-package-${p.name}`} key={p.name} className="group flex items-center justify-between rounded-lg px-2 py-2 text-xs hover:bg-[color:var(--pd-overlay,#fff)]/[.035]"><span className="code-text">{p.name}</span><span className="flex items-center gap-2 text-[10px] text-[hsl(var(--muted-foreground))]">{p.version}</span></div>)}</div>}{!packagesQ.isLoading && !packages.length && <p className="py-8 text-center text-xs text-[hsl(var(--muted-foreground))]">No packages installed yet.</p>}</>}</div>}
  </div></div>;
}

function EmptyProjects({ onCreate }: { onCreate: () => void }) { return <div className="surface flex min-h-[500px] flex-col items-center justify-center rounded-2xl p-8 text-center fade-up"><div className="mb-5 rounded-[22px] border border-[hsl(var(--primary))]/20 bg-[hsl(var(--primary))]/10 p-4 text-[hsl(var(--primary))]"><Zap size={28} /></div><h2 className="studio-title text-2xl font-bold">Your desk is ready.</h2><p className="mt-2 max-w-sm text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">Start with a project, then turn a blank file into something worth keeping.</p><button data-testid="button-start-project" onClick={onCreate} className="button-primary mt-6 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"><Plus size={16} /> Start a project</button></div>; }
function LoadingState({ label }: { label: string }) { return <div className="flex min-h-[70vh] items-center justify-center"><div className="text-center"><div className="mx-auto mb-4 h-8 w-8 animate-pulse rounded-xl bg-[hsl(var(--primary))]/30" /><p className="text-sm text-[hsl(var(--muted-foreground))]">{label}</p></div></div>; }
function LoadingLines() { return <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-8 animate-pulse rounded-lg bg-[color:var(--pd-overlay,#fff)]/[.04]" />)}</div>; }
/** The author's project manual. Anyone else gets the usual "not found" page. */
function ManualRoute() {
  const author = useIsAuthor();
  if (author === null) return <LoadingState label="Opening the manual…" />;
  if (!author) return <NotFound />;
  return <Suspense fallback={<LoadingState label="Opening the manual…" />}><ManualPage /></Suspense>;
}

function ErrorState({ label, retry }: { label: string; retry: () => void }) {
  // A server that is still waking up has not failed yet: keep showing the wait.
  if (useServerWake().waking) return <LoadingState label="Opening your studio…" />;
  return <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center"><AlertCircle size={28} className="mb-4 text-[hsl(var(--destructive))]" /><h2 className="studio-title text-xl font-bold">{label}</h2><button data-testid="button-retry" onClick={retry} className="button-soft mt-5 flex items-center gap-2 rounded-xl px-4 py-2 text-xs"><RefreshCw size={14} /> Try again</button></div>; }

function SnippetsPage() {
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const snippetsQ = useListSnippets({ category: undefined }, { query: { queryKey: getListSnippetsQueryKey({ category: undefined }) } });
  const create = useCreateSnippet();
  const remove = useDeleteSnippet();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState('');
  const [form, setForm] = useState({ title: '', category: 'Patterns', code: '', notes: '' });
  // Your own snippets first, then the built-in placement set, which shows even while yours load.
  const snippets = useMemo(() => [...(snippetsQ.data ?? []), ...placementSnippets], [snippetsQ.data]);
  const categories = useMemo(() => ['all', ...new Set([...(snippetsQ.data ?? []).map(s => s.category), ...placementCategories])], [snippetsQ.data]);
  const visible = snippets.filter(s => (category === 'all' || s.category === category) && `${s.title} ${s.category} ${s.code} ${s.notes}`.toLowerCase().includes(search.toLowerCase()));
  const submit = () => { if (!form.title.trim() || !form.code.trim()) return; create.mutate({ data: form }, { onSuccess: () => { setForm({ title: '', category: 'Patterns', code: '', notes: '' }); setShowForm(false); qc.invalidateQueries({ queryKey: getListSnippetsQueryKey({ category: undefined }) }); } }); };
  return <div className="mx-auto max-w-6xl p-4 md:p-8"><div className="mb-7 flex flex-wrap items-end justify-between gap-4 fade-up"><div><div className="mb-2 flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><Braces size={14} className="text-[hsl(var(--primary))]" /> small pieces, saved well</div><h1 className="studio-title text-4xl font-bold">Snippets<span className="text-[hsl(var(--primary))]">.</span></h1><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Your own Python moves, plus a ready shelf of placement programs and DSA to practise.</p></div><button data-testid="button-new-snippet" onClick={() => setShowForm(v => !v)} className="button-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"><Plus size={15} /> New snippet</button></div>{showForm && <div className="surface mb-5 rounded-2xl p-4 fade-up"><div className="grid gap-3 md:grid-cols-2"><input data-testid="input-snippet-title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Snippet title" className="rounded-lg border border-[hsl(var(--border))] bg-[color:var(--pd-bg-17101e,#17101e)] px-3 py-2 text-sm outline-none focus:border-[hsl(var(--primary))]" /><input data-testid="input-snippet-category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Category" className="rounded-lg border border-[hsl(var(--border))] bg-[color:var(--pd-bg-17101e,#17101e)] px-3 py-2 text-sm outline-none focus:border-[hsl(var(--primary))]" /></div><textarea data-testid="textarea-snippet-code" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="Paste Python here…" className="code-text mt-3 h-28 w-full resize-none rounded-lg border border-[hsl(var(--border))] bg-[color:var(--pd-bg-17101e,#17101e)] p-3 text-xs outline-none focus:border-[hsl(var(--primary))]" /><input data-testid="input-snippet-notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="A note about when to use it (optional)" className="mt-3 w-full rounded-lg border border-[hsl(var(--border))] bg-[color:var(--pd-bg-17101e,#17101e)] px-3 py-2 text-xs outline-none focus:border-[hsl(var(--primary))]" /><div className="mt-3 flex justify-end"><button data-testid="button-save-snippet" onClick={submit} disabled={create.isPending} className="button-primary rounded-lg px-4 py-2 text-xs font-bold">{create.isPending ? 'Saving…' : 'Save snippet'}</button></div></div>}<div className="mb-5 flex flex-wrap gap-2"><div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-2.5 text-[hsl(var(--muted-foreground))]" /><input data-testid="input-search-snippets" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search: prime, binary search, linked list, OOP…" className="button-soft w-full rounded-xl py-2 pl-9 pr-3 text-xs outline-none" /></div>{categories.map(c => <button data-testid={`button-category-${c}`} key={c} onClick={() => setCategory(c)} className={`rounded-xl px-3 py-2 text-xs transition ${category === c ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'button-soft text-[hsl(var(--muted-foreground))]'}`}>{c === 'all' ? 'All snippets' : c}</button>)}</div>{snippetsQ.isError && <p className="mb-4 text-xs text-[hsl(var(--destructive))]">Your own snippets could not be loaded. <button onClick={() => snippetsQ.refetch()} className="underline">Try again</button></p>}{visible.length ? <div className="grid gap-4 md:grid-cols-2">{visible.map((s, i) => <SnippetCard key={s.id} snippet={s} index={i} copied={copied === s.id} onCopy={() => { navigator.clipboard?.writeText(s.code); setCopied(s.id); setTimeout(() => setCopied(''), 1300); }} onLoad={() => { sessionStorage.setItem('pyde:snippet-code', s.code); setLocation('/'); }} onDelete={() => { if (confirm('Delete this custom snippet?')) remove.mutate({ id: s.id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getListSnippetsQueryKey({ category: undefined }) }) }); }} />)}</div> : <div className="surface rounded-2xl p-14 text-center"><Archive size={26} className="mx-auto mb-4 text-[hsl(var(--muted-foreground))]" /><h2 className="studio-title text-xl font-bold">Nothing on this shelf.</h2><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Try a different search, or save your first reusable thought.</p></div>}</div>;
}

function SnippetCard({ snippet, index, copied, onCopy, onLoad, onDelete }: { snippet: Snippet; index: number; copied: boolean; onCopy: () => void; onLoad: () => void; onDelete: () => void }) {
  return <article data-testid={`card-snippet-${snippet.id}`} className="surface group rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[hsl(var(--primary))]/30 fade-up" style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}><div className="mb-3 flex items-start justify-between gap-3"><div><div className="mb-2 flex items-center gap-2"><span className="rounded-md bg-[hsl(var(--accent))]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--accent))]">{snippet.category}</span>{snippet.isCustom && <span className="text-[10px] text-[hsl(var(--muted-foreground))]">custom</span>}</div><h2 className="studio-title text-lg font-bold">{snippet.title}</h2></div><IconButton label={`Copy ${snippet.title}`} onClick={onCopy} className="button-soft text-[hsl(var(--muted-foreground))]">{copied ? <Check size={15} className="text-[hsl(var(--accent))]" /> : <Copy size={15} />}</IconButton></div><pre className="code-text scrollbar-thin max-h-44 overflow-auto whitespace-pre-wrap rounded-xl bg-[color:var(--pd-bg-17101e,#17101e)] p-3 text-[11px] leading-relaxed text-[color:var(--pd-text-d6c8b8,#d6c8b8)]">{snippet.code}</pre>{snippet.notes && <p className="mt-3 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">{snippet.notes}</p>}<div className="mt-4 flex items-center justify-between"><button data-testid={`button-load-snippet-${snippet.id}`} onClick={onLoad} className="button-primary flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold"><Play size={12} fill="currentColor" /> Load into editor</button>{snippet.isCustom && <button data-testid={`button-delete-snippet-${snippet.id}`} onClick={onDelete} className="flex items-center gap-1 text-[10px] text-[hsl(var(--muted-foreground))] opacity-0 transition group-hover:opacity-100 hover:text-[hsl(var(--destructive))]"><Trash2 size={12} /> Remove</button>}</div></article>;
}

// Built-in accounts log in from a window over the app, so /sign-in just opens it.
function OpenLogin() {
  const { user, setDialogOpen } = useAccount();
  const [, setLocation] = useLocation();
  useEffect(() => { if (!user) setDialogOpen(true); setLocation('/', { replace: true }); }, []);
  return null;
}

function SignInPage() {
  if (!clerkEnabled) return <OpenLogin />;
  return <div className="flex min-h-[100dvh] items-center justify-center bg-[hsl(var(--background))] px-4"><SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} forceRedirectUrl={`${basePath}/notes`} /></div>;
}

function SignUpPage() {
  if (!clerkEnabled) return <OpenLogin />;
  return <div className="flex min-h-[100dvh] items-center justify-center bg-[hsl(var(--background))] px-4"><SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} forceRedirectUrl={`${basePath}/notes`} /></div>;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);
  useEffect(() => addListener(({ user }) => {
    const userId = user?.id ?? null;
    if (previousUserId.current !== undefined && previousUserId.current !== userId) qc.clear();
    previousUserId.current = userId;
  }), [addListener, qc]);
  return null;
}

function ApplicationRoutes() {
  return <Switch>
    <Route path="/sign-in/*?" component={SignInPage} />
    <Route path="/sign-up/*?" component={SignUpPage} />
    <Route component={() => <ErrorBoundary resetKey={location.pathname}><AppShell><Switch><Route path="/" component={Workspace} /><Route path="/notes" component={NotesPage} /><Route path="/snippets" component={SnippetsPage} /><Route path="/dictionary" component={DictionaryPage} /><Route path="/practice/:id?">{() => <Suspense fallback={<LoadingState label="Opening practice…" />}><PracticePage /></Suspense>}</Route><Route path="/progress">{() => <Suspense fallback={<LoadingState label="Opening your progress…" />}><ProgressPage /></Suspense>}</Route><Route path="/manual" component={ManualRoute} /><Route component={NotFound} /></Switch></AppShell></ErrorBoundary>} />
  </Switch>;
}

function ClerkApplication() {
  const [, setLocation] = useLocation();
  if (!clerkPubKey) throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY.');
  return <ClerkProvider
    publishableKey={clerkPubKey}
    proxyUrl={clerkProxyUrl}
    routerPush={path => setLocation(stripBase(path))}
    routerReplace={path => setLocation(stripBase(path))}
    appearance={clerkAppearance}
  >
    <QueryClientProvider client={queryClient}>
      <ClerkQueryClientCacheInvalidator />
      <AccountProvider><ApplicationRoutes /></AccountProvider>
    </QueryClientProvider>
  </ClerkProvider>;
}

function LocalApplication() {
  return <QueryClientProvider client={queryClient}>
    <AccountProvider><ApplicationRoutes /></AccountProvider>
  </QueryClientProvider>;
}

function App() {
  return <WouterRouter base={basePath}>{clerkEnabled ? <ClerkApplication /> : <LocalApplication />}</WouterRouter>;
}
export default App;