import type React from 'react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useCanAttachFiles } from '@/lib/auth';
import { authHeaders } from '@/lib/account';
import { apiOrigin } from '@/lib/api-origin';
import { Tile } from '@/components/tile';
import { highlightColors, noteInkCss, safeHref, sanitizeHtml, shrinkImage, textColors, toEditorHtml } from '@/lib/note-html';
import { blockAt, correctTyping, emojis, takeShortcut } from '@/lib/note-typing';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import {
  AlertCircle, ArrowUpRight, Bold, Check, CheckSquare, ChevronDown, ChevronRight, Clock3,
  Code2, Download, Eye, File, FileImage, FilePlus2, FileText,
  Headphones, Highlighter, ImagePlus, Italic, Link2, List, ListOrdered, LoaderCircle,
  Palette, Plus, Search, Smile, SpellCheck, Strikethrough, Trash2, Underline, X,
} from 'lucide-react';
import {
  getListNoteAttachmentsQueryKey, getListNoteItemsQueryKey, useCreateNoteAttachment,
  useCreateNoteItem, useDeleteNoteAttachment, useDeleteNoteItem, useListNoteAttachments,
  useListNoteItems, useRequestNoteAttachmentUpload, useUpdateNoteItem,
} from '@workspace/api-client-react';
import type { NoteAttachment, NoteItem } from '@workspace/api-client-react';

const textStyles = [['p', 'Normal text'], ['h1', 'Heading 1'], ['h2', 'Heading 2'], ['h3', 'Heading 3'], ['h4', 'Heading 4'], ['h5', 'Heading 5'], ['h6', 'Heading 6']];
const fonts = [['Manrope, sans-serif', 'Studio sans'], ['Georgia, serif', 'Book serif'], ['"Playfair Display", serif', 'Elegant serif'], ['Nunito, sans-serif', 'Rounded'], ['Caveat, cursive', 'Handwriting'], ['"DM Mono", monospace', 'Code mono']];
const numberStyles = [['decimal', '1. 2. 3.'], ['lower-alpha', 'a. b. c.'], ['upper-alpha', 'A. B. C.'], ['lower-roman', 'i. ii. iii.'], ['upper-roman', 'I. II. III.']];

function formatDate(value?: string) {
  if (!value) return 'Just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isAcceptedAttachment(file: File) {
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/rtf',
    'application/vnd.oasis.opendocument.text'].includes(mime)
    || mime.startsWith('audio/')
    || /\.(jpe?g|png|webp|pdf|docx?|odt|txt|rtf|mp3|wav|ogg|m4a|aac|flac|opus|webm)$/.test(name);
}

function getAttachmentMimeType(file: File) {
  const extension = file.name.toLowerCase().split('.').pop() ?? '';
  const fallback: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
    pdf: 'application/pdf', doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    odt: 'application/vnd.oasis.opendocument.text', txt: 'text/plain', rtf: 'application/rtf',
    mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
    aac: 'audio/aac', flac: 'audio/flac', opus: 'audio/opus', webm: 'audio/webm',
  };
  return !file.type || file.type === 'application/octet-stream'
    ? fallback[extension] ?? file.type ?? 'application/octet-stream'
    : file.type;
}

