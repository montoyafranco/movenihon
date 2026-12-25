import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from '../src/data/guides.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://movenihon.com').trim().replace(/\/+$/, '');
const passports = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'passports.json'), 'utf8'),
);

function walkFiles(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

test('Enterprise typography loads Plus Jakarta Sans + Inter in BaseLayout and global.css', () => {
  const layout = fs.readFileSync(path.join(ROOT, 'src', 'layouts', 'BaseLayout.astro'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'global.css'), 'utf8');

  assert.ok(layout.includes('Plus+Jakarta+Sans'), 'BaseLayout.astro must load Plus Jakarta Sans');
  assert.ok(layout.includes('Inter:wght@'), 'BaseLayout.astro must load Inter');
  assert.ok(css.includes("--font-display: 'Plus Jakarta Sans'"), 'global.css must define --font-display');
  assert.ok(css.includes("--font-sans: 'Inter'"), 'global.css must define --font-sans with Inter');
  assert.ok(css.includes('overflow-x: clip'), 'global.css must enforce overflow-x: clip');
});

test('Enterprise guide component kit exists in src/components/guide/ and Icon.astro in src/components/ui/', () => {
  const requiredFiles = [
    'src/components/ui/Icon.astro',
    'src/components/ContentSection.astro',
    'src/components/guide/GuideHero.astro',
    'src/components/guide/BenefitBentoStrip.astro',
    'src/components/guide/KpiBentoStrip.astro',
    'src/components/guide/ProcessTimeline.astro',
    'src/components/guide/FinancialBreakdown.astro',
    'src/components/guide/PhaseSection.astro',
    'src/components/guide/DocumentStepCard.astro',
    'src/components/guide/DoDontMatrix.astro',
    'src/components/guide/EmbassyInfoCard.astro',
    'src/components/guide/Callout.astro',
    'src/components/guide/CrossLinkBanner.astro',
    'src/components/guide/CommunityBanner.astro',
    'src/components/guide/ContextualCta.astro',
    'src/components/guide/AnswerFirstBox.astro',
    'src/lib/site-config.ts',
    '.env.example',
    'docs/seo/GSC_REFRESH_SOP.md',
    'src/components/ItineraryBuilder.astro',
    'src/pages/itinerary-builder.astro',
    'src/lib/itinerary.ts',
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing required component: ${rel}`);
  }
});

test('Source hygiene: zero forbidden UI emojis, zero taj-* classes, zero Spanish leaks, zero IntersectionObserver', () => {
  const files = walkFiles(path.join(ROOT, 'src'), ['.astro', '.ts', '.css']);
  const forbiddenEmojiRx = /[✅⚠️📌]/u;
  const tajClassRx = /\btaj-(marker|ink|accordion)\b/i;
  const counterModeRx = /\b(CounterModeCard|data-counter-mode-group|data-counter-expand|script-card)\b|Show-at-the-Counter/i;
  const spanishCopyRx =
    /\b(Preguntas Frecuentes|En esta guía|Comunidad gratuita|Sede consular|Asesoría 1 a 1|Dudas frecuentes|Qué hacer y llevar|Etapa \d\/5|Verificado:)\b/i;

  assert.equal(
    fs.existsSync(path.join(ROOT, 'src', 'components', 'CounterModeCard.astro')),
    false,
    'src/components/CounterModeCard.astro must remain deleted',
  );

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);

    assert.equal(forbiddenEmojiRx.test(content), false, `Forbidden UI emoji found in ${rel}`);
    assert.equal(tajClassRx.test(content), false, `Forbidden taj-* class found in ${rel}`);
    assert.equal(counterModeRx.test(content), false, `Forbidden CounterModeCard / dark counter block reference found in ${rel}`);
    assert.equal(spanishCopyRx.test(content), false, `Residual Spanish copy found in ${rel}`);
    assert.equal(
      /IntersectionObserver/.test(content),
      false,
      `Forbidden IntersectionObserver found in ${rel}`,
    );
  }
});

test('All 14 guide pages and [country].astro include CommunityBanner + ContextualCta closing funnel', () => {
  const pagesToCheck = [
    path.join(ROOT, 'src', 'pages', 'move-from', '[country].astro'),
    path.join(ROOT, 'src', 'pages', 'itinerary-builder.astro'),
    ...GUIDES.map((g) => path.join(ROOT, 'src', 'pages', 'guides', `${g.slug}.astro`)),
  ];

  for (const file of pagesToCheck) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    if (!rel.endsWith('itinerary-builder.astro')) {
      assert.ok(content.includes('<AnswerFirstBox'), `${rel}: missing AnswerFirstBox`);
    }
    assert.ok(content.includes('<FaqAccordion'), `${rel}: missing FaqAccordion`);
    assert.ok(content.includes('<CommunityBanner'), `${rel}: missing CommunityBanner`);
    assert.ok(content.includes('<ContextualCta'), `${rel}: missing ContextualCta`);
    assert.ok(
      content.indexOf('<FaqAccordion') < content.indexOf('<CommunityBanner') &&
        content.indexOf('<CommunityBanner') < content.indexOf('<ContextualCta'),
      `${rel}: closing funnel must follow FaqAccordion -> CommunityBanner -> ContextualCta order`,
    );
  }
});

test('vercel.json enforces security headers and immutable /_astro cache control', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  assert.ok(Array.isArray(vercelCfg.headers) && vercelCfg.headers.length >= 2, 'vercel.json missing headers');
  const globalRule = vercelCfg.headers.find((h) => h.source === '/(.*)');
  assert.ok(globalRule, 'vercel.json missing global /(.*) header rule');
  const keys = new Set((globalRule.headers || []).map((h) => h.key));
  for (const reqKey of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy']) {
    assert.ok(keys.has(reqKey), `vercel.json missing security header "${reqKey}"`);
  }
  const astroRule = vercelCfg.headers.find((h) => h.source === '/_astro/(.*)');
  assert.ok(astroRule, 'vercel.json missing immutable cache rule for /_astro/(.*)');
});

test('Compiled dist/ verifies fonts, sitemap routes, H1 em-dash hygiene, and zero forbidden UI emojis', () => {
  if (!fs.existsSync(DIST)) {
    // Allow pre-build unit test runs in `npm run check`; post-build audit-dist.mjs enforces dist/ too.
    return;
  }

  const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('Plus+Jakarta+Sans'), 'dist/index.html missing Plus Jakarta Sans font link');
  assert.ok(indexHtml.includes('Inter:wght@'), 'dist/index.html missing Inter font link');

  const sitemapIndexPath = path.join(DIST, 'sitemap-index.xml');
  const sitemap0Path = path.join(DIST, 'sitemap-0.xml');
  assert.ok(fs.existsSync(sitemapIndexPath), 'Missing dist/sitemap-index.xml');
  assert.ok(fs.existsSync(sitemap0Path), 'Missing dist/sitemap-0.xml');

  const sitemap0 = fs.readFileSync(sitemap0Path, 'utf8');
  for (const p of passports) {
    assert.ok(
      sitemap0.includes(`${SITE_URL}/move-from/${p.slug}`),
      `Missing /move-from/${p.slug} in dist/sitemap-0.xml`,
    );
    assert.ok(
      fs.existsSync(path.join(DIST, 'move-from', `${p.slug}.html`)),
      `Missing dist/move-from/${p.slug}.html`,
    );
  }
  for (const g of GUIDES) {
    assert.ok(
      sitemap0.includes(`${SITE_URL}/guides/${g.slug}`),
      `Missing /guides/${g.slug} in dist/sitemap-0.xml`,
    );
    assert.ok(
      fs.existsSync(path.join(DIST, 'guides', `${g.slug}.html`)),
      `Missing dist/guides/${g.slug}.html`,
    );
  }

  const htmlFiles = walkFiles(DIST, ['.html']);
  const forbiddenEmojiRx = /[✅⚠️📌]/u;
  const tajClassRx = /\btaj-(marker|ink|accordion)\b/i;
  const spanishCopyRx =
    /\b(Preguntas Frecuentes|En esta guía|Comunidad gratuita|Sede consular|Asesoría 1 a 1|Dudas frecuentes|Qué hacer y llevar|Etapa \d\/5)\b/i;

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(DIST, file);

    assert.equal(forbiddenEmojiRx.test(html), false, `dist/${rel}: forbidden UI emoji in compiled HTML`);
    assert.equal(tajClassRx.test(html), false, `dist/${rel}: forbidden taj-* class in compiled HTML`);
    assert.equal(spanishCopyRx.test(html), false, `dist/${rel}: residual Spanish copy in compiled HTML`);

    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    for (const m of h1Matches) {
      const h1Text = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      assert.equal(h1Text.includes('—'), false, `dist/${rel}: em-dash "—" found in H1 "${h1Text}"`);
    }
  }

  // V6.1 assertions: 5-question checker, 4-phase How to Apply, and Field Notes E-E-A-T
  const visaCheckerHtml = fs.readFileSync(path.join(DIST, 'visa-checker.html'), 'utf8');
  assert.ok(visaCheckerHtml.includes('data-wh-5q-root'), 'dist/visa-checker.html missing 5-question eligibility checker');
  assert.ok(visaCheckerHtml.includes('universal-mofa-rules'), 'dist/visa-checker.html missing Universal MOFA rules table');

  const auHtml = fs.readFileSync(path.join(DIST, 'move-from', 'australia.html'), 'utf8');
  for (const phaseId of ['id="phase-a"', 'id="phase-b"', 'id="phase-c"', 'id="phase-d"']) {
    assert.ok(auHtml.includes(phaseId), `dist/move-from/australia.html missing ${phaseId}`);
  }
  assert.ok(auHtml.includes('Field Notes · Reported by Movers'), 'dist/move-from/australia.html missing Field Notes');

  const fieldNoteGuides = [
    'first-14-days-in-japan.html',
    'tokyo-sharehouses-vs-apartments.html',
    'working-in-japan-2027-wh-vs-student.html',
    'best-cities-japan-working-holiday-2027.html',
    'japan-taxes-juminzei-pension.html',
  ];
  for (const gf of fieldNoteGuides) {
    const gHtml = fs.readFileSync(path.join(DIST, 'guides', gf), 'utf8');
    assert.ok(gHtml.includes('Field Notes · Reported by Movers'), `dist/guides/${gf} missing Field Notes callout`);
  }

  // V6.2 assertions: Itinerary Builder route, print sheet, FAQPage JSON-LD, and ecosystem links
  const itineraryPath = path.join(DIST, 'itinerary-builder.html');
  assert.ok(fs.existsSync(itineraryPath), 'Missing dist/itinerary-builder.html');
  assert.ok(
    sitemap0.includes(`${SITE_URL}/itinerary-builder`),
    'Missing /itinerary-builder in dist/sitemap-0.xml',
  );
  const itineraryHtml = fs.readFileSync(itineraryPath, 'utf8');
  assert.ok(itineraryHtml.includes('data-itinerary-builder-root'), 'dist/itinerary-builder.html missing builder root');
  assert.ok(itineraryHtml.includes('data-itinerary-print-sheet'), 'dist/itinerary-builder.html missing print sheet');
  assert.ok(itineraryHtml.includes('mn-marker--stage1'), 'dist/itinerary-builder.html missing stage1 hero marker');
  assert.ok(itineraryHtml.includes('"@type":"FAQPage"'), 'dist/itinerary-builder.html missing FAQPage JSON-LD');

  const globalCss = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'global.css'), 'utf8');
  assert.ok(globalCss.includes('@media print'), 'src/styles/global.css missing dedicated @media print styles');

  assert.ok(indexHtml.includes('href="/itinerary-builder"'), 'dist/index.html missing /itinerary-builder link');
  assert.ok(visaCheckerHtml.includes('href="/itinerary-builder"'), 'dist/visa-checker.html missing /itinerary-builder link');
  assert.ok(auHtml.includes('/itinerary-builder?country=australia'), 'dist/move-from/australia.html missing Phase B itinerary link');
});
