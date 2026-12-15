import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const workerPath = path.resolve('dist/server/index.js');
const manifestPath = path.resolve('dist/.openai/hosting.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

assert.equal(manifest.project_id, 'appgprj_6ad697dd632c81918ac4ba54163a255c');
assert.equal('static' in manifest, false, 'A publicação Worker não pode manter configuração static.');

const workerModule = await import(`${pathToFileURL(workerPath)}?v=${Date.now()}`);
assert.equal(typeof workerModule.default?.fetch, 'function');

const page = await workerModule.default.fetch(new Request('https://example.test/'));
assert.equal(page.status, 200);
assert.match(page.headers.get('content-type') ?? '', /^text\/html/);
assert.match(page.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/);
assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
assert.equal(page.headers.get('x-frame-options'), 'DENY');
assert.equal(page.headers.get('permissions-policy')?.includes('camera=()'), true);
assert.match(await page.text(), /ICosta Advocacia/);

const missing = await workerModule.default.fetch(new Request('https://example.test/nao-existe'));
assert.equal(missing.status, 404);
assert.equal(missing.headers.get('x-content-type-options'), 'nosniff');

const blockedMethod = await workerModule.default.fetch(new Request('https://example.test/', { method: 'POST' }));
assert.equal(blockedMethod.status, 405);
assert.equal(blockedMethod.headers.get('allow'), 'GET, HEAD');

// 404 personalizado: página HTML da marca, sem cache e com os mesmos cabeçalhos de segurança
assert.equal(missing.headers.get('content-type'), 'text/html; charset=utf-8');
assert.equal(missing.headers.get('cache-control'), 'no-store');
assert.match(await missing.text(), /Página não encontrada/);
assert.match(missing.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/);
const missingHead = await workerModule.default.fetch(new Request('https://example.test/nao-existe', { method: 'HEAD' }));
assert.equal(missingHead.status, 404);
assert.equal(missingHead.headers.get('cache-control'), 'no-store');
assert.equal(await missingHead.text(), '');
const directNotFound = await workerModule.default.fetch(new Request('https://example.test/404.html'));
assert.equal(directNotFound.status, 404, '/404.html não deve responder 200.');
assert.equal(blockedMethod.headers.get('cache-control'), 'no-store');

// Favicons e ícones em todos os formatos
const icon = async (route, type) => {
  const response = await workerModule.default.fetch(new Request(`https://example.test${route}`));
  assert.equal(response.status, 200, route);
  assert.equal(response.headers.get('content-type'), type, route);
  return Buffer.from(await response.arrayBuffer());
};
const ico = await icon('/favicon.ico', 'image/x-icon');
assert.equal(ico.readUInt16LE(2), 1);
assert.equal(ico.readUInt16LE(4), 3);
const apple = await icon('/apple-touch-icon.png', 'image/png');
assert.equal(apple.readUInt32BE(16), 180);
assert.equal((await icon('/assets/favicon-32.png', 'image/png')).readUInt32BE(16), 32);
assert.equal((await icon('/assets/favicon-192.png', 'image/png')).readUInt32BE(16), 192);
assert.match((await icon('/assets/favicon.svg', 'image/svg+xml')).toString(), /<svg/);

// Assets antigos e arquivos de configuração fora do pacote de publicação
for (const route of ['/assets/hero-architecture-v2.jpg', '/assets/isilda-maria-da-costa-e-silva.webp', '/assets/monogram.svg', '/assets/monogram-official.png', '/.assetsignore', '/_headers', '/server/index.js', '/.openai/hosting.json']) {
  const response = await workerModule.default.fetch(new Request(`https://example.test${route}`));
  assert.equal(response.status, 404, `${route} não deve ser publicado.`);
}

// Política de cache e revalidação por ETag
assert.equal(page.headers.get('cache-control'), 'no-cache');
const stylesheet = await workerModule.default.fetch(new Request('https://example.test/styles.css'));
assert.equal(stylesheet.status, 200);
assert.equal(stylesheet.headers.get('cache-control'), 'public, max-age=3600');
const revalidated = await workerModule.default.fetch(new Request('https://example.test/styles.css', { headers: { 'If-None-Match': stylesheet.headers.get('etag') } }));
assert.equal(revalidated.status, 304);

console.log('Worker validado: conteúdo, CSP, cabeçalhos, 404 personalizado, ícones, exclusão de assets antigos, cache e métodos.');
