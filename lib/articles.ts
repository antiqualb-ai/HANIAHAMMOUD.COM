import published from '@/content/published.json';
import { t, type Dict, type Lang } from './i18n';

/** Drafts are visible only on preview builds; production shows approved articles only. */
export const showDrafts = () => process.env.SHOW_DRAFTS === '1';
export const isPublished = (id: string) => (published.articles as string[]).includes(id);
export function articles(l: Lang): Dict[] {
  const all = t(l, 'articles') as Dict[];
  return showDrafts() ? all : all.filter((a) => isPublished(a.id));
}
/** Vision, mission and objectives appear only once approved (or on preview builds). */
export const vmoApproved = () => (published as { vmo?: boolean }).vmo === true;
export const isDraft = (id: string) => !isPublished(id);
