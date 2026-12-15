import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const output = fs.mkdtempSync(path.join(os.tmpdir(), 'icosta-vercel-'));
try {
  execFileSync(process.execPath, ['scripts/build-vercel.mjs', output], { stdio: 'pipe' });
  const exists = (relative) => fs.existsSync(path.join(output, relative));

  for (const required of ['index.html', '404.html', 'styles.css', 'script.js', 'theme-init.js', 'robots.txt', 'sitemap.xml', 'favicon.ico', 'apple-touch-icon.png',
    '.well-known/security.txt', 'assets/logo.svg', 'assets/favicon.svg', 'assets/favicon-32.png', 'assets/favicon-192.png', 'assets/social-card.jpg',
    'assets/hero-720.webp', 'assets/hero-1280.webp', 'assets/hero-1672.webp', 'assets/isilda-400.webp', 'assets/isilda-640.webp', 'assets/isilda-1000.webp',
    'assets/fonts/dm-sans-latin.woff2', 'assets/fonts/newsreader-latin.woff2']) {
    assert.ok(exists(required), `${required} deve estar no pacote da Vercel.`);
  }
  for (const forbidden of ['server', 'server/index.js', '.openai', '.openai/hosting.json', '_headers', '.assetsignore',
    'assets/hero-architecture-v2.jpg', 'assets/isilda-maria-da-costa-e-silva.webp', 'assets/monogram.svg', 'assets/monogram-official.png']) {
    assert.ok(!exists(forbidden), `${forbidden} não deve ser publicado.`);
  }
  const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.equal(config.outputDirectory, 'vercel-public');
  assert.equal(config.buildCommand, 'node scripts/build-vercel.mjs');
  console.log('Pacote Vercel validado: arquivos necessários presentes e arquivos internos fora do pacote.');
} finally {
  fs.rmSync(output, { recursive: true, force: true });
}
