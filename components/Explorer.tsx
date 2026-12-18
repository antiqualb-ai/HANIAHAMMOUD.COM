'use client';
import { useEffect, useState } from 'react';
import { DIMC, EcoSvg } from './Eco';
import Survey from './Survey';
import settings from '@/content/settings.json';
import { t, type Lang } from '@/lib/i18n';

const KEYS = ['family', 'business', 'owner', 'gov', 'indiv'];
/** Interactive four-circle model: pick a circle or a tab to read that dimension. */
export default function Explorer({ lang }: { lang: Lang }) {
  const e = t(lang, 'eco');
  const [k, setK] = useState('family');
  const [sv, setSv] = useState(false);
  const surveyOn = (settings as { survey?: boolean }).survey === true;
  useEffect(() => { const d = new URLSearchParams(location.search).get('d'); if (d && KEYS.includes(d)) setK(d); }, []);
  const d = e.dims[k];
  return (
    <div className="explorer">
      <div><EcoSvg lang={lang} sel={k} onPick={setK} /></div>
      <div className="panel" aria-live="polite">
        <div className="dimtabs">
          {KEYS.map((x) => <button key={x} aria-pressed={x === k} onClick={() => setK(x)}><span className="dot" style={{ background: DIMC[x] }} /> {e.dims[x].name}</button>)}
        </div>
        <h3>{d.name}</h3>
        <p className="mut">{e.qH}</p>
        <p style={{ fontFamily: 'var(--serif)', fontSize: 22, lineHeight: 1.3 }}>{d.q}</p>
        <p>{d.d}</p>
        <div className="split" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
          <div><b>{e.issuesH}</b><ul>{d.issues.map((i: string) => <li key={i}>{i}</li>)}</ul></div>
          <div><b>{e.toolsH}</b><ul>{d.tools.map((i: string) => <li key={i}>{i}</li>)}</ul></div>
        </div>
        {surveyOn ? <button className="btn sv-open" style={{ ['--sv' as string]: DIMC[k] }} onClick={() => setSv(true)}><span className="dot" style={{ background: DIMC[k] }} /> {t(lang, 'survey.button')}</button> : null}
      </div>
      {sv ? <Survey lang={lang} circle={k} name={d.name} onClose={() => setSv(false)} /> : null}
    </div>
  );
}
