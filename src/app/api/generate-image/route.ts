import { NextRequest, NextResponse } from 'next/server';
import { parseImageDataUrl } from '@/lib/validation';

const serverApiKey = (process.env.GOOGLE_AI_STUDIO_API_KEY || '').trim();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, customPrompt, language, personaName } = body as {
      image?: string;
      customPrompt?: string;
      language?: string;
      personaName?: string;
    };

    const userApiKey = (req.headers.get('x-gemini-api-key') || '').trim();
    const apiKey = userApiKey || serverApiKey;

    if (!image || typeof image !== 'string') {
      return NextResponse.json({ error: '請先上傳圖片。' }, { status: 400 });
    }

    const { buffer, mimeType } = parseImageDataUrl(image);
    const imageData = buffer.toString('base64');

    if (!apiKey) {
      return NextResponse.json({
        content: `[離線模式] API Key 未設定。\n\n呢個係測試文案。如果想用 AI 生成，請喺 .env.local 填寫 GOOGLE_AI_STUDIO_API_KEY。 #SocialProp`,
        isFallback: true,
      });
    }

    const configs = [
      { version: 'v1beta', model: 'models/gemini-3.5-flash-lite' },
      { version: 'v1beta', model: 'models/gemini-flash-latest' },
      { version: 'v1beta', model: 'models/gemini-3.8-flash' },
    ];

    let lastError = '';

    for (const config of configs) {
      try {
        const url = `https://generativelanguage.googleapis.com/${config.version}/${config.model}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: `${customPrompt || '為這張相片撰寫社交媒體貼文。'}\n語言：${language || '廣東話'}` },
                  { inline_data: { mime_type: mimeType, data: imageData } },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(12000),
        });

        const textResponse = await response.text();
        let data;
        try {
          data = JSON.parse(textResponse);
        } catch {
          throw new Error(`HTTP ${response.status}: 回傳非 JSON 回應`);
        }

        if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
          return NextResponse.json({
            content: data.candidates[0].content.parts[0].text,
            isFallback: false,
          });
        }
        lastError = `HTTP ${response.status}: ${data.error?.message || '未知錯誤'}`;
      } catch (e: unknown) {
        lastError = e instanceof Error ? e.message : '未知錯誤';
      }
    }

    console.error('[Gemini Error]', lastError);

    const mockCaption = `呢張相真係好靚呀！✨\n\n(注意: Gemini API 呼叫失敗，已切換為後備文案。原因: ${lastError})\n\n#${personaName?.replace(/\s+/g, '') || 'SocialProp'} #測試發文`;

    return NextResponse.json({
      content: mockCaption,
      isFallback: true,
      debugError: lastError,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '未知錯誤';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
