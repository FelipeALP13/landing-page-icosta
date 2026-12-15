import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const themeScript = fs.readFileSync(path.join(root, 'theme-init.js'), 'utf8');
const headers = fs.readFileSync(path.join(root, '_headers'), 'utf8');
const securityTxt = fs.readFileSync(path.join(root, '.well-known', 'security.txt'), 'utf8');
const robotsTxt = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
const sitemapXml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const hosting = JSON.parse(fs.readFileSync(path.resolve('.openai', 'hosting.json'), 'utf8'));
const srcsetReferences = [...html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)]
  .flatMap((match) => match[1].split(',').map((candidate) => candidate.trim().split(/\s+/)[0]));
const references = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
  .map((match) => match[1])
  .concat(srcsetReferences)
  .filter((reference) => !/^(?:https?:|mailto:|tel:)/.test(reference));
const missing = [...new Set(references.filter((reference) => !fs.existsSync(path.join(root, reference))))];
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
const internalFragments = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
const missingFragmentTargets = [...new Set(internalFragments.filter((fragment) => !ids.includes(fragment)))];
const unsafeBlankLinks = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)]
  .map((match) => match[0])
  .filter((anchor) => !/rel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(anchor));
const imagesWithoutAlt = [...html.matchAll(/<img\b[^>]*>/g)]
  .map((match) => match[0])
  .filter((image) => !/\salt="[^"]*"/.test(image));
const buttonsWithoutType = [...html.matchAll(/<button\b[^>]*>/g)]
  .map((match) => match[0])
  .filter((button) => !/\stype="button"/.test(button));
const marketingRiskPatterns = [
  ['promessa de resultado', /resultado garantido|garantia de resultado|causa ganha/i],
  ['promoção de preço', /consulta gratuita|desconto (?:em|nos) honorários|menor preço/i],
  ['autoengrandecimento', /melhor escritório|número 1|o mais premiado/i],
  ['comparação ou êxito', /mais eficiente que|taxa de sucesso|histórico de êxito|resultados obtidos/i],
  ['pressão comercial', /últimas vagas|contrate agora|não perca esta oportunidade/i],
];
const marketingRiskClaims = marketingRiskPatterns
  .filter(([, pattern]) => pattern.test(html))
  .map(([label]) => label);
