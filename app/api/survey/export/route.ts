import { NextResponse, type NextRequest } from 'next/server';
import { get, list } from '@vercel/blob';
import { CIRCLES, label, profileFields, profileLabel, questionsFor } from '@/lib/survey';

const REPO = 'antiqualb-ai/HANIAHAMMOUD.COM';

/** Only people who can edit the website's repository may read the responses. */
async function allowed(req: NextRequest) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return false;
  const r = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
  if (!r.ok) return false;
  const j = await r.json();
  return !!(j.permissions?.push || j.permissions?.admin);
}

type Rec = { at: string; lang: string; circle: string; answers: Record<string, number>; profile: Record<string, number | string>; open: string; contactOk: boolean; email: string };

async function readAll(): Promise<Rec[]> {
  const out: Rec[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: 'responses/', cursor, limit: 1000 });
    const recs = await Promise.all(page.blobs.map(async (b) => {
      const g = await get(b.pathname, { access: 'private' });
      if (!g || g.statusCode !== 200) return null;
      return JSON.parse(await new Response(g.stream).text()) as Rec;
    }));
    out.push(...(recs.filter(Boolean) as Rec[]));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

export async function GET(req: NextRequest) {
  if (!(await allowed(req))) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const recs = await readAll();
  if (req.nextUrl.searchParams.get('format') === 'csv') {
    const qcols = CIRCLES.flatMap((c) => questionsFor(c).map((q) => [c, q.id, `${c}: ${q.q}`] as const));
    const head = ['Date', 'Circle', ...profileFields.map((f) => `Profile: ${f}`), 'Profile: country', ...qcols.map((x) => x[2]), 'Question for an expert', 'Wants to be contacted', 'Email'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = recs.map((r) => [
      r.at, r.circle,
      ...profileFields.map((f) => (r.profile[f] != null ? profileLabel(f, r.profile[f]) : '')), r.profile.country ?? '',
      ...qcols.map(([c, id]) => (r.circle === c && r.answers[id] ? label(c, id, r.answers[id]) : '')),
      r.open, r.contactOk ? 'yes' : '', r.email,
    ].map(esc).join(','));
    return new NextResponse('\ufeff' + [head.map(esc).join(','), ...rows].join('\r\n'), {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="survey-responses.csv"', 'Cache-Control': 'no-store' },
    });
  }
  // Summary for the results page
  const summary = CIRCLES.map((c) => {
    const rs = recs.filter((r) => r.circle === c);
    return {
      circle: c, n: rs.length,
      questions: questionsFor(c).map((q) => {
        const n = q.scale ? 5 : q.options!.length;
        const counts = Array.from({ length: n }, (_, i) => rs.filter((r) => r.answers[q.id] === i + 1).length);
        return { q: q.q, labels: Array.from({ length: n }, (_, i) => label(c, q.id, i + 1)), counts };
      }),
    };
  });
  const notes = recs.filter((r) => r.open || r.contactOk).map((r) => ({ at: r.at, circle: r.circle, open: r.open, email: r.contactOk ? r.email : '' }));
  return NextResponse.json({ total: recs.length, summary, notes }, { headers: { 'Cache-Control': 'no-store' } });
}
