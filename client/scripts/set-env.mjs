// Generates src/environments/environments.ts at build time (the folder is gitignored).
// On Vercel set API_URL in the project's Environment Variables, e.g. https://autohub-api.vercel.app
// Locally, an existing environments.ts is left untouched unless API_URL is set.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const target = new URL('../src/environments/environments.ts', import.meta.url);
const apiUrl = process.env.API_URL?.replace(/\/+$/, '');

if (!apiUrl) {
  if (existsSync(target)) {
    console.log('[set-env] API_URL not set, keeping existing environments.ts');
    process.exit(0);
  }
  if (process.env.VERCEL) {
    console.error('[set-env] API_URL must be set in the Vercel project environment variables');
    process.exit(1);
  }
}

mkdirSync(new URL('.', target), { recursive: true });
writeFileSync(
  target,
  `export const environment = {\n  BASE_URL: '${apiUrl ?? 'http://localhost:5173'}',\n};\n`,
);
console.log(`[set-env] BASE_URL = ${apiUrl ?? 'http://localhost:5173'}`);