function IconAction({ label, onClick, children, className = '', disabled = false }: {
  label: string; onClick: () => void; children: ReactNode; className?: string; disabled?: boolean;
}) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-[color:var(--pd-text-ad9a86,#ad9a86)] transition hover:bg-[color:var(--pd-overlay,#fff)]/[.06] hover:text-[color:var(--pd-text-f0e7d8,#f0e7d8)] disabled:opacity-40 ${className}`}>{children}</button>;
}

const TOOLS_KEY = 'pyde:note-tools';
const AUTOCORRECT_KEY = 'pyde:note-autocorrect';

export default function NotesPage() {
  const qc = useQueryClient();
  const canAttach = useCanAttachFiles();
  const notesQ = useListNoteItems({ query: { queryKey: getListNoteItemsQueryKey() } });
  const notes = notesQ.data ?? [];
  const createNote = useCreateNoteItem();
  const updateNote = useUpdateNoteItem();
  const deleteNote = useDeleteNoteItem();
  const requestUpload = useRequestNoteAttachmentUpload();
  const createAttachment = useCreateNoteAttachment();
  const deleteAttachment = useDeleteNoteAttachment();
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved');
  const [notice, setNotice] = useState('');
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkName, setLinkName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(() => { try { return localStorage.getItem(TOOLS_KEY) !== 'closed'; } catch { return true; } });
  const toggleTools = () => {
    try { localStorage.setItem(TOOLS_KEY, toolsOpen ? 'closed' : 'open'); } catch { /* storage unavailable */ }
    setToolsOpen(!toolsOpen);
  };
  const [textStyle, setTextStyle] = useState('p');
  const [tray, setTray] = useState<'' | 'color' | 'highlight' | 'emoji'>('');
  const toggleTray = (name: 'color' | 'highlight' | 'emoji') => setTray(open => open === name ? '' : name);
  const [autocorrect, setAutocorrect] = useState(() => { try { return localStorage.getItem(AUTOCORRECT_KEY) !== 'off'; } catch { return true; } });
  const toggleAutocorrect = () => {
    try { localStorage.setItem(AUTOCORRECT_KEY, autocorrect ? 'off' : 'on'); } catch { /* storage unavailable */ }
    setAutocorrect(!autocorrect);
    setNotice(autocorrect ? 'Autocorrect is off.' : 'Autocorrect is on. Ctrl+Z undoes a fix.');
  };
  const [renamingId, setRenamingId] = useState('');
  const [picked, setPicked] = useState<HTMLImageElement | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const nameNewNote = useRef(false);
  const fixing = useRef(false);
  const wordCount = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;
  const editorRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeNote = notes.find(note => note.id === selectedId);
  const initializedId = useRef('');
  const savedValues = useRef({ id: '', title: '', content: '' });
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSave = useRef<{ id: string; title: string; content: string } | null>(null);
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const savedSelection = useRef<Range | null>(null);
  const attachmentsQ = useListNoteAttachments(selectedId, {
    query: { queryKey: getListNoteAttachmentsQueryKey(selectedId), enabled: !!selectedId },
  });
  const attachments = attachmentsQ.data ?? [];
  const filteredNotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    const ordered = [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    return term ? ordered.filter(note => `${note.title} ${note.content.replace(/<[^>]*>/g, ' ')}`.toLowerCase().includes(term)) : ordered;
  }, [notes, search]);

  useEffect(() => {
    if (!selectedId && notes.length) setSelectedId(notes[0].id);
    if (selectedId && !notes.some(note => note.id === selectedId) && notes.length) setSelectedId(notes[0].id);
  }, [notes, selectedId]);

  useEffect(() => {
    if (!activeNote || initializedId.current === activeNote.id) return;
    initializedId.current = activeNote.id;
    const content = sanitizeHtml(activeNote.content || '');
    setTitle(activeNote.title);
    setBodyText(content.replace(/<[^>]*>/g, ' ').trim());
    if (editorRef.current) editorRef.current.innerHTML = toEditorHtml(content);
    savedSelection.current = null;
    setTextStyle('p');
    savedValues.current = { id: activeNote.id, title: activeNote.title, content };
    setSaveState('saved');
    setPendingDelete(false);
    setPicked(null);
    pageRef.current?.scrollTo(0, 0);
    if (nameNewNote.current) {
      nameNewNote.current = false;
      setTimeout(() => { titleRef.current?.focus(); titleRef.current?.select(); }, 0);
    }
  }, [activeNote]);

  const commitPendingSave = (expectedId?: string, updateStatus = true) => {
    const pending = pendingSave.current;
    if (!pending || (expectedId && pending.id !== expectedId)) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    pendingSave.current = null;
    const changedTitle = pending.title.trim() || 'Untitled note';
    const clean = sanitizeHtml(pending.content);
    if (savedValues.current.id === pending.id
      && savedValues.current.title === changedTitle
      && savedValues.current.content === clean) {
      if (updateStatus && selectedIdRef.current === pending.id) setSaveState('saved');
      return;
    }
    const data: { title?: string; content?: string } = {};
    if (savedValues.current.id !== pending.id || savedValues.current.title !== changedTitle) data.title = changedTitle;
    if (savedValues.current.id !== pending.id || savedValues.current.content !== clean) data.content = clean;
    if (updateStatus && selectedIdRef.current === pending.id) setSaveState('saving');
    updateNote.mutate({ id: pending.id, data }, {
      onSuccess: updated => {
        if (selectedIdRef.current === pending.id) {
          savedValues.current = { id: pending.id, title: changedTitle, content: clean };
          if (updateStatus) setSaveState('saved');
        }
        qc.setQueryData<NoteItem[]>(getListNoteItemsQueryKey(), old => old?.map(note => note.id === pending.id ? updated : note));
      },
      onError: () => {
        if (updateStatus && selectedIdRef.current === pending.id) setSaveState('error');
      },
    });
  };

  useEffect(() => () => {
    commitPendingSave(undefined, false);
  }, []);

  const scheduleSave = (noteId: string, nextTitle: string, nextContent: string) => {
    if (!noteId || initializedId.current !== noteId) return;
    const clean = sanitizeHtml(nextContent);
    pendingSave.current = { id: noteId, title: nextTitle, content: clean };
    setSaveState('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => commitPendingSave(noteId), 600);
  };

  const changeTitle = (value: string) => {
    setTitle(value);
    if (activeNote) scheduleSave(activeNote.id, value, editorRef.current?.innerHTML ?? '');
  };
  // When lines are joined or moved, Chrome writes the theme's own text colour into them, and that
  // would be unreadable on the other theme. Only colours the person picked should stay.
  const dropThemeColors = () => {
    const editor = editorRef.current;
    const colored = editor?.querySelectorAll<HTMLElement>('[style*="color"],font[color]');
    if (!editor || !colored?.length) return;
    const probe = document.createElement('i');
    editor.parentElement!.append(probe);
    const themeColors = ['--secondary-foreground', '--foreground', '--primary', '--muted-foreground'].map(name => {
      probe.style.color = `hsl(var(${name}))`;
      return getComputedStyle(probe).color;
    });
    colored.forEach(element => {
      if (element.tagName === 'FONT') {
        probe.style.color = element.getAttribute('color') ?? '';
        if (themeColors.includes(getComputedStyle(probe).color)) element.removeAttribute('color');
      } else if (themeColors.includes(element.style.color)) element.style.color = '';
    });
    probe.remove();
  };
  const changeBody = () => {
    dropThemeColors();
    const html = editorRef.current?.innerHTML ?? '';
    setBodyText(editorRef.current?.innerText ?? '');
    if (activeNote) scheduleSave(activeNote.id, title, html);
  };
  const selectNote = (id: string) => {
    commitPendingSave();
    initializedId.current = '';
    setSelectedId(id);
  };
  const renameNote = (id: string, name: string) => {
    if (id === activeNote?.id) { changeTitle(name); return; }
    const before = notes.find(note => note.id === id)?.title;
    const put = (title?: string) => qc.setQueryData<NoteItem[]>(getListNoteItemsQueryKey(), old => old?.map(note => note.id === id && title ? { ...note, title } : note));
    put(name);
    updateNote.mutateAsync({ id, data: { title: name } }).catch(() => {
      put(before);
      setNotice('Could not rename this note. Please try again.');
    });
  };
  const addNote = () => {
    if (createNote.isPending) return;
    commitPendingSave();
    createNote.mutate({ data: { title: 'Untitled note', content: '' } }, {
      onSuccess: note => {
        qc.setQueryData<NoteItem[]>(getListNoteItemsQueryKey(), old => [note, ...(old ?? [])]);
        initializedId.current = '';
        nameNewNote.current = true;
        setSelectedId(note.id);
        setSearch('');
      },
      onError: () => setNotice('Could not create a note. Please try again.'),
    });
  };
  const removeNote = () => {
    if (!activeNote) return;
    if (!pendingDelete) { setPendingDelete(true); return; }
    if (pendingSave.current?.id === activeNote.id) {
      pendingSave.current = null;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    deleteNote.mutate({ id: activeNote.id }, {
      onSuccess: () => {
        const remaining = notes.filter(note => note.id !== activeNote.id);
        qc.setQueryData<NoteItem[]>(getListNoteItemsQueryKey(), remaining);
        initializedId.current = '';
        setSelectedId(remaining[0]?.id ?? '');
        setPendingDelete(false);
      },
      onError: () => { setNotice('Could not delete this note.'); setPendingDelete(false); },
    });
  };
  // Chrome puts a new list inside the paragraph it came from. Lift it out, or reloading adds empty lines.
  const tidyLists = () => {
    const selection = window.getSelection();
    const place = selection?.rangeCount ? [selection.anchorNode, selection.anchorOffset] as const : null;
    editorRef.current?.querySelectorAll('p > ul, p > ol').forEach(list => {
      const paragraph = list.parentElement!;
      if (paragraph.textContent === list.textContent) paragraph.replaceWith(...paragraph.childNodes);
    });
    if (place?.[0]?.isConnected) selection!.collapse(place[0], place[1]);
  };
  const format = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (command.startsWith('insert') && command.endsWith('List')) tidyLists();
  };
  const runFormat = (command: string, value?: string) => {
    restoreSelection();
    editorRef.current?.focus();
    format(command, value);
    rememberSelection();
    changeBody();
  };
  const currentList = () => {
    const node = window.getSelection()?.anchorNode;
    const list = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('ol,ul');
    return list && editorRef.current?.contains(list) ? list : null;
  };
  const numberList = (style: string, start = 1) => {
    restoreSelection();
    editorRef.current?.focus();
    if (currentList()?.tagName !== 'OL') format('insertOrderedList');
    const list = currentList();
    if (list?.tagName === 'OL') {
      list.style.listStyleType = style === 'decimal' ? '' : style;
      if (start > 1) list.setAttribute('start', String(start));
    }
    rememberSelection();
    changeBody();
  };
  const addCheckbox = () => {
    const selection = window.getSelection();
    const item = editorRef.current && blockAt(editorRef.current, selection?.anchorNode ?? null).closest('li');
    if (!item || item.querySelector(':scope > input')) return;
    const box = document.createElement('input');
    box.type = 'checkbox';
    const gap = document.createTextNode('\u00a0');
    item.prepend(box, gap);
    if (item.lastChild instanceof HTMLBRElement) item.lastChild.remove();
    if (!item.textContent?.trim()) selection?.collapse(gap, 1);
  };
  const checklist = () => {
    restoreSelection();
    editorRef.current?.focus();
    if (currentList()?.tagName !== 'UL') format('insertUnorderedList');
    addCheckbox();
    rememberSelection();
    changeBody();
  };
  const rememberSelection = () => {
    const selection = window.getSelection();
    if (!selection?.rangeCount || !editorRef.current?.contains(selection.anchorNode)) return;
    savedSelection.current = selection.getRangeAt(0).cloneRange();
    const node = selection.anchorNode;
    const heading = (node instanceof Element ? node : node?.parentElement)?.closest('h1,h2,h3,h4,h5,h6');
    setTextStyle(heading && editorRef.current.contains(heading) ? heading.tagName.toLowerCase() : 'p');
  };
  // Follow the cursor, so the bar always acts on the right line and shows its heading level.
  useEffect(() => {
    document.execCommand('defaultParagraphSeparator', false, 'p');
    document.addEventListener('selectionchange', rememberSelection);
    return () => document.removeEventListener('selectionchange', rememberSelection);
  }, []);
  function restoreSelection() {
    const selection = window.getSelection();
    if (savedSelection.current && editorRef.current) {
      editorRef.current.focus();
      selection?.removeAllRanges();
      selection?.addRange(savedSelection.current);
    }
  }
  // Colours and fonts are kept as styles; plain execCommand would write <font>, which is not saved.
  const styleText = (command: 'foreColor' | 'hiliteColor' | 'fontName', value: string) => {
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand('styleWithCSS', false, 'true');
    document.execCommand(command, false, value);
    document.execCommand('styleWithCSS', false, 'false');
    rememberSelection();
    changeBody();
  };
  const clearTextColor = () => {
    styleText('foreColor', 'rgb(1, 2, 3)');
    editorRef.current?.querySelectorAll<HTMLElement>('[style*="rgb(1, 2, 3)"]').forEach(element => { element.style.color = ''; });
    editorRef.current?.querySelectorAll('font[color="#010203"]').forEach(element => element.removeAttribute('color'));
    changeBody();
  };
  const typeBody = (event: React.FormEvent<HTMLDivElement>) => {
    if (fixing.current) return;
    const { inputType, data } = event.nativeEvent as InputEvent;
    const editor = editorRef.current;
    if (editor && inputType === 'insertText' && data) {
      fixing.current = true;
      const shortcut = data === ' ' ? takeShortcut(editor) : null;
      if (shortcut) rememberSelection();
      if (shortcut?.kind === 'numbers') numberList(shortcut.style, shortcut.start);
      else if (shortcut?.kind === 'bullets') runFormat('insertUnorderedList');
      else if (shortcut?.kind === 'checklist') checklist();
      else if (shortcut?.kind === 'block') runFormat('formatBlock', `<${shortcut.tag}>`);
      else if (autocorrect) correctTyping(editor);
      fixing.current = false;
    } else if (inputType === 'historyUndo') window.getSelection()?.collapseToEnd(); // or the next key would replace the restored word
    changeBody();
  };
  const bodyKeys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const editor = editorRef.current;
    if (!editor || event.nativeEvent.isComposing) return;
    const item = blockAt(editor, window.getSelection()?.anchorNode ?? null).closest('li');
    if (event.key === 'Tab' && item) {
      event.preventDefault();
      runFormat(event.shiftKey ? 'outdent' : 'indent');
    } else if (event.key === 'Enter' && !event.shiftKey && item?.querySelector(':scope > input')) {
      event.preventDefault();
      if (item.textContent?.trim()) {
        document.execCommand('insertParagraph');
        addCheckbox();
      } else { // Enter on an empty task ends the checklist
        item.replaceChildren(document.createElement('br'));
        window.getSelection()?.collapse(item, 0);
        format('insertUnorderedList');
      }
      changeBody();
    }
  };
  const clickBody = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    setPicked(target instanceof HTMLImageElement ? target : null);
    if (target instanceof HTMLInputElement) {
      target.toggleAttribute('checked', target.checked); // the ticked state is only saved as an attribute
      changeBody();
    }
  };
  const sizeImage = (size: string) => {
    if (size) picked?.setAttribute('data-size', size); else picked?.removeAttribute('data-size');
    changeBody();
  };
  const removeImage = () => { picked?.remove(); setPicked(null); changeBody(); };
  const addImages = async (files: File[]) => {
    if (!activeNote || !files.length) return;
    if (!canAttach) { setNotice('Sign in to add pictures to your notes.'); return; }
    const noteId = activeNote.id;
    setUploading(true);
    setNotice(files.length > 1 ? 'Adding your pictures…' : 'Adding your picture…');
    try {
      for (const file of files) {
        const saved = await storeFile(noteId, await shrinkImage(file));
        if (selectedIdRef.current !== noteId || !editorRef.current) {
          setNotice('You moved to another note, so the picture is in the first note’s Media Hub.');
          continue;
        }
        if (savedSelection.current) restoreSelection();
        else { editorRef.current.focus(); window.getSelection()?.selectAllChildren(editorRef.current); window.getSelection()?.collapseToEnd(); }
        const image = document.createElement('img');
        image.src = attachmentHref(saved) ?? '';
        image.alt = saved.name;
        document.execCommand('insertHTML', false, image.outerHTML);
        rememberSelection();
        changeBody();
        setNotice('Picture added. Click it to change its size.');
      }
    } catch {
      setNotice('That picture could not be added. Try a JPEG, PNG or WebP file.');
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };
  const pasteBody = (event: React.ClipboardEvent<HTMLDivElement>) => {
    const images = [...event.clipboardData.files].filter(file => file.type.startsWith('image/'));
    const html = event.clipboardData.getData('text/html');
    const clean = html && sanitizeHtml(html, true);
    if (images.length && !clean?.replace(/<[^>]*>/g, '').trim()) {
      event.preventDefault();
      void addImages(images);
    } else if (clean) {
      event.preventDefault();
      document.execCommand('insertHTML', false, toEditorHtml(clean));
    }
  };
  const dropBody = (event: React.DragEvent<HTMLDivElement>) => {
    const files = [...event.dataTransfer.files];
    if (!files.length) return;
    event.preventDefault();
    const spot = document.caretRangeFromPoint?.(event.clientX, event.clientY);
    if (spot && editorRef.current?.contains(spot.startContainer)) savedSelection.current = spot;
    const images = files.filter(file => file.type.startsWith('image/'));
    if (images.length) void addImages(images); else void uploadFile(files[0]);
  };
  const addLink = () => {
    const safe = safeHref(linkUrl.trim());
    if (!activeNote || !linkName.trim() || !safe) { setNotice('Use a link name and a valid http or https address.'); return; }
    createAttachment.mutate({ noteId: activeNote.id, data: {
      name: linkName.trim(), mimeType: 'text/uri-list', sizeBytes: 0, objectPath: null, externalUrl: safe,
    } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListNoteAttachmentsQueryKey(activeNote.id) });
        setLinkOpen(false); setLinkName(''); setLinkUrl('');
      },
      onError: () => setNotice('Could not save this reference link.'),
    });
  };
  const storeFile = async (noteId: string, file: File): Promise<NoteAttachment> => {
    const mimeType = getAttachmentMimeType(file);
    const upload = await requestUpload.mutateAsync({ noteId, data: { name: file.name, size: file.size, contentType: mimeType } });
    const ownServer = upload.uploadURL.startsWith('/');
    const response = await fetch(ownServer ? `${apiOrigin}${upload.uploadURL}` : upload.uploadURL, {
      method: 'PUT', headers: { 'Content-Type': mimeType, ...(ownServer ? authHeaders() : {}) }, body: file,
    });
    if (!response.ok) throw new Error('Upload failed');
    const saved = await createAttachment.mutateAsync({
      noteId, data: { name: file.name, mimeType, sizeBytes: file.size, objectPath: upload.objectPath, externalUrl: null },
    });
    await qc.invalidateQueries({ queryKey: getListNoteAttachmentsQueryKey(noteId) });
    return saved;
  };
  const uploadFile = async (file?: File) => {
    if (!file || !activeNote) return;
    if (!canAttach) { setNotice('Sign in to attach files to your notes.'); return; }
    if (!isAcceptedAttachment(file)) { setNotice('Add a JPEG, PNG, WebP, PDF, Word document, or audio file.'); return; }
    if (file.size > 25 * 1024 * 1024) { setNotice('Files must be 25 MB or smaller.'); return; }
    setUploading(true);
    try {
      await storeFile(activeNote.id, file);
      setNotice('File added to this note.');
    } catch {
      setNotice('The file could not be uploaded. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };
  const removeAttachment = (attachment: NoteAttachment) => {
    const inText = () => [...(editorRef.current?.querySelectorAll(`img[src*="${attachment.id}"]`) ?? [])];
    if (!activeNote || !window.confirm(`Remove “${attachment.name}” from this note?${inText().length ? ' The picture in the text goes too.' : ''}`)) return;
    deleteAttachment.mutate({ noteId: activeNote.id, attachmentId: attachment.id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListNoteAttachmentsQueryKey(activeNote.id) });
        const shown = selectedIdRef.current === activeNote.id ? inText() : [];
        if (shown.length) { shown.forEach(image => image.remove()); setPicked(null); changeBody(); }
      },
      onError: () => setNotice('Could not remove this item.'),
    });
  };
  const attachmentHref = (attachment: NoteAttachment) => attachment.externalUrl
    ? safeHref(attachment.externalUrl)
    : attachment.objectPath ? `${apiOrigin}/api/notes/items/${encodeURIComponent(attachment.noteId)}/attachments/${encodeURIComponent(attachment.id)}/file` : null;

  return <div className="panel-page flex min-h-[calc(100dvh-62px)] flex-col p-4 md:p-6">
    <div className="mx-auto flex min-h-0 w-full max-w-[1450px] flex-1 flex-col">
      <header className="mb-5 flex shrink-0 flex-wrap items-end justify-between gap-4 fade-up">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[.16em] text-[hsl(var(--muted-foreground))]"><BookOpenMark /> personal reference</div>
          <h1 className="studio-title text-3xl font-bold tracking-tight md:text-[38px]">A place to <span className="text-[hsl(var(--primary))]">keep things.</span></h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">Small discoveries, useful patterns, and files worth keeping close to your code.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-[hsl(var(--border))] bg-[color:var(--pd-overlay,#fff)]/[.025] px-3 py-2 text-[11px] text-[hsl(var(--muted-foreground))] sm:inline">{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
          <button onClick={addNote} disabled={createNote.isPending} className="button-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-[0_8px_22px_rgba(229,126,45,.12)]"><Plus size={16} /> {createNote.isPending ? 'Making note…' : 'Create New Note'}</button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 items-stretch gap-4 min-[56rem]:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_320px] xl:grid-rows-[minmax(0,1fr)]">
        <aside className="surface flex max-h-[330px] flex-col overflow-hidden rounded-2xl min-[56rem]:h-[78dvh] min-[56rem]:max-h-none min-[56rem]:min-h-[420px] xl:h-auto xl:min-h-0 fade-up">
          <div className="border-b border-[hsl(var(--border))] p-3">
            <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold tracking-wide">Your notebook</span><span className="code-text text-[10px] text-[hsl(var(--muted-foreground))]">{String(notes.length).padStart(2, '0')}</span></div>
            <label className="flex items-center gap-2 rounded-xl border border-[hsl(var(--border))] bg-[color:var(--pd-bg-211710,#211710)] px-3 py-1.5 text-[hsl(var(--muted-foreground))] focus-within:border-[hsl(var(--primary))]/60">
              <Search size={14} /><input aria-label="Search notes" value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a note" style={{ fontSize: 12 }} className="w-full bg-transparent text-xs text-[hsl(var(--foreground))] outline-none placeholder:text-[hsl(var(--muted-foreground))]" />
              {search && <IconAction label="Clear search" onClick={() => setSearch('')} className="h-6 w-6"><X size={12} /></IconAction>}
            </label>
          </div>
          <div className="panel-scroll min-h-0 flex-1 p-2 scrollbar-thin">
            {notesQ.isLoading ? <div className="tile-grid">{[1, 2, 3, 4].map(n => <div key={n} className="h-[66px] animate-pulse rounded-xl bg-[color:var(--pd-overlay,#fff)]/[.04]" />)}</div>
              : notesQ.isError ? <div className="p-4 text-center"><AlertCircle size={18} className="mx-auto mb-2 text-[hsl(var(--destructive))]" /><p className="text-xs text-[hsl(var(--muted-foreground))]">Notes could not be opened.</p><button onClick={() => notesQ.refetch()} className="mt-3 text-xs text-[hsl(var(--primary))]">Try again</button></div>
                : filteredNotes.length ? <div data-testid="list-notes" className="tile-grid">{filteredNotes.map(note => <Tile key={note.id} name={(note.id === selectedId ? title : note.title) || 'Untitled note'} date={note.updatedAt} active={selectedId === note.id} tint="tint-note" maxLength={160}
                  renaming={renamingId === note.id} onRenaming={on => setRenamingId(on ? note.id : '')} onSelect={() => { if (note.id !== selectedId) selectNote(note.id); }} onRename={name => renameNote(note.id, name)} />)}</div>
                : <div className="flex min-h-[190px] flex-col items-center justify-center px-5 text-center"><div className="mb-3 rounded-2xl border border-[hsl(var(--primary))]/15 bg-[hsl(var(--primary))]/[.07] p-3 text-[hsl(var(--primary))]"><FileText size={20} /></div><p className="text-xs font-semibold">{search ? 'Nothing found' : 'A quiet first page'}</p><p className="mt-1 max-w-[190px] text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">{search ? 'Try another phrase.' : 'Keep a useful idea here, then find it again when you need it.'}</p>{!search && <button onClick={addNote} className="mt-4 text-xs font-semibold text-[hsl(var(--primary))]">Write your first note</button>}</div>}
          </div>
          <button onClick={addNote} disabled={createNote.isPending} style={{ fontSize: 12 }} className="flex items-center gap-2 border-t border-[hsl(var(--border))] px-4 py-2.5 text-xs font-semibold text-[hsl(var(--muted-foreground))] transition hover:bg-[color:var(--pd-overlay,#fff)]/[.025] hover:text-[hsl(var(--primary))]"><Plus size={14} /> Add a note</button>
        </aside>

        <section className="surface flex h-[78dvh] min-h-[420px] min-w-0 flex-col overflow-hidden rounded-2xl fade-up xl:h-auto xl:min-h-0">
          {activeNote ? <>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[hsl(var(--border))] px-4 py-2.5 md:px-6">
              <div className="flex items-center gap-2 text-[10px] text-[hsl(var(--muted-foreground))]"><span className="code-text text-[hsl(var(--primary))]">notes</span><ChevronRight size={12} /><span className="max-w-[220px] truncate">{activeNote.title || 'Untitled note'}</span></div>
              <div className="flex items-center gap-3">
                <button type="button" aria-expanded={toolsOpen} aria-controls="note-tools" title={toolsOpen ? 'Hide the formatting bar' : 'Show the formatting bar'} onMouseDown={event => event.preventDefault()} onClick={toggleTools} className="button-soft flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[hsl(var(--primary))]"><Palette size={13} /><span className="text-[11px] font-semibold">Format</span><ChevronDown size={13} className={`transition-transform ${toolsOpen ? 'rotate-180' : ''}`} /></button>
                <span className="whitespace-nowrap text-[10px] text-[hsl(var(--muted-foreground))]"><span className="code-text">{wordCount}</span> {wordCount === 1 ? 'word' : 'words'}</span>
                <span className="flex items-center gap-1.5 text-[10px] text-[hsl(var(--muted-foreground))]" aria-live="polite">{saveState === 'saving' ? <LoaderCircle size={12} className="animate-spin" /> : saveState === 'error' ? <AlertCircle size={12} className="text-[hsl(var(--destructive))]" /> : <Check size={12} className="text-[hsl(var(--accent))]" />}{saveState === 'saving' ? 'Saving' : saveState === 'error' ? 'Not saved' : 'Saved'}</span>
                {pendingDelete ? <><span className="text-[10px] text-[hsl(var(--destructive))]">Delete this note?</span><button onClick={removeNote} disabled={deleteNote.isPending} className="rounded-lg bg-[hsl(var(--destructive))]/15 px-2.5 py-1.5 text-[10px] font-bold text-[hsl(var(--destructive))]">{deleteNote.isPending ? 'Deleting…' : 'Confirm'}</button><IconAction label="Cancel delete" onClick={() => setPendingDelete(false)}><X size={14} /></IconAction></>
                  : <IconAction label="Delete note" onClick={removeNote}><Trash2 size={15} /></IconAction>}
              </div>
            </div>
            {toolsOpen && <div id="note-tools" role="toolbar" aria-label="Text formatting" onMouseDownCapture={rememberSelection} className="flex shrink-0 flex-wrap items-center gap-1 border-b border-[hsl(var(--border))] bg-[color:var(--pd-overlay,#fff)]/[.018] px-2 py-1.5">
              <ToolbarButton label="Bold" onClick={() => runFormat('bold')}><Bold size={15} /></ToolbarButton>
              <ToolbarButton label="Italic" onClick={() => runFormat('italic')}><Italic size={15} /></ToolbarButton>
              <ToolbarButton label="Underline" onClick={() => runFormat('underline')}><Underline size={15} /></ToolbarButton>
              <ToolbarButton label="Strikethrough" onClick={() => runFormat('strikeThrough')}><Strikethrough size={15} /></ToolbarButton>
              <span className="mx-1 h-5 w-px bg-[hsl(var(--border))]" />
              <ToolbarButton label="Text color" open={tray === 'color'} onClick={() => toggleTray('color')}><Palette size={15} /></ToolbarButton>
              <ToolbarButton label="Highlight" open={tray === 'highlight'} onClick={() => toggleTray('highlight')}><Highlighter size={15} /></ToolbarButton>
              <ToolbarButton label="Emoji" open={tray === 'emoji'} onClick={() => toggleTray('emoji')}><Smile size={15} /></ToolbarButton>
              <ToolbarButton label="Add a picture" disabled={uploading} onClick={() => canAttach ? imageInputRef.current?.click() : setNotice('Sign in to add pictures to your notes.')}>{uploading ? <LoaderCircle size={15} className="animate-spin" /> : <ImagePlus size={15} />}</ToolbarButton>
              <input ref={imageInputRef} data-testid="input-note-image" type="file" accept="image/*" multiple className="hidden" onChange={event => void addImages([...(event.target.files ?? [])])} />
              <span className="mx-1 h-5 w-px bg-[hsl(var(--border))]" />
              <label className="flex h-8 items-center gap-1 rounded-lg px-2 text-[hsl(var(--muted-foreground))]" title="Text style"><select aria-label="Text style" value={textStyle} onChange={event => runFormat('formatBlock', `<${event.target.value}>`)} style={{ fontSize: 12 }} className="w-[92px] bg-transparent text-[hsl(var(--foreground))] outline-none">{textStyles.map(([tag, label]) => <option key={tag} value={tag} className="bg-[hsl(var(--card))]">{label}</option>)}</select></label>
              <select aria-label="Font family" defaultValue="" onChange={event => { if (event.target.value) styleText('fontName', event.target.value); event.currentTarget.value = ''; }} style={{ fontSize: 12 }} className="h-8 max-w-[84px] rounded-lg bg-transparent px-1 text-[10px] text-[hsl(var(--muted-foreground))] outline-none" title="Font family"><option value="">Typeface</option>{fonts.map(([family, label]) => <option key={label} value={family} style={{ fontFamily: family }} className="bg-[hsl(var(--card))]">{label}</option>)}</select>
              <ToolbarButton label="Bulleted list" onClick={() => runFormat('insertUnorderedList')}><List size={15} /></ToolbarButton>
              <ToolbarButton label="Numbered list" onClick={() => runFormat('insertOrderedList')}><ListOrdered size={15} /></ToolbarButton>
              <select aria-label="Numbering style" title="Numbering style" value="" onChange={event => numberList(event.target.value)} style={{ fontSize: 12 }} className="h-8 w-[62px] rounded-lg bg-transparent text-[hsl(var(--muted-foreground))] outline-none"><option value="">1 a A i</option>{numberStyles.map(([style, label]) => <option key={style} value={style} className="bg-[hsl(var(--card))]">{label}</option>)}</select>
              <ToolbarButton label="Checklist" onClick={checklist}><CheckSquare size={15} /></ToolbarButton>
              <ToolbarButton label="Code block" onClick={() => runFormat('formatBlock', 'pre')}><Code2 size={15} /></ToolbarButton>
              <ToolbarButton label={autocorrect ? 'Turn autocorrect off' : 'Turn autocorrect on'} open={autocorrect} onClick={toggleAutocorrect}><SpellCheck size={15} /></ToolbarButton>
            </div>}
            {toolsOpen && tray && <div data-testid="note-tray" className="note-tray note-ink scrollbar-thin" onMouseDown={event => { if (!(event.target instanceof HTMLInputElement)) event.preventDefault(); }}>
              {tray === 'color' && <>
                {textColors.map(([name, dark]) => <button key={name} type="button" title={name} aria-label={`${name} text`} onClick={() => styleText('foreColor', `rgb(${dark})`)} className="note-swatch" style={{ color: `rgb(${dark})` }}>A</button>)}
                <label title="Any other color" className="note-swatch note-mix"><input type="color" aria-label="Any other text color" defaultValue="#c58f6e" onChange={event => styleText('foreColor', event.target.value)} /></label>
                <button type="button" onClick={clearTextColor} className="note-plain" style={{ fontSize: 11 }}>Normal</button>
              </>}
              {tray === 'highlight' && <>
                {highlightColors.map(([name, value]) => <button key={name} type="button" title={name} aria-label={`${name} highlight`} onClick={() => styleText('hiliteColor', value)} className="note-swatch" style={{ backgroundColor: value }}>A</button>)}
                <button type="button" onClick={() => styleText('hiliteColor', 'transparent')} className="note-plain" style={{ fontSize: 11 }}>None</button>
              </>}
              {tray === 'emoji' && emojis.map(([group, list]) => <div key={group} role="group" aria-label={group} className="flex w-full flex-wrap">
                {list.split(' ').map(emoji => <button key={emoji} type="button" aria-label={`Add ${emoji}`} onClick={() => runFormat('insertText', emoji)} className="note-emoji" style={{ fontSize: 18 }}>{emoji}</button>)}
              </div>)}
            </div>}
            {picked && <div data-testid="image-tools" className="note-tray" onMouseDown={event => event.preventDefault()}>
              <span className="mr-1 text-[11px] text-[hsl(var(--muted-foreground))]">Picture</span>
              {[['small', 'Small'], ['medium', 'Medium'], ['', 'Full width']].map(([size, label]) => <button key={label} type="button" onClick={() => sizeImage(size)} className="note-plain" style={{ fontSize: 11 }}>{label}</button>)}
              <button type="button" onClick={removeImage} className="note-plain text-[hsl(var(--destructive))]" style={{ fontSize: 11 }}>Remove</button>
            </div>}
            <div ref={pageRef} data-testid="note-page" className="panel-scroll min-h-0 flex-1 scrollbar-thin">
            <div className="mx-auto flex min-h-full w-full max-w-[900px] flex-col px-5 py-6 md:px-10 md:py-7">
              <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[.16em] text-[hsl(var(--muted-foreground))]"><Clock3 size={12} /> Last tended {formatDate(activeNote.updatedAt)}</div>
              <input ref={titleRef} aria-label="Note title" value={title} onChange={e => changeTitle(e.target.value)} maxLength={160} placeholder="Untitled note" style={{ fontSize: 30, fontWeight: 700 }} className="studio-title mb-5 w-full bg-transparent text-3xl font-bold leading-tight tracking-tight text-[hsl(var(--foreground))] outline-none placeholder:text-[hsl(var(--muted-foreground))]/50 md:text-[40px]" />
              <div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Note body" aria-multiline="true" data-placeholder="Start with a thought, a useful pattern, or the question you want to come back to…" onInput={typeBody} onKeyDown={bodyKeys} onClick={clickBody} onPaste={pasteBody} onDrop={dropBody} onMouseUp={rememberSelection} onKeyUp={rememberSelection} spellCheck
                onBlur={changeBody} className="note-rich-editor note-ink min-h-[250px] flex-1 bg-transparent text-[14px] leading-[1.9] text-[hsl(var(--secondary-foreground))] outline-none md:text-[15px]" />
            </div>
            </div>
          </> : <div className="flex h-full flex-col items-center justify-center overflow-y-auto p-8 text-center">
            <div className="mb-5 rounded-[22px] border border-[hsl(var(--primary))]/20 bg-[hsl(var(--primary))]/[.08] p-4 text-[hsl(var(--primary))]"><FileText size={25} /></div>
            <h2 className="studio-title text-2xl font-bold">{notesQ.isLoading ? 'Opening your notebook…' : 'A little room for remembering.'}</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{notesQ.isLoading ? 'Your notes are on their way.' : 'Save the things you learn, so your next session can start a little further along.'}</p>
            {!notesQ.isLoading && <button onClick={addNote} className="button-primary mt-6 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"><Plus size={15} /> Write a note</button>}
          </div>}
        </section>
        <AttachmentHub note={activeNote} attachments={attachments} isLoading={attachmentsQ.isLoading} linkOpen={linkOpen}
          setLinkOpen={setLinkOpen} linkName={linkName} setLinkName={setLinkName} linkUrl={linkUrl} setLinkUrl={setLinkUrl}
          addLink={addLink} linkPending={createAttachment.isPending} fileInputRef={fileInputRef} uploadFile={uploadFile}
          uploading={uploading} canAttach={canAttach} setNotice={setNotice} removeAttachment={removeAttachment}
          attachmentHref={attachmentHref} />
      </div>
      {notice && <div role="status" className="fixed bottom-5 right-5 z-30 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border border-[hsl(var(--accent))]/30 bg-[color:var(--pd-bg-38402a,#38402a)] px-4 py-3 text-xs text-[color:var(--pd-text-e1e5b8,#e1e5b8)] shadow-2xl fade-up"><span>{notice}</span><IconAction label="Dismiss message" onClick={() => setNotice('')} className="h-6 w-6 p-0"><X size={13} /></IconAction></div>}
      <style>{noteInkCss}</style>
      <style>{`.note-rich-editor:empty:before{content:attr(data-placeholder);color:hsl(var(--muted-foreground));opacity:.68;pointer-events:none}.note-rich-editor :is(h1,h2,h3,h4,h5,h6){font-family:var(--app-font-display);color:hsl(var(--foreground));font-weight:700;line-height:1.3;margin:1.1em 0 .45em}.note-rich-editor h1{font-size:2.1em}.note-rich-editor h2{font-size:1.75em}.note-rich-editor h3{font-size:1.45em}.note-rich-editor h4{font-size:1.22em}.note-rich-editor h5{font-size:1.05em}.note-rich-editor h6{font-size:.88em;letter-spacing:.06em;text-transform:uppercase}.note-rich-editor p{margin:.5em 0}.note-rich-editor ul,.note-rich-editor ol{padding-left:1.5rem;margin:.7em 0}.note-rich-editor li{padding-left:.25rem;margin:.25em 0}.note-rich-editor ul{list-style:disc}.note-rich-editor ul ul{list-style:circle}.note-rich-editor ol{list-style:decimal}.note-rich-editor ol ol{list-style:lower-alpha}.note-rich-editor li::marker{color:hsl(var(--primary));font-weight:700}.note-rich-editor li:has(>input){list-style:none;margin-left:-1.35rem}.note-rich-editor li:has(>input[checked]){opacity:.62;text-decoration:line-through}.note-rich-editor img{display:block;max-width:100%;height:auto;margin:.7em 0;border-radius:.8rem;border:1px solid hsl(var(--border));cursor:pointer}.note-rich-editor img[data-size=small]{width:200px}.note-rich-editor img[data-size=medium]{width:420px}.note-rich-editor a{color:hsl(var(--primary));text-decoration:underline;text-underline-offset:3px}.note-rich-editor blockquote{border-left:2px solid hsl(var(--primary)/.55);margin:1rem 0;padding:.2rem 0 .2rem 1rem;color:hsl(var(--muted-foreground))}.note-rich-editor pre{overflow:auto;border:1px solid hsl(var(--border));border-radius:.8rem;background:var(--pd-bg-211710,#211710);padding:1rem;font-family:var(--app-font-mono);font-size:.85em;line-height:1.7;color:hsl(var(--primary))}.note-rich-editor code{font-family:var(--app-font-mono);border-radius:.25rem;background:var(--pd-code-bg,rgba(255,255,255,.06));padding:.1em .3em}.note-rich-editor pre code{background:transparent;padding:0}.note-rich-editor input[type=checkbox]{accent-color:hsl(var(--primary));margin-right:.5rem}.note-media-panel{background-color:var(--pd-bg-291a13,#291a13);background-image:radial-gradient(ellipse at 90% 0%,rgba(197,143,110,.13),transparent 48%),url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='124' height='124' viewBox='0 0 124 124'%3E%3Cg fill='none' stroke='%23c58f6e' stroke-width='1.1' opacity='.18'%3E%3Cpath d='M18 22c9-10 17-10 26 0-9 10-17 10-26 0Zm13-13c10 9 10 17 0 26-10-9-10-17 0-26Zm-13 46c9-10 17-10 26 0-9 10-17 10-26 0Zm13-13c10 9 10 17 0 26-10-9-10-17 0-26Zm62-20c9-10 17-10 26 0-9 10-17 10-26 0Zm13-13c10 9 10 17 0 26-10-9-10-17 0-26Zm-13 46c9-10 17-10 26 0-9 10-17 10-26 0Zm13-13c10 9 10 17 0 26-10-9-10-17 0-26Z'/%3E%3Ccircle cx='31' cy='22' r='2.2'/%3E%3Ccircle cx='93' cy='84' r='2.2'/%3E%3Cpath d='M62 0v124M0 62h124' opacity='.45'/%3E%3C/g%3E%3C/svg%3E\")}`}</style>
    </div>
  </div>;
}

