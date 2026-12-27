import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getAppOrigin } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const provider = searchParams.get('provider') === 'threads' ? 'threads' : 'meta';

  const origin = getAppOrigin(req.url);
  const defaultRedirectUri = `${origin}/api/auth/meta/callback`;
  const nonce = randomUUID();
  const state = `${provider}:${nonce}`;

  let authUrl: string;

  if (provider === 'threads') {
    const appId = process.env.NEXT_PUBLIC_THREADS_APP_ID;
    if (!appId) {
      return NextResponse.json({ error: '請設定 NEXT_PUBLIC_THREADS_APP_ID' }, { status: 400 });
    }
    const redirectUri = process.env.THREADS_REDIRECT_URI?.trim() || defaultRedirectUri;
    const scopes = ['threads_basic', 'threads_content_publish'].join(',');
    authUrl = `https://threads.net/oauth/authorize?client_id=${encodeURIComponent(appId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&response_type=code&state=${encodeURIComponent(state)}`;
  } else {
    const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
    if (!appId) {
      return NextResponse.json({ error: '請設定 NEXT_PUBLIC_FACEBOOK_APP_ID' }, { status: 400 });
    }
    const scopes = [
      'public_profile',
      'email',
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list',
      'pages_read_engagement',
      'pages_manage_posts',
      'business_management',
    ].join(',');
    authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(appId)}&redirect_uri=${encodeURIComponent(defaultRedirectUri)}&scope=${encodeURIComponent(scopes)}&response_type=code&state=${encodeURIComponent(state)}`;
  }

  const res = NextResponse.redirect(authUrl);
  res.cookies.set('oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: origin.startsWith('https://'),
    maxAge: 600,
    path: '/',
  });
  return res;
}
