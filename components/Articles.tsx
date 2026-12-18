import Link from 'next/link';
import { fmtDate, href, t, type Dict, type Lang } from '@/lib/i18n';
import { articles } from '@/lib/articles';

export function ArticleCards({ lang, n, dates, cls = 'grid' }: { lang: Lang; n?: number; dates?: boolean; cls?: string }) {
  const arts = articles(lang).slice(0, n) as Dict[];
  return (
    <div className={cls}>
      {arts.map((a) => (
        <Link className="card" key={a.id} href={href(lang, a.id)}>
          <span className="tag">{t(lang, 'ui.themes.' + a.th)}</span>
          {dates ? <span className="tag">{fmtDate(lang, a.date)}</span> : null}
          <h3 style={{ marginTop: 10 }}>{a.title}</h3><p>{a.dek}</p>
          <span className="more">{t(lang, 'ui.more')} →</span>
        </Link>
      ))}
    </div>
  );
}
