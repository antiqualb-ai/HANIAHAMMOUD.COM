import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/i18n';
export default function robots(): MetadataRoute.Robots {
  const prod = process.env.VERCEL_ENV === 'production' || !process.env.VERCEL_ENV;
  return prod
    ? { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/studio'] }], sitemap: `${SITE}/sitemap.xml` }
    : { rules: [{ userAgent: '*', disallow: '/' }] };
}
