# MoveNihon Turn 3 (Phase C) Handoff Sync Audit — 2026-12-19

**Scope:** Technical hardening, Safari iOS-safe wayfinding, `BrandMark` hanko & OG/favicon pipeline, mobile-first tables & financial hierarchy, calculator `parseFinite` / `null ≠ ¥0` / WH vs. Student Visa legal separation, centralized `affiliates.ts`, Vercel Web Analytics, Google Consent Mode v2 (Basic), and expanded `scripts/audit-dist.mjs`.

## 1. `npm run check` Verdict (All 5 Stages — `exit code 0`)

| Stage | Command | Result |
| :--- | :--- | :--- |
| 1. Data Validation | `node scripts/validate-data.mjs` | `OK (12 passports, 9 FX currencies, 7 affiliates, 6 guides verified)` |
| 2. Unit Tests | `node --test tests/*.test.mjs` | `11 pass, 0 fail` (155.39 ms) |
| 3. Type Check | `npx astro check` | `50 files: 0 errors, 0 warnings, 0 hints` |
| 4. Static Build | `astro build` | `27 page(s) built in 2.01s` + `sitemap-index.xml` |
| 5. Dist Audit | `node scripts/audit-dist.mjs` | `OK (27 HTML files, 12 country routes, 6 guides w/ FAQPage JSON-LD, 6 brand/OG assets incl. og-default.png 47.9 KB, Consent Mode v2 gate OK, 0 internal .html links, 64 [data-affiliate] links OK, 0 broken links, 0 personal names, 0 IntersectionObserver)` |

## 2. Brand & OpenGraph Assets Verified in `public/` & `dist/`

| Asset | Dimensions | Size |
| :--- | :--- | :--- |
| `favicon.svg` | vector (`64×64`, 3 shapes, 0 `<text>`) | `357 bytes` |
| `favicon.ico` | `32×32` | `679 bytes` |
| `icon-48.png` | `48×48` | `1,005 bytes` |
| `icon-96.png` | `96×96` | `1,785 bytes` |
| `apple-touch-icon.png` | `180×180` | `3,584 bytes` |
| `og-default.png` | `1200×630` (< 180 KB limit) | `49,021 bytes` (`47.9 KB`) |

## 3. Handoff Block Checklist (A–F)

- **Block A (Brand Lock & OG Pipeline):** `BRAND_SYSTEM.md` (`30 lines`), `/* PALETA OFICIAL - NO ALTERAR */` + `overflow-x: clip` in `src/styles/global.css`, `BrandMark.astro` (3 shapes, 0 text) integrated into `Navbar.astro` and `Footer.astro`, all 6 assets generated (temp `sharp` removed from `$env:TEMP`), `BaseLayout.astro` favicon + absolute `og:image` (`https://movenihon.com/og-default.png`) + `twitter:card="summary_large_image"`.
- **Block B (Safari-Safe Wayfinding):** `src/lib/wayfinding.ts` (single passive `scroll` + `rAF` + `getBoundingClientRect().top`, **0 `IntersectionObserver`**), `ReadingProgress.astro`, `GuideBreadcrumbBar.astro`, `GuideSidebarAside.astro`, `GuideMobileToc.astro` (`43px` sticky, `X/N`, `truncate`, `3px` bar), `GuideNextPrev.astro`, surgically integrated across all 6 guides.
- **Block C (Mobile-First & Financial Hierarchy):** `.guide-table-cards` (`≤ 4` cols with automatic `data-label`), `.guide-table-scroll-hint` (`5+` cols with `tabindex="0"` / `role="region"`), 1-line hero pill + SEO-friendly `<details>` directory on Home and `/visa-checker`, neutral 1-line `AffiliateDisclosure.astro`, `CalloutBox.astro` with `border-l-4` + SVG icon + verification date, dashed `border-2 border-dashed border-slate-700` Bucket ④ liquidity block on calculator and `/move-from/[country]`.
- **Block D (Calculators & Tests):** `parseFinite`, `formatOfficialAmount` (`null ≠ ¥0` → `"Pending embassy confirmation"`), `getPlanningCycle` (`2026/2027` derived from `fx_reference_meta.as_of`), free hours slider (`0–40h`) with non-blocking warnings, explicit WH vs. Student Visa legal work separation (and Digital Nomad ¥0 local work), 5 new unit tests (`11/11` passing).
- **Block E (Affiliates, Analytics & Privacy):** Single-source `src/data/affiliates.ts` (`affiliates.json` removed), `PartnerLink.astro` using `getAffiliateHref` + `AFFILIATE_REL` + `data-affiliate`, `docs/AFFILIATE_REDIRECTS.md` (clean `vercel.json`), `@vercel/analytics` integrated, `CookieBanner.astro` + Basic Google Consent Mode v2 (`default denied`, `localStorage`, revocable via Footer `"Cookie preferences"`), accurate `src/pages/privacy-policy.astro`.
- **Block F (Repo Hygiene & Audit):** `.gitattributes` (`* text=auto eol=lf`), reinforced `.gitignore`, 5 new checks + zero `IntersectionObserver` guard in `scripts/audit-dist.mjs`, `FlagIcon.astro` / `src/lib/flags.ts` / `src/data/passports.json` untouched.

## 4. Open External Follow-Ups (Outside This Turn)
- Configure `PUBLIC_GA_ID` in Vercel Production env vars once GA4 property is ready.
- Submit `https://movenihon.com/sitemap-index.xml` in Google Search Console & verify Cloudflare DNS/SSL.
- Enable `/go/<slug>` `302` redirects in `vercel.json` only after each partner approves real referral URLs (`is_affiliate: true` in `src/data/affiliates.ts`).
- Separate verification sprint for the 3 `partially_verified` consular entries: `uk`, `hong-kong`, `malta`.
