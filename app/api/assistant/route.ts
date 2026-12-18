import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';
import { bestSentence, isPersonal, redact, retrieve } from '@/lib/corpus';
import { href, isLang, t, type Lang } from '@/lib/i18n';

export const runtime = 'nodejs';

/* Simple per-instance rate limit (use Vercel KV / Upstash for a shared limit at scale). */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), w = (hits.get(ip) || []).filter((x) => now - x < 60_000);
  w.push(now); hits.set(ip, w);
  return w.length > 8;
}

const SYSTEM = `You are the knowledge assistant on the professional website of Dr. Hania M. Hammoud, LL.D.
Answer ONLY from the numbered passages supplied with each question; they are the site's published content.
Rules:
- If the passages do not answer the question, say so briefly and suggest the Research or Contact page. Do not use outside knowledge.
- Give general information only. Never give legal, financial, tax or investment advice, and never describe Dr. Hammoud as a financial planner or investment adviser.
- Never invent credentials, clients, publications, dates or facts.
- If the visitor describes their own situation, say that this needs a confidential consultation and point to the Contact page.
- Reply in the visitor's language ({LANG}), in at most 120 words, plain prose, no headings. Cite passages inline as [1], [2].`;

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'local';
  if (limited(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 });
  const body = await req.json().catch(() => null);
  const lang: Lang = body?.lang && isLang(String(body.lang)) ? (body.lang as Lang) : 'en';
  const q = String(body?.q || '').trim().slice(0, 500);
  if (!q) return NextResponse.json({ error: 'empty' }, { status: 400 });

  const a = t(lang, 'ui.ai');
  const { qt, top } = retrieve(lang, q, 5);
  const sources = top.slice(0, 3).map((c) => ({ title: c.title, href: href(lang, c.id) }));
  const personal = isPersonal(q);

  // Extractive answer: works with no API key, and is the fallback on any model error.
  const extractive = () => ({
    personal: personal ? a.personal : null,
    answer: top.length ? a.found : a.none,
    quotes: top.slice(0, 3).map((c) => ({ text: bestSentence(c.text, qt), title: c.title, href: href(lang, c.id) })),
    sources, mode: 'extractive',
  });

  if (!process.env.ANTHROPIC_API_KEY || !top.length) return NextResponse.json(extractive());

  try {
    const client = new Anthropic();
    const passages = top.map((c, i) => `[${i + 1}] ${c.title}\n${c.text.slice(0, 2500)}`).join('\n\n');
    const msg = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: SYSTEM.replace('{LANG}', lang === 'ar' ? 'Arabic' : lang === 'fr' ? 'French' : 'English'),
      messages: [{ role: 'user', content: `Passages:\n${passages}\n\nVisitor question: ${redact(q)}` }],
    });
    if (msg.stop_reason === 'refusal') return NextResponse.json(extractive());
    const text = msg.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('').trim();
    if (!text) return NextResponse.json(extractive());
    return NextResponse.json({
      personal: personal ? a.personal : null,
      answer: text,
      quotes: [],
      sources: top.map((c) => ({ title: c.title, href: href(lang, c.id) })),
      mode: 'model',
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.warn('assistant: rate limited');
    else if (err instanceof Anthropic.APIError) console.error('assistant: API error', err.status);
    else console.error('assistant: error', err);
    return NextResponse.json(extractive());
  }
}
