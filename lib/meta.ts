import type { Metadata } from 'next';
import { BRAND, LIVE_LANGS, SITE, type Lang } from './i18n';

/** Canonical + hreflang alternates for a path (without the language prefix). */
export function meta(l: Lang, rest: string, title: string, description: string, ogType: 'website' | 'article' = 'website'): Metadata {
  const languages: Record<string, string> = {};
  LIVE_LANGS.forEach((x) => (languages[x] = `${SITE}/${x}${rest}`));
  languages['x-default'] = `${SITE}/en${rest}`;
  const full = title ? `${title} · ${BRAND.name(l)}` : BRAND.name(l);
  return {
    title: full,
    description,
    alternates: { canonical: `${SITE}/${l}${rest}`, languages },
    openGraph: { type: ogType, url: `${SITE}/${l}${rest}`, title: full, description, siteName: BRAND.name(l), locale: l === 'ar' ? 'ar_AE' : l === 'fr' ? 'fr_CA' : 'en_US', images: [{ url: '/brand/hammoud-logo-en-horizontal-dark.png' }] },
    twitter: { card: 'summary_large_image', title: full, description },
  };
}
