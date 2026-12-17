import { useMemo, useState } from 'react';
import { BookA, Lightbulb, Search, X } from 'lucide-react';
import { topics, words, type Topic, type Word } from '@/lib/dictionary';

// Sorted by the first letter, so "__init__" sits under I and "*args" under A.
const sortKey = (word: Word) => word.term.toLowerCase().replace(/^[^a-z]+/, '');
const letterOf = (word: Word) => sortKey(word)[0]?.toUpperCase() ?? '#';
const sorted = [...words].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

export function DictionaryPage() {
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const found = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sorted.filter(word => (topic === 'all' || word.topic === topic)
      && (!query || `${word.term} ${word.meaning} ${word.example ?? ''} ${word.tip ?? ''}`.toLowerCase().includes(query)));
  }, [search, topic]);
  const groups = useMemo(() => {
    const byLetter = new Map<string, Word[]>();
    for (const word of found) byLetter.set(letterOf(word), [...(byLetter.get(letterOf(word)) ?? []), word]);
    return [...byLetter];
  }, [found]);

  return <div className="mx-auto max-w-6xl p-4 md:p-8">
    <div className="mb-6 fade-up">
      <div className="mb-2 flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><BookA size={14} className="text-[hsl(var(--primary))]" /> one word, one line</div>
      <h1 className="studio-title text-4xl font-bold">Dictionary<span className="text-[hsl(var(--primary))]">.</span></h1>
      <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Every word you meet in Python, DSA, machine learning and the CS basics placement interviews ask about (DBMS, OS, networks, Git), said simply. {words.length} words, {words.filter(word => word.tip).length} with an interview tip.</p>
    </div>
    <div className="mb-3 flex flex-wrap gap-2">
      <div className="relative min-w-[220px] flex-1">
        <Search size={15} className="absolute left-3 top-2.5 text-[hsl(var(--muted-foreground))]" />
        <input data-testid="input-search-dictionary" value={search} onChange={event => setSearch(event.target.value)} placeholder="Look up a word…" className="button-soft w-full rounded-xl py-2 pl-9 pr-9 text-xs outline-none" />
        {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-2.5 top-2 text-[hsl(var(--muted-foreground))]"><X size={15} /></button>}
      </div>
      {(['all', ...topics] as const).map(name => <button key={name} type="button" data-testid={`button-topic-${name}`} onClick={() => setTopic(name)} className={`rounded-xl px-3 py-2 text-xs transition ${topic === name ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'button-soft text-[hsl(var(--muted-foreground))]'}`}>{name === 'all' ? 'All words' : name}</button>)}
    </div>
    {groups.length > 1 && <nav aria-label="Jump to a letter" className="mb-6 flex flex-wrap gap-1">
      {groups.map(([letter]) => <button key={letter} type="button" onClick={() => document.getElementById(`letter-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="code-text h-7 w-7 rounded-lg text-xs font-bold text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/12">{letter}</button>)}
    </nav>}
    {groups.length ? groups.map(([letter, list]) => <section key={letter} id={`letter-${letter}`} className="mb-7 scroll-mt-4">
      <h2 className="studio-title mb-3 flex items-center gap-3 text-2xl font-bold text-[hsl(var(--primary))]">{letter}<span className="h-px flex-1 bg-[hsl(var(--border))]" /></h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map(word => <article key={word.term} data-testid="dictionary-word" className="surface rounded-xl p-3.5">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-bold leading-snug">{word.term}</h3>
            <button type="button" onClick={() => setTopic(word.topic)} title={`Show all ${word.topic} words`} style={{ fontSize: 9.5 }} className="shrink-0 rounded-md bg-[hsl(var(--accent))]/10 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-[hsl(var(--accent))]">{word.topic}</button>
          </div>
          <p className="text-[13px] leading-relaxed text-[hsl(var(--foreground))]/85">{word.meaning}</p>
          {word.tip && <p data-testid="dictionary-tip" className="mt-2 flex gap-1.5 rounded-lg bg-[hsl(var(--primary))]/[.08] px-2.5 py-1.5 text-[12px] leading-relaxed"><Lightbulb size={13} className="mt-0.5 shrink-0 text-[hsl(var(--primary))]" /><span><b className="text-[hsl(var(--primary))]">Tip: </b>{word.tip}</span></p>}
          {word.example && <pre className="code-text mt-2 overflow-x-auto whitespace-pre rounded-lg bg-[color:var(--pd-bg-17101e,#17101e)] px-2.5 py-1.5 text-[11.5px] leading-relaxed text-[color:var(--pd-text-d6c8b8,#d6c8b8)]">{word.example}</pre>}
        </article>)}
      </div>
    </section>)
      : <div className="surface rounded-2xl p-12 text-center"><h2 className="studio-title text-xl font-bold">No word found.</h2><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Try a shorter search, or pick All words.</p></div>}
  </div>;
}
