// One-off: split content/{en,fr,ar}.json into one file per editable section (used by the editing panel).
import fs from 'node:fs';
const L = ['en', 'fr', 'ar'];
const w = (p, o) => { fs.mkdirSync(p.replace(/\/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); };
const pub = JSON.parse(fs.readFileSync('content/published.json', 'utf8'));
for (const l of L) {
  const c = JSON.parse(fs.readFileSync(`content/${l}.json`, 'utf8'));
  w(`content/site/interface.${l}.json`, { ui: c.ui, cookie: c.cookie, newsletter: c.newsletter, cvLangs: c.cvLangs });
  for (const k of ['home', 'services', 'eco', 'diag', 'vmo']) w(`content/site/${k}.${l}.json`, c[k]);
  for (const [id, p] of Object.entries(c.pages)) w(`content/pages/${id}.${l}.json`, p);
  for (const a of c.articles) {
    const { id, th, date, read, ...rest } = a;
    const slug = id.replace(/^insight-/, '');
    w(`content/articles/${slug}.${l}.json`, l === 'en' ? { published: pub.articles.includes(id), th, date, read, ...rest } : rest);
  }
}
w('content/settings.json', { vmo: pub.vmo === true });
