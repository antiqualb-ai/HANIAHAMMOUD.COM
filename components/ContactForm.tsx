'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { t, type Lang } from '@/lib/i18n';
import Turnstile from './Turnstile';

type State = { kind: 'idle' | 'sending' | 'ok' | 'err' | 'invalid'; msg?: string };
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Inquiry form. With `paths`, shows the inquiry-pathway chooser (contact page). */
export default function ContactForm({ lang, fixedPath, paths, initialPath }: { lang: Lang; fixedPath?: string; paths?: Record<string, { t: string; d: string; n: string }>; initialPath?: string }) {
  const f = t(lang, 'ui.form'), c = t(lang, 'pages.contact');
  const [path, setPath] = useState(fixedPath || initialPath || 'advisory');
  const [st, setSt] = useState<State>({ kind: 'idle' });
  const [token, setToken] = useState('');
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('path');
    if (!fixedPath && q && c.paths[q]) setPath(q);
  }, [fixedPath, c.paths]);
  const sp = path === 'speaking';

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, fd = new FormData(form);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    if (data.website) return; // honeypot: silently drop bots
    if (!data.name?.trim() || !EMAIL.test(data.email || '') || !data.message?.trim() || !data.consent) { setSt({ kind: 'invalid' }); return; }
    setSt({ kind: 'sending' });
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, path, lang, token }) });
      if (!r.ok) throw new Error(String(r.status));
      setSt({ kind: 'ok' }); form.reset();
    } catch { setSt({ kind: 'err' }); }
  }
  const errText = { en: 'Sorry, the message could not be sent. Please try again or write to haniahammoud@aus.edu.', fr: 'Désolé, le message n’a pas pu être envoyé. Veuillez réessayer ou écrire à haniahammoud@aus.edu.', ar: 'عذرًا، تعذّر إرسال الرسالة. يُرجى المحاولة مجددًا أو الكتابة إلى haniahammoud@aus.edu.' }[lang];
  const okText = { en: 'Thank you. Your inquiry has been received and you will receive a reply by email.', fr: 'Merci. Votre demande a bien été reçue ; vous recevrez une réponse par courriel.', ar: 'شكرًا لك. تم استلام طلبك وستتلقى ردًا عبر البريد الإلكتروني.' }[lang];

  return (
    <>
      {paths ? (
        <div className="paths" role="group">
          {Object.keys(paths).map((k) => (
            <button type="button" key={k} aria-pressed={k === path} onClick={() => { setPath(k); setSt({ kind: 'idle' }); }}>
              <b>{paths[k].t}</b><span>{paths[k].d}</span>
            </button>
          ))}
        </div>
      ) : null}
      <form className="f" onSubmit={submit} noValidate>
        {c.paths[path] ? <div className="full note"><p>{c.paths[path].n}</p></div> : null}
        <label>{f.name} *<input name="name" required autoComplete="name" /></label>
        <label>{f.email} *<input name="email" type="email" required autoComplete="email" /></label>
        <label>{f.org}<input name="org" autoComplete="organization" /></label>
        <label>{f.country}<input name="country" autoComplete="country-name" /></label>
        {sp ? <><label>{f.event}<input name="event" /></label><label>{f.format}<input name="format" /></label><label className="full">{f.audience}<input name="audience" /></label></> : null}
        <label>{f.lang}<select name="replyLang" defaultValue={lang}><option value="en">English</option><option value="ar">العربية</option><option value="fr">Français</option></select></label>
        <label className="full">{f.msg} *<textarea name="message" required maxLength={5000} /></label>
        <input className="hp" tabIndex={-1} aria-hidden="true" name="website" autoComplete="off" />
        <label className="check full"><input type="checkbox" name="consent" required /><span>{f.consent} <Link href={`/${lang}/privacy`}>{t(lang, 'ui.foot.privacy')}</Link></span></label>
        <div className="full"><Turnstile onToken={setToken} /></div>
        <div className="full"><button className="btn" disabled={st.kind === 'sending'}>{f.send}</button></div>
        <div className="full" aria-live="polite">
          {st.kind === 'invalid' ? <div className="note"><p>{f.required}</p></div> : null}
          {st.kind === 'ok' ? <div className="ok">{okText}</div> : null}
          {st.kind === 'err' ? <div className="note"><p>{errText}</p></div> : null}
        </div>
      </form>
    </>
  );
}
