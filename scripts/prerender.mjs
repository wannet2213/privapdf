import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';

const outDir = await mkdtemp(resolve('node_modules/.privapdf-prerender-'));

try {
  await build({
    publicDir: false,
    build: { ssr: 'src/prerender.tsx', outDir, emptyOutDir: false },
  });
  const template = await readFile('dist/index.html');
  for (const language of ['id', 'en']) {
    execFileSync(process.execPath, [resolve(outDir, 'prerender.js')], {
      stdio: ['pipe', 'inherit', 'inherit'],
      input: template,
      env: { ...process.env, PRIVAPDF_RENDER_LANGUAGE: language },
    });
  }
} finally {
  await rm(outDir, { recursive: true, force: true });
}
