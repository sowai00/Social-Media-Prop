import { put } from '@vercel/blob';
import { parseImageDataUrl } from './validation';

export async function uploadImageToBlob(
  imageBase64: string,
  prefix: string
): Promise<string> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      '尚未設定 BLOB_READ_WRITE_TOKEN，無法上傳圖片。請先在 .env.local 加入 Vercel Blob Token。'
    );
  }

  const { buffer, mimeType, extension } = parseImageDataUrl(imageBase64);
  const filename = `${prefix}-${Date.now()}.${extension}`;

  const blob = await put(filename, buffer, {
    access: 'public',
    contentType: mimeType,
  });

  return blob.url;
}

interface PollContainerOptions {
  baseUrl: string;
  containerId: string;
  accessToken: string;
  maxAttempts?: number;
  intervalMs?: number;
}

/**
 * Meta Graph API and Threads API process media containers asynchronously.
 * Poll until status_code is FINISHED before calling media_publish / threads_publish.
 */
export async function waitForContainerReady({
  baseUrl,
  containerId,
  accessToken,
  maxAttempts = 10,
  intervalMs = 1500,
}: PollContainerOptions): Promise<void> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const statusRes = await fetch(
      `${baseUrl}/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`
    );
    const statusData = await statusRes.json();

    if (statusData.error) {
      throw new Error(`檢查媒體狀態失敗: ${statusData.error.message}`);
    }

    const code = statusData.status_code || statusData.status;
    if (!code || code === 'FINISHED' || code === 'PUBLISHED') {
      return;
    }

    if (code === 'ERROR' || code === 'EXPIRED') {
      throw new Error(`媒體處理失敗 (${code})，請重試。`);
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('媒體處理逾時，請稍後再試。');
}
