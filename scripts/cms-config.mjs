// Generates public/admin/config.yml (the editing panel's form layout) from the content files.
// Run again after adding a new kind of field or page: node scripts/cms-config.mjs
import fs from 'node:fs';
const L = ['en', 'fr', 'ar'];
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const LABEL = {
  t: 'Title', d: 'Description', h: 'Heading', p: 'Paragraph(s)', n: 'Note', k: 'Small label', crumb: 'Breadcrumb (short name)',
  title: 'Page title', lead: 'Introduction', blocks: 'Sections of the page', bg: 'Background colour', items: 'Items', y: 'Year',
  b1: 'Button 1', b2: 'Button 2', btn: 'Button text', href: 'Link to (page id, do not change unless sure)', id: 'Identifier (do not change)',
  path: 'Contact pathway (do not change)', list: 'List', incl: 'What it includes', who: 'For whom', ex: 'Examples / experience', long: 'Longer description', areas: 'Areas (grouped)', areasH: 'Areas heading', areasP: 'Areas introduction',
  h1: 'Main headline', kicker: 'Small line above the headline', creds: 'Credentials (chips)', cta1: 'Button 1', cta2: 'Button 2',
  whoH: 'Who heading', whoP: 'Who paragraphs', pathH: 'Pathways heading', pathP: 'Pathways text', paths: 'Pathways', toolsH: 'Tools heading',
  tools: 'Tools', featH: 'Articles heading', credH: 'Credentials heading', creds2: 'Credentials (cards)', ctaH: 'Closing heading', ctaP: 'Closing text',
  ctaB: 'Closing button', trans: 'Translation band', nav: 'Menu labels', themes: 'Article themes', vision: 'Vision', mission: 'Mission',
  obj: 'Objectives', objH: 'Objectives heading', q: 'Question', qs: 'Questions', note: 'Note', src: 'Source', name: 'Name', email: 'Email',
  keywords: 'Topics you want to be found for', pages: 'Pages', intro: 'How to use this form', 'svc-consultancy': 'Service: Consultancy', 'svc-research': 'Service: Research', 'svc-mediation': 'Service: Mediation', 'svc-lecturing': 'Service: Lecturing', 'svc-training': 'Service: Training', 'svc-courses': 'Service: Course creation', 'svc-translation': 'Service: Legal translation',
};
const human = (k) => LABEL[k] ?? k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
const LONG = new Set(['p', 'd', 'lead', 'long', 'n', 'note', 'whoP', 'pathP', 'ctaP', 'dek', 'msg', 'intro']);
const kind = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

