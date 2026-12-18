import en from '@/content/site/survey.en.json';

export const CIRCLES = ['family', 'business', 'owner', 'gov', 'indiv'] as const;
export type Circle = (typeof CIRCLES)[number];
type Q = { id: string; q: string; options?: string[]; scale?: boolean };

/** Allowed answers per question, from the English survey text (answers are stored as option numbers). */
export function validate(circle: string, body: Record<string, unknown>) {
  if (!(CIRCLES as readonly string[]).includes(circle)) return null;
  const qs = (en.circles as Record<string, Q[]>)[circle];
  const answers: Record<string, number> = {};
  const a = (body.answers ?? {}) as Record<string, unknown>;
  for (const q of qs) {
    const v = Number(a[q.id]);
    const max = q.scale ? 5 : q.options!.length;
    if (Number.isInteger(v) && v >= 1 && v <= max) answers[q.id] = v;
  }
  const profile: Record<string, number | string> = {};
  const p = (body.profile ?? {}) as Record<string, unknown>;
  for (const f of en.profile) {
    const v = Number(p[f.id]);
    if (Number.isInteger(v) && v >= 1 && v <= f.options.length) profile[f.id] = v;
  }
  const clip = (x: unknown, n: number) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');
  const country = clip(p.country, 60);
  if (country) profile.country = country;
  const open = clip(body.open, 1000);
  const contactOk = body.contactOk === true;
  const email = contactOk ? clip(body.email, 120) : '';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (!Object.keys(answers).length) return null;
  return { circle, answers, profile, open, contactOk: contactOk && !!email, email };
}

/** Text labels for an answer, used in the export. */
export function label(circle: string, id: string, v: number): string {
  const q = ((en.circles as Record<string, Q[]>)[circle] ?? []).find((x) => x.id === id);
  if (!q) return String(v);
  return q.scale ? `${v} – ${en.scale[v - 1]}` : q.options![v - 1] ?? String(v);
}
export const profileLabel = (id: string, v: number | string) =>
  typeof v === 'string' ? v : en.profile.find((f) => f.id === id)?.options[v - 1] ?? String(v);
export const questionsFor = (circle: string) => (en.circles as Record<string, Q[]>)[circle] ?? [];
export const profileFields = en.profile.map((f) => f.id);
