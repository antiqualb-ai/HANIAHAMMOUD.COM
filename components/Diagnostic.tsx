'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { DIMC } from './Eco';
import { answeredLabel, t, type Dict, type Lang } from '@/lib/i18n';

const SAMPLE: Record<string, number> = { family0: 1, family1: 0, family2: 1, family3: 0, business0: 2, business1: 0, business2: 1, business3: 1, owner0: 1, owner1: 0, owner2: 1, owner3: 0, gov0: 1, gov1: 0, gov2: 1, gov3: 0, indiv0: 1, indiv1: 1, indiv2: 1, indiv3: 0 };

/** Governance self-assessment. Answers stay in this browser only (localStorage), never sent anywhere. */
export default function Diagnostic({ lang }: { lang: Lang }) {
  const g = t(lang, 'diag'), u = t(lang, 'ui.diag');
  const [ans, setAns] = useState<Record<string, number>>(SAMPLE);
  const [sample, setSample] = useState(true);
  const [copied, setCopied] = useState(false);
  const res = useRef<HTMLElement>(null);
  useEffect(() => {
    try { const s = localStorage.getItem('hmh-diag'); if (s) { setAns(JSON.parse(s)); setSample(false); } } catch {}
  }, []);
  const save = (a: Record<string, number>) => { setAns(a); setSample(false); try { localStorage.setItem('hmh-diag', JSON.stringify(a)); } catch {} };

  let tot = 0, n = 0, all = 0;
  const rows = g.groups.map((gr: Dict) => {
    let s = 0, c = 0;
    gr.qs.forEach((_: string, i: number) => { all++; const v = ans[gr.k + i]; if (v != null) { s += +v; c++; } });
    tot += s; n += c;
    return { gr, c, pct: c ? Math.round((s / (c * 3)) * 100) : 0 };
  });
  const pct = n ? Math.round((tot / (n * 3)) * 100) : 0, bi = pct < 40 ? 0 : pct < 70 ? 1 : 2;
  const dimName = (k: string) => t(lang, `eco.dims.${k}.name`);

  return (
    <>
      <div className="note" style={{ marginBottom: 20 }}><p>{g.disc}</p></div>
      {sample ? <p className="mut">{u.sample}</p> : null}
      <div className="diag">
        <form onSubmit={(e) => e.preventDefault()}>
          {g.groups.map((gr: Dict) => (
            <fieldset className="qgroup" key={gr.k} style={{ border: 0, padding: 0, margin: 0 }}>
              <legend><h3><span className="dot" style={{ background: DIMC[gr.k] }} />{dimName(gr.k)}</h3></legend>
              {gr.qs.map((q: string, i: number) => {
                const id = gr.k + i;
                return (
                  <div className="qitem" role="radiogroup" aria-label={q} key={id}>
                    <p>{q}</p>
                    <div className="scale">
                      {g.scale.map((s: string, v: number) => (
                        <label key={v}><input type="radio" name={id} value={v} checked={ans[id] === v} onChange={() => save({ ...(sample ? {} : ans), [id]: v })} /><span>{s}</span></label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </fieldset>
          ))}
          <p style={{ marginTop: 20 }}><button type="button" className="btn ghost" onClick={() => save({})}>{u.reset}</button></p>
        </form>
        <aside className="result card" aria-live="polite" ref={res}>
          <h3>{u.score}</h3>
          <p style={{ fontFamily: 'var(--serif)', fontSize: 52, lineHeight: 1, margin: 0, color: 'var(--acc)' }}>{n ? pct + '%' : '—'}</p>
          <p className="mut">{answeredLabel(lang, n, all)}</p>
          {rows.map((x: Dict) => (
            <div className="bar" key={x.gr.k}><span>{dimName(x.gr.k)}</span><span className="t"><i style={{ width: x.pct + '%', background: DIMC[x.gr.k] }} /></span><span>{x.c ? x.pct + '%' : '—'}</span></div>
          ))}
          {n ? (
            <>
              <h3 style={{ marginTop: 18 }}>{g.bands[bi].t}</h3><p>{g.bands[bi].d}</p>
              {rows.filter((x: Dict) => x.c).map((x: Dict) => <p key={x.gr.k}><b>{dimName(x.gr.k)}.</b> {x.pct < 40 ? x.gr.lo : x.pct < 70 ? x.gr.mid : x.gr.hi}</p>)}
              <p className="mut">{g.next}</p>
              <div className="btns">
                <Link className="btn small" href={`/${lang}/contact?path=advisory`}>{t(lang, 'ui.nav.contact')}</Link>
                <button type="button" className="btn small ghost" onClick={() => { navigator.clipboard?.writeText(res.current?.innerText || '').then(() => setCopied(true)).catch(() => {}); }}>{copied ? u.copied : u.print}</button>
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </>
  );
}
