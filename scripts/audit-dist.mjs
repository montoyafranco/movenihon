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
const requiredBrandAssets = [
  'favicon.svg',
  'favicon.ico',
  'icon-48.png',
  'icon-96.png',
  'apple-touch-icon.png',
  'og-default.png',
];

const expectedFiles = [
  'index.html',
  'countries.html',
  'visa-checker.html',
  'itinerary-builder.html',
  'tokyo-budget-calculator.html',
  'about.html',
  'privacy-policy.html',
  'disclaimer.html',
  '404.html',
  'robots.txt',
  'sitemap-index.xml',
  ...requiredBrandAssets,
  ...passports.map((p) => `move-from/${p.slug}.html`),
  ...GUIDES.map((g) => `guides/${g.slug}.html`),
];

for (const rel of expectedFiles) {
  const full = path.join(distDir, rel);
  assert(fs.existsSync(full), `Missing expected build artifact: dist/${rel}`);
}

const ogDefaultStat = fs.statSync(path.join(distDir, 'og-default.png'));
assert(
  ogDefaultStat.size > 0 && ogDefaultStat.size < 180 * 1024,
  `dist/og-default.png must be > 0 and < 180 KB (got ${ogDefaultStat.size} bytes)`,
);

const guidesIndexExists =
  fs.existsSync(path.join(distDir, 'guides.html')) ||
  fs.existsSync(path.join(distDir, 'guides/index.html'));
assert(guidesIndexExists, 'Missing expected build artifact: dist/guides.html or dist/guides/index.html');

