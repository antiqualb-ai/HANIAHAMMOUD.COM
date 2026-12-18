import { NextResponse } from 'next/server';
import { sendMail, verifyTurnstile } from '@/lib/mail';
import { isLang, t, type Lang } from '@/lib/i18n';

export const runtime = 'nodejs';
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const clip = (s: unknown, n = 300) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);

/*
 * Inquiry routing. Each pathway can go to its own desk; every desk falls back to CONTACT_TO.
 * Legal-practice inquiries are routed to the law firm only if LEGAL_TO is set.
 */
function recipients(path: string) {
  const map: Record<string, string | undefined> = { legal: process.env.LEGAL_TO, media: process.env.MEDIA_TO, speaking: process.env.SPEAKING_TO };
  const to = (map[path] || process.env.CONTACT_TO || '').split(',').map((s) => s.trim()).filter(Boolean);
  return to;
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: 'bad' }, { status: 400 });
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const lang: Lang = isLang(String(b.lang)) ? (b.lang as Lang) : 'en';
  const paths = t('en', 'pages.contact.paths') as Record<string, { t: string }>;
  const path = paths[b.path] ? String(b.path) : 'advisory';
  const name = clip(b.name, 120), email = clip(b.email, 200), message = String(b.message ?? '').trim().slice(0, 5000);
  if (!name || !EMAIL.test(email) || !message || !b.consent) return NextResponse.json({ error: 'invalid' }, { status: 422 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0];
  if (!(await verifyTurnstile(String(b.token || ''), ip))) return NextResponse.json({ error: 'captcha' }, { status: 403 });

  const to = recipients(path);
  if (!to.length) { console.error('contact: CONTACT_TO is not set'); return NextResponse.json({ error: 'config' }, { status: 500 }); }
  const lines = [
    `Pathway: ${paths[path].t}`, `Name: ${name}`, `Email: ${email}`, `Organisation: ${clip(b.org)}`, `Country: ${clip(b.country)}`,
    `Preferred language: ${clip(b.replyLang, 10)}`, `Site language: ${lang}`,
    ...(path === 'speaking' ? [`Event: ${clip(b.event)}`, `Format: ${clip(b.format)}`, `Audience: ${clip(b.audience)}`] : []),
    '', message, '', `Consent to use these details to answer the inquiry: yes (${new Date().toISOString()})`,
  ];
  const sent = await sendMail({ to, subject: `[haniahammoud.com] ${paths[path].t}: ${name}`, text: lines.join('\n'), replyTo: email });
  if (!sent.ok) return NextResponse.json({ error: 'send' }, { status: 502 });

  // Acknowledgement to the sender, in the site language.
  const ack = {
    en: 'Thank you for your message to Dr. Hania M. Hammoud. It has been received and you will receive a reply by email.',
    fr: 'Merci pour votre message à la Dre Hania M. Hammoud. Il a bien été reçu ; vous recevrez une réponse par courriel.',
    ar: 'شكرًا لرسالتك إلى الدكتورة هانية حمود. لقد تم استلامها وستتلقى ردًا عبر البريد الإلكتروني.',
  }[lang];
  await sendMail({ to: [email], subject: lang === 'ar' ? 'تم استلام رسالتك' : lang === 'fr' ? 'Votre message a été reçu' : 'Your message has been received', text: ack }).catch(() => null);
  return NextResponse.json({ ok: true });
}
