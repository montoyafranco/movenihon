import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from '../src/data/guides.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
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
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing required component: ${rel}`);
  }
});

test('Source hygiene: zero forbidden UI emojis, zero taj-* classes, zero Spanish leaks, zero IntersectionObserver', () => {
  const files = walkFiles(path.join(ROOT, 'src'), ['.astro', '.ts', '.css']);
  const forbiddenEmojiRx = /[✅⚠️📌]/u;
  const tajClassRx = /\btaj-(marker|ink|accordion)\b/i;
  const spanishCopyRx =
    /\b(Preguntas Frecuentes|En esta guía|Comunidad gratuita|Sede consular|Asesoría 1 a 1|Dudas frecuentes|Qué hacer y llevar|Etapa \d\/5|Verificado:)\b/i;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);

    assert.equal(forbiddenEmojiRx.test(content), false, `Forbidden UI emoji found in ${rel}`);
    assert.equal(tajClassRx.test(content), false, `Forbidden taj-* class found in ${rel}`);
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
    ...GUIDES.map((g) => path.join(ROOT, 'src', 'pages', 'guides', `${g.slug}.astro`)),
  ];

  for (const file of pagesToCheck) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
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
      sitemap0.includes(`https://movenihon.com/move-from/${p.slug}`),
      `Missing /move-from/${p.slug} in dist/sitemap-0.xml`,
    );
    assert.ok(
      fs.existsSync(path.join(DIST, 'move-from', `${p.slug}.html`)),
      `Missing dist/move-from/${p.slug}.html`,
    );
  }
  for (const g of GUIDES) {
    assert.ok(
      sitemap0.includes(`https://movenihon.com/guides/${g.slug}`),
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
});
