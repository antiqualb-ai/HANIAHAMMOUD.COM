import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Band, PageHead } from '@/components/Blocks';
import { LANGS, href, t, type Dict, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/meta';
import { serviceIds } from '@/lib/routes';

export const dynamicParams = false;
export function generateStaticParams() { return LANGS.flatMap((lang) => serviceIds().map((id) => ({ lang, svc: id.slice(4) }))); }
export async function generateMetadata({ params }: PageProps<'/[lang]/services/[svc]'>) {
  const { lang, svc } = await params as { lang: Lang; svc: string };
  const v = (t(lang, 'services.list') as Dict[]).find((x) => x.id === 'svc-' + svc);
  return meta(lang, '/services/' + svc, v?.t ?? '', v?.d ?? '');
}

export default async function Service({ params }: PageProps<'/[lang]/services/[svc]'>) {
  const { lang, svc } = await params as { lang: Lang; svc: string };
  const s = t(lang, 'services'), u = t(lang, 'ui');
  const id = 'svc-' + svc, v = (s.list as Dict[]).find((x) => x.id === id);
  if (!v) notFound();
  return (
    <>
      <PageHead crumb={s.title} title={v.t} lead={v.d} />
      <Band>
        <div className="split">
          <div>
            <p className="lead" style={{ color: 'var(--ink)' }}>{v.long}</p>
            <p><b>{u.svcFor}:</b> {v.who}</p>
            <div className="btns">
              <Link className="btn" href={href(lang, 'contact', v.path)}>{u.svcAsk}</Link>
              <Link className="btn ghost" href={href(lang, 'booking')}>{t(lang, 'ui.nav.booking')}</Link>
              {v.link ? <Link className="btn ghost" href={href(lang, v.link)}>{t(lang, 'ui.nav.' + v.link)}</Link> : null}
            </div>
          </div>
          <div><h3>{u.svcIncl}</h3><ul>{v.incl.map((i: string) => <li key={i}>{i}</li>)}</ul></div>
        </div>
      </Band>
      {v.areas?.length ? (
        <Band bg="alt">
          <h2>{v.areasH}</h2>
          {v.areasP ? <p className="mut">{v.areasP}</p> : null}
          {v.areas.map((g: Dict) => (
            <div key={g.h} style={{ marginTop: 28 }}>
              <h3 className="kicker" style={{ marginBottom: 12 }}>{g.h}</h3>
              <div className="grid">{g.items.map((i: Dict) => i.href
                ? <Link className="card" key={i.t} href={href(lang, i.href)}><h3>{i.t}</h3><p>{i.d}</p><span className="more">→</span></Link>
                : <div className="card" key={i.t}><h3>{i.t}</h3><p>{i.d}</p></div>)}</div>
            </div>
          ))}
        </Band>
      ) : null}
      <Band bg={v.areas?.length ? undefined : 'alt'}>
        <h2>{u.svcEx}</h2>
        <div className="timeline">{v.ex.map((e: string) => <div key={e}><p style={{ color: 'var(--ink)' }}>{e}</p></div>)}</div>
        {v.note ? <div className="note" style={{ marginTop: 22 }}><p>{v.note}</p></div> : null}
      </Band>
      <Band>
        <h2>{s.title}</h2>
        <div className="dimtabs">{(s.list as Dict[]).map((x) => <Link key={x.id} className="chip" style={{ textDecoration: 'none', padding: '8px 14px' }} href={href(lang, x.id)} aria-current={x.id === id ? 'page' : undefined}>{x.t}</Link>)}</div>
      </Band>
    </>
  );
}