function AttachmentHub({ note, attachments, isLoading, linkOpen, setLinkOpen, linkName, setLinkName, linkUrl, setLinkUrl, addLink, linkPending, fileInputRef, uploadFile, uploading, canAttach, setNotice, removeAttachment, attachmentHref }: {
  note: NoteItem | undefined;
  attachments: NoteAttachment[];
  isLoading: boolean;
  linkOpen: boolean;
  setLinkOpen: (value: boolean) => void;
  linkName: string;
  setLinkName: (value: string) => void;
  linkUrl: string;
  setLinkUrl: (value: string) => void;
  addLink: () => void;
  linkPending: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  uploadFile: (file?: File) => Promise<void>;
  uploading: boolean;
  canAttach: boolean;
  setNotice: (value: string) => void;
  removeAttachment: (attachment: NoteAttachment) => void;
  attachmentHref: (attachment: NoteAttachment) => string | null;
}) {
  return <aside className="note-media-panel relative flex min-h-[300px] flex-col overflow-hidden rounded-2xl border border-[color:var(--pd-border-72503b,#72503b)]/55 p-4 shadow-[0_18px_45px_rgba(15,7,3,.28)] min-[56rem]:col-span-2 xl:col-span-1 xl:min-h-0">
    <div className="relative z-[1] mb-4 flex items-start justify-between gap-3">
      <div><div className="mb-1 flex items-center gap-2 text-[10px] uppercase tracking-[.18em] text-[color:var(--pd-text-c6a98e,#c6a98e)]"><span className="h-1.5 w-1.5 rounded-full bg-[color:var(--pd-bg-b4a66f,#b4a66f)]" /> Reference cabinet</div>
        <h2 className="studio-title text-lg font-bold text-[color:var(--pd-text-f0e7d8,#f0e7d8)]">Attachment &amp; Media Hub</h2>
        <p className="mt-1 max-w-[220px] text-[10px] leading-relaxed text-[color:var(--pd-text-b79c83,#b79c83)]">Files and places to return to, beside your note.</p>
      </div>
      <span className="rounded-full border border-[color:var(--pd-border-8c6447,#8c6447)]/40 bg-[color:var(--pd-bg-271811,#271811)]/55 px-2 py-1 code-text text-[9px] text-[color:var(--pd-text-d2b89d,#d2b89d)]">{attachments.length.toString().padStart(2, '0')}</span>
    </div>
    <div className="relative z-[1] mb-4 flex gap-2">
      <button disabled={!note} onClick={() => setLinkOpen(!linkOpen)} className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[color:var(--pd-border-8c6447,#8c6447)]/40 bg-[color:var(--pd-bg-271811,#271811)]/75 px-2 py-2 text-[10px] font-semibold text-[color:var(--pd-text-e4d0bc,#e4d0bc)] transition hover:border-[color:var(--pd-border-c58f6e,#c58f6e)]/70 hover:bg-[color:var(--pd-bg-3a251a,#3a251a)] disabled:opacity-40"><Link2 size={13} /> Add link</button>
      <button disabled={!note || uploading} onClick={() => canAttach ? fileInputRef.current?.click() : setNotice('Sign in to attach files to your notes.')} className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[color:var(--pd-border-8c6447,#8c6447)]/40 bg-[color:var(--pd-bg-271811,#271811)]/75 px-2 py-2 text-[10px] font-semibold text-[color:var(--pd-text-e4d0bc,#e4d0bc)] transition hover:border-[color:var(--pd-border-c58f6e,#c58f6e)]/70 hover:bg-[color:var(--pd-bg-3a251a,#3a251a)] disabled:opacity-40"><FilePlus2 size={13} /> {uploading ? 'Uploading' : 'Add file'}</button>
      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.oasis.opendocument.text,text/plain,application/rtf,audio/*,.jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.odt,.txt,.rtf" className="hidden" onChange={event => uploadFile(event.target.files?.[0])} />
    </div>
    {!canAttach && <Link href="/sign-in" className="relative z-[1] mb-4 rounded-lg px-1 py-1 text-center text-[10px] font-semibold text-[color:var(--pd-text-d5a27d,#d5a27d)] hover:text-[color:var(--pd-text-f0e7d8,#f0e7d8)]">Sign in to attach files</Link>}
    {linkOpen && <div className="relative z-[1] mb-4 space-y-2 rounded-xl border border-[color:var(--pd-border-8c6447,#8c6447)]/45 bg-[color:var(--pd-bg-21150f,#21150f)]/90 p-3">
      <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-[color:var(--pd-text-ead7c2,#ead7c2)]">Web reference</span><IconAction label="Close add link" onClick={() => setLinkOpen(false)} className="h-6 w-6"><X size={12} /></IconAction></div>
      <input autoFocus aria-label="Link name" value={linkName} onChange={event => setLinkName(event.target.value)} placeholder="Reference name" className="w-full rounded-lg border border-[color:var(--pd-border-72503b,#72503b)]/60 bg-[color:var(--pd-bg-170f0b,#170f0b)]/90 px-3 py-2 text-[11px] text-[color:var(--pd-text-f0e7d8,#f0e7d8)] outline-none placeholder:text-[color:var(--pd-text-a48a73,#a48a73)] focus:border-[color:var(--pd-border-c58f6e,#c58f6e)]/70" />
      <input aria-label="Link address" value={linkUrl} onChange={event => setLinkUrl(event.target.value)} onKeyDown={event => event.key === 'Enter' && addLink()} placeholder="https://…" className="w-full rounded-lg border border-[color:var(--pd-border-72503b,#72503b)]/60 bg-[color:var(--pd-bg-170f0b,#170f0b)]/90 px-3 py-2 text-[11px] text-[color:var(--pd-text-f0e7d8,#f0e7d8)] outline-none placeholder:text-[color:var(--pd-text-a48a73,#a48a73)] focus:border-[color:var(--pd-border-c58f6e,#c58f6e)]/70" />
      <button onClick={addLink} disabled={linkPending || !note} className="button-primary w-full rounded-lg py-2 text-[10px] font-bold">{linkPending ? 'Saving link…' : 'Save reference'}</button>
    </div>}
    <div data-testid="attachments" className="panel-scroll relative z-[1] grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(min(230px,100%),1fr))] content-start gap-3 pr-1 scrollbar-thin">
      {!note ? <div className="col-span-full flex min-h-[170px] flex-col items-center justify-center rounded-xl border border-dashed border-[color:var(--pd-border-8c6447,#8c6447)]/35 bg-[color:var(--pd-bg-241710,#241710)]/45 px-4 text-center"><FileText size={21} className="mb-3 text-[color:var(--pd-text-c58f6e,#c58f6e)]" /><p className="text-xs font-semibold text-[color:var(--pd-text-ead7c2,#ead7c2)]">Choose a note first</p><p className="mt-1 text-[10px] leading-relaxed text-[color:var(--pd-text-ad927a,#ad927a)]">Your saved files will gather here.</p></div>
        : isLoading ? <div className="col-span-full space-y-3">{[1, 2].map(index => <div key={index} className="h-28 animate-pulse rounded-xl border border-[color:var(--pd-border-8c6447,#8c6447)]/20 bg-[color:var(--pd-bg-241710,#241710)]/55" />)}</div>
          : attachments.length ? attachments.map(attachment => {
            const href = attachmentHref(attachment);
            const mime = attachment.mimeType.toLowerCase();
            const name = attachment.name.toLowerCase();
            const isImage = mime.startsWith('image/') || /\.(jpe?g|png|webp)$/.test(name);
            const isPdf = mime === 'application/pdf' || name.endsWith('.pdf');
            const isAudio = mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/.test(name);
            const isExternal = !!attachment.externalUrl;
            return <article key={attachment.id} className="overflow-hidden rounded-xl border border-[color:var(--pd-border-8c6447,#8c6447)]/40 bg-[color:var(--pd-bg-241710,#241710)]/90 shadow-[0_8px_20px_rgba(12,5,2,.2)]">
              {href && isImage && <a href={href} target="_blank" rel="noreferrer" aria-label={`Open image ${attachment.name}`} className="block h-36 overflow-hidden bg-[color:var(--pd-bg-180f0b,#180f0b)]">
                <img src={href} alt={attachment.name} className="h-full w-full object-cover transition duration-300 hover:scale-[1.025]" loading="lazy" />
              </a>}
              {href && isPdf && <div className="h-40 overflow-hidden bg-[color:var(--pd-bg-170f0b,#170f0b)]"><iframe title={`Preview ${attachment.name}`} src={href} className="h-full w-full border-0" /></div>}
              {href && isAudio && <div className="flex items-center gap-3 border-b border-[color:var(--pd-border-8c6447,#8c6447)]/30 px-3 py-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color:var(--pd-bg-b4a66f,#b4a66f)]/10 text-[color:var(--pd-text-c2b47c,#c2b47c)]"><Headphones size={17} /></span><audio controls preload="none" src={href} className="h-9 min-w-0 flex-1" /></div>}
              <div className="flex min-w-0 items-center gap-2.5 p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color:var(--pd-bg-c58f6e,#c58f6e)]/10 text-[color:var(--pd-text-d5a27d,#d5a27d)]">{isImage ? <FileImage size={15} /> : isAudio ? <Headphones size={15} /> : isPdf ? <FileText size={15} /> : isExternal ? <Link2 size={15} /> : <File size={15} />}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-[11px] font-semibold text-[color:var(--pd-text-f0e7d8,#f0e7d8)]">{attachment.name}</p><p className="mt-0.5 text-[9px] text-[color:var(--pd-text-b79c83,#b79c83)]">{isExternal ? 'Web reference' : `${formatSize(attachment.sizeBytes)} · ${isPdf ? 'PDF preview' : isImage ? 'Image' : isAudio ? 'Audio' : 'Document'}`}</p></div>
                {href && <div className="flex shrink-0 items-center">
                  <a href={href} target="_blank" rel="noreferrer" aria-label={`Open ${attachment.name}`} title={isExternal ? 'Open link' : 'Open'} className="flex h-7 w-7 items-center justify-center rounded-lg text-[color:var(--pd-text-b79c83,#b79c83)] hover:bg-[color:var(--pd-overlay,#fff)]/[.06] hover:text-[color:var(--pd-text-f0e7d8,#f0e7d8)]">{isExternal ? <ArrowUpRight size={13} /> : <Eye size={13} />}</a>
                  <a href={isExternal ? href : `${href}?download=1`} download={attachment.name} aria-label={`Download ${attachment.name}`} title={isExternal ? 'Download or save reference' : 'Download'} className="flex h-7 w-7 items-center justify-center rounded-lg text-[color:var(--pd-text-b79c83,#b79c83)] hover:bg-[color:var(--pd-overlay,#fff)]/[.06] hover:text-[color:var(--pd-text-f0e7d8,#f0e7d8)]"><Download size={13} /></a>
                </div>}
                <IconAction label={`Remove ${attachment.name}`} onClick={() => removeAttachment(attachment)} className="h-7 w-7 text-[color:var(--pd-text-b79c83,#b79c83)] hover:text-[hsl(var(--destructive))]"><X size={12} /></IconAction>
              </div>
            </article>;
          })
          : <div className="col-span-full flex min-h-[170px] flex-col items-center justify-center rounded-xl border border-dashed border-[color:var(--pd-border-8c6447,#8c6447)]/35 bg-[color:var(--pd-bg-241710,#241710)]/45 px-4 text-center"><div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[color:var(--pd-border-b4a66f,#b4a66f)]/25 bg-[color:var(--pd-bg-b4a66f,#b4a66f)]/[.08] text-[color:var(--pd-text-c8b778,#c8b778)]"><FilePlus2 size={19} /></div><p className="text-xs font-semibold text-[color:var(--pd-text-ead7c2,#ead7c2)]">The cabinet is empty</p><p className="mt-1 max-w-[205px] text-[10px] leading-relaxed text-[color:var(--pd-text-ad927a,#ad927a)]">Add a web reference or a file you want near this note.</p></div>}
    </div>
    <div className="relative z-[1] mt-4 border-t border-[color:var(--pd-border-8c6447,#8c6447)]/35 pt-3 text-[9px] leading-relaxed text-[color:var(--pd-text-a88e77,#a88e77)]">JPEG · PNG · WebP · PDF · Docs · Audio <span className="mx-1 text-[color:var(--pd-text-c58f6e,#c58f6e)]">/</span> files up to 25 MB</div>
  </aside>;
}

function ToolbarButton({ label, onClick, children, open, disabled }: { label: string; onClick: () => void; children: ReactNode; open?: boolean; disabled?: boolean }) {
  return <button type="button" title={label} aria-label={label} aria-pressed={open} disabled={disabled} onMouseDown={event => event.preventDefault()} onClick={onClick} className={`flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[hsl(var(--primary))]/10 hover:text-[hsl(var(--primary))] ${open ? 'bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))]' : 'text-[hsl(var(--muted-foreground))]'}`}>{children}</button>;
}

function BookOpenMark() {
  return <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-[hsl(var(--primary))]/25 bg-[hsl(var(--primary))]/[.08] text-[hsl(var(--primary))]"><FileText size={11} /></span>;
}
