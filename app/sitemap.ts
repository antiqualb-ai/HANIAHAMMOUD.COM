import type { MetadataRoute } from 'next';
import { LIVE_LANGS, SITE } from '@/lib/i18n';
import { SLUGS, serviceIds } from '@/lib/routes';
import { articles } from '@/lib/articles';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', ...SLUGS.map((s) => '/' + s), ...serviceIds().map((id) => '/services/' + id.slice(4)), ...articles('en').map((a) => '/insights/' + String(a.id).slice(8))];
  return paths.map((p) => ({
    url: `${SITE}/en${p}`,
    lastModified: new Date(),
    alternates: { languages: Object.fromEntries(LIVE_LANGS.map((l) => [l, `${SITE}/${l}${p}`])) },
  }));
}