const executableInlineScripts = [...html.matchAll(/<script\b(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)]
  .filter((match) => match[1].trim());
const dangerousDomPatterns = [
  /\.innerHTML\s*=/,
  /\.outerHTML\s*=/,
  /insertAdjacentHTML\s*\(/,
  /\beval\s*\(/,
  /new\s+Function\s*\(/,
  /document\.write\s*\(/,
];
const dangerousDomSinks = dangerousDomPatterns.filter((pattern) => pattern.test(`${script}\n${themeScript}`));
const primaryNavigation = html.match(/<nav[^>]+id="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
const primaryNavigationTargets = [...primaryNavigation.matchAll(/<a[^>]+href="#([^"]+)"/g)]
  .map((match) => match[1]);
const expectedPrimaryNavigationTargets = ['escritorio', 'atuacao', 'profissionais', 'mapa-juridico', 'icosta-lente', 'contato'];
const fontSizes = [...css.matchAll(/font-size:\s*([\d.]+)rem/g)].map((match) => Number(match[1]));
const tinyFontDeclarations = fontSizes.filter((size) => size < 0.75).length;
const bareImages = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]).filter((image) => !/\swidth="\d+"/.test(image) || !/\sheight="\d+"/.test(image));
const topOfPage = html.match(/<header[\s\S]*?<\/section>/)?.[0] ?? '';
const topContactLinkCount = (topOfPage.match(/href="#contato"/g) || []).length;
const officialUrl = 'https://icosta.adv.br/';
const legacyPreviewHost = 'icosta-advocacia.saltytern4.chatgpt.site';
const publicMetadata = `${html}\n${robotsTxt}\n${sitemapXml}\n${securityTxt}`;
const report = {
  title: /<title>[^<]+<\/title>/.test(html),
  h1Count: (html.match(/<h1/g) || []).length,
  sectionCount: (html.match(/<section/g) || []).length,
  metaDescription: /name="description"/.test(html),
  structuredData: /application\/ld\+json/.test(html),
  practiceAreaCount: (html.match(/data-practice/g) || []).length,
  tinyFontDeclarations,
  imagesWithoutDimensions: bareImages.length,
  foundedIn2005: /Fundada em 2005/.test(html) && /"foundingDate": "2005"/.test(html) && !/1982/.test(html),
  atlasAreaCount: (html.match(/data-atlas-area=/g) || []).length,
  lensAreaCount: (html.match(/data-lens-document=/g) || []).length,
  professionalPhoto: /assets\/isilda-640\.webp/.test(html),
  officialCanonical: html.includes(`<link rel="canonical" href="${officialUrl}">`) &&
    robotsTxt.includes(`Sitemap: ${officialUrl}sitemap.xml`) &&
    sitemapXml.includes(`<loc>${officialUrl}</loc>`) &&
    securityTxt.includes(`Canonical: ${officialUrl}.well-known/security.txt`) &&
    !publicMetadata.includes(legacyPreviewHost),
  socialImage: /property="og:image" content="https:\/\/icosta\.adv\.br\/assets\/social-card\.jpg"/.test(html) &&
    /property="og:image:width" content="1200"/.test(html) &&
    /property="og:image:height" content="630"/.test(html),
  socialImageAsset: fs.existsSync(path.join(root, 'assets', 'social-card.jpg')),
  twitterCard: /name="twitter:card"/.test(html),
  localSeoTitle: /<title>ICosta Advocacia \| Advocacia em São José dos Campos<\/title>/.test(html),
  robotsMeta: /name="robots" content="index,follow,max-image-preview:large"/.test(html),
  selfHostedFonts: /assets\/fonts\/dm-sans-latin\.woff2/.test(html) && /assets\/fonts\/newsreader-latin\.woff2/.test(html) && !/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html),
  openingHours: /"opens": "08:00"/.test(html) && /"closes": "17:30"/.test(html),
  localAreaServed: /"areaServed":\s*\{[\s\S]*?"name": "São José dos Campos"/.test(html),
  professionalStructuredData: (html.match(/"jobTitle": "Advogada"/g) || []).length === 2 &&
    (html.match(/"worksFor": \{"@id": "https:\/\/icosta\.adv\.br\/#escritorio"\}/g) || []).length === 2,
  familyStory: /Mãe e filha, Isilda e Simone/.test(html),
  atlasInPrimaryNavigation: /<nav[^>]+id="site-nav"[\s\S]*?<a href="#mapa-juridico">ICosta Atlas<\/a>/.test(html),
  primaryNavigationOrder: JSON.stringify(primaryNavigationTargets) === JSON.stringify(expectedPrimaryNavigationTargets),
  singleTopContactAction: topContactLinkCount === 1,
  heroPrimaryContact: /class="btn btn-primary" href="https:\/\/wa\.me\/5512981039999"[^>]*>[\s\S]*?Falar pelo WhatsApp/.test(html),
  heroSecondaryPractice: /class="btn btn-outline" href="#atuacao">Conheça nossa atuação/.test(html),
  emphasizedHeroMessage: /<h1[^>]*>[\s\S]*?Direito não é sobre fórmulas\.[\s\S]*?<em>É sobre contexto\.<\/em>/.test(html),
  accessibleInteractivePanels: /id="atlas-panel" role="tabpanel"/.test(html) && /id="lens-panel" role="tabpanel"/.test(html),
  labelledDialogs: /data-lens-dialog aria-labelledby="lens-dialog-title"/.test(html) && /data-legal-dialog aria-labelledby="legal-dialog-title"/.test(html) && /data-access-panel role="dialog" aria-modal="true"/.test(html),
  inertAccessPanel: /data-access-panel[^>]*\sinert(?:\s|>)/.test(html),
  accessibilityFontSteps: /data-font-level/.test(html) && /fontSteps/.test(script),
  unresolvedPlaceholders: /Em atualização|serão inseridos|practice-boundary/.test(html),
  missingLocalAssets: missing,
  duplicateIds,
  missingFragmentTargets,
  unsafeBlankLinkCount: unsafeBlankLinks.length,
  imagesWithoutAltCount: imagesWithoutAlt.length,
  buttonsWithoutTypeCount: buttonsWithoutType.length,
  professionalIdentification: /Isilda Maria da Costa e Silva — OAB\/SP 56\.944/.test(html) && /Simone da Costa e Silva — OAB\/SP 259\.760/.test(html),
  officeRegistration: /Sociedade registrada na OAB\/SP sob nº 8\.870/.test(html) && /"propertyID": "OAB\/SP"[\s\S]*?"value": "8\.870"/.test(html),
  officeTelephone: /"telephone": "\+55 12 3922-9758"/.test(html) && /href="tel:\+551239229758"/.test(html),
  colorThemes: /data-theme-toggle/.test(html) && /html\[data-theme="dark"\]/.test(css) && /localStorage\.setItem\('icosta-theme'/.test(script),
  themeWideCoverage: ['.on-forest', '.on-deep', 'body.high-contrast', 'html[data-theme="dark"]', '--text-muted', '--accent']
    .every((token) => css.includes(token)) && /prefers-reduced-motion/.test(css),
  strictContentSecurityPolicy: [
    "Content-Security-Policy: default-src 'self'",
    "base-uri 'none'",
    "script-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
  ].every((directive) => headers.includes(directive)),
  securityHeaders: [
    'Referrer-Policy: no-referrer',
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Cross-Origin-Opener-Policy: same-origin',
    'Cross-Origin-Resource-Policy: same-origin',
    'Permissions-Policy:',
    'Strict-Transport-Security:',
  ].every((header) => headers.includes(header)),
  cspFallbackMeta: /http-equiv="Content-Security-Policy"/.test(html) && /script-src 'self'/.test(html),
  noExecutableInlineScripts: executableInlineScripts.length === 0,
  dangerousDomSinkCount: dangerousDomSinks.length,
  securityContact: /Contact: mailto:contato@icosta\.adv\.br/.test(securityTxt) && /Expires: 2027-10-24T23:59:59Z/.test(securityTxt),
  workerHosting: hosting.project_id === 'appgprj_6ad697dd632c81918ac4ba54163a255c' && !('static' in hosting),
  informationalAdvertisingNotice: /Publicidade de caráter exclusivamente informativo/.test(html),
  noResultPromiseNotice: /Sem promessa de resultado/.test(html),
  privacyRightsNotice: /solicitar confirmação do tratamento, acesso, correção/.test(html),
  marketingRiskClaims,
};

console.log(JSON.stringify(report, null, 2));

if (
  !report.title ||
  report.h1Count !== 1 ||
  !report.metaDescription ||
  !report.structuredData ||
  report.practiceAreaCount !== 6 ||
  report.tinyFontDeclarations !== 0 ||
  report.imagesWithoutDimensions !== 0 ||
  !report.foundedIn2005 ||
  report.atlasAreaCount !== 6 ||
  report.lensAreaCount !== 6 ||
  !report.professionalPhoto ||
  !report.officialCanonical ||
  !report.socialImage ||
  !report.socialImageAsset ||
  !report.twitterCard ||
  !report.localSeoTitle ||
  !report.robotsMeta ||
  !report.selfHostedFonts ||
  !report.openingHours ||
  !report.localAreaServed ||
  !report.professionalStructuredData ||
  !report.familyStory ||
  !report.atlasInPrimaryNavigation ||
  !report.primaryNavigationOrder ||
  !report.singleTopContactAction ||
  !report.heroPrimaryContact ||
  !report.heroSecondaryPractice ||
  !report.emphasizedHeroMessage ||
  !report.accessibleInteractivePanels ||
  !report.labelledDialogs ||
  !report.inertAccessPanel ||
  !report.accessibilityFontSteps ||
  report.unresolvedPlaceholders ||
  missing.length ||
  duplicateIds.length ||
  missingFragmentTargets.length ||
  unsafeBlankLinks.length ||
  imagesWithoutAlt.length ||
  buttonsWithoutType.length ||
  !report.professionalIdentification ||
  !report.officeRegistration ||
  !report.officeTelephone ||
  !report.colorThemes ||
  !report.themeWideCoverage ||
  !report.strictContentSecurityPolicy ||
  !report.securityHeaders ||
  !report.cspFallbackMeta ||
  !report.noExecutableInlineScripts ||
  report.dangerousDomSinkCount !== 0 ||
  !report.securityContact ||
  !report.workerHosting ||
  !report.informationalAdvertisingNotice ||
  !report.noResultPromiseNotice ||
  !report.privacyRightsNotice ||
  marketingRiskClaims.length
) {
  process.exit(1);
}
