import data from '@/content/data.json';
import { t, type Dict, type Lang } from './i18n';
import { articles } from './articles';

export type Doc = { text: string; id: string; title: string };

/** The approved public corpus: only content already published on this site. */
export function corpus(l: Lang): Doc[] {
  const out: Doc[] = [];
  const add = (text: string, id: string, title: string) => text && out.push({ text, id, title });
  articles(l).forEach((a) => add([a.title + '.', a.dek, ...a.body.map((b: Dict) => (b.h || '') + ' ' + b.p)].join(' '), a.id, a.title));
  const e = t(l, 'eco');
  Object.values(e.dims as Record<string, Dict>).forEach((d) => add([d.name + '.', d.q, d.d, ...d.issues, ...d.tools].join('. '), 'ecosystem', e.title + ': ' + d.name));
  (e.over as Dict[]).forEach((o) => add(o.t + ' ' + o.d, 'ecosystem', e.title + ': ' + o.t));
  ['about', 'family', 'legal', 'mediation', 'academia', 'speaking', 'initiatives', 'partnerships'].forEach((k) => {
    const p = t(l, 'pages.' + k);
    ((p.blocks ?? []) as Dict[]).forEach((b) => {
      (b.items || []).forEach((i: Dict) => add(i.d || i.t || '', k, p.title + ': ' + i.t));
      if (b.p) add(Array.isArray(b.p) ? b.p.join(' ') : b.p, k, p.title);
    });
  });
  (t(l, 'services').list as Dict[]).forEach((v) => add([v.t + '.', v.d, v.long, ...v.incl].join('. '), v.id, t(l, 'services.title') + ': ' + v.t));
  (data.library as Dict[]).forEach((i) => add((i.t[l] || i.t.en) + ' ' + (i.v[l] || i.v.en), 'research', t(l, 'pages.research.title') + ': ' + (i.t[l] || i.t.en)));
  return out;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0300-\u036f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
const STOP = new Set('the a an of and or to in on for is are what how why does do with my our your la le les des de du et un une est que qui pour dans sur en ما هو هي كيف لماذا في من على الى إلى عن مع و'.split(' '));
export const toks = (s: string) => norm(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !STOP.has(w));
const near = (w: string, x: string) => x === w || (w.length > 4 && x.startsWith(w.slice(0, 5)));

/** Keyword retrieval with a title bonus; returns the best distinct passages. */
export function retrieve(l: Lang, q: string, k = 5) {
  const qt = toks(q);
  const scored = corpus(l).map((c) => {
    const ct = toks(c.text + ' ' + c.title), tt = toks(c.title);
    let s = 0;
    if (qt.length && qt.every((w) => tt.some((x) => near(w, x)))) s += 12;
    qt.forEach((w) => { if (tt.some((x) => near(w, x))) s += 4; });
    qt.forEach((w) => ct.forEach((x) => { if (x === w) s += 2; else if (w.length > 4 && x.startsWith(w.slice(0, 5))) s += 1; }));
    return { ...c, s };
  }).filter((c) => c.s > 1).sort((a, b) => b.s - a.s);
  const seen = new Set<string>();
  const top = scored.filter((c) => !seen.has(c.title) && seen.add(c.title)).slice(0, k);
  return { qt, top };
}
export function bestSentence(text: string, qt: string[]) {
  const sents = text.split(/(?<=[.!?؟])\s+/);
  return sents.map((s) => ({ s, n: toks(s).filter((w) => qt.some((x) => w.startsWith(x.slice(0, 5)))).length })).sort((a, b) => b.n - a.n)[0].s.slice(0, 320);
}
export const isPersonal = (q: string) =>
  /\b(my|our|i|me|mon|ma|mes|notre|je)\b|\b(sue|lawsuit|procès)\b|أخي|أختي|والدي|زوجي|زوجتي|عائلتي|شركتي/i.test(q) && /\?|should|can i|dois|puis|هل|يجب/i.test(q);
/** Remove obvious personal data before anything leaves the server. */
export const redact = (q: string) => q.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]').replace(/\+?\d[\d\s().-]{6,}\d/g, '[number]');
