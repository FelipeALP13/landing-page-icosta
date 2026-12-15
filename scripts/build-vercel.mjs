// Monta o pacote de publicação da Vercel em vercel-public/ (ou no diretório passado como argumento).
// Copia dist/ sem os arquivos listados em dist/.assetsignore e sem os arquivos de configuração
// de outras plataformas (server/, .openai/, _headers, .assetsignore).
import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('dist');
const target = path.resolve(process.argv[2] ?? 'vercel-public');
const alwaysExcluded = ['server/', '.openai/', '_headers', '.assetsignore'];
const ignoreFile = path.join(source, '.assetsignore');
const patterns = [
  ...alwaysExcluded,
  ...(fs.existsSync(ignoreFile)
    ? fs.readFileSync(ignoreFile, 'utf8').split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
    : []),
];
const isExcluded = (relative) => patterns.some((pattern) => (
  pattern.endsWith('/') ? relative === pattern.slice(0, -1) || relative.startsWith(pattern) : relative === pattern
));

fs.rmSync(target, { recursive: true, force: true });
let copied = 0;
fs.cpSync(source, target, {
  recursive: true,
  filter: (file) => {
    const relative = path.relative(source, file).split(path.sep).join('/');
    if (!relative) return true;
    if (isExcluded(relative)) return false;
    if (fs.statSync(file).isFile()) copied += 1;
    return true;
  },
});
console.log(`Pacote Vercel gerado em ${path.relative(process.cwd(), target) || '.'} com ${copied} arquivos.`);
