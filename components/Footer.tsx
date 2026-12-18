import Link from 'next/link';
import { BRAND, href, t, type Lang } from '@/lib/i18n';
import CookieLink from './CookieLink';

export default function Footer({ lang }: { lang: Lang }) {
  const f = t(lang, 'ui.foot');
  const L = (k: string, label?: string) => <Link key={k} href={href(lang, k)}>{label ?? t(lang, 'ui.nav.' + k)}</Link>;
  return (
    <footer className="foot">
      <div className="wrap">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="footlogo" src={`/brand/logo-${lang === 'ar' ? 'ar' : 'en'}-ondark.svg`} alt={BRAND.name(lang)} width={260} height={70} />
          <p>{f.about}</p>
          <a href="mailto:hh@haniahammoud.com">hh@haniahammoud.com</a>
          <a href="https://www.linkedin.com/in/haniahammoud" rel="noopener">LinkedIn</a>
        </div>
        <div>
          <b>{f.explore}</b>
          {['about', 'services', 'family', 'legal', 'mediation', 'academia', 'research'].map((k) => L(k))}
          {L('cv', t(lang, 'ui.cvLink'))}
          {L('board', t(lang, 'ui.boardLink'))}
        </div>
        <div>
          <b>{f.engage}</b>
          {['speaking', 'initiatives', 'partnerships', 'booking', 'blogs', 'insights', 'contact'].map((k) => L(k))}
          {L('ecosystem', t(lang, 'eco.title'))}
          {L('diagnostic', t(lang, 'diag.title'))}
        </div>
        <div>
          <b>{f.legal}</b>
          {L('privacy', f.privacy)}
          <CookieLink label={f.cookies} />
          {L('accessibility', f.access)}
        </div>
        <div className="legal">
          <p>{f.disc}</p>
          <p>© {new Date().getFullYear()} Hania M. Hammoud.</p>
        </div>
      </div>
    </footer>
  );
}
