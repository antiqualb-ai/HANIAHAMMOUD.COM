import { NextResponse, type NextRequest } from 'next/server';

const LANGS = ['en', 'ar', 'fr'];
/** Sends "/" (and any path without a language) to the visitor's language: saved choice, then browser. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LANGS.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const saved = req.cookies.get('hmh-lang')?.value;
  const al = (req.headers.get('accept-language') || '').toLowerCase();
  const lang = saved && LANGS.includes(saved) ? saved : al.startsWith('ar') ? 'ar' : al.startsWith('fr') ? 'fr' : 'en';
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url, 307);
}
export const config = {
  matcher: ['/((?!api|admin|studio|uploads|_next|brand|cv|favicon|apple-touch-icon|manifest|robots.txt|sitemap.xml|.*\\..*).*)'],
};
