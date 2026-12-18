'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { t, type Lang } from '@/lib/i18n';

type Msg = { who: 'u' | 'b'; text?: string; personal?: string | null; quotes?: { text: string; title: string; href: string }[]; sources?: { title: string; href: string }[]; none?: boolean };

export default function Assistant({ lang }: { lang: Lang }) {
  const a = t(lang, 'ui.ai');
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null), fab = useRef<HTMLButtonElement>(null), box = useRef<HTMLDivElement>(null);
  const scroll = () => setTimeout(() => box.current && (box.current.scrollTop = box.current.scrollHeight), 30);

  async function ask(q: string) {
    q = q.trim(); if (!q || busy) return;
    setLog((l) => [...l, { who: 'u', text: q }]); setBusy(true); scroll();
    try {
      const r = await fetch('/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, lang }) });
      const d = await r.json();
      if (!r.ok) throw new Error();
      const none = !d.quotes?.length && d.mode === 'extractive';
      setLog((l) => [...l, { who: 'b', text: d.answer, personal: d.personal, quotes: d.quotes, sources: d.mode === 'model' ? d.sources : [], none }]);
    } catch {
      setLog((l) => [...l, { who: 'b', text: a.none, none: true }]);
    } finally { setBusy(false); scroll(); }
  }
  const close = () => { setOpen(false); fab.current?.focus(); };

  return (
    <>
      <button ref={fab} className="ai-fab" aria-controls="ai" aria-expanded={open} onClick={() => { setOpen(!open); setTimeout(() => input.current?.focus(), 50); }}>{a.fab}</button>
      <section className={`ai${open ? ' open' : ''}`} id="ai" aria-label={a.title} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) close(); }}>
        <header><b>{a.title}</b><button aria-label="Close" onClick={close}>×</button></header>
        <div className="log" aria-live="polite" ref={box}>
          <div className="m b">
            <p style={{ margin: '0 0 8px' }}>{a.hello}</p>
            <div className="sugg">{(a.sugg as string[]).map((s) => <button type="button" key={s} onClick={() => ask(s)}>{s}</button>)}</div>
          </div>
          {log.map((m, i) => m.who === 'u' ? <div className="m u" key={i}>{m.text}</div> : (
            <div className="m b" key={i}>
              {m.personal ? <p>{m.personal}</p> : null}
              <p>{m.text}</p>
              {m.quotes?.map((x, j) => <p key={j}>“{x.text}”<Link href={x.href}>{a.src}: {x.title}</Link></p>)}
              {m.sources?.map((x, j) => <Link key={j} href={x.href}>[{j + 1}] {x.title}</Link>)}
              {m.none ? <><Link href={`/${lang}/research`}>{t(lang, 'ui.nav.research')}</Link><Link href={`/${lang}/contact`}>{t(lang, 'ui.nav.contact')}</Link></> : null}
            </div>
          ))}
          {busy ? <div className="m b"><p>…</p></div> : null}
        </div>
        <div className="disc">{a.disc}</div>
        <form onSubmit={(e) => { e.preventDefault(); ask(input.current?.value || ''); if (input.current) input.current.value = ''; }}>
          <input ref={input} autoComplete="off" placeholder={a.ph} aria-label={a.ph} maxLength={500} />
          <button className="btn small" disabled={busy}>{a.send}</button>
        </form>
      </section>
    </>
  );
}
