'use client';
import { useEffect, useRef, useState } from 'react';
import { DIMC } from './Eco';
import { href, t, type Lang } from '@/lib/i18n';

type Q = { id: string; q: string; options?: string[]; scale?: boolean };
type P = { id: string; q: string; options: string[] };

/** A short, anonymous survey on one circle: consent, optional profile, one question at a time, then an invitation to talk. */
export default function Survey({ lang, circle, name, onClose }: { lang: Lang; circle: string; name: string; onClose: () => void }) {
  const s = t(lang, 'survey');
  const qs: Q[] = s.circles[circle];
  const total = qs.length;
  // steps: 0 consent, 1 profile, 2..total+1 questions, total+2 final, total+3 done
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [profile, setProfile] = useState<Record<string, number | string>>({});
  const [open, setOpen] = useState('');
  const [email, setEmail] = useState('');
  const [contactOk, setContactOk] = useState(false);
  const [hp, setHp] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
  const box = useRef<HTMLDivElement>(null);
  const color = DIMC[circle];

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [onClose]);
  useEffect(() => { box.current?.querySelector<HTMLElement>('h2, button, input')?.focus(); }, [step]);

  const qi = step - 2;
  const done = Math.max(0, Math.min(total, Object.keys(answers).length));
  const ring = 2 * Math.PI * 34;

  async function submit() {
    setState('sending');
    const r = await fetch('/api/survey', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ circle, lang, answers, profile, open, email, contactOk, website: hp }) }).catch(() => null);
    if (r?.ok) { setState('idle'); setStep(total + 3); } else setState('error');
  }
  const pick = (id: string, v: number) => { setAnswers({ ...answers, [id]: v }); setTimeout(() => setStep((x) => x + 1), 260); };

  return (
    <div className="sv-back" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sv" role="dialog" aria-modal="true" aria-labelledby="sv-h" ref={box} style={{ ['--sv' as string]: color }}>
        <button className="sv-x" onClick={onClose} aria-label={s.close}>×</button>
        <div className="sv-top">
          <svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="6" />
            <circle cx="40" cy="40" r="34" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
              strokeDasharray={ring} strokeDashoffset={ring * (1 - (step > total + 1 ? 1 : done / total))} transform="rotate(-90 40 40)" style={{ transition: 'stroke-dashoffset .5s ease' }} />
            <circle cx="40" cy="40" r="22" fill={color} className="sv-pulse" />
          </svg>
          <div><div className="sv-k">{s.title.replace('{circle}', name)}</div>
            {step >= 2 && step <= total + 1 ? <div className="mut">{s.step.replace('{n}', String(qi + 1)).replace('{total}', String(total))}</div> : null}</div>
        </div>

        {step === 0 && (<div className="sv-body">
          <h2 id="sv-h" tabIndex={-1}>{name}</h2>
          <p>{s.consent}</p>
          <div className="btns"><button className="btn" onClick={() => setStep(1)}>{s.start}</button></div>
        </div>)}

        {step === 1 && (<div className="sv-body">
          <h2 id="sv-h" tabIndex={-1}>{s.profileH}</h2>
          <div className="sv-prof">
            {(s.profile as P[]).map((f) => (
              <label key={f.id}>{f.q}
                <select value={String(profile[f.id] ?? '')} onChange={(e) => setProfile({ ...profile, [f.id]: e.target.value ? Number(e.target.value) : '' })}>
                  <option value="">—</option>
                  {f.options.map((o, i) => <option key={o} value={i + 1}>{o}</option>)}
                </select>
              </label>))}
            <label>{s.countryQ}<input value={String(profile.country ?? '')} maxLength={60} onChange={(e) => setProfile({ ...profile, country: e.target.value })} /></label>
          </div>
          <div className="btns"><button className="btn" onClick={() => setStep(2)}>{s.next}</button><button className="btn ghost" onClick={() => { setProfile({}); setStep(2); }}>{s.skip}</button></div>
        </div>)}

        {step >= 2 && step <= total + 1 && (() => { const q = qs[qi]; const opts = q.scale ? (s.scale as string[]) : q.options!; return (
          <div className="sv-body sv-q" key={q.id}>
            <h2 id="sv-h" tabIndex={-1}>{q.q}</h2>
            <div className={`sv-opts${q.scale ? ' scale' : ''}`} role="radiogroup" aria-labelledby="sv-h">
              {opts.map((o, i) => (
                <button key={o} role="radio" aria-checked={answers[q.id] === i + 1} className={answers[q.id] === i + 1 ? 'on' : ''} onClick={() => pick(q.id, i + 1)}>
                  {q.scale ? <b>{i + 1}</b> : null}<span>{o}</span>
                </button>))}
            </div>
            <div className="btns"><button className="btn ghost" onClick={() => setStep(step - 1)}>{s.back}</button>
              <button className="btn ghost" onClick={() => setStep(step + 1)}>{answers[q.id] ? s.next : s.skip}</button></div>
          </div>); })()}

        {step === total + 2 && (<div className="sv-body">
          <label className="sv-full">{s.openQ}<textarea rows={3} maxLength={1000} value={open} onChange={(e) => setOpen(e.target.value)} /></label>
          <label className="sv-check"><input type="checkbox" checked={contactOk} onChange={(e) => setContactOk(e.target.checked)} /> {s.contactOk}</label>
          {contactOk ? <label className="sv-full">{s.emailQ}<input type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} /></label> : null}
          <input className="sv-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} name="website" />
          {state === 'error' ? <p role="alert" className="sv-err">{s.error}</p> : null}
          <div className="btns"><button className="btn ghost" onClick={() => setStep(step - 1)}>{s.back}</button>
            <button className="btn" disabled={state === 'sending' || !Object.keys(answers).length} onClick={submit}>{state === 'sending' ? s.sending : s.send}</button></div>
        </div>)}

        {step === total + 3 && (<div className="sv-body sv-done">
          <h2 id="sv-h" tabIndex={-1}>{s.doneH}</h2>
          <p className="lead">{s.doneP}</p>
          <div className="btns"><a className="btn" href={href(lang, 'booking')}>{s.book}</a><a className="btn ghost" href={href(lang, 'contact', 'advisory')}>{s.contact}</a></div>
        </div>)}
      </div>
    </div>
  );
}
