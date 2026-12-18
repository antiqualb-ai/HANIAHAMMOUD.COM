'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Mark from './Mark';
import { BRAND, LIVE_LANGS, idFromPath, type Lang } from '@/lib/i18n';
import { NAV, currentNav } from '@/lib/routes';

type Props = { lang: Lang; labels: Record<string, string>; skip: string; menu: string; home: string; langLabel: string };

export default function Header({ lang, labels, skip, menu, home, langLabel }: Props) {
  const pathname = usePathname() || `/${lang}`;
  const rest = pathname.replace(/^\/(en|ar|fr)/, '');
  const cur = currentNav(idFromPath(rest));
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const hrefFor = (id: string) => (id.startsWith('svc-') ? `/${lang}/services/${id.slice(4)}` : `/${lang}/${id}`);
  return (
    <>
      <a className="skip" href="#main">{skip}</a>
      <header className="top">
        <div className="wrap">
          <Link className="brand" href={`/${lang}`} aria-label={home}>
            <Mark />
            <span>
              <b>{BRAND.name(lang)}</b>
              <small>{BRAND.tagline(lang)}</small>
            </span>
          </Link>
          <button className="menu-btn" aria-expanded={open} aria-controls="nav" aria-label={menu} onClick={() => setOpen(!open)}>☰</button>
          <nav className={`main${open ? ' open' : ''}`} id="nav" aria-label="Main">
            {NAV.map((k) => (
              <Link key={k} href={hrefFor(k)} aria-current={k === cur ? 'page' : undefined}>{labels[k]}</Link>
            ))}
          </nav>
          {LIVE_LANGS.length > 1 ? <div className="langs" role="group" aria-label={langLabel}>
            {([['en', 'EN'], ['ar', 'ع'], ['fr', 'FR']] as const).filter(([l]) => LIVE_LANGS.includes(l)).map(([l, txt]) => (
              <Link key={l} href={`/${l}${rest}`} lang={l} hrefLang={l} aria-current={l === lang ? 'true' : undefined}
                onClick={() => { document.cookie = `hmh-lang=${l};path=/;max-age=31536000;samesite=lax`; }}>{txt}</Link>
            ))}
          </div> : null}
        </div>
      </header>
    </>
  );
}
