import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Newsletter sign-up through Buttondown (double opt-in is handled by Buttondown). */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: 'bad' }, { status: 400 });
  if (b.website) return NextResponse.json({ ok: true });
  if (!EMAIL.test(String(b.email || '')) || !b.consent) return NextResponse.json({ error: 'invalid' }, { status: 422 });
  const key = process.env.BUTTONDOWN_API_KEY;
  if (!key) return NextResponse.json({ error: 'not-configured' }, { status: 503 });
  const lang = ['en', 'ar', 'fr'].includes(b.lang) ? b.lang : 'en';
  const r = await fetch('https://api.buttondown.com/v1/subscribers', {
    method: 'POST',
    headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email_address: String(b.email).trim(), tags: [`lang-${lang}`] }),
  });
  if (!r.ok && r.status !== 409) return NextResponse.json({ error: 'upstream' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
