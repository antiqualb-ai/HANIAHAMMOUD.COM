'use client';
import { useState } from 'react';
import { t, type Lang } from '@/lib/i18n';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export default function Newsletter({ lang }: { lang: Lang }) {
  const n = t(lang, 'newsletter'), f = t(lang, 'ui.form');
  const [st, setSt] = useState<'idle' | 'invalid' | 'ok' | 'err'>('idle');
  const okText = { en: 'Thank you. Please check your inbox and confirm your subscription.', fr: 'Merci. Veuillez vérifier votre boîte de réception et confirmer votre abonnement.', ar: 'شكرًا لك. يُرجى التحقق من بريدك الإلكتروني وتأكيد اشتراكك.' }[lang];
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (d.website) return;
    if (!EMAIL.test(d.email || '') || !d.consent) { setSt('invalid'); return; }
    const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }).catch(() => null);
    setSt(r?.ok ? 'ok' : 'err');
  }
  return (
    <div className="split">
      <div><h2>{n.h}</h2><p>{n.p}</p></div>
      <form className="f" onSubmit={submit} noValidate>
        <label>{f.email}<input type="email" name="email" required autoComplete="email" /></label>
        <label>{f.lang}<select name="lang" defaultValue={lang}><option value="en">English</option><option value="ar">العربية</option><option value="fr">Français</option></select></label>
        <input className="hp" tabIndex={-1} aria-hidden="true" name="website" autoComplete="off" />
        <label className="check full"><input type="checkbox" name="consent" required /><span>{f.consent}</span></label>
        <div className="full"><button className="btn">{f.sub}</button></div>
        <div className="full" aria-live="polite">
          {st === 'invalid' ? <div className="note"><p>{f.required}</p></div> : null}
          {st === 'ok' ? <div className="ok">{okText}</div> : null}
          {st === 'err' ? <div className="note"><p>{lang === 'ar' ? 'تعذّر الاشتراك حاليًا. يُرجى المحاولة لاحقًا.' : lang === 'fr' ? 'L’abonnement est indisponible pour le moment. Veuillez réessayer plus tard.' : 'Subscription is not available right now. Please try again later.'}</p></div> : null}
        </div>
      </form>
    </div>
  );
}
