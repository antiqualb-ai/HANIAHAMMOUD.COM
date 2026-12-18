// Runs before every build: merges the files edited in the editing panel (/admin)
// into one dictionary per language (content/.generated/<lang>.json).
import fs from 'node:fs';
const L = ['en', 'fr', 'ar'];
const r = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const ls = (d, l) => fs.readdirSync(d).filter((f) => f.endsWith(`.${l}.json`)).sort();
const en = {};
const out = {};
for (const l of L) {
  const c = { ...r(`content/site/interface.${l}.json`) };
  for (const k of ['home', 'services', 'eco', 'diag', 'vmo', 'survey', 'seo']) { const f = `content/site/${k}.${l}.json`; c[k] = fs.existsSync(f) ? r(f) : r(`content/site/${k}.en.json`); }
  if (c.ui?.langs && c.ui.langs[''] == null) c.ui.langs[''] = '—';
  c.pages = {};
  for (const f of ls('content/pages', l)) c.pages[f.slice(0, -(l.length + 6))] = r(`content/pages/${f}`);
  out[l] = c;
}
// Articles: shared settings (publish switch, theme, date, reading time) live in the English file.
const arts = { en: [], fr: [], ar: [] };
for (const f of ls('content/articles', 'en')) {
  const slug = f.slice(0, -8);
  const base = r(`content/articles/${f}`);
  const { published, th, date, read } = base;
  for (const l of L) {
    const p = `content/articles/${slug}.${l}.json`;
    const loc = fs.existsSync(p) ? r(p) : {};
    const pick = (k) => (loc[k] != null && loc[k] !== '' && !(Array.isArray(loc[k]) && !loc[k].length) ? loc[k] : base[k]);
    arts[l].push({ id: 'insight-' + slug, published: !!published, th, date: String(date).slice(0, 10), read: Number(read) || 5, title: pick('title'), dek: pick('dek'), body: (pick('body') || []).map((b) => (b.h ? { h: b.h, p: b.p } : { p: b.p })) });
  }
}
for (const l of L) out[l].articles = arts[l].sort((a, b) => b.date.localeCompare(a.date));
// Safety net: anything missing in French or Arabic falls back to the English text.
const fill = (x, base) => {
  if (Array.isArray(base) || base == null || typeof base !== 'object') return x == null || x === '' ? base : x;
  if (x == null || typeof x !== 'object' || Array.isArray(x)) return base;
  for (const k of Object.keys(base)) x[k] = fill(x[k], base[k]);
  return x;
};
for (const l of ['fr', 'ar']) { const { articles, ...rest } = out[l]; const { articles: _a, ...base } = out.en; out[l] = { ...fill(rest, base), articles }; }
// Search-engine texts: a page without its own French/Arabic title keeps that page's own title (never the English SEO text).
for (const l of ['fr', 'ar']) {
  const f = `content/site/seo.${l}.json`;
  const own = fs.existsSync(f) ? r(f) : {};
  out[l].seo = { ...own, keywords: own.keywords?.length ? own.keywords : out.en.seo.keywords, pages: own.pages || {} };
}
fs.mkdirSync('content/.generated', { recursive: true });
for (const l of L) fs.writeFileSync(`content/.generated/${l}.json`, JSON.stringify(out[l]));
console.log('content: merged', Object.keys(out.en.pages).length, 'pages and', arts.en.length, 'articles per language');
