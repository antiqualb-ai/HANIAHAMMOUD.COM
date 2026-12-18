import { NextResponse, type NextRequest } from 'next/server';
import { put } from '@vercel/blob';
import { randomBytes } from 'node:crypto';
import settings from '@/content/settings.json';
import { validate } from '@/lib/survey';

/** Stores one anonymous survey response in the private Blob store. */
export async function POST(req: NextRequest) {
  if (!(settings as { survey?: boolean }).survey) return NextResponse.json({ ok: false, error: 'closed' }, { status: 404 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ ok: false, error: 'config' }, { status: 503 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ ok: false }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const r = validate(String(body.circle || ''), body);
  if (!r) return NextResponse.json({ ok: false }, { status: 400 });
  const at = new Date().toISOString();
  const lang = ['en', 'fr', 'ar'].includes(body.lang) ? body.lang : 'en';
  const name = `responses/${r.circle}/${at.replace(/[:.]/g, '-')}-${randomBytes(4).toString('hex')}.json`;
  await put(name, JSON.stringify({ at, lang, ...r }), { access: 'private', contentType: 'application/json', addRandomSuffix: false });
  return NextResponse.json({ ok: true });
}
