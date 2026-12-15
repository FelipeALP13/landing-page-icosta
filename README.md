# ICosta Advocacia e Consultoria Jurídica

Landing page institucional da ICosta Advocacia e Consultoria Jurídica, com conteúdo informativo sobre as áreas de atuação, as profissionais e os canais oficiais do escritório.

## Áreas de atuação

- Direito Civil
- Direito Trabalhista
- Direito Empresarial
- Direito Condominial
- Direito Imobiliário
- Direito de Família

## Recursos

- Identidade institucional em verde-floresta e dourado, com tokens semânticos de cor, tipografia e espaçamento em `dist/styles.css` (temas claro e escuro, alto contraste e fontes em quatro níveis)
- Imagens responsivas em WebP (`hero-*.webp`, `isilda-*.webp`), geradas a partir dos arquivos originais

- ICosta Atlas: percursos visuais e educativos das seis áreas de atuação
- ICosta Lente: demonstrações interativas para leitura orientada de documentos
- Navegação responsiva e recursos de acessibilidade
- Dados estruturados para mecanismos de busca
- Metadados de compartilhamento com cartão social próprio
- Contato direto pelo WhatsApp
- Política de Segurança de Conteúdo, bloqueio de enquadramento, restrição de permissões do navegador e canal `security.txt`

## Desenvolvimento local

O conteúdo visual pode ser aberto diretamente em `dist/index.html` ou servido localmente. Para publicação, o build empacota esses arquivos em um Worker que adiciona os cabeçalhos HTTP de segurança.

Para executar as verificações automatizadas:

```powershell
node scripts/check-site.mjs
node --check dist/theme-init.js
node --check dist/script.js
node scripts/build-worker.mjs
node scripts/validate-worker.mjs
```

## Estrutura

- `dist/`: versão publicável do site
- `dist/404.html`: página de erro com a identidade da marca, servida pelo Worker com status 404 e sem cache
- `dist/.assetsignore`: arquivos que ficam no repositório, mas fora do pacote de publicação (assets antigos usados pelos scripts de `brand/`)
- `dist/favicon.ico`, `dist/apple-touch-icon.png` e `dist/assets/favicon*.{svg,png}`: ícones do site
- `brand/social-card.html`: fonte editável do cartão usado em compartilhamentos
- `scripts/check-site.mjs`: verificações de conteúdo e integridade
- `.openai/hosting.json`: configuração de hospedagem do projeto
- `wrangler.jsonc`: configuração de entrega estática no Cloudflare (Workers Static Assets). Não define rotas nem domínio; `dist/_headers` traz os cabeçalhos de segurança e de cache
- `vercel.json` e `scripts/build-vercel.mjs`: publicação na Vercel. O build copia `dist/` para `vercel-public/` sem os arquivos internos (`server/`, `.openai/`, `_headers`, `.assetsignore` e os assets listados em `dist/.assetsignore`); `vercel.json` repete os cabeçalhos de segurança e de cache do `_headers` e marca os endereços `*.vercel.app` com `noindex`

O Worker aplica os cabeçalhos de segurança em todas as respostas. O arquivo `dist/_headers` documenta a política e a CSP no HTML funciona como defesa adicional.

Os metadados de SEO já apontam para o domínio definitivo `https://icosta.adv.br/`. Isso prepara o pacote para a futura publicação, mas não publica o projeto nem modifica DNS. Antes de colocar o site no ar, o domínio deve ser vinculado à hospedagem e a entrega precisa ser validada novamente no endereço público.

Desenvolvido por **Felipe Lucena**.
