import en from '@/content/.generated/en.json';
import fr from '@/content/.generated/fr.json';
import ar from '@/content/.generated/ar.json';
import settings from '@/content/settings.json';

export const LANGS = ['en', 'ar', 'fr'] as const;
export type Lang = (typeof LANGS)[number];
/** Languages switched on in the editing panel (Site settings). English is always on. */
export const LIVE_LANGS: Lang[] = (['en', 'ar', 'fr'] as const).filter(
  (l) => l === 'en' || (l === 'fr' ? (settings as { showFrench?: boolean }).showFrench !== false : (settings as { showArabic?: boolean }).showArabic !== false),
);
export const isLang = (x: string): x is Lang => (LANGS as readonly string[]).includes(x);
export const dir = (l: Lang) => (l === 'ar' ? 'rtl' : 'ltr');
export const SITE = 'https://haniahammoud.com';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Dict = any;
const DICTS: Record<Lang, Dict> = { en, fr, ar };
export const dict = (l: Lang): Dict => DICTS[l];

const pick = (o: Dict, p: string) => p.split('.').reduce((a: Dict, k) => (a == null ? a : a[k]), o);
/** Deep lookup with English fallback, so a missing translation never blanks a page. */
export function t(l: Lang, path: string): Dict {
  const v = pick(DICTS[l], path);
  return v == null ? pick(DICTS.en, path) : v;
}

/** Identity shown in the header, footer and logo panel (approved logo wording). */
export const BRAND = {
  name: (l: Lang) => (l === 'ar' ? 'الدكتورة هانية حمود' : 'Dr. Hania M. Hammoud'),
  tagline: (l: Lang) =>
    l === 'ar' ? 'استشارات في القانون والحوكمة والأخلاقيات، والوساطة والترجمة' : 'Law, Governance & Ethics Consultancy, Mediation & Translation',
};

/** Plural helpers that were functions in the prototype. */
export function countLabel(l: Lang, n: number) {
  if (l === 'fr') return n + (n < 2 ? ' élément' : ' éléments');
  if (l === 'ar') return n + ' ' + (n == 1 ? 'عنصر' : n == 2 ? 'عنصران' : n <= 10 ? 'عناصر' : 'عنصرًا');
  return n + (n == 1 ? ' item' : ' items');
}
export function answeredLabel(l: Lang, a: number, b: number) {
  if (l === 'fr') return `${a} sur ${b} réponses`;
  if (l === 'ar') return `تمت الإجابة عن ${a} من ${b}`;
  return `${a} of ${b} answered`;
}

/**
 * Internal link targets in the content use the prototype's ids
 * (e.g. "family", "svc-consultancy", "insight-four-circles"). This maps them to real URLs.
 */
export function href(l: Lang, id: string, path?: string) {
  let p: string;
  if (!id || id === 'home') p = '';
  else if (id.startsWith('svc-')) p = '/services/' + id.slice(4);
  else if (id.startsWith('insight-')) p = '/insights/' + id.slice(8);
  else p = '/' + id;
  return `/${l}${p}${path ? `?path=${encodeURIComponent(path)}` : ''}`;
}
/** Turn a URL path (without the language) back into a prototype id. */
export function idFromPath(rest: string) {
  const s = rest.replace(/^\/+|\/+$/g, '');
  if (!s) return 'home';
  if (s.startsWith('services/')) return 'svc-' + s.slice(9);
  if (s.startsWith('insights/')) return 'insight-' + s.slice(9);
  return s;
}

export const fmtDate = (l: Lang, d: string) => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString(l === 'ar' ? 'ar-AE' : l, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
};
export const fmtYM = (l: Lang, d: string) => {
  if (!/^\d{4}-\d{2}$/.test(d)) return d;
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(l === 'ar' ? 'ar-AE' : l, { year: 'numeric', month: 'short', timeZone: 'UTC' });
};
/** Strings in cv.json/data.json are either plain or {en,fr,ar}. */
export const S = (l: Lang, x: Dict): string => (x == null ? '' : typeof x === 'string' ? x : x[l] || x.en);
