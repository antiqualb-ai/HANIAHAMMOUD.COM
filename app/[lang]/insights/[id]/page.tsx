import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Band } from '@/components/Blocks';
import Newsletter from '@/components/Newsletter';
import { articles, showDrafts } from '@/lib/articles';
import { BRAND, LANGS, SITE, fmtDate, href, t, type Dict, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/meta';

export const dynamicParams = false;
export function generateStaticParams() {
  const ids = (t('en', 'articles') as Dict[]).map((a) => a.id.slice(8));
  return LANGS.flatMap((lang) => ids.map((id) => ({ lang, id })));
}
export async function generateMetadata({ params }: PageProps<'/[lang]/insights/[id]'>) {
  const { lang, id } = await params as { lang: Lang; id: string };
  const a = articles(lang).find((x) => x.id === 'insight-' + id);
  if (!a) return { robots: { index: false } };
  return meta(lang, '/insights/' + id, a.title, a.dek, 'article');
}

export default async function Article({ params }: PageProps<'/[lang]/insights/[id]'>) {
  const { lang, id } = await params as { lang: Lang; id: string };
  const a = articles(lang).find((x) => x.id === 'insight-' + id);
  if (!a) notFound();
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.dek, datePublished: a.date, inLanguage: lang, author: { '@id': `${SITE}/#person` }, publisher: { '@id': `${SITE}/#person` }, url: `${SITE}/${lang}/insights/${id}` };
  return (
    <>
      <section className="band"><div className="article">
        <p><Link href={href(lang, 'insights')}>← {t(lang, 'ui.back')}</Link></p>
        <span className="tag">{t(lang, 'ui.themes.' + a.th)}</span>
        <h1 style={{ marginTop: 12 }}>{a.title}</h1>
        <p className="lead">{a.dek}</p>
        <p className="meta">{BRAND.name(lang)} · {fmtDate(lang, a.date)} · {a.read} min</p>
        {showDrafts() ? <p className="mut" style={{ fontSize: 14.5 }}>{t(lang, 'ui.draft')}</p> : null}
        {a.body.map((s: Dict, i: number) => <div key={i}>{s.h ? <h2>{s.h}</h2> : null}<p>{s.p}</p></div>)}
        <div className="note" style={{ marginTop: 30 }}><p>{t(lang, 'ui.foot.disc')}</p></div>
      </div></section>
      <Band bg="dark"><Newsletter lang={lang} /></Band>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
