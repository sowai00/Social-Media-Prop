import { NextRequest, NextResponse } from 'next/server';
import { uploadImageToBlob, waitForContainerReady } from '@/lib/meta-media';
import { parseImageDataUrl, validatePublishBody } from '@/lib/validation';
import type { PreviewPlatform } from '@/types/social';

interface PlatformResult {
  success: boolean;
  post_id?: string;
  error?: string;
}

async function publishToFB(text: string, imageBase64: string): Promise<PlatformResult> {
  const accessToken = process.env.META_ACCESS_TOKEN;
  const pageId = process.env.FACEBOOK_PAGE_ID;
  if (!accessToken || !pageId) {
    return { success: false, error: '未設定 META_ACCESS_TOKEN 或 FACEBOOK_PAGE_ID' };
  }

  const accountsRes = await fetch(
    `https://graph.facebook.com/v19.0/me/accounts?access_token=${encodeURIComponent(accessToken)}`
  );
  const accountsData = await accountsRes.json();
  const page = accountsData.data?.find(
    (p: { id: string; access_token?: string }) => p.id === pageId
  );
  if (!page?.access_token) {
    return { success: false, error: '無法獲取 Facebook Page Access Token' };
  }

  const { buffer, mimeType, extension } = parseImageDataUrl(imageBase64);
  const formData = new FormData();
  formData.append('message', text);
  formData.append('source', new Blob([new Uint8Array(buffer)], { type: mimeType }), `post.${extension}`);
  formData.append('access_token', page.access_token);

  const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/photos`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (data.id) {
    return { success: true, post_id: data.post_id || data.id };
  }
  return { success: false, error: data.error?.message || 'Facebook 發佈失敗' };
}

async function publishToIG(text: string, imageUrl: string): Promise<PlatformResult> {
  const accessToken = process.env.META_ACCESS_TOKEN;
  const igId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igId) {
    return { success: false, error: '未設定 META_ACCESS_TOKEN 或 INSTAGRAM_BUSINESS_ID' };
  }

  const containerRes = await fetch(`https://graph.facebook.com/v19.0/${igId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_url: imageUrl, caption: text, access_token: accessToken }),
  });
  const containerData = await containerRes.json();
  if (containerData.error) {
    return { success: false, error: containerData.error.message };
  }

  await waitForContainerReady({
    baseUrl: 'https://graph.facebook.com/v19.0',
    containerId: containerData.id,
    accessToken,
  });

  const publishRes = await fetch(`https://graph.facebook.com/v19.0/${igId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: containerData.id, access_token: accessToken }),
  });
  const publishData = await publishRes.json();
  if (publishData.error) {
    return { success: false, error: publishData.error.message };
  }
  return { success: true, post_id: publishData.id };
}

async function publishToThreads(text: string, imageUrl: string): Promise<PlatformResult> {
  const accessToken = process.env.THREADS_ACCESS_TOKEN;
  if (!accessToken) {
    return { success: false, error: '未設定 THREADS_ACCESS_TOKEN' };
  }

  const containerRes = await fetch('https://graph.threads.net/v1.0/me/threads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      media_type: 'IMAGE',
      image_url: imageUrl,
      text,
      access_token: accessToken,
    }),
  });
  const containerData = await containerRes.json();
  if (containerData.error) {
    return { success: false, error: containerData.error.message };
  }

  await waitForContainerReady({
    baseUrl: 'https://graph.threads.net/v1.0',
    containerId: containerData.id,
    accessToken,
  });

  const publishRes = await fetch('https://graph.threads.net/v1.0/me/threads_publish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: containerData.id, access_token: accessToken }),
  });
  const publishData = await publishRes.json();
  if (publishData.error) {
    return { success: false, error: publishData.error.message };
  }
  return { success: true, post_id: publishData.id };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, imageBase64 } = validatePublishBody(body);
    const platforms: PreviewPlatform[] = Array.isArray(body.platforms) && body.platforms.length > 0
      ? body.platforms
      : ['fb', 'ig', 'threads'];

    const needsBlob = platforms.includes('ig') || platforms.includes('threads');
    let sharedImageUrl: string | null = null;
    let blobError: string | null = null;

    if (needsBlob) {
      try {
        sharedImageUrl = await uploadImageToBlob(imageBase64, 'social-prop');
      } catch (err: unknown) {
        blobError = err instanceof Error ? err.message : 'Vercel Blob 上傳失敗';
      }
    }

    const entries = await Promise.all(
      platforms.map(async (platform): Promise<[PreviewPlatform, PlatformResult]> => {
        try {
          if (platform === 'fb') {
            return ['fb', await publishToFB(text, imageBase64)];
          }
          if (!sharedImageUrl) {
            return [platform, { success: false, error: blobError || '缺少公開圖片網址' }];
          }
          if (platform === 'ig') {
            return ['ig', await publishToIG(text, sharedImageUrl)];
          }
          return ['threads', await publishToThreads(text, sharedImageUrl)];
        } catch (err: unknown) {
          return [
            platform,
            { success: false, error: err instanceof Error ? err.message : '發佈失敗' },
          ];
        }
      })
    );

    const results = Object.fromEntries(entries) as Partial<Record<PreviewPlatform, PlatformResult>>;
    const anySuccess = Object.values(results).some((r) => r?.success);

    return NextResponse.json({ success: anySuccess, results }, { status: anySuccess ? 200 : 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知錯誤';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
