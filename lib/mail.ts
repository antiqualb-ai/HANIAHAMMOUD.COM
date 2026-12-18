/** Email delivery through Resend's HTTP API. Nothing is sent when RESEND_API_KEY is unset (logs instead). */
export async function sendMail(o: { to: string[]; subject: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || 'Website <website@haniahammoud.com>';
  if (!key) { console.info('[mail:dry-run]', o.subject, '→', o.to.join(', ')); return { ok: true, dryRun: true }; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: o.to, subject: o.subject, text: o.text, reply_to: o.replyTo }),
  });
  return { ok: r.ok, status: r.status };
}

export async function verifyTurnstile(token: string, ip?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // anti-spam not configured yet: rely on honeypot + validation
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) });
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const d = (await r.json().catch(() => ({}))) as { success?: boolean };
  return !!d.success;
}
