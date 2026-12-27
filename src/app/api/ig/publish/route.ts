import { NextRequest, NextResponse } from 'next/server';
import { uploadImageToBlob, waitForContainerReady } from '@/lib/meta-media';
import { validatePublishBody } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, imageBase64 } = validatePublishBody(body);

    const accessToken = process.env.META_ACCESS_TOKEN;
    const igId = process.env.INSTAGRAM_BUSINESS_ID;

    if (!accessToken || !igId) {
      return NextResponse.json(
        { error: '請先在 .env.local 設定 META_ACCESS_TOKEN 及 INSTAGRAM_BUSINESS_ID' },
        { status: 400 }
      );
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: '請先在 .env.local 設定 BLOB_READ_WRITE_TOKEN 才能上傳圖片至 Instagram。' },
        { status: 400 }
      );
    }

    const imageUrl = await uploadImageToBlob(imageBase64, 'ig-post');

    const containerRes = await fetch(`https://graph.facebook.com/v19.0/${igId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrl,
        caption: text,
        access_token: accessToken,
      }),
    });
    const containerData = await containerRes.json();

    if (containerData.error) {
      throw new Error(`建立 IG 貼文失敗: ${containerData.error.message}`);
    }

    await waitForContainerReady({
      baseUrl: 'https://graph.facebook.com/v19.0',
      containerId: containerData.id,
      accessToken,
    });

    const publishRes = await fetch(`https://graph.facebook.com/v19.0/${igId}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerData.id,
        access_token: accessToken,
      }),
    });
    const publishData = await publishRes.json();

    if (publishData.error) {
      throw new Error(`發佈 IG 貼文失敗: ${publishData.error.message}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Instagram 貼文已成功發佈！🎉',
      post_id: publishData.id,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知錯誤';
    console.error('[IG Error]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
