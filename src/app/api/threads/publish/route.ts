import { NextRequest, NextResponse } from 'next/server';
import { uploadImageToBlob, waitForContainerReady } from '@/lib/meta-media';
import { validatePublishBody } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, imageBase64 } = validatePublishBody(body);

    const accessToken = process.env.THREADS_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json(
        { error: '請先在 .env.local 設定 THREADS_ACCESS_TOKEN' },
        { status: 400 }
      );
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: '請先在 .env.local 設定 BLOB_READ_WRITE_TOKEN 才能上傳圖片至 Threads。' },
        { status: 400 }
      );
    }

    const imageUrl = await uploadImageToBlob(imageBase64, 'threads-post');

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
      throw new Error(`建立 Threads 貼文失敗: ${containerData.error.message}`);
    }

    await waitForContainerReady({
      baseUrl: 'https://graph.threads.net/v1.0',
      containerId: containerData.id,
      accessToken,
    });

    const publishRes = await fetch('https://graph.threads.net/v1.0/me/threads_publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerData.id,
        access_token: accessToken,
      }),
    });
    const publishData = await publishRes.json();

    if (publishData.error) {
      throw new Error(`發佈 Threads 貼文失敗: ${publishData.error.message}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Threads 貼文已成功發佈！🎉',
      post_id: publishData.id,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知錯誤';
    console.error('[Threads Error]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