// 2. Verify robots.txt matches PUBLIC_IS_STAGING and PUBLIC_SITE_URL
const expectedSiteUrl = (process.env.PUBLIC_SITE_URL || 'https://movenihon.com').trim().replace(/\/+$/, '');
const isStaging = process.env.PUBLIC_IS_STAGING === 'true';
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
if (isStaging) {
  assert(robotsTxt.includes('Disallow: /'), 'Staging robots.txt must include Disallow: /');
} else {
  assert(robotsTxt.includes('Allow: /'), 'Production robots.txt must include Allow: /');
  assert(
    robotsTxt.includes(`Sitemap: ${expectedSiteUrl}/sitemap-index.xml`),
    `Production robots.txt must declare Sitemap URL (${expectedSiteUrl}/sitemap-index.xml)`,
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

assert(
  passports.length === 20,
  `Expected exactly 20 passport markets in passports.json (got ${passports.length})`,
);
assert(
  GUIDES.length === 14,
  `Expected exactly 14 guides in guides.ts (got ${GUIDES.length})`,
);

const htmlFiles = walkHtml(distDir);
assert(
  htmlFiles.length === 44,
  `Expected exactly 44 HTML files in dist/ (got ${htmlFiles.length}: ${htmlFiles.join(', ')})`,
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

function decodeHtmlEntities(input) {
  return input
    .replace(/&amp;|&#38;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

const distPageMap = new Map();
const inboundMainLinks = new Map();
for (const relHtml of htmlFiles) {
  const html = fs.readFileSync(path.join(distDir, relHtml), 'utf8');
  const route = relHtml === 'index.html' ? '/' : `/${relHtml.replace(/\.html$/, '')}`;
  const ids = new Set();
  for (const idMatch of html.matchAll(/\bid=["']([^"']+)["']/g)) {
    ids.add(idMatch[1]);
  }
  distPageMap.set(route, { relHtml, html, ids });
  inboundMainLinks.set(route, 0);
}

const seenTitles = new Map();
const seenDescs = new Map();
let maxTitleLen = 0;
let maxDescLen = 0;
let minGuideLinks = Infinity;
let maxGuideLinks = 0;
let hashAnchorsChecked = 0;

const bannedCliches = [
  /land of the rising sun/i,
  /embark on an unforgettable journey/i,
  /in today['’]s fast-paced world/i,
  /let['’]s dive in/i,
  /\bunlock(?:s|ed|ing)?\b/i,
  /\bharness(?:es|ed|ing)?\b/i,
  /\bdelve(?:s|d|ing)?\b/i,
  /\bseamless(?:ly)?\b/i,
  /\brobust(?:ly)?\b/i,
  /\bcutting-edge\b/i,
  /game-changer/i,
  /it['’]s important to note/i,
  /whether you['’]re a\b/i,
  /whether you are a\b/i,
  /look no further/i,
  /without breaking the bank/i,
  /act now!/i,
];

const orphanClassRx =
  /(?:^|[\s"'`:])(bg-whatsapp|hover:bg-whatsapp-dark|text-primary|bg-primary|border-primary|brand-indigo|brand-sky|brand-coral)(?=$|[\s"'`])/i;
const lowContrastWhiteBgTokens = new Set([
  'bg-[#25d366]',
  'bg-emerald-500',
  'bg-green-500',
  'bg-teal-500',
  'bg-money',
  'hover:bg-[#25d366]',
  'hover:bg-emerald-500',
  'hover:bg-green-500',
  'hover:bg-teal-500',
  'hover:bg-money',
]);

const guideRelPaths = new Set(GUIDES.map((g) => `guides/${g.slug}.html`));
const countryRelPaths = new Set(passports.map((p) => `move-from/${p.slug}.html`));
let internalDotHtmlCount = 0;
let affiliateLinksChecked = 0;
let waLinksChecked = 0;

// Check JS & CSS bundles for zero IntersectionObserver, orphan classes, TAJ leaks, or decorative kanji classes
const leakedTajClassRx = /\btaj-(marker|ink|accordion)\b/i;
const forbiddenUiEmojiRx = /[✅⚠️📌]/u;
const residualSpanishRx =
  /\b(Preguntas Frecuentes|En esta guía|Comunidad gratuita|Sede consular|Asesoría 1 a 1|Dudas frecuentes|Qué hacer y llevar|Etapa \d\/5)\b/i;
const removedKanjiClassRx = /\b(stage-kanji|hj-kanji)\b/i;
const removedCounterModeRx = /\b(data-counter-mode-group|data-counter-expand|script-card)\b|Show-at-the-Counter/i;
const astroAssetsDir = path.join(distDir, '_astro');
if (fs.existsSync(astroAssetsDir)) {
  for (const file of fs.readdirSync(astroAssetsDir)) {
    if (file.endsWith('.js')) {
      const js = fs.readFileSync(path.join(astroAssetsDir, file), 'utf8');
      assert(
        !/IntersectionObserver/.test(js),
        `_astro/${file}: forbidden IntersectionObserver usage found (use passive scroll + rAF)`,
      );
      const orphanJsMatch = js.match(orphanClassRx);
      assert(
        !orphanJsMatch,
        `_astro/${file}: forbidden orphan CSS class "${orphanJsMatch?.[1]}" found`,
      );
      assert(
        !leakedTajClassRx.test(js),
        `_astro/${file}: forbidden leaked TAJ marker class found`,
      );
      assert(
        !removedKanjiClassRx.test(js),
        `_astro/${file}: forbidden removed decorative kanji class found`,
      );
    } else if (file.endsWith('.css')) {
      const css = fs.readFileSync(path.join(astroAssetsDir, file), 'utf8');
      assert(
        !leakedTajClassRx.test(css),
        `_astro/${file}: forbidden leaked TAJ marker class found`,
      );
      assert(
        !removedKanjiClassRx.test(css),
        `_astro/${file}: forbidden removed decorative kanji class found`,
      );
    }
  }
}

const soberNoMarkerPages = new Set(['privacy-policy.html', 'disclaimer.html', '404.html']);
const voidHtmlTags = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr', 'path', 'circle', 'ellipse', 'line',
  'polygon', 'polyline', 'rect', 'stop', 'use',
]);

function checkMarkerRulesInHtml(html, relHtml) {
  const sanitized = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const tagRx = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
  const stack = [];
  let match;
  while ((match = tagRx.exec(sanitized)) !== null) {
    const isClose = match[1] === '/';
    const tagName = match[2].toLowerCase();
    const attrs = match[3] || '';
    const isSelfClosing = attrs.trimEnd().endsWith('/') || voidHtmlTags.has(tagName);

    if (isClose) {
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        if (stack[i].tag === tagName) {
          stack.splice(i);
          break;
        }
      }
      continue;
    }

    const classMatch = attrs.match(/\bclass="([^"]*)"/i);
    const tokens = classMatch ? classMatch[1].trim().split(/\s+/).map((t) => t.toLowerCase()) : [];
    const isDark = tokens.includes('bg-ink') || tokens.includes('bg-slate-950');
    const hasMarker = tokens.some((t) => t === 'mn-marker' || t.startsWith('mn-marker--'));
    const hasInk = tokens.some((t) => t === 'mn-ink-gradient' || t.startsWith('mn-ink--'));

    assert(
      !(hasMarker && hasInk),
      `${relHtml}: element <${tagName}> combines .mn-marker and .mn-ink-* on the same node (must use 2 nested <span>s)`,
    );

    if (hasMarker || hasInk) {
      const darkAncestor = isDark ? tagName : stack.find((entry) => entry.isDark)?.tag;
      assert(
        !darkAncestor,
        `${relHtml}: forbidden .mn-marker/.mn-ink inside dark surface (${darkAncestor} with bg-ink/bg-slate-950)`,
      );
    }

    if (!isSelfClosing) {
      stack.push({ tag: tagName, isDark });
    }
  }
}

for (const relHtml of htmlFiles) {
  const html = fs.readFileSync(path.join(distDir, relHtml), 'utf8');
  const is404 = relHtml === '404.html';

  // Safari iOS regression guard: zero IntersectionObserver in compiled HTML/scripts
  assert(
    !/IntersectionObserver/.test(html),
    `${relHtml}: forbidden IntersectionObserver reference found`,
  );

  // Mandatory personal name purge check (full HTML, including JSON-LD & meta)
  assert(
    !/\b(franco|miho|agus)\b/i.test(html),
    `${relHtml}: forbidden personal name reference (Franco/Miho/Agus) found in compiled HTML`,
  );

  // WCAG AA & orphan CSS class guard
  const orphanHtmlMatch = html.match(orphanClassRx);
  assert(
    !orphanHtmlMatch,
    `${relHtml}: forbidden orphan CSS class "${orphanHtmlMatch?.[1]}" found in compiled HTML`,
  );
  assert(
    !leakedTajClassRx.test(html),
    `${relHtml}: forbidden leaked TAJ class found in compiled HTML`,
  );
  assert(
    !forbiddenUiEmojiRx.test(html),
    `${relHtml}: forbidden structural UI emoji (✅/⚠️/📌) found in compiled HTML`,
  );
  assert(
    !residualSpanishRx.test(html),
    `${relHtml}: residual Spanish UI text found in compiled HTML`,
  );
  assert(
    !removedKanjiClassRx.test(html),
    `${relHtml}: forbidden removed decorative kanji class found in compiled HTML`,
  );
  assert(
    !removedCounterModeRx.test(html),
    `${relHtml}: forbidden removed CounterModeCard / dark Japanese phrase block found in compiled HTML`,
  );
  if (soberNoMarkerPages.has(relHtml)) {
    assert(
      !/\bmn-marker\b/i.test(html),
      `${relHtml}: sober page must not use .mn-marker`,
    );
  }
  checkMarkerRulesInHtml(html, relHtml);

  const classAttrMatches = [...html.matchAll(/\bclass="([^"]*)"/gi)];
  for (const cm of classAttrMatches) {
    const tokens = cm[1].trim().split(/\s+/).map((t) => t.toLowerCase());
    if (tokens.includes('text-white')) {
      const offendingBg = tokens.find((t) => lowContrastWhiteBgTokens.has(t));
      assert(
        !offendingBg,
        `${relHtml}: low-contrast WCAG AA failure ("text-white" combined with "${offendingBg}") in class="${cm[1]}"`,
      );
    }
  }

  // Handoff Check 1: Consent Mode v2 gate + conditional GA4 snippet
  assert(
    html.includes("gtag('consent', 'default'") &&
      html.includes("analytics_storage: 'denied'") &&
      html.includes("ad_storage: 'denied'") &&
      html.includes("ad_user_data: 'denied'") &&
      html.includes("ad_personalization: 'denied'"),
    `${relHtml}: missing Google Consent Mode v2 default-denied gate`,
  );
  assert(
    html.includes('mnApplyAnalyticsConsent') &&
      html.includes("gtag('config', gaId"),
    `${relHtml}: missing conditional GA4 config gated behind consent`,
  );

  // Handoff Check 3: Valid canonical & absolute og:image on all content pages
  const routeKey = relHtml === 'index.html' ? '/' : `/${relHtml.replace(/\.html$/, '')}`;
  const currentIds = distPageMap.get(routeKey)?.ids ?? new Set();
  if (!is404) {
    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    assert(
      canonicalMatch &&
        canonicalMatch[1].startsWith(expectedSiteUrl) &&
        !canonicalMatch[1].toLowerCase().endsWith('.html'),
      `${relHtml}: missing or invalid canonical URL (${canonicalMatch?.[1] ?? 'none'})`,
    );
    const ogImgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    assert(
      ogImgMatch && ogImgMatch[1].startsWith(`${expectedSiteUrl}/`),
      `${relHtml}: missing or non-absolute og:image (${ogImgMatch?.[1] ?? 'none'})`,
    );
  }

  // Unique SERP <title> & <meta description> guards (entity-decoded length)
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert(titleMatch && titleMatch[1].trim().length > 0, `${relHtml}: missing or empty <title>`);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert(descMatch && descMatch[1].trim().length > 0, `${relHtml}: missing or empty meta description`);
  const decodedTitle = decodeHtmlEntities(titleMatch[1].trim());
  const decodedDesc = decodeHtmlEntities(descMatch[1].trim());

  if (!is404) {
    assert(
      decodedTitle.length <= 65,
      `${relHtml}: <title> exceeds 65-char hard cap (${decodedTitle.length}): "${decodedTitle}"`,
    );
    if (decodedTitle.length > 60) {
      console.warn(`WARN ${relHtml}: <title> > 60 chars (${decodedTitle.length}): "${decodedTitle}"`);
    }
    assert(
      !seenTitles.has(decodedTitle),
      `${relHtml}: duplicate <title> "${decodedTitle}" (also on ${seenTitles.get(decodedTitle)})`,
    );
    seenTitles.set(decodedTitle, relHtml);
    if (decodedTitle.length > maxTitleLen) maxTitleLen = decodedTitle.length;

    assert(
      decodedDesc.length <= 160,
      `${relHtml}: <meta description> exceeds 160-char hard cap (${decodedDesc.length})`,
    );
    if (decodedDesc.length > 155) {
      console.warn(`WARN ${relHtml}: <meta description> > 155 chars (${decodedDesc.length})`);
    }
    assert(
      !seenDescs.has(decodedDesc),
      `${relHtml}: duplicate <meta description> (also on ${seenDescs.get(decodedDesc)})`,
    );
    seenDescs.set(decodedDesc, relHtml);
    if (decodedDesc.length > maxDescLen) maxDescLen = decodedDesc.length;
  }

  // Accessibility skip link, <main id="main-content">, single H1 & zero heading skips
  assert(
    html.includes('href="#main-content"') && /<main\b[^>]*\bid=["']main-content["']/i.test(html),
    `${relHtml}: missing skip link href="#main-content" or <main id="main-content">`,
  );
  const headingLevels = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
  const h1Count = headingLevels.filter((lvl) => lvl === 1).length;
  assert(h1Count === 1, `${relHtml}: expected exactly 1 <h1>, got ${h1Count}`);
  for (let i = 1; i < headingLevels.length; i += 1) {
    assert(
      headingLevels[i] <= headingLevels[i - 1] + 1,
      `${relHtml}: heading hierarchy skip h${headingLevels[i - 1]} -> h${headingLevels[i]}`,
    );
  }

  // Track inbound links from <main> for orphan detection
  const mainSlice = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || ['', html])[1];
  const seenInboundFromHere = new Set();
  for (const lm of mainSlice.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)/gi)) {
    const rawTarget = decodeHtmlEntities(lm[1].trim());
    const targetRoute = rawTarget === '/' ? '/' : rawTarget.replace(/\/+$/, '');
    if (targetRoute !== routeKey && distPageMap.has(targetRoute) && !seenInboundFromHere.has(targetRoute)) {
      seenInboundFromHere.add(targetRoute);
      inboundMainLinks.set(targetRoute, (inboundMainLinks.get(targetRoute) || 0) + 1);
    }
  }

  // Robots check
  const hasNoIndex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  if (is404 || isStaging) {
    assert(hasNoIndex, `${relHtml}: expected noindex meta tag`);
  } else {
    assert(!hasNoIndex, `${relHtml}: unexpected noindex meta tag in production build`);
  }

  // JSON-LD parse check (supports unified @graph and standalone blocks)
  const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!is404) {
    assert(ldMatches.length > 0, `${relHtml}: expected at least one JSON-LD block`);
  }
  const parsedSchemas = [];
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (parsed && Array.isArray(parsed['@graph'])) {
        parsedSchemas.push(...parsed['@graph']);
      } else {
        parsedSchemas.push(parsed);
      }
    } catch (err) {
      throw new Error(`${relHtml}: invalid JSON-LD (${err.message})`);
    }
  }

  // Validate unified @graph Organization, WebSite, BreadcrumbList & non-empty fields
  if (!is404) {
    const hasOrgNode = parsedSchemas.some(
      (s) => s['@type'] === 'Organization' && String(s['@id'] || '').endsWith('/#organization'),
    );
    const hasWebSiteNode = parsedSchemas.some(
      (s) => s['@type'] === 'WebSite' && String(s['@id'] || '').endsWith('/#website'),
    );
    assert(hasOrgNode, `${relHtml}: missing Organization #organization node in JSON-LD @graph`);
    assert(hasWebSiteNode, `${relHtml}: missing WebSite #website node in JSON-LD @graph`);

    if (!isStaging && routeKey !== '/') {
      const hasBreadcrumb = parsedSchemas.some((s) => s['@type'] === 'BreadcrumbList');
      assert(hasBreadcrumb, `${relHtml}: missing BreadcrumbList JSON-LD node`);
    }

    for (const node of parsedSchemas) {
      for (const reqKey of ['name', 'headline', 'description', 'item']) {
        if (Object.prototype.hasOwnProperty.call(node, reqKey)) {
          assert(
            typeof node[reqKey] === 'string' && node[reqKey].trim().length > 0,
            `${relHtml}: empty JSON-LD field "${reqKey}" on @type=${node['@type']}`,
          );
        }
      }
      if (node['@type'] === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
        for (const item of node.itemListElement) {
          assert(
            typeof item.name === 'string' && item.name.trim().length > 0 &&
              typeof item.item === 'string' && item.item.trim().length > 0,
            `${relHtml}: empty BreadcrumbList item name/url`,
          );
        }
      }
    }
  }

  if (
    relHtml === 'visa-checker.html' ||
    relHtml === 'tokyo-budget-calculator.html' ||
    relHtml === 'itinerary-builder.html'
  ) {
    const hasWebApp = parsedSchemas.some((s) => s['@type'] === 'WebApplication');
    assert(hasWebApp, `${relHtml}: missing WebApplication JSON-LD node`);
  }

  if (guideRelPaths.has(relHtml)) {
    const hasArticle = parsedSchemas.some((s) => s['@type'] === 'Article');
    const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
    const minFaqs = relHtml === 'guides/best-cities-japan-working-holiday-2027.html' ? 5 : 4;
    assert(hasArticle, `${relHtml}: missing Article JSON-LD`);
    assert(
      faqSchema && Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= minFaqs,
      `${relHtml}: missing FAQPage JSON-LD with >= ${minFaqs} questions`,
    );
    assert(
      html.includes('data-answer-first'),
      `${relHtml}: missing AnswerFirstBox ([data-answer-first])`,
    );
    // Controlled contextual internal link count (AnswerFirstBox + .guide-prose up to #faq)
    const afBlock = (html.match(/<section[^>]*data-answer-first[\s\S]*?<\/section>/i) || [''])[0];
    const proseStart = html.indexOf('class="guide-prose');
    const faqStart = html.indexOf('id="faq"');
    const proseBlock = proseStart !== -1 && faqStart !== -1 ? html.slice(proseStart, faqStart) : '';
    const contextualTargets = new Set();
    for (const cm of `${afBlock} ${proseBlock}`.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)/gi)) {
      const targetRoute = cm[1] === '/' ? '/' : cm[1].replace(/\/+$/, '');
      if (targetRoute !== routeKey && distPageMap.has(targetRoute)) {
        contextualTargets.add(targetRoute);
      }
    }
    assert(
      contextualTargets.size >= 4 && contextualTargets.size <= 10,
      `${relHtml}: expected 4-10 unique contextual internal links in guide body (got ${contextualTargets.size})`,
    );
    if (contextualTargets.size < minGuideLinks) minGuideLinks = contextualTargets.size;
    if (contextualTargets.size > maxGuideLinks) maxGuideLinks = contextualTargets.size;
    assert(
      html.includes('id="guide-desktop-progress-bar"'),
      `${relHtml}: missing unified #guide-desktop-progress-bar`,
    );
    assert(
      html.includes('data-passport-context-bar'),
      `${relHtml}: missing PassportContextBar ([data-passport-context-bar])`,
    );
    assert(
      html.includes('data-sidebar-toc-aside') && html.includes('data-toc-depth="h2"'),
      `${relHtml}: missing GuideSidebarAside ([data-sidebar-toc-aside] with data-toc-depth="h2")`,
    );
    assert(
      html.includes('data-mobile-toc-root'),
      `${relHtml}: missing GuideMobileToc ([data-mobile-toc-root])`,
    );
    assert(
      html.includes('data-wa-cta="guide-community"'),
      `${relHtml}: missing CommunityBanner ([data-wa-cta="guide-community"])`,
    );
  }

  if (countryRelPaths.has(relHtml)) {
    const hasArticle = parsedSchemas.some((s) => s['@type'] === 'Article');
    const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
    assert(hasArticle, `${relHtml}: missing Article JSON-LD`);
    assert(
      faqSchema && Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= 5,
      `${relHtml}: missing FAQPage JSON-LD with >= 5 country questions`,
    );
    assert(
      html.includes('id="guide-desktop-progress-bar"'),
      `${relHtml}: missing unified #guide-desktop-progress-bar`,
    );
    assert(
      html.includes('row-proof-funds'),
      `${relHtml}: missing .row-proof-funds liquidity separation row`,
    );
    assert(
      html.includes('data-toc-depth="h2"'),
      `${relHtml}: missing H2-only TOC marker (data-toc-depth="h2")`,
    );
    assert(
      html.includes('data-wa-cta="guide-community"'),
      `${relHtml}: missing CommunityBanner ([data-wa-cta="guide-community"])`,
    );
    for (const phaseId of ['id="phase-a"', 'id="phase-b"', 'id="phase-c"', 'id="phase-d"']) {
      assert(html.includes(phaseId), `${relHtml}: missing hardened How-to-Apply ${phaseId}`);
    }
    assert(
      html.includes('data-answer-first'),
      `${relHtml}: missing AnswerFirstBox ([data-answer-first])`,
    );
    assert(
      html.includes('Field Notes · Reported by Movers'),
      `${relHtml}: missing E-E-A-T Field Notes callout`,
    );
  }

  if (relHtml === 'itinerary-builder.html') {
    const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
    assert(
      faqSchema && Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= 5,
      'itinerary-builder.html: missing FAQPage JSON-LD with >= 5 questions',
    );
    assert(
      html.includes('data-itinerary-builder-root') && html.includes('data-itinerary-print-sheet'),
      'itinerary-builder.html: missing interactive builder or print sheet markup',
    );
    assert(
      html.includes('mn-marker--stage1'),
      'itinerary-builder.html: missing stage1 hero marker',
    );
    assert(
      html.includes('data-wa-cta="guide-community"'),
      'itinerary-builder.html: missing CommunityBanner closing funnel',
    );
  }

  // Internal link check + decoded #hash anchor check + Handoff Check 2: zero internal href="...html"
  const allHrefMatches = [...html.matchAll(/href="([^"]*)"/gi)];
  for (const m of allHrefMatches) {
    const href = decodeHtmlEntities(m[1].trim());
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:')
    ) {
      continue;
    }
    if (href.startsWith('#')) {
      const id = href.slice(1);
      if (id) {
        assert(currentIds.has(id), `${relHtml}: broken local anchor "${href}"`);
        hashAnchorsChecked += 1;
      }
      continue;
    }
    const cleanTarget = href.split('#')[0].split('?')[0];
    if (cleanTarget.toLowerCase().endsWith('.html')) {
      internalDotHtmlCount += 1;
      throw new Error(`${relHtml}: forbidden internal .html link "${href}"`);
    }
    if (href.startsWith('/')) {
      assert(resolveInternalHref(href), `${relHtml}: broken internal link "${href}"`);
      const parsed = new URL(href, 'https://audit.invalid');
      const targetRoute = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
      const hash = parsed.hash ? parsed.hash.slice(1) : '';
      if (hash && distPageMap.has(targetRoute)) {
        assert(
          distPageMap.get(targetRoute).ids.has(hash),
          `${relHtml}: broken cross-page anchor "${href}"`,
        );
        hashAnchorsChecked += 1;
      }
    }
  }

  // Handoff Check 5: zero broken/placeholder [data-affiliate] links & mandatory rel="sponsored"
  const anchorMatches = [...html.matchAll(/<a\b[^>]*\bdata-affiliate="[^"]*"[^>]*>/gi)];
  for (const m of anchorMatches) {
    const tag = m[0];
    const hrefAttr = tag.match(/\bhref="([^"]*)"/i);
    const hrefVal = hrefAttr ? hrefAttr[1].trim() : '';
    assert(
      hrefVal !== '' && hrefVal !== '#' && hrefVal.startsWith('https://'),
      `${relHtml}: broken [data-affiliate] anchor href="${hrefVal}"`,
    );
    assert(
      /\brel=["'][^"']*\bsponsored\b[^"']*["']/i.test(tag),
      `${relHtml}: [data-affiliate] anchor missing rel="sponsored" (${tag})`,
    );
    assert(
      !/example\.com|placeholder|todo/i.test(hrefVal),
      `${relHtml}: placeholder URL in [data-affiliate] anchor href="${hrefVal}"`,
    );
    affiliateLinksChecked += 1;
  }

  // Strip scripts & styles before checking visible text
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  assert(!visible.includes('**'), `${relHtml}: leaked raw markdown "**" found in rendered text`);
  assert(!/teayudojapon/i.test(html), `${relHtml}: forbidden teayudojapon reference found`);
  assert(
    !/BX8QFfb9deIJMsNnsZp1XC/i.test(html),
    `${relHtml}: forbidden Spanish taj-web WhatsApp group link leak found`,
  );

  // V3 WhatsApp guards: every wa.me link must carry digits-only number and non-empty ?text=
  const waAnchorMatches = [...html.matchAll(/<a\b[^>]*\bhref="(https:\/\/wa\.me\/[^"]*)"[^>]*>/gi)];
  for (const m of waAnchorMatches) {
    const waUrlStr = m[1];
    let parsedWa;
    try {
      parsedWa = new URL(waUrlStr);
    } catch {
      throw new Error(`${relHtml}: invalid WhatsApp URL "${waUrlStr}"`);
    }
    const phoneDigits = parsedWa.pathname.replace(/^\//, '');
    assert(
      /^\d{8,15}$/.test(phoneDigits),
      `${relHtml}: invalid wa.me phone number "${phoneDigits}" in "${waUrlStr}"`,
    );
    const msgParam = parsedWa.searchParams.get('text') || '';
    assert(
      msgParam.trim().length > 5,
      `${relHtml}: wa.me link must include non-empty prefilled English ?text= message ("${waUrlStr}")`,
    );
    waLinksChecked += 1;
  }

  const dataWaMatches = [...html.matchAll(/<a\b[^>]*\bdata-wa-cta="[^"]*"[^>]*>/gi)];
  for (const m of dataWaMatches) {
    const tag = m[0];
    const hrefAttr = tag.match(/\bhref="([^"]*)"/i);
    const hrefVal = hrefAttr ? hrefAttr[1].trim() : '';
    assert(
      hrefVal !== '' && hrefVal !== '#',
      `${relHtml}: empty or placeholder [data-wa-cta] href="${hrefVal}"`,
    );
  }

  assert(!/coming soon/i.test(visible), `${relHtml}: forbidden "coming soon" placeholder found`);
  for (const rx of bannedCliches) {
    assert(!rx.test(visible), `${relHtml}: banned AI cliché matched (${rx})`);
  }
}

// Sprint D Check 1: All /move-from/* routes exist as real <a href> links in static / and /countries HTML
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const countriesHtml = fs.readFileSync(path.join(distDir, 'countries.html'), 'utf8');

// Enterprise typography & sitemap-0 verification
assert(
  indexHtml.includes('Plus+Jakarta+Sans') && indexHtml.includes('Inter:wght@'),
  'index.html: missing Plus Jakarta Sans + Inter enterprise font loading',
);
assert(
  fs.existsSync(path.join(distDir, 'sitemap-0.xml')),
  'Missing expected build artifact: dist/sitemap-0.xml',
);
for (const p of passports) {
  const linkRx = new RegExp(`<a\\b[^>]*\\bhref="/move-from/${p.slug}"`, 'i');
  assert(linkRx.test(indexHtml), `index.html: missing static <a href="/move-from/${p.slug}"> link`);
  assert(linkRx.test(countriesHtml), `countries.html: missing static <a href="/move-from/${p.slug}"> link`);
}

// Turn 5 Guard: ensure HeroInboundMap SVG was removed
assert(
  !/data-hero-inbound-map/i.test(indexHtml),
  'index.html: forbidden HeroInboundMap SVG ([data-hero-inbound-map]) must be removed',
);

// Sprint V4.3 Guards: PassportComparator on /visa-checker, deep links on / & /countries, Guide #14 layout
const visaCheckerHtml = fs.readFileSync(path.join(distDir, 'visa-checker.html'), 'utf8');
assert(
  visaCheckerHtml.includes('id="compare-passports"') &&
    visaCheckerHtml.includes('data-passport-comparator') &&
    visaCheckerHtml.includes('data-wh-5q-root') &&
    visaCheckerHtml.includes('universal-mofa-rules') &&
    visaCheckerHtml.includes('row-proof-funds'),
  'visa-checker.html: missing 5-question checker, universal MOFA rules, or PassportComparator markup',
);

const compareDeepLinkRx = /<a\b[^>]*\bhref="\/visa-checker#compare-passports"/i;
assert(
  compareDeepLinkRx.test(indexHtml),
  'index.html: missing direct link to /visa-checker#compare-passports',
);
assert(
  compareDeepLinkRx.test(countriesHtml),
  'countries.html: missing direct link to /visa-checker#compare-passports',
);

const bestCitiesHtml = fs.readFileSync(
  path.join(distDir, 'guides/best-cities-japan-working-holiday-2027.html'),
  'utf8',
);
for (const marker of ['city-grid', 'city-card', 'guide-table-cards', 'community-tip']) {
  assert(
    bestCitiesHtml.includes(marker),
    `guides/best-cities-japan-working-holiday-2027.html: missing required "${marker}" markup`,
  );
}

// Sprint V6.2 Guards: Itinerary Builder cross-links across ecosystem
const franceHtml = fs.readFileSync(path.join(distDir, 'move-from/france.html'), 'utf8');
assert(
  indexHtml.includes('href="/itinerary-builder"'),
  'index.html: missing Bento link to /itinerary-builder',
);
assert(
  visaCheckerHtml.includes('href="/itinerary-builder"'),
  'visa-checker.html: missing link to /itinerary-builder',
);
assert(
  franceHtml.includes('href="/itinerary-builder?country=france"'),
  'move-from/france.html: missing Phase B link to /itinerary-builder?country=france',
);

// Orphan check across /guides/* and /move-from/*
for (const g of GUIDES) {
  const route = `/guides/${g.slug}`;
  assert(
    (inboundMainLinks.get(route) || 0) >= 1,
    `Orphan guide route detected (0 inbound <main> links): ${route}`,
  );
}
for (const p of passports) {
  const route = `/move-from/${p.slug}`;
  assert(
    (inboundMainLinks.get(route) || 0) >= 1,
    `Orphan country route detected (0 inbound <main> links): ${route}`,
  );
}

console.log(
  `audit-dist: OK (${htmlFiles.length} HTML files, site=${expectedSiteUrl}, staging=${isStaging}, unique titles max=${maxTitleLen}, unique descs max=${maxDescLen}, guide contextual links=${minGuideLinks}-${maxGuideLinks}, 0 orphans, ${hashAnchorsChecked} #hash anchors OK, ${passports.length} Bible country routes & ${GUIDES.length} guides w/ AnswerFirst + FAQPage + @graph JSON-LD, ${requiredBrandAssets.length} brand/OG assets incl. og-default.png ${(ogDefaultStat.size / 1024).toFixed(1)} KB, Consent Mode v2 OK, ${internalDotHtmlCount} internal .html links, ${affiliateLinksChecked} [data-affiliate] rel="sponsored" OK, ${waLinksChecked} wa.me links OK, 0 AI clichés, 0 personal names, 0 IntersectionObserver, 0 taj-* leaks, 0 decorative kanji classes, 0 .mn-marker on dark/legal/404, 0 low-contrast elements)`,
);
