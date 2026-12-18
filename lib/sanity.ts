import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, sanityEnabled } from '@/sanity/env';
import type { Dict, Lang } from './i18n';

const client = sanityEnabled ? createClient({ projectId, dataset, apiVersion, useCdn: true }) : null;

/** Approved articles from Sanity, shaped like content/*.json articles. Returns null when Sanity is not configured. */
export async function sanityArticles(l: Lang, drafts: boolean): Promise<Dict[] | null> {
  if (!client) return null;
  const rows = await client.fetch<Dict[]>(
    `*[_type=="article" && (status=="approved" || $drafts)] | order(date desc){ "slug": slug.current, title, dek, theme, date, readMinutes, body }`,
    { drafts }, { next: { revalidate: 300 } },
  );
  const L = (o: Dict) => (o ? o[l] || o.en || '' : '');
  return rows.map((r) => ({ id: 'insight-' + r.slug, title: L(r.title), dek: L(r.dek), th: r.theme, date: r.date, read: r.readMinutes || 5, body: (r.body || []).map((s: Dict) => ({ h: L(s.heading), p: L(s.text) })) }));
}
