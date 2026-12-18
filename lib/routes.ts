import { dict, t, type Lang } from './i18n';

export const NAV = ['about', 'svc-consultancy', 'svc-translation', 'services', 'family', 'research', 'speaking', 'blogs', 'contact'];
export const AREAS = ['family', 'legal', 'mediation', 'academia', 'initiatives', 'partnerships'];
export const GENERIC = ['about', 'family', 'legal', 'mediation', 'academia', 'speaking', 'initiatives', 'partnerships', 'privacy', 'accessibility'];
export const SPECIAL = ['blogs', 'booking', 'ecosystem', 'diagnostic', 'research', 'insights', 'contact', 'cv', 'board', 'services'];
export const SLUGS = [...GENERIC, ...SPECIAL];

export const serviceIds = () => (dict('en').services.list as { id: string }[]).map((s) => s.id);
export const articleIds = () => (dict('en').articles as { id: string }[]).map((a) => a.id);

/** Which main-menu item is highlighted for a given page id. */
export function currentNav(id: string) {
  if (id === 'svc-consultancy' || id === 'svc-translation') return id;
  if (['ecosystem', 'diagnostic'].includes(id)) return 'family';
  if (['cv', 'board'].includes(id)) return 'about';
  if (['legal', 'mediation', 'academia', 'initiatives', 'partnerships', 'services'].includes(id) || id.startsWith('svc-')) return 'services';
  if (id.startsWith('insight-') || id === 'insights') return 'blogs';
  return id;
}

/** Page title for <title> and Open Graph. */
export function pageTitle(l: Lang, id: string): string {
  if (id === 'home') return t(l, 'home.h1');
  if (id === 'cv') return t(l, 'ui.cvLink');
  if (id === 'services') return t(l, 'services.title');
  if (id === 'ecosystem') return t(l, 'eco.title');
  if (id === 'diagnostic') return t(l, 'diag.title');
  if (id.startsWith('svc-')) return (t(l, 'services.list') as { id: string; t: string }[]).find((x) => x.id === id)?.t ?? '';
  if (id.startsWith('insight-')) return (t(l, 'articles') as { id: string; title: string }[]).find((a) => a.id === id)?.title ?? '';
  return t(l, `pages.${id}.title`) ?? '';
}
export function pageDescription(l: Lang, id: string): string {
  if (id === 'home') return t(l, 'home.lead');
  if (id === 'services') return t(l, 'services.lead');
  if (id === 'ecosystem') return t(l, 'eco.lead');
  if (id === 'diagnostic') return t(l, 'diag.lead');
  if (id.startsWith('svc-')) return (t(l, 'services.list') as { id: string; d: string }[]).find((x) => x.id === id)?.d ?? '';
  if (id.startsWith('insight-')) return (t(l, 'articles') as { id: string; dek: string }[]).find((a) => a.id === id)?.dek ?? '';
  return t(l, `pages.${id}.lead`) ?? '';
}
