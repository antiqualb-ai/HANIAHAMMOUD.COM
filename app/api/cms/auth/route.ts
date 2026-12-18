import { NextResponse, type NextRequest } from 'next/server';
import { randomBytes } from 'node:crypto';

/** Step 1 of signing in to the editing panel: send the editor to GitHub. */
export async function GET(req: NextRequest) {
  const id = process.env.GITHUB_OAUTH_CLIENT_ID;
  if (!id) return new NextResponse('The editing panel sign-in is not configured yet (GITHUB_OAUTH_CLIENT_ID).', { status: 503 });
  const state = randomBytes(16).toString('hex');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', id);
  url.searchParams.set('redirect_uri', `${req.nextUrl.origin}/api/cms/callback`);
  url.searchParams.set('scope', 'public_repo,read:user');
  url.searchParams.set('state', state);
  const res = NextResponse.redirect(url);
  res.cookies.set('cms-oauth-state', state, { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/cms', maxAge: 600 });
  return res;
}
