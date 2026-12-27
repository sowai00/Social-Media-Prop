export interface ParsedDataUrl {
  buffer: Buffer;
  mimeType: string;
  extension: string;
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export function parseImageDataUrl(dataUrl: string): ParsedDataUrl {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('無效的圖片格式，請上傳有效的 Base64 圖片。');
  }

  const mimeType = match[1].toLowerCase();
  const base64Data = match[2];
  const extension = MIME_TO_EXT[mimeType] || 'jpg';
  const buffer = Buffer.from(base64Data, 'base64');

  if (buffer.length === 0) {
    throw new Error('圖片內容為空，請重新選擇圖片。');
  }

  return { buffer, mimeType, extension };
}

export function validatePublishBody(body: unknown): {
  text: string;
  imageBase64: string;
} {
  if (!body || typeof body !== 'object') {
    throw new Error('請求格式無效。');
  }

  const { text, imageBase64 } = body as Record<string, unknown>;

  if (typeof text !== 'string' || text.trim().length === 0) {
    throw new Error('貼文內容 (text) 不能為空。');
  }

  if (typeof imageBase64 !== 'string' || imageBase64.trim().length === 0) {
    throw new Error('請先上傳圖片 (imageBase64)。');
  }

  return { text: text.trim(), imageBase64 };
}

export function getAppOrigin(reqUrl: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return new URL(reqUrl).origin;
}