function infer(name, values, ctx = {}) {
  const vs = values.filter((v) => v !== undefined && v !== null);
  const base = { name, label: human(name), required: false, i18n: true };
  const k = kind(vs[0]);
  if (k === 'string') {
    if (name === 'bg') return { ...base, widget: 'select', options: ['alt', 'dark', 'light'] };
    const long = LONG.has(name) || vs.some((s) => s.length > 90);
    return { ...base, widget: long ? 'text' : 'string' };
  }
  if (k === 'number') return { ...base, widget: 'number', value_type: Number.isInteger(vs[0]) ? 'int' : 'float' };
  if (k === 'boolean') return { ...base, widget: 'boolean' };
  if (k === 'object') return { ...base, widget: 'object', collapsed: ctx.collapsed ?? true, fields: objFields(vs) };
  if (k === 'array') {
    const items = vs.flat();
    if (!items.length) return { ...base, widget: 'list', field: { name: 'item', label: 'Item', widget: 'text', i18n: true } };
    const ik = kind(items[0]);
    if (ik === 'string') return { ...base, widget: 'list', field: { name: 'item', label: 'Item', widget: items.some((s) => s.length > 60) ? 'text' : 'string', i18n: true } };
    if (ik === 'object' && name === 'blocks') {
      const byType = {};
      for (const b of items) (byType[b.type] ??= []).push(b);
      return { ...base, widget: 'list', collapsed: true, typeKey: 'type', types: Object.keys(byType).sort().map((t) => ({ name: t, label: TYPE[t] ?? t, widget: 'object', fields: objFields(byType[t], ['type']) })) };
    }
    if (ik === 'object') return { ...base, widget: 'list', collapsed: true, summary: summaryOf(items), fields: objFields(items) };
  }
  return { ...base, widget: 'string' };
}
const TYPE = { bio: 'Biography', vmo: 'Vision, mission & objectives (from Main texts)', q3: 'Three key points', grid: 'Cards grid', timeline: 'Timeline', links: 'Link cards', eco: 'Ecosystem diagram', steps: 'Steps', glossary: 'Glossary', note: 'Note box', cta: 'Call to action', text: 'Text', talks: 'Talks list', form: 'Form' };
function summaryOf(items) {
  for (const k of ['t', 'title', 'h', 'q', 'name', 'y']) if (items.some((i) => typeof i[k] === 'string' || typeof i[k] === 'number')) return `{{fields.${k}}}`;
  return undefined;
}
function objFields(objs, skip = []) {
  const order = [];
  for (const o of objs) for (const k of Object.keys(o)) if (k && !order.includes(k) && !skip.includes(k)) order.push(k);
  return order.map((k) => infer(k, objs.map((o) => o[k]), { collapsed: true }));
}
const forFile = (p) => objFields(L.map((l) => { const f = p.replace('.json', `.${l}.json`); return fs.existsSync(f) ? read(f) : null; }).filter(Boolean), [])
  .map((f) => ({ ...f, collapsed: false }));
// Pages: one form per page, but blocks share one layout across all pages.
const pageIds = fs.readdirSync('content/pages').filter((f) => f.endsWith('.en.json')).map((f) => f.slice(0, -8));
const allPages = pageIds.flatMap((id) => L.map((l) => read(`content/pages/${id}.${l}.json`)));
const blocksField = infer('blocks', allPages.map((p) => p.blocks).filter(Boolean));
const pageFields = (id) => forFile(`content/pages/${id}.json`).map((f) => (f.name === 'blocks' ? blocksField : f));
const PAGE_LABEL = { board: 'Board & public service', insights: 'Insights (list of articles)', privacy: 'Privacy notice', accessibility: 'Accessibility statement', partnerships: 'Strategic partnerships', booking: 'Book a meeting', cv: 'Curriculum vitae' };
const enTitle = (id) => PAGE_LABEL[id] ?? read(`content/pages/${id}.en.json`).crumb ?? id;
const themes = read('content/site/interface.en.json').ui.themes;

