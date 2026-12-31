'use client';
import { useMemo, useState } from 'react';
import { CREATURES, KINDS } from '@/lib/life/food';
import { Look } from './Look';
import css from './Life3.module.css';
import own from './Gallery.module.css';

/* Every creature of the food chains, to choose one whose body to open. */
export function Gallery({ onOpen }: { onOpen: (id: string) => void }) {
  const [kind, setKind] = useState('fur'), [q, setQ] = useState(''), word = q.trim().toLowerCase(), list = useMemo(() => [...CREATURES.values()].filter(c => (word ? c.n.toLowerCase().includes(word) : KINDS.find(k => k.id === kind)!.of(c))).sort((a, b) => b.kg - a.kg), [kind, word]);
  return (
    <div className={`${css.room} ${own.page}`} data-testid="gallery">
      <div className={own.top}><div role="group" aria-label="Which kind">{KINDS.map(k => <button key={k.id} type="button" aria-pressed={!word && k.id === kind} onClick={() => { setQ(''); setKind(k.id); }}>{k.n}</button>)}</div><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Find a creature" aria-label="Find a creature" /></div>
      <ul className={own.grid}>{list.map(c => <li key={c.id}><button type="button" onClick={() => onOpen(c.id)}><Look id={c.id} size={112} /><span>{c.n}</span></button></li>)}</ul>
      {!list.length && <p className={own.none}>Nobody of that name is here.</p>}
    </div>
  );
}
