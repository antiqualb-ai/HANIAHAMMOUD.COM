import Link from 'next/link';
import type { ReactNode } from 'react';
import Mark from './Mark';
import { EcoSvg } from './Eco';
import Archive from './Archive';
import ContactForm from './ContactForm';
import { BRAND, href, t, type Dict, type Lang } from '@/lib/i18n';
import { showDrafts, vmoApproved } from '@/lib/articles';

type Item = { t: string; d?: string; href?: string; y?: string };

export const Band = ({ bg, children, id }: { bg?: string; children: ReactNode; id?: string }) => (
  <section className={`band ${bg || ''}`} id={id}><div className="wrap">{children}</div></section>
);
export const PageHead = ({ crumb, title, lead }: { crumb: string; title: string; lead?: string }) => (
  <section className="band pagehead"><div className="wrap"><div className="crumb">{crumb}</div><h1>{title}</h1>{lead ? <p className="lead">{lead}</p> : null}</div></section>
);
const H = ({ h }: { h?: string }) => (h ? <h2>{h}</h2> : null);

export const Cards = ({ items }: { items: Item[] }) => (
  <div className="grid">
    {items.map((i, n) => (
      <div className="card" key={n}>
        <h3>{i.t}</h3>
        {i.d ? <p>{i.d}</p> : null}
        {i.href ? <a className="more" href={i.href} rel="noopener">{i.href.replace(/^https?:\/\//, '')} ↗</a> : null}
      </div>
    ))}
  </div>
);
export const LinkCards = ({ lang, items, cls = 'grid' }: { lang: Lang; items: { t: string; d: string; to: string }[]; cls?: string }) => (
  <div className={cls}>
    {items.map((p) => (
      <Link className="card" key={p.to + p.t} href={href(lang, p.to)}>
        <h3>{p.t}</h3><p>{p.d}</p><span className="more">{t(lang, 'ui.explore')} →</span>
      </Link>
    ))}
  </div>
);
export const LogoPanel = ({ lang }: { lang: Lang }) => (
  <div className="portrait" aria-hidden="true">
    <Mark />
    <b>{BRAND.name(lang)}</b>
    <small>{lang === 'ar' ? BRAND.tagline(lang) : <>Law, Governance &amp; Ethics Consultancy<br />Mediation &amp; Translation</>}</small>
  </div>
);

export function Block({ lang, b }: { lang: Lang; b: Dict }) {
  switch (b.type) {
    case 'text':
      return <><H h={b.h} />{b.p.map((x: string, i: number) => <p key={i}>{x}</p>)}</>;
    case 'grid':
      return <><H h={b.h} />{b.intro ? <p className="lead">{b.intro}</p> : null}<Cards items={b.items} /></>;
    case 'q3':
      return <div className="q3">{b.items.map((i: Item, n: number) => <div key={n}><b>{i.t}</b><p>{i.d}</p></div>)}</div>;
    case 'steps':
      return <><H h={b.h} /><div className="steps">{b.items.map((i: Item, n: number) => <div key={n}><span><b>{i.t}</b><p>{i.d}</p></span></div>)}</div></>;
    case 'timeline':
      return <><H h={b.h} /><div className="timeline">{b.items.map((i: Item, n: number) => <div key={n}><span className="y">{i.y}</span><h3>{i.t}</h3><p>{i.d}</p></div>)}</div></>;
    case 'note':
      return <div className="note"><p>{b.p}</p></div>;
    case 'cta':
      return <div className="sec-h"><div><H h={b.h} /><p className="lead" style={{ margin: 0 }}>{b.p}</p></div><Link className="btn" href={href(lang, b.to, b.path)}>{b.btn}</Link></div>;
    case 'vmo': {
      const v = t(lang, 'vmo');
      return (
        <>
          <h2>{v.h}</h2>
          <div className="grid two">
            <div className="card"><h3>{v.vision.h}</h3><p>{v.vision.p}</p></div>
            <div className="card"><h3>{v.mission.h}</h3><p>{v.mission.p}</p></div>
          </div>
          <h3 style={{ marginTop: 28 }}>{v.objH}</h3>
          <div className="grid">{v.obj.map((o: Item, i: number) => <div className="card" key={o.t}><span className="tag">{i + 1}</span><h3 style={{ marginTop: 8 }}>{o.t}</h3><p>{o.d}</p></div>)}</div>
          {vmoApproved() ? null : <div className="note" style={{ marginTop: 22 }}><p>{t(lang, 'ui.vmoDraft')}</p></div>}
        </>
      );
    }
    case 'bio':
      return <div className="split"><LogoPanel lang={lang} /><div><H h={b.h} />{b.p.map((x: string, i: number) => <p key={i}>{x}</p>)}</div></div>;
    case 'eco':
      return <div className="explorer"><EcoSvg lang={lang} /><div><h2>{t(lang, 'eco.title')}</h2><p>{t(lang, 'eco.lead')}</p><Link className="btn" href={href(lang, 'ecosystem')}>{t(lang, 'ui.ecoLink')}</Link></div></div>;
    case 'talks':
      return <><H h={b.h} /><Archive lang={lang} /></>;
    case 'links':
      return <div className="btns">{b.items.map((i: Dict) => <Link key={i.to} className={`btn ${i.ghost ? 'ghost' : ''}`} href={href(lang, i.to)}>{t(lang, i.k)}</Link>)}</div>;
    case 'glossary':
      return <><H h={b.h} /><dl className="gloss">{b.items.map((i: Item, n: number) => <div key={n}><dt>{i.t}</dt><dd>{i.d}</dd></div>)}</dl></>;
    case 'form':
      return <><H h={b.h} /><ContactForm lang={lang} fixedPath={b.path} /></>;
    default:
      return null;
  }
}

export function GenericPage({ lang, id }: { lang: Lang; id: string }) {
  const p = t(lang, 'pages.' + id);
  return (
    <>
      <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
      {(p.blocks ?? []).filter((b: Dict) => b.type !== 'vmo' || vmoApproved() || showDrafts()).map((b: Dict, i: number) => <Band key={i} bg={b.bg}><Block lang={lang} b={b} /></Band>)}
    </>
  );
}
