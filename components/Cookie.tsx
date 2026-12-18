'use client';
import { useEffect, useState } from 'react';

type C = { h: string; p: string; yes: string; no: string };
/** Only essential storage by default; analytics loads only after "all". */
export default function Cookie({ c }: { c: C }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem('hmh-consent')) setShow(true); } catch { setShow(true); }
    const open = () => setShow(true);
    window.addEventListener('hmh-cookie-open', open);
    return () => window.removeEventListener('hmh-cookie-open', open);
  }, []);
  if (!show) return null;
  const choose = (v: string) => {
    try { localStorage.setItem('hmh-consent', JSON.stringify(v)); } catch {}
    window.dispatchEvent(new CustomEvent('hmh-consent', { detail: v }));
    setShow(false);
  };
  return (
    <div id="cookie" role="dialog" aria-label={c.h}>
      <b>{c.h}</b>
      <p>{c.p}</p>
      <div className="btns">
        <button className="btn small" onClick={() => choose('all')}>{c.yes}</button>
        <button className="btn small ghost" onClick={() => choose('essential')}>{c.no}</button>
      </div>
    </div>
  );
}
