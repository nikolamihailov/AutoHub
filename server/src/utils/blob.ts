import { randomUUID } from 'crypto';
import { put, del } from '@vercel/blob';

// Images are resized and converted to WebP in the browser before upload (see the
// client's UploadService). The server stays free of native modules such as sharp,
// because Vercel Services ships only the esbuild bundle, without node_modules.

export type ImageFolder = 'car-offers' | 'categories' | 'avatars';
export const IMAGE_FOLDERS: ImageFolder[] = ['car-offers', 'categories', 'avatars'];

/** Largest accepted (already compressed) image. */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Only URLs that live in a Vercel Blob store are accepted as image values. */
export const BLOB_URL_RE = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/.+\.webp$/i;
export const isBlobUrl = (v: unknown) => typeof v === 'string' && BLOB_URL_RE.test(v);

/** WebP files start with "RIFF" <size> "WEBP". */
export const isWebp = (buf: Buffer) =>
  buf.length > 12 &&
  buf.toString('ascii', 0, 4) === 'RIFF' &&
  buf.toString('ascii', 8, 12) === 'WEBP';

export const uploadWebp = async (webp: Buffer, folder: ImageFolder) => {
  const blob = await put(`${folder}/${randomUUID()}.webp`, webp, {
    access: 'public',
    contentType: 'image/webp',
    cacheControlMaxAge: 60 * 60 * 24 * 365, // names are unique, so cache forever
  });
  return blob.url;
};

/** Best-effort removal; a failed cleanup must never fail the user's request. */
export const deleteImages = async (urls: Array<string | undefined | null>) => {
  const targets = urls.filter(isBlobUrl) as string[];
  if (!targets.length) return;
  try {
    await del(targets);
  } catch (error) {
    console.error('Blob cleanup failed', error);
  }
};
