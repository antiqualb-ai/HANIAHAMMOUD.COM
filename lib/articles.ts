import settings from '@/content/settings.json';
import { t, type Dict, type Lang } from './i18n';

/** Drafts are visible only on preview builds; production shows articles switched to "Published" in the editing panel. */
export const showDrafts = () => process.env.SHOW_DRAFTS === '1';
const all = (l: Lang) => t(l, 'articles') as Dict[];
export const isPublished = (id: string) => all('en').some((a) => a.id === id && a.published);
export function articles(l: Lang): Dict[] {
  return showDrafts() ? all(l) : all(l).filter((a) => isPublished(a.id));
}
/** Vision, mission and objectives appear only once approved (switch in the editing panel, "Site settings"). */
export const vmoApproved = () => (settings as { vmo?: boolean }).vmo === true;
export const isDraft = (id: string) => !isPublished(id);
