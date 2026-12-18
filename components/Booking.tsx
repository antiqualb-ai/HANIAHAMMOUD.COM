'use client';
import { useEffect, useState } from 'react';

export const YCBM = 'https://haniahammoud.youcanbook.me';
/** YouCanBook.me calendar. Loads only when the visitor asks for it (it sets third-party cookies). */
export default function Booking({ load, open, title }: { load: string; open: string; title: string }) {
  const [show, setShow] = useState(false);
  const [h, setH] = useState(1000);
  useEffect(() => {
    const f = (e: MessageEvent) => { if (e.origin === YCBM && +e.data > 0) setH(+e.data); };
    window.addEventListener('message', f);
    return () => window.removeEventListener('message', f);
  }, []);
  return (
    <>
      <div className="btns" style={{ marginTop: 24 }}>
        {show ? null : <button className="btn" onClick={() => setShow(true)}>{load}</button>}
        <a className="btn ghost" href={`${YCBM}/`} target="_blank" rel="noopener">{open} ↗</a>
      </div>
      {show ? <iframe src={`${YCBM}/?embed=true`} title={title} style={{ width: '100%', height: h, border: 0, background: 'transparent', marginTop: 20 }} /> : null}
    </>
  );
}
