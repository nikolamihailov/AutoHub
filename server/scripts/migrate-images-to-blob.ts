/**
 * One-off migration: move every image in the DB to Vercel Blob as optimised WebP.
 *
 *   - base64 data URLs (categories, avatars) -> decoded, re-encoded, uploaded
 *   - external URLs that still work          -> downloaded, re-encoded, uploaded
 *   - external URLs that are broken          -> replaced from a reviewed manifest, uploaded
 *   - values that already are Blob URLs      -> skipped (script is re-runnable)
 *
 * Usage (from /server, with MONGO_DB_URL_SEC, DB_NAME and BLOB_READ_WRITE_TOKEN in .env):
 *   npx ts-node scripts/migrate-images-to-blob.ts --replacements <dir>            # dry run
 *   npx ts-node scripts/migrate-images-to-blob.ts --replacements <dir> --apply    # write
 *
 * <dir> must contain replacements.json: [{ id, field, file, source, license, artist }]
 * where `file` is relative to <dir>. A backup of every original value is written to
 * scripts/backups/ before anything is changed.
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import sharp from 'sharp'; // devDependency: this script runs locally, not on Vercel
import { ImageFolder, isBlobUrl, uploadWebp } from '../src/utils/blob';

const SIZES: Record<ImageFolder, { width: number; height: number; fit: 'inside' | 'cover' }> = {
  'car-offers': { width: 1280, height: 960, fit: 'inside' },
  categories: { width: 512, height: 512, fit: 'inside' },
  avatars: { width: 400, height: 400, fit: 'cover' },
};
const uploadImage = async (input: Buffer, folder: ImageFolder) => {
  const { width, height, fit } = SIZES[folder];
  const webp = await sharp(input, { failOn: 'error' })
    .rotate()
    .resize({ width, height, fit, withoutEnlargement: true })
    .webp({ quality: 75, effort: 5 })
    .toBuffer();
  return uploadWebp(webp, folder);
};

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const repDirArg = args[args.indexOf('--replacements') + 1];
if (!args.includes('--replacements') || !repDirArg) {
  console.error('Missing --replacements <dir>');
  process.exit(1);
}
const REP_DIR = path.resolve(repDirArg);

type Replacement = { id: string; field: string; file: string };
const replacements = new Map<string, string>(
  (JSON.parse(fs.readFileSync(path.join(REP_DIR, 'replacements.json'), 'utf8')) as Replacement[]).map(
    (r) => [`${r.id}:${r.field}`, path.join(REP_DIR, r.file)]
  )
);

type Outcome = 'skip' | 'base64' | 'download' | 'replace' | 'unresolved';
const stats: Record<Outcome, number> = { skip: 0, base64: 0, download: 0, replace: 0, unresolved: 0 };
const unresolved: string[] = [];

async function fetchImage(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (AutoHub image migration)' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok || !(res.headers.get('content-type') ?? '').startsWith('image/')) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/** Resolves one stored value to a Blob URL (or returns it unchanged when it can't). */
async function migrateValue(
  value: string | undefined,
  key: string,
  folder: ImageFolder
): Promise<string | undefined> {
  if (!value || isBlobUrl(value)) {
    stats.skip++;
    return value;
  }

  let input: Buffer | null = null;
  let kind: Outcome;

  if (value.startsWith('data:')) {
    input = Buffer.from(value.slice(value.indexOf(',') + 1), 'base64');
    kind = 'base64';
  } else if (replacements.has(key)) {
    // Reviewed replacement for a URL that was broken at audit time.
    input = fs.readFileSync(replacements.get(key)!);
    kind = 'replace';
  } else {
    input = await fetchImage(value);
    kind = input ? 'download' : 'unresolved';
  }

  stats[kind]++;
  if (!input) {
    unresolved.push(`${key} -> ${value.slice(0, 120)}`);
    return value;
  }
  if (!APPLY) return `(dry-run ${kind})`;
  return uploadImage(input, folder);
}

async function main() {
  if (APPLY && !process.env.BLOB_READ_WRITE_TOKEN) throw new Error('BLOB_READ_WRITE_TOKEN is not set');
  await mongoose.connect(process.env.MONGO_DB_URL_SEC! + process.env.DB_NAME!);
  const db = mongoose.connection.db!;
  const offers = db.collection('caroffers');
  const categories = db.collection('categories');
  const users = db.collection('users');

  const offerDocs = await offers.find({}, { projection: { mainImage: 1, images: 1 } }).toArray();
  const categoryDocs = await categories.find({}, { projection: { categoryImage: 1 } }).toArray();
  const userDocs = await users.find({}, { projection: { avatar: 1 } }).toArray();

  if (APPLY) {
    const dir = path.join(__dirname, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `images-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(file, JSON.stringify({ caroffers: offerDocs, categories: categoryDocs, users: userDocs }));
    console.log(`Backup of original values written to ${file}`);
  }

  for (const o of offerDocs) {
    const id = String(o._id);
    const mainImage = await migrateValue(o.mainImage, `${id}:mainImage`, 'car-offers');
    const images: (string | undefined)[] = [];
    for (const [i, img] of (o.images ?? []).entries()) {
      images.push(await migrateValue(img, `${id}:images.${i}`, 'car-offers'));
    }
    if (APPLY) await offers.updateOne({ _id: o._id }, { $set: { mainImage, images } });
  }

  for (const c of categoryDocs) {
    const categoryImage = await migrateValue(c.categoryImage, `${c._id}:categoryImage`, 'categories');
    if (APPLY) await categories.updateOne({ _id: c._id }, { $set: { categoryImage } });
  }

  for (const u of userDocs) {
    if (!u.avatar) continue;
    const avatar = await migrateValue(u.avatar, `${u._id}:avatar`, 'avatars');
    if (APPLY) await users.updateOne({ _id: u._id }, { $set: { avatar } });
  }

  console.log(APPLY ? 'APPLIED' : 'DRY RUN (nothing written, pass --apply to write)');
  console.table(stats);
  if (unresolved.length) {
    console.warn('Unresolved (left unchanged, add them to the replacements manifest):');
    unresolved.forEach((u) => console.warn('  ' + u));
  }
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
