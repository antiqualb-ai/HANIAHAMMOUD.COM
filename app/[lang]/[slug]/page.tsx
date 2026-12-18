import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Band, GenericPage, PageHead } from '@/components/Blocks';
import { ArticleCards } from '@/components/Articles';
import ContactForm from '@/components/ContactForm';
import Diagnostic from '@/components/Diagnostic';
import Explorer from '@/components/Explorer';
import Library from '@/components/Library';
import Newsletter from '@/components/Newsletter';
import Booking from '@/components/Booking';
import { BLOGS, latestPosts } from '@/lib/blogs';
import { DIMC } from '@/components/Eco';
import cv from '@/content/cv.json';
import data from '@/content/data.json';
import { articles, showDrafts } from '@/lib/articles';
import { LANGS, S, fmtYM, href, t, type Dict, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/meta';
import { AREAS, GENERIC, SLUGS, pageDescription, pageTitle } from '@/lib/routes';

export const dynamicParams = false;
export function generateStaticParams() { return LANGS.flatMap((lang) => SLUGS.map((slug) => ({ lang, slug }))); }
export async function generateMetadata({ params }: PageProps<'/[lang]/[slug]'>) {
  const { lang, slug } = await params as { lang: Lang; slug: string };
  return meta(lang, '/' + slug, pageTitle(lang, slug), pageDescription(lang, slug));
}

type E = { d: string; t: Dict; o: Dict; x?: Dict };
const CvList = ({ lang, arr }: { lang: Lang; arr: E[] }) => (
  <div className="lib">
    {arr.map((e, i) => (
      <article key={i}>
        <div className="yr" style={{ fontSize: 19 }}>{e.d}</div>
        <div>
          <h3 dir={typeof e.t === 'string' ? 'auto' : undefined}>{S(lang, e.t)}</h3>
          <p dir={typeof e.o === 'string' ? 'auto' : undefined}>{S(lang, e.o)}</p>
          {e.x ? <p>{S(lang, e.x)}</p> : null}
        </div>
      </article>
    ))}
  </div>
);
const Explore = ({ lang }: { lang: Lang }) => <>{t(lang, 'ui.explore')} →</>;

export default async function Page({ params }: PageProps<'/[lang]/[slug]'>) {
  const { lang, slug } = await params as { lang: Lang; slug: string };
  if (GENERIC.includes(slug)) return <GenericPage lang={lang} id={slug} />;

  switch (slug) {
    case 'ecosystem': {
      const e = t(lang, 'eco');
      return (
        <>
          <PageHead crumb={t(lang, 'ui.nav.family')} title={e.title} lead={e.lead} />
          <Band><Explorer lang={lang} /></Band>
          <Band bg="alt">
            <h2>{e.overH}</h2>
            <div className="grid">
              {e.over.map((o: Dict) => (
                <div className="card" key={o.t}>
                  <p style={{ marginBottom: 8 }}><span className="dot" style={{ background: DIMC[o.a] }} /> <span className="dot" style={{ background: DIMC[o.b] }} /> <span className="mut">{e.dims[o.a].name} · {e.dims[o.b].name}</span></p>
                  <h3>{o.t}</h3><p>{o.d}</p>
                </div>
              ))}
            </div>
          </Band>
          <Band bg="dark"><div className="sec-h"><h2>{t(lang, 'ui.diagLink')}</h2><Link className="btn" href={href(lang, 'diagnostic')}>{t(lang, 'ui.explore')}</Link></div></Band>
        </>
      );
    }
    case 'diagnostic': {
      const g = t(lang, 'diag');
      return <><PageHead crumb={t(lang, 'ui.nav.family')} title={g.title} lead={g.lead} /><Band><Diagnostic lang={lang} /></Band></>;
    }
    case 'research': {
      const p = t(lang, 'pages.research');
      const arts = articles(lang);
      return (
        <>
          <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
          <Band><Library lang={lang} arts={arts} /></Band>
          {arts.length ? <Band bg="alt"><h2>{t(lang, 'ui.nav.insights')}</h2><ArticleCards lang={lang} n={4} /></Band> : null}
        </>
      );
    }
    case 'insights': {
      const p = t(lang, 'pages.insights');
      const arts = articles(lang);
      const soon = { en: 'The first articles are being prepared and will appear here shortly. Subscribe below to receive them.', fr: 'Les premiers articles sont en préparation et paraîtront ici prochainement. Abonnez-vous ci-dessous pour les recevoir.', ar: 'يجري إعداد المقالات الأولى وستُنشر هنا قريبًا. اشترك أدناه لتصلك.' }[lang];
      return (
        <>
          <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
          <Band>
            {showDrafts() ? <p className="mut">{t(lang, 'ui.draft')}</p> : null}
            {arts.length ? <ArticleCards lang={lang} dates cls="grid two" /> : <p className="lead">{soon}</p>}
          </Band>
          <Band bg="dark"><Newsletter lang={lang} /></Band>
        </>
      );
    }
    case 'contact': {
      const c = t(lang, 'pages.contact');
      return (
        <>
          <PageHead crumb={c.crumb} title={c.title} lead={c.lead} />
          <Band>
            <ContactForm lang={lang} paths={c.paths} />
            <div className="grid" style={{ marginTop: 28 }}>
              <div className="card"><h3>{t(lang, 'pages.booking.title')}</h3><p>{t(lang, 'pages.booking.lead')}</p><Link className="btn small" href={href(lang, 'booking')}>{t(lang, 'ui.nav.booking')}</Link></div>
              <div className="card"><h3>{t(lang, 'ui.contactDirect')}</h3>
                <p>{t(lang, 'ui.email')}: <a href="mailto:hh@haniahammoud.com">hh@haniahammoud.com</a></p>
                <p>{t(lang, 'ui.linkedin')}: <a href="https://www.linkedin.com/in/haniahammoud" rel="noopener">linkedin.com/in/haniahammoud</a></p>
              </div>
              <div className="card"><h3>{t(lang, 'ui.firmContact')}</h3>
                <p dir="ltr" style={{ textAlign: 'start' }}>8th Floor, Sawaya Center, Mar Elias Street, Beirut</p>
                <p><a href="mailto:info@hammoudlawfirm.com">info@hammoudlawfirm.com</a> · <a href="https://hammoudlawfirm.com" rel="noopener">hammoudlawfirm.com</a></p>
              </div>
            </div>
            <p className="mut" style={{ marginTop: 20, fontSize: 14.5 }}>{c.privacy}</p>
          </Band>
        </>
      );
    }
    case 'blogs': {
      const p = t(lang, 'pages.blogs');
      const feeds = await Promise.all(BLOGS.map((b) => latestPosts(b)));
      const fmt = (d: string) => { const x = new Date(d); return isNaN(+x) ? '' : x.toLocaleDateString(lang === 'ar' ? 'ar-AE' : lang, { year: 'numeric', month: 'long', day: 'numeric' }); };
      return (
        <>
          <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
          {BLOGS.map((b, i) => {
            const info = p.blogs[b.id], posts = feeds[i];
            return (
              <Band key={b.id} bg={i % 2 ? 'alt' : ''}>
                <div className="sec-h">
                  <div><h2 lang="en" dir="ltr" style={{ textAlign: 'start' }}>{info.t}</h2>{info.d ? <p className="lead" style={{ margin: 0 }}>{info.d}</p> : null}<p className="mut" dir="ltr" style={{ textAlign: 'start', margin: '6px 0 0' }}>{b.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p></div>
                  <a className="btn" href={b.url} target="_blank" rel="noopener">{p.visit} ↗</a>
                </div>
                {posts ? (
                  <>
                    <h3>{p.latest}</h3>
                    <div className="lib">
                      {posts.map((x) => (
                        <article key={x.link}>
                          <div className="yr" style={{ fontSize: 16 }}>{fmt(x.date)}</div>
                          <div><h3 dir="auto"><a href={x.link} target="_blank" rel="noopener">{x.title} ↗</a></h3></div>
                        </article>
                      ))}
                    </div>
                  </>
                ) : <p className="mut">{p.none}</p>}
              </Band>
            );
          })}
        </>
      );
    }
    case 'booking': {
      const p = t(lang, 'pages.booking');
      return (
        <>
          <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
          <Band>
            <div className="steps">{p.how.map((i: Dict) => <div key={i.t}><span><b>{i.t}</b><p>{i.d}</p></span></div>)}</div>
            <Booking load={p.load} open={p.open} title={p.title} />
            <p className="mut" style={{ fontSize: 14.5, marginTop: 18 }}>{p.privacy}</p>
          </Band>
          <Band bg="dark"><div className="sec-h"><h2>{p.alt}</h2><Link className="btn" href={href(lang, 'contact')}>{p.altBtn}</Link></div></Band>
        </>
      );
    }
    case 'cv': {
      const p = t(lang, 'pages.cv'), sec = t(lang, 'ui.cvSec'), rl = t(lang, 'ui.roles');
      const lib = [...(data.library as Dict[])].sort((a, b) => b.y - a.y).map((i) => ({ d: String(i.y), t: i.t, o: i.v }));
      const talks = (cv.speak as Dict[]).filter((s) => s.k === 'talk').map((s) => ({ d: fmtYM(lang, s.d), t: s.t, o: (rl[s.r] || '') + ' · ' + s.o }));
      const media = (cv.speak as Dict[]).filter((s) => s.k === 'media').map((s) => ({ d: fmtYM(lang, s.d), t: s.t, o: s.o }));
      const parts: [string, React.ReactNode][] = [
        ['academic', <CvList key="a" lang={lang} arr={cv.academic as E[]} />], ['legal', <CvList key="l" lang={lang} arr={cv.legal as E[]} />],
        ['service', <CvList key="s" lang={lang} arr={cv.service as E[]} />], ['training', <CvList key="t" lang={lang} arr={cv.training as E[]} />],
        ['research', <CvList key="r" lang={lang} arr={lib} />], ['education', <CvList key="e" lang={lang} arr={cv.education as E[]} />],
        ['certs', <CvList key="c" lang={lang} arr={cv.certs as E[]} />], ['honours', <CvList key="h" lang={lang} arr={cv.honours as E[]} />],
        ['speak', <CvList key="sp" lang={lang} arr={talks} />], ['media', <CvList key="m" lang={lang} arr={media} />],
        ['mentor', <CvList key="me" lang={lang} arr={cv.mentor as E[]} />], ['languages', <p key="lg">{t(lang, 'cvLangs')}</p>],
      ];
      return (
        <>
          <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
          <Band>
            <div className="sec-h">
              <div className="dimtabs" style={{ margin: 0 }}>{parts.map(([k]) => <a key={k} className="chip" style={{ textDecoration: 'none', padding: '8px 14px' }} href={`#cv-${k}`}>{sec[k]}</a>)}</div>
              <div><a className="btn" id="cvdl" href={`/cv/CV-Hania-Hammoud-${lang.toUpperCase()}.pdf`} download>{t(lang, 'ui.cvDl')}</a></div>
            </div>
          </Band>
          {parts.map(([k, node], i) => <Band key={k} id={`cv-${k}`} bg={i % 2 ? 'alt' : ''}><h2>{sec[k]}</h2>{node}</Band>)}
        </>
      );
    }
    case 'board': {
      const p = t(lang, 'pages.board'), sec = t(lang, 'ui.cvSec');
      return (
        <>
          <PageHead crumb={p.crumb} title={p.title} lead={p.lead} />
          <Band><h2>{sec.service}</h2><CvList lang={lang} arr={cv.service as E[]} /></Band>
          <Band bg="alt"><h2>{sec.mentor}</h2><CvList lang={lang} arr={cv.mentor as E[]} /></Band>
          <Band bg="dark"><Link className="btn" href={href(lang, 'cv')}>{t(lang, 'ui.cvLink')}</Link></Band>
        </>
      );
    }
    case 'services': {
      const s = t(lang, 'services');
      return (
        <>
          <PageHead crumb={s.crumb} title={s.title} lead={s.lead} />
          <Band><div className="grid">{s.list.map((v: Dict) => <Link className="card" key={v.id} href={href(lang, v.id)}><h3>{v.t}</h3><p>{v.d}</p><span className="more"><Explore lang={lang} /></span></Link>)}</div></Band>
          <Band bg="alt"><div className="grid">{AREAS.map((k) => { const p = t(lang, 'pages.' + k); return <Link className="card" key={k} href={href(lang, k)}><h3>{p.title}</h3><p>{p.lead}</p><span className="more"><Explore lang={lang} /></span></Link>; })}</div></Band>
          <Band bg="dark"><div className="sec-h"><h2>{t(lang, 'home.ctaH')}</h2><Link className="btn" href={href(lang, 'contact')}>{t(lang, 'home.ctaB')}</Link></div></Band>
        </>
      );
    }
  }
  notFound();
}
