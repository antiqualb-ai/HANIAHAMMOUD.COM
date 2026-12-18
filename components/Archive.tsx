'use client';
import { useMemo, useState } from 'react';
import cv from '@/content/cv.json';
import { countLabel, fmtYM, t, type Lang } from '@/lib/i18n';

type Sp = { d: string; t: string; o: string; r: string; k: string };
/** Searchable archive of talks and media appearances (from the CV). */
export default function Archive({ lang }: { lang: Lang }) {
  const u = t(lang, 'ui.arch'), rl = t(lang, 'ui.roles');
  const [k, setK] = useState('all'), [q, setQ] = useState('');
  const rows = useMemo(() => [...(cv.speak as Sp[])].sort((a, b) => b.d.localeCompare(a.d)).filter((s) => (k === 'all' || s.k === k) && (!q || (s.t + ' ' + s.o + ' ' + s.d).toLowerCase().includes(q.toLowerCase()))), [k, q]);
  return (
    <>
      <div className="filters">
        <input type="search" placeholder={u.search} aria-label={u.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="dimtabs" role="group" style={{ margin: 0 }}>
          {['all', 'talk', 'media'].map((x) => <button key={x} aria-pressed={x === k} onClick={() => setK(x)}>{u[x]}</button>)}
        </div>
      </div>
      <p className="mut" aria-live="polite">{countLabel(lang, rows.length)}</p>
      <div className="lib">
        {rows.map((s, i) => (
          <article key={i}>
            <div className="yr" style={{ fontSize: 18 }}>{fmtYM(lang, s.d)}</div>
            <div>
              <h3 lang="en" dir="auto">{s.t}</h3>
              <p lang="en" dir="auto">{s.o}</p>
              <span className="tag">{rl[s.r] || s.r}</span><span className="tag">{u[s.k]}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
