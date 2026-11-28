// Generates src/environments/environments.ts at build time (the folder is gitignored).
// On Vercel the API is served from the same domain under /api (see root vercel.json),
// so BASE_URL defaults to '/api' there. API_URL overrides it if ever needed.
// Locally, an existing environments.ts is left untouched unless API_URL is set.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const target = new URL('../src/environments/environments.ts', import.meta.url);
let apiUrl = process.env.API_URL?.replace(/\/+$/, '');

if (!apiUrl && process.env.VERCEL) apiUrl = '/api';

if (!apiUrl && existsSync(target)) {
  console.log('[set-env] API_URL not set, keeping existing environments.ts');
  process.exit(0);
}

mkdirSync(new URL('.', target), { recursive: true });
writeFileSync(
  target,
  `export const environment = {\n  BASE_URL: '${apiUrl ?? 'http://localhost:5173'}',\n};\n`,
);
console.log(`[set-env] BASE_URL = ${apiUrl ?? 'http://localhost:5173'}`);