const SITE = [
  ['home', 'Home page'], ['services', 'Services (all service pages)'], ['vmo', 'Vision, mission & objectives'],
  ['interface', 'Menu, footer, buttons & small texts'], ['eco', 'Ecosystem tool'], ['diag', 'Self-assessment tool'], ['survey', 'Circle survey'], ['seo', 'Search engines (Google titles & descriptions)'],
];
const config = {
  site_url: 'https://haniahammoud.com',
  display_url: 'https://haniahammoud.com',
  logo_url: '/favicon.svg',
  backend: { name: 'github', repo: 'antiqualb-ai/HANIAHAMMOUD.COM', branch: 'main', base_url: 'https://haniahammoud.com', auth_endpoint: 'api/cms/auth', commit_messages: { create: 'Website edit: create {{collection}} "{{slug}}"', update: 'Website edit: update {{collection}} "{{slug}}"', delete: 'Website edit: delete {{collection}} "{{slug}}"', uploadMedia: 'Website edit: upload "{{path}}"', deleteMedia: 'Website edit: delete "{{path}}"' } },
  output: { omit_empty_optional_fields: false, json: { indent_style: 'space', indent_size: 2 } },
  media_folder: 'public/uploads',
  public_folder: '/uploads',
  i18n: { structure: 'multiple_files', locales: L, default_locale: 'en' },
  collections: [
    {
      name: 'articles', label: 'Articles', label_singular: 'Article', folder: 'content/articles', extension: 'json', format: 'json', create: true, delete: true,
      i18n: true, identifier_field: 'title', slug: '{{slug}}', summary: '{{title}} ({{date}})', sortable_fields: ['date', 'title'],
      preview_path: 'en/insights/insight-{{slug}}',
      description: 'Write in English first, then switch to Français / العربية at the top to add translations. Switch "Published" on when ready; the site updates about 2 minutes after you save.',
      fields: [
        { name: 'published', label: 'Published on the website', widget: 'boolean', default: false, required: false, i18n: false, hint: 'Off = draft (not visible). On = visible on the website.' },
        { name: 'title', label: 'Title', widget: 'string', i18n: true, required: ['en'], hint: 'English is required; French and Arabic are optional (English is shown if left empty).' },
        { name: 'dek', label: 'Summary (one or two sentences)', widget: 'text', i18n: true, required: false },
        { name: 'date', label: 'Date', widget: 'datetime', format: 'YYYY-MM-DD', date_format: 'YYYY-MM-DD', time_format: false, default: '{{now}}', i18n: false },
        { name: 'read', label: 'Reading time (minutes)', widget: 'number', value_type: 'int', default: 5, min: 1, i18n: false, required: false },
        { name: 'th', label: 'Theme', widget: 'select', options: Object.entries(themes).map(([value, label]) => ({ value, label })), default: 'gov', i18n: false },
        { name: 'body', label: 'Text of the article', widget: 'list', i18n: true, required: false, summary: '{{fields.h}} {{fields.p}}', hint: 'One item per paragraph. Add a heading to an item only when a new section starts.', fields: [
          { name: 'h', label: 'Section heading (optional)', widget: 'string', required: false, i18n: true },
          { name: 'p', label: 'Paragraph', widget: 'text', i18n: true, required: false },
        ] },
      ],
    },
    {
      name: 'main', label: 'Main texts', i18n: true, editor: { preview: false },
      description: 'Home page, services, menu labels and other shared texts.',
      files: SITE.map(([k, label]) => ({ name: k, label, file: `content/site/${k}.{{locale}}.json`, format: 'json', i18n: true, fields: forFile(`content/site/${k}.json`) })),
    },
    {
      name: 'pages', label: 'Pages', i18n: true, editor: { preview: false },
      description: 'The other pages of the website, one form per page.',
      files: pageIds.map((id) => ({ name: id, label: enTitle(id), file: `content/pages/${id}.{{locale}}.json`, format: 'json', i18n: true, preview_path: `en/${id}`, fields: pageFields(id) })),
    },
    {
      name: 'settings', label: 'Site settings', editor: { preview: false },
      files: [{ name: 'settings', label: 'Approvals and languages', file: 'content/settings.json', format: 'json', fields: [
        { name: 'vmo', label: 'Show Vision, Mission & Objectives on the About page', widget: 'boolean', default: false, hint: 'Switch on once you have approved the text (Main texts > Vision, mission & objectives).' },
        { name: 'showFrench', label: 'Show the French version of the website', widget: 'boolean', default: true, hint: 'Off = the FR button disappears and French pages open in English.' },
        { name: 'survey', label: 'Show the circle survey on the ecosystem page', widget: 'boolean', default: false, hint: 'Visitors click a circle, then answer 4 short questions. Results: haniahammoud.com/admin/survey' },
        { name: 'googleVerification', label: 'Google Search Console verification code', widget: 'string', required: false, hint: 'Only the code inside content="..." of the HTML tag Google gives you.' },
        { name: 'bingVerification', label: 'Bing Webmaster verification code', widget: 'string', required: false },
        { name: 'showArabic', label: 'Show the Arabic version of the website', widget: 'boolean', default: true, hint: 'Off = the ع button disappears and Arabic pages open in English.' },
      ] }],
    },
  ],
};
fs.writeFileSync('public/admin/config.yml', '# Generated by scripts/cms-config.mjs (JSON is valid YAML)\n' + JSON.stringify(config, null, 1) + '\n');
console.log('config.yml written:', pageIds.length, 'pages,', SITE.length, 'main texts');
