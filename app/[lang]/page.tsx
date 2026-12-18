import Link from 'next/link';
import { Band, Cards, LinkCards } from '@/components/Blocks';
import { EcoSvg } from '@/components/Eco';
import { ArticleCards } from '@/components/Articles';
import { href, t, type Lang } from '@/lib/i18n';
import { articles } from '@/lib/articles';
import { meta } from '@/lib/meta';

export async function generateMetadata({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Lang;
  return meta(lang, '', '', t(lang, 'home.lead'));
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Lang;
  const h = t(lang, 'home');
  return (
    <>
      <section className="hero"><div className="wrap">
        <div>
          <div className="kicker">{h.kicker}</div>
          <h1>{h.h1}</h1>
          <p className="lead">{h.lead}</p>
          <div className="creds">{h.creds.map((c: string) => <span className="chip" key={c}>{c}</span>)}</div>
          <div className="btns"><Link className="btn" href={href(lang, 'ecosystem')}>{h.cta1}</Link><Link className="btn ghost" href={href(lang, 'contact')}>{h.cta2}</Link></div>
        </div>
        <div><EcoSvg lang={lang} /><p className="mut" style={{ textAlign: 'center', fontSize: 14.5, color: '#b9b3a6' }}>{h.ecoCaption}</p></div>
      </div></section>
      <Band><div className="split"><div><h2>{h.whoH}</h2></div><div>{h.whoP.map((p: string, i: number) => { const m = /^\*\*(.+?)\*\*\s*/.exec(p); return <p key={i}>{m ? <><strong>{m[1]}</strong> {p.slice(m[0].length)}</> : p}</p>; })}</div></div></Band>
      <Band bg="alt"><div className="q3">{h.q3.map((i: { t: string; d: string }) => <div key={i.t}><b>{i.t}</b><p>{i.d}</p></div>)}</div></Band>
      <Band>
        <div className="sec-h"><div><h2>{h.pathH}</h2><p className="mut" style={{ margin: 0 }}>{h.pathP}</p></div></div>
        <LinkCards lang={lang} items={h.paths} />
      </Band>
      <Band bg="alt"><div className="sec-h"><div><div className="kicker">{h.trans.k}</div><h2>{h.trans.h}</h2><p className="lead" style={{ margin: 0, maxWidth: 760 }}>{h.trans.p}</p></div><div className="btns" style={{ margin: 0 }}><Link className="btn" href={href(lang, 'svc-translation')}>{h.trans.b1}</Link><Link className="btn ghost" href={href(lang, 'contact', 'translation')}>{h.trans.b2}</Link></div></div></Band>
      <Band bg="dark"><h2>{h.toolsH}</h2><LinkCards lang={lang} items={h.tools} cls="grid two" /></Band>
      {articles(lang).length ? <Band><div className="sec-h"><h2>{h.featH}</h2><Link href={href(lang, 'insights')}>{t(lang, 'ui.nav.insights')} →</Link></div><ArticleCards lang={lang} n={3} /></Band> : null}
      <Band bg="alt"><h2>{h.credH}</h2><Cards items={h.creds2} /></Band>
      <Band bg="dark"><div className="sec-h"><div><h2>{h.ctaH}</h2><p className="lead" style={{ margin: 0 }}>{h.ctaP}</p></div><div className="btns" style={{ margin: 0 }}><Link className="btn" href={href(lang, 'contact')}>{h.ctaB}</Link><Link className="btn ghost" href={href(lang, 'booking')}>{t(lang, 'ui.nav.booking')}</Link></div></div></Band>
    </>
  );
}
