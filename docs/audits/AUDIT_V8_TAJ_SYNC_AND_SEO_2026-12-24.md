# MoveNihon V8 Audit — `../taj-web` Delta Sync, SEO/GEO Hardening & Pre-Domain Prep

**Date:** 2026-12-24  
**Scope:** `movenihon-web` (Astro 5 + Tailwind CSS v4 + vanilla JS, 44 HTML routes)  
**Source Compared (STRICTLY READ-ONLY):** `../taj-web` (`e79e102..HEAD`: commits `bff8921`, `9f0375b`, `4431017`, `3f35da8`, `c022254`)

---

## 1. Phase 1 — Technical Delta Ported from `../taj-web` (`1c1ea73`)

### Ported to MoveNihon (adapted to `.mn-*`, English, and zero-React stack)
- **Single-scrollbar desktop TOC (`bff8921`):** Removed double scrollbar on `GuideSidebarAside.astro`, wrapped list in `<nav data-sidebar-toc-scroll class="... toc-scroll">`, added `.toc-scroll` utility in `src/styles/global.css`, and updated `src/lib/wayfinding.ts` to attach passive `wheel`/`touchstart`/`pointerdown` listeners (preserving `1800ms` manual cooldown and zero `IntersectionObserver`).
- **SSR zero-sections guard (`9f0375b`):** Prevented `"0 Sections"` / `"1/0"` flash in `GuideSidebarAside.astro`, `GuideMobileToc.astro`, and `TableOfContents.astro`.
- **Responsive overflow hardening (`bff8921`):** Applied `min-w-0 max-w-full w-full` containment to `.guide-table-wrap`, `CrossLinkBanner.astro`, `FinancialBreakdown.astro`, `ProcessTimeline.astro`, `TokyoBudgetCalculator.astro`, `IncomeTaxSimulator.astro`, `UberWhatsAppFunnel.astro`, `PassportComparator.astro`, and `WorkingHolidayChecker5Q.astro`.
- **Security & immutable cache headers (`9f0375b`):** Added `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and immutable `/_astro/(.*)` `Cache-Control` in `vercel.json`.
- **Accessibility & heading hierarchy (`c022254`):** Added skip link `href="#main-content"` + `<main id="main-content" tabindex="-1">` in `BaseLayout.astro`, fixed `h1 -> h3` skip on `/countries` with `<h2 class="sr-only">Verified 2027 Passport Playbooks</h2>`.
- **Unified XSS-safe JSON-LD `@graph` + `WebApplication` schema (`c022254`):** Consolidated separate JSON-LD blocks into one `@graph` document escaped with `\\u003c` (`Organization #organization`, `Organization /about#editorial-team`, `WebSite #website`, `Article`, `BreadcrumbList`, `FAQPage`), plus `WebApplication` schema on `/visa-checker`, `/tokyo-budget-calculator`, and `/itinerary-builder`.

### Intentionally Discarded from `../taj-web`
- All Spanish copy, voseo regex tests, and LATAM-only passport pages/tabs.
- Personal author `Person` schema (`Agus`) and personal founder attribution (MoveNihon uses impersonal `Organization` `"MoveNihon Editorial Team"`).
- `taj-web` GA4 ID (`G-C0P26WTETJ`), Impact verification meta tag, and Spanish `301` redirects.
- Hardcoded Spanish WhatsApp community link (`BX8QFfb9deIJMsNnsZp1XC`).

**Read-only verification:** `git -C ../taj-web status --short` returned empty (0 modifications outside `movenihon-web`).

---

## 2. Phase 2 — SEO & AI Search / GEO Hardening (`c35862d`)

- **Answer-First TL;DR blocks:** Created `src/components/guide/AnswerFirstBox.astro` and placed it immediately below `<GuideHeader>` / `<GuideHero>` across all **14 guides** and all **20 `/move-from/[country]` playbooks** (2–4 direct sentences, concrete 2027 JPY/local figures, respecting `null` ≠ `0`).
- **Query Fan-Out coverage:** Verified H2s and `FAQPage` JSON-LD address residency while living abroad, single-entry + *Special Re-entry*, proof of funds vs. real spend, Student 28h cap vs. WH uncapped hours (plus Uber Eats restriction), NHI 70% *Keigen* + Pension *Zengaku Menjo*, sharehouse *Zairyu Card* / *Juminhyo* registration, and Year-2 *Juminzei* (January 1 rule).
- **Controlled internal linking:** Every guide contains **5–7 unique contextual internal links** inside `<section data-answer-first>` + `.guide-prose` (0 under-linked, 0 bloated), using natural varied anchor text and routing authority toward `/visa-checker`, `/tokyo-budget-calculator`, `/itinerary-builder`, and core setup/work/housing guides.
- **SERP meta optimization:** Added dedicated `seoTitle` / `seoDescription` fields in `src/data/guides.ts` and tightened metas on all remaining indexable routes. Verified across all 43 indexable HTML pages:
  - Unique `<title>` max length: **55 chars** (0 > 60, 0 duplicates).
  - Unique `<meta name="description">` max length: **152 chars** (0 > 155, 0 duplicates).
