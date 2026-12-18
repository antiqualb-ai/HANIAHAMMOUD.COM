'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import data from '@/content/data.json';
import { countLabel, href, t, type Dict, type Lang } from '@/lib/i18n';

type Row = { y: number; type: string; th: string[]; t: Record<string, string>; v: Record<string, string>; href?: string; lang?: string };
/** Research library: CV-sourced items plus published articles, filterable. */
export default function Library({ lang, arts: published }: { lang: Lang; arts: Dict[] }) {
  const u = t(lang, 'ui.lib');
  const [q, setQ] = useState(''), [th, setTh] = useState(''), [ty, setTy] = useState('');
  const items: Row[] = useMemo(() => {
    const arts = published.map((a) => ({ y: +a.date.slice(0, 4), type: 'article', th: [a.th], t: { [lang]: a.title }, v: { [lang]: a.dek }, href: a.id, lang }));
    return [...(data.library as Row[]), ...arts].map((r, i) => ({ r, i })).sort((a, b) => b.r.y - a.r.y || a.i - b.i).map((x) => x.r);
  }, [lang, published]);
  const types = [...new Set((data.library as Row[]).map((i) => i.type)), 'article'];
  const L = (o: Record<string, string>) => o[lang] || o.en;
  const rows = items.filter((i) => (!th || i.th.includes(th)) && (!ty || i.type === ty) && (!q || (L(i.t) + ' ' + L(i.v) + ' ' + i.th.map((x) => t(lang, 'ui.themes.' + x)).join(' ')).toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="filters" role="search">
        <input type="search" placeholder={u.search} aria-label={u.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label={u.allThemes} value={th} onChange={(e) => setTh(e.target.value)}>
          <option value="">{u.allThemes}</option>
          {(data.themes as string[]).map((x) => <option key={x} value={x}>{t(lang, 'ui.themes.' + x)}</option>)}
        </select>
        <select aria-label={u.allTypes} value={ty} onChange={(e) => setTy(e.target.value)}>
          <option value="">{u.allTypes}</option>
          {types.map((x) => <option key={x} value={x}>{t(lang, 'ui.types.' + x)}</option>)}
        </select>
      </div>
      <p className="mut" aria-live="polite">{countLabel(lang, rows.length)}</p>
      <div className="lib">
        {rows.length ? rows.map((i, n) => (
          <div key={n} style={{ display: 'contents' }}>
          {n === 0 || rows[n - 1].y !== i.y ? <h2 className="lib-year">{i.y}</h2> : null}
          <article>
            <div>
              <h3>{i.href ? <Link href={href(lang, i.href)}>{L(i.t)}</Link> : L(i.t)}</h3>
              <p>{L(i.v)}</p>
              <span className="tag">{t(lang, 'ui.types.' + i.type)}</span>
              {i.th.map((x) => <span className="tag" key={x}>{t(lang, 'ui.themes.' + x)}</span>)}
              {i.lang ? <span className="tag">{u.lang}: {t(lang, 'ui.langs.' + i.lang)}</span> : null}
            </div>
          </article>
          </div>
        )) : <p>{u.none}</p>}
      </div>
    </>
  );
}
