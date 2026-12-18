import type { Metadata } from 'next';
import { BRAND, LIVE_LANGS, SITE, dict, type Lang } from './i18n';

/** Page id for a path without the language prefix ('' = home, '/services/x' = svc-x). */
function pageId(rest: string): string {
  if (!rest) return 'home';
  if (rest.startsWith('/services/')) return 'svc-' + rest.slice(10);
  return rest.slice(1);
}

/** Title and description set for search engines in the editing panel (Main texts > Search engines). */
function seoFor(l: Lang, rest: string): { t?: string; d?: string } {
  const p = dict(l)?.seo?.pages?.[pageId(rest)];
  return { t: p?.t?.trim() || undefined, d: p?.d?.trim() || undefined };
}

/** Canonical + hreflang alternates for a path (without the language prefix). */
export function meta(l: Lang, rest: string, title: string, description: string, ogType: 'website' | 'article' = 'website'): Metadata {
  const languages: Record<string, string> = {};
  LIVE_LANGS.forEach((x) => (languages[x] = `${SITE}/${x}${rest}`));
  languages['x-default'] = `${SITE}/en${rest}`;
  const seo = ogType === 'article' ? {} : seoFor(l, rest);
  const full = seo.t ?? (title ? `${title} · ${BRAND.name(l)}` : BRAND.name(l));
  const desc = seo.d ?? description;
  return {
    title: full,
    description: desc,
    keywords: dict(l)?.seo?.keywords,
    authors: [{ name: BRAND.name(l), url: `${SITE}/${l}/about` }],
    alternates: { canonical: `${SITE}/${l}${rest}`, languages },
    openGraph: { type: ogType, url: `${SITE}/${l}${rest}`, title: full, description: desc, siteName: BRAND.name(l), locale: l === 'ar' ? 'ar_AE' : l === 'fr' ? 'fr_CA' : 'en_US', images: [{ url: '/brand/hammoud-logo-en-horizontal-dark.png' }] },
    twitter: { card: 'summary_large_image', title: full, description: desc },
  };
}
