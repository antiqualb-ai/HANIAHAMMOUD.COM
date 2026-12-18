import { NextResponse, type NextRequest } from 'next/server';
import settings from '@/content/settings.json';

const s = settings as { showFrench?: boolean; showArabic?: boolean };
const LANGS = ['en', 'ar', 'fr'];
/** Languages switched on in the editing panel (Site settings > Approvals). English is always on. */
const LIVE = LANGS.filter((l) => l === 'en' || (l === 'fr' ? s.showFrench !== false : s.showArabic !== false));

/** Sends "/" (and any path without a language) to the visitor's language: saved choice, then browser.
 *  A language that is switched off redirects to the same page in English. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split('/')[1];
  if (LANGS.includes(first)) {
    if (LIVE.includes(first)) return;
    const url = req.nextUrl.clone();
    url.pathname = '/en' + pathname.slice(1 + first.length);
    return NextResponse.redirect(url, 307);
  }
  const saved = req.cookies.get('hmh-lang')?.value;
  const al = (req.headers.get('accept-language') || '').toLowerCase();
  const guess = saved && LANGS.includes(saved) ? saved : al.startsWith('ar') ? 'ar' : al.startsWith('fr') ? 'fr' : 'en';
  const lang = LIVE.includes(guess) ? guess : 'en';
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url, 307);
}
export const config = {
  matcher: ['/((?!api|admin|studio|uploads|_next|brand|cv|favicon|apple-touch-icon|manifest|robots.txt|sitemap.xml|.*\\..*).*)'],
};
