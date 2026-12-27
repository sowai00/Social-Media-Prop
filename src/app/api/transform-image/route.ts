import { NextRequest, NextResponse } from 'next/server';
import { parseImageDataUrl } from '@/lib/validation';

const apiKey = (process.env.GOOGLE_AI_STUDIO_API_KEY || '').trim();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, stylePrompt } = body as {
      image?: string;
      stylePrompt?: string;
    };

    if (!image || typeof image !== 'string') {
      return NextResponse.json({ error: '請先上傳圖片。' }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: '請先在 .env.local 設定 GOOGLE_AI_STUDIO_API_KEY。' },
        { status: 400 }
      );
    }

    const { buffer, mimeType } = parseImageDataUrl(image);
    const imageData = buffer.toString('base64');

    const models = ['models/gemini-2.5-flash-image', 'models/gemini-3.1-flash-image'];
    let lastError = '圖片風格轉換失敗';

    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Restyle and enhance this photo while preserving its core subject and composition. Style direction: ${stylePrompt || 'warm aesthetic photography, balanced lighting'}.`,
                  },
                  { inline_data: { mime_type: mimeType, data: imageData } },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ['IMAGE'],
            },
          }),
          signal: AbortSignal.timeout(30000),
        });

        const data = await res.json();
        const parts = data.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find(
          (p: { inlineData?: { data?: string; mimeType?: string } }) => p.inlineData?.data
        );

        if (res.ok && imgPart?.inlineData?.data) {
          const outMime = imgPart.inlineData.mimeType || 'image/png';
          return NextResponse.json({
            image: `data:${outMime};base64,${imgPart.inlineData.data}`,
          });
        }

        lastError = `HTTP ${res.status}: ${data.error?.message || '模型未回傳圖片'}`;
      } catch (e: unknown) {
        lastError = e instanceof Error ? e.message : '未知錯誤';
      }
    }

    return NextResponse.json({ error: lastError }, { status: 502 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知錯誤';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