- **Banned AI cliché scrub:** Removed all occurrences of `unlock*` and `seamless*` across `src/components/IncomeTaxSimulator.astro`, `src/data/passports.json`, and 4 guide pages (including changing `SIM-unlocked` → `SIM-free (no carrier lock)`).

---

## 3. Phase 3 — Pre-Domain Launch Prep (`f4af13f`)

- **Centralized domain source (`src/lib/site-config.ts` + `astro.config.mjs`):** All canonicals, `og:url`, `og:image`, JSON-LD `@id`/`url`, `robots.txt`, contact emails, `ItineraryBuilder`, and `sitemap` derive from `PUBLIC_SITE_URL` (default `https://movenihon.com`).
- **Staging anti-indexation guard:** Verified with `PUBLIC_IS_STAGING=true` — all 44 HTML pages emit `<meta name="robots" content="noindex, nofollow">` and `dist/robots.txt` returns `Disallow: /`.
- **Environment template:** Added `.env.example` documenting `PUBLIC_SITE_URL`, `PUBLIC_IS_STAGING`, `PUBLIC_GA_ID`, `PUBLIC_WHATSAPP_NUMBER`, and `PUBLIC_WHATSAPP_COMMUNITY_URL`.
- **Post-launch runbook:** Created `docs/seo/GSC_REFRESH_SOP.md` with the 5-step domain cutover checklist and reusable 30–60 day GSC refresh prompt.

---

## 4. Phase 4 — Automated QA Guards & Verification

- **Expanded `scripts/audit-dist.mjs`:** Dynamic `PUBLIC_SITE_URL`, entity-decoded unique `<title>` (`<= 65`, warn `> 60`) and `<meta description>` (`<= 160`, warn `> 155`), skip link + `<main id="main-content">`, single `<h1>` + zero heading skips, unified `@graph` JSON-LD completeness + non-empty fields, `[data-affiliate]` `rel="sponsored"`, decoded internal `#hash` anchor check, `<section data-answer-first>` check, guide contextual link range (`4–10`), zero orphan `/guides/*` and `/move-from/*` routes, and expanded banned AI cliché list.
- **Expanded `tests/routes-and-content.test.mjs`:** Env-based `SITE_URL`, file assertions for `site-config.ts`, `.env.example`, `AnswerFirstBox.astro`, `GSC_REFRESH_SOP.md`, `vercel.json` headers, and `<AnswerFirstBox>` usage.

### Final Command Results
- **Staging smoke test (`PUBLIC_IS_STAGING=true`):** `exit code 0` (`staging=true`, `44` HTML files verified).
- **Production `npm.cmd run check`:** `exit code 0`
  - `validate-data`: OK (20 Bible passports, 5 journey stages, 14 guides, 13 FX currencies, 8 affiliates)
  - `node --test`: **32/32 pass**, 0 fail
  - `astro check`: **0 errors, 0 warnings**, 1 pre-existing hint (`document.execCommand` deprecation in `ItineraryBuilder.astro`)
  - `astro build`: **44 pages built** cleanly
  - `audit-dist`: `OK (44 HTML files, site=https://movenihon.com, staging=false, unique titles max=55, unique descs max=152, guide contextual links=5-7, 0 orphans, 679 #hash anchors OK, 110 [data-affiliate] rel="sponsored" OK, 73 wa.me links OK, 0 AI clichés, 0 personal names, 0 IntersectionObserver, 0 taj-* leaks, 0 decorative kanji classes, 0 .mn-marker on dark/legal/404, 0 low-contrast elements)`
- **`git -C ../taj-web status --short`:** empty (0 changes outside `movenihon-web`).
