import { NextRequest, NextResponse } from 'next/server';
import { parseImageDataUrl, validatePublishBody } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, imageBase64 } = validatePublishBody(body);

    const accessToken = process.env.META_ACCESS_TOKEN;
    const pageId = process.env.FACEBOOK_PAGE_ID;

    if (!accessToken || !pageId) {
      return NextResponse.json(
        { error: '請先在 .env.local 設定 META_ACCESS_TOKEN 及 FACEBOOK_PAGE_ID' },
        { status: 400 }
      );
    }

    // 為了以「專頁身份」發文，必須使用專頁專屬的 Token，而非 User Token
    const accountsRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?access_token=${encodeURIComponent(accessToken)}`
    );
    const accountsData = await accountsRes.json();
    const page = accountsData.data?.find((p: { id: string; access_token?: string }) => p.id === pageId);

    if (!page || !page.access_token) {
      return NextResponse.json(
        { error: '無法獲取 Page Access Token。請確保你有管理該專頁的權限。', details: accountsData },
        { status: 403 }
      );
    }

    const { buffer, mimeType, extension } = parseImageDataUrl(imageBase64);
    const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });

    const formData = new FormData();
    formData.append('message', text);
    formData.append('source', blob, `post.${extension}`);
    formData.append('access_token', page.access_token);

    const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/photos`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();

    if (data.id) {
      return NextResponse.json({
        success: true,
        message: 'Facebook 專頁發佈成功！',
        post_id: data.post_id || data.id,
      });
    }

    return NextResponse.json(
      { error: 'Facebook 發佈失敗', details: data.error },
      { status: 400 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知錯誤';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
