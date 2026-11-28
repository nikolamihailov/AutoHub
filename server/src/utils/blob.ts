import { randomUUID } from 'crypto';
import type Sharp from 'sharp';
import { put, del } from '@vercel/blob';

// sharp is a native module. Load it lazily so a problem with its binaries can
// only break image uploads, never the whole API at startup.
let sharpModule: typeof Sharp | null = null;
export const loadSharp = (): typeof Sharp => {
  if (!sharpModule) sharpModule = require('sharp') as typeof Sharp;
  return sharpModule;
};

export type ImageFolder = 'car-offers' | 'categories' | 'avatars';
export const IMAGE_FOLDERS: ImageFolder[] = ['car-offers', 'categories', 'avatars'];

// Per-folder output size. Car photos are shown full-width in the gallery;
// categories and avatars are only ever shown as small thumbnails.
const SIZES: Record<ImageFolder, { width: number; height: number; fit: 'inside' | 'cover' }> = {
  'car-offers': { width: 1280, height: 960, fit: 'inside' },
  categories: { width: 512, height: 512, fit: 'inside' },
  avatars: { width: 400, height: 400, fit: 'cover' },
};

/** Only URLs that live in a Vercel Blob store are accepted as image values. */
export const BLOB_URL_RE = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/.+\.webp$/i;
export const isBlobUrl = (v: unknown) => typeof v === 'string' && BLOB_URL_RE.test(v);

/** Re-encodes any input image to an optimised WebP. */
export const toWebp = (input: Buffer, folder: ImageFolder) => {
  const { width, height, fit } = SIZES[folder];
  return loadSharp()(input, { failOn: 'error' })
    .rotate() // respect EXIF orientation before metadata is stripped
    .resize({ width, height, fit, withoutEnlargement: true })
    .webp({ quality: 75, effort: 5 })
    .toBuffer();
};

export const uploadImage = async (input: Buffer, folder: ImageFolder) => {
  const webp = await toWebp(input, folder);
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
