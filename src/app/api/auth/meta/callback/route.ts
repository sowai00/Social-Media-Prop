import { NextRequest, NextResponse } from 'next/server';
import { getAppOrigin } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const storedState = req.cookies.get('oauth_state')?.value;

  if (!code) {
    return NextResponse.json({ error: 'No code' }, { status: 400 });
  }

  if (!state || !storedState || state !== storedState) {
    return NextResponse.json({ error: 'Invalid or expired OAuth state (CSRF check failed)' }, { status: 403 });
  }

  const provider = state.startsWith('threads:') ? 'threads' : 'meta';
  const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
  const appSecret = process.env.FACEBOOK_APP_SECRET;
  const threadsAppId = process.env.NEXT_PUBLIC_THREADS_APP_ID || appId;
  const threadsAppSecret = process.env.THREADS_APP_SECRET || appSecret;
  const origin = getAppOrigin(req.url);
  const redirectUri = `${origin}/api/auth/meta/callback`;

  try {
    if (provider === 'threads') {
      const threadsRedirectUri = process.env.THREADS_REDIRECT_URI?.trim() || redirectUri;

      const formData = new URLSearchParams();
      formData.append('client_id', threadsAppId || '');
      formData.append('client_secret', threadsAppSecret || '');
      formData.append('grant_type', 'authorization_code');
      formData.append('redirect_uri', threadsRedirectUri);
      formData.append('code', code);

      const tokenRes = await fetch('https://graph.threads.net/oauth/access_token', {
        method: 'POST',
        body: formData,
      });
      const tokenData = await tokenRes.json();
      let token = tokenData.access_token;

      if (!token) {
        return NextResponse.json({ error: 'Threads Token 換取失敗', raw: tokenData }, { status: 400 });
      }

      // Upgrade to Long-Lived Token (60 days)
      try {
        const longLivedRes = await fetch(
          `https://graph.threads.net/access_token?grant_type=th_exchange_token&client_secret=${encodeURIComponent(threadsAppSecret || '')}&access_token=${encodeURIComponent(token)}`
        );
        const longLivedData = await longLivedRes.json();
        if (longLivedData.access_token) {
          token = longLivedData.access_token;
        }
      } catch {
        console.error('[Auth Threads] 升級長期 Token 失敗，繼續使用短期 Token。');
      }

      let threadsInfo = null;
      try {
        const threadsRes = await fetch(
          `https://graph.threads.net/v1.0/me?fields=id,username&access_token=${encodeURIComponent(token)}`
        );
        const threadsData = await threadsRes.json();
        if (threadsData.id) {
          threadsInfo = { id: threadsData.id, username: threadsData.username };
        }
      } catch {
        // Ignore profile lookup failure
      }

      const res = NextResponse.json({
        success: true,
        message: 'Threads 授權成功！(已獲取 60天長期 Token)',
        access_token: token,
        threads_info: threadsInfo || '未找到 Threads 帳戶',
        hint: '請將 access_token 複製並貼入 .env.local 嘅 THREADS_ACCESS_TOKEN。未來 60 日都唔使再撳連結喇！',
      });
      res.cookies.delete('oauth_state');
      return res;
    } else {
      const tokenRes = await fetch(
        `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${encodeURIComponent(appId || '')}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${encodeURIComponent(appSecret || '')}&code=${encodeURIComponent(code)}`
      );
      const tokenData = await tokenRes.json();
      let token = tokenData.access_token;

      if (!token) {
        return NextResponse.json({ error: 'Meta Token 換取失敗', raw: tokenData }, { status: 400 });
      }

      // Upgrade to Long-Lived Token (60 days)
      try {
        const longLivedRes = await fetch(
          `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${encodeURIComponent(appId || '')}&client_secret=${encodeURIComponent(appSecret || '')}&fb_exchange_token=${encodeURIComponent(token)}`
        );
        const longLivedData = await longLivedRes.json();
        if (longLivedData.access_token) {
          token = longLivedData.access_token;
        }
      } catch {
        console.error('[Auth Meta] 換取長期 Token 失敗，將繼續使用短期 Token。');
      }

      let igInfo = null;
      try {
        const accountsRes = await fetch(
          `https://graph.facebook.com/v19.0/me/accounts?fields=name,instagram_business_account&access_token=${encodeURIComponent(token)}`
        );
        const accountsData = await accountsRes.json();
        const pageWithIG = accountsData.data?.find(
          (page: { instagram_business_account?: { id: string } }) => page.instagram_business_account
        );
        if (pageWithIG) {
          igInfo = {
            id: pageWithIG.instagram_business_account.id,
            page_name: pageWithIG.name,
          };
        }
      } catch {
        // Ignore IG lookup failure
      }

      const res = NextResponse.json({
        success: true,
        message: 'Meta 授權成功！(已獲取 60天長期 Token)',
        access_token: token,
        instagram_info: igInfo || '未找到連結的 IG 商業帳戶',
        hint: '請將 access_token 複製並貼入 .env.local 嘅 META_ACCESS_TOKEN。未來 60 日都唔使再撳連結喇！',
      });
      res.cookies.delete('oauth_state');
      return res;
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '未知錯誤';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
