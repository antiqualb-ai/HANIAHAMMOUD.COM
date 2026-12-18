import { NextResponse, type NextRequest } from 'next/server';

/** Step 2: GitHub sends the editor back here; the token is handed to the editing panel window only. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const saved = req.cookies.get('cms-oauth-state')?.value;
  const origin = req.nextUrl.origin;
  let status = 'error';
  let content: Record<string, string> = { error: 'Sign-in failed. Please close this window and try again.' };
  if (code && state && saved && state === saved && process.env.GITHUB_OAUTH_CLIENT_ID && process.env.GITHUB_OAUTH_CLIENT_SECRET) {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: process.env.GITHUB_OAUTH_CLIENT_ID, client_secret: process.env.GITHUB_OAUTH_CLIENT_SECRET, code, redirect_uri: `${origin}/api/cms/callback` }),
    }).then((x) => x.json()).catch(() => null);
    if (r?.access_token) {
      status = 'success';
      content = { token: r.access_token, provider: 'github' };
    }
  }
  const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`);
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title><p style="font-family:sans-serif">Signing in…</p>
<script>
(function(){var o=${JSON.stringify(origin)};
function done(e){if(e.origin!==o)return;window.removeEventListener('message',done);window.opener.postMessage(${msg},o);}
if(!window.opener){document.body.textContent='Please open the editing panel at '+o+'/admin and sign in from there.';return;}
window.addEventListener('message',done,false);window.opener.postMessage('authorizing:github',o);})();
</script>`;
  const res = new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  res.cookies.delete({ name: 'cms-oauth-state', path: '/api/cms' });
  return res;
}
