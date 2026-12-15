import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Audit failed: ${message}`);
  }
}

assert(fs.existsSync(distDir), 'dist/ directory does not exist (run build first)');

const passports = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src/data/passports.json'), 'utf8'),
);
const { GUIDES } = await import('../src/data/guides.ts');

// 1. Verify expected files exist dynamically
const expectedFiles = [
  'index.html',
  'countries.html',
  'visa-checker.html',
  'tokyo-budget-calculator.html',
  'about.html',
  'privacy-policy.html',
  'disclaimer.html',
  '404.html',
  'robots.txt',
  'sitemap-index.xml',
  'favicon.svg',
  ...passports.map((p) => `move-from/${p.slug}.html`),
  ...GUIDES.map((g) => `guides/${g.slug}.html`),
];

for (const rel of expectedFiles) {
  const full = path.join(distDir, rel);
  assert(fs.existsSync(full), `Missing expected build artifact: dist/${rel}`);
}

const guidesIndexExists =
  fs.existsSync(path.join(distDir, 'guides.html')) ||
  fs.existsSync(path.join(distDir, 'guides/index.html'));
assert(guidesIndexExists, 'Missing expected build artifact: dist/guides.html or dist/guides/index.html');

// 2. Verify robots.txt matches PUBLIC_IS_STAGING
const isStaging = process.env.PUBLIC_IS_STAGING === 'true';
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
if (isStaging) {
  assert(robotsTxt.includes('Disallow: /'), 'Staging robots.txt must include Disallow: /');
} else {
  assert(robotsTxt.includes('Allow: /'), 'Production robots.txt must include Allow: /');
  assert(
    robotsTxt.includes('Sitemap: https://movenihon.com/sitemap-index.xml'),
    'Production robots.txt must declare Sitemap URL',
  );
}

// 3. Collect all generated HTML files
function walkHtml(dir, base = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full, rel));
    } else if (entry.name.endsWith('.html')) {
      results.push(rel);
    }
  }
  return results;
}

const htmlFiles = walkHtml(distDir);
assert(
  htmlFiles.length >= expectedFiles.filter((f) => f.endsWith('.html')).length + 1,
  'Unexpected low HTML file count',
);

function resolveInternalHref(rawHref) {
  const clean = rawHref.split('#')[0].split('?')[0];
  if (clean === '/' || clean === '') {
    return fs.existsSync(path.join(distDir, 'index.html'));
  }
  const stripped = clean.replace(/^\//, '').replace(/\/$/, '');
  const candidates = [
    path.join(distDir, stripped),
    path.join(distDir, `${stripped}.html`),
    path.join(distDir, stripped, 'index.html'),
  ];
  return candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
}

const bannedCliches = [
  /land of the rising sun/i,
  /embark on an unforgettable journey/i,
  /unlock your dream life/i,
  /game-changer/i,
  /look no further/i,
  /without breaking the bank/i,
  /act now!/i,
];

const guideRelPaths = new Set(GUIDES.map((g) => `guides/${g.slug}.html`));

for (const relHtml of htmlFiles) {
  const html = fs.readFileSync(path.join(distDir, relHtml), 'utf8');
  const is404 = relHtml === '404.html';

  // Mandatory personal name purge check (full HTML, including JSON-LD & meta)
  assert(
    !/\b(franco|miho|agus)\b/i.test(html),
    `${relHtml}: forbidden personal name reference (Franco/Miho/Agus) found in compiled HTML`,
  );

  // Title & meta description
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  assert(titleMatch && titleMatch[1].trim().length > 0, `${relHtml}: missing or empty <title>`);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert(descMatch && descMatch[1].trim().length > 0, `${relHtml}: missing or empty meta description`);

  // Robots check
  const hasNoIndex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  if (is404 || isStaging) {
    assert(hasNoIndex, `${relHtml}: expected noindex meta tag`);
  } else {
    assert(!hasNoIndex, `${relHtml}: unexpected noindex meta tag in production build`);
  }

  // JSON-LD parse check
  const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!is404) {
    assert(ldMatches.length > 0, `${relHtml}: expected at least one JSON-LD block`);
  }
  const parsedSchemas = [];
  for (const m of ldMatches) {
    try {
      parsedSchemas.push(JSON.parse(m[1]));
    } catch (err) {
      throw new Error(`${relHtml}: invalid JSON-LD (${err.message})`);
    }
  }

  if (guideRelPaths.has(relHtml)) {
    const hasArticle = parsedSchemas.some((s) => s['@type'] === 'Article');
    const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
    assert(hasArticle, `${relHtml}: missing Article JSON-LD`);
    assert(
      faqSchema && Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= 4,
      `${relHtml}: missing FAQPage JSON-LD with >= 4 questions`,
    );
  }

  // Internal link check
  const hrefMatches = [...html.matchAll(/href="(\/[^"]*)"/gi)];
  for (const m of hrefMatches) {
    const href = m[1];
    assert(resolveInternalHref(href), `${relHtml}: broken internal link "${href}"`);
  }

  // Strip scripts & styles before checking visible text
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  assert(!visible.includes('**'), `${relHtml}: leaked raw markdown "**" found in rendered text`);
  assert(!/teayudojapon/i.test(html), `${relHtml}: forbidden teayudojapon reference found`);
  assert(!/wa\.me|whatsapp\.com/i.test(html), `${relHtml}: forbidden WhatsApp link found`);
  assert(!/coming soon/i.test(visible), `${relHtml}: forbidden "coming soon" placeholder found`);
  for (const rx of bannedCliches) {
    assert(!rx.test(visible), `${relHtml}: banned AI cliché matched (${rx})`);
  }
}

console.log(
  `audit-dist: OK (${htmlFiles.length} HTML files, ${passports.length} country routes, ${GUIDES.length} guides w/ FAQPage JSON-LD, 0 broken links, 0 personal names)`,
);
