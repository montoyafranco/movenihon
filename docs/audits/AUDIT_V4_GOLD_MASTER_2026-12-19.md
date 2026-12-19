# MoveNihon V4 Gold Master — Audit Report (Sprint V4.3)

- **Date:** 2026-12-19
- **Repository:** `movenihon-web` (`https://movenihon.com`)
- **Stack:** Astro `^5.18.2` + Tailwind CSS `^4.3.5` + Vanilla JS (**0 React**, **0 `IntersectionObserver`**)
- **Editorial Voice:** `MoveNihon Editorial Team` (**0 personal names**, **0 AI clichés**)
- **Sibling Repositories:** Strictly read-only (`../wahorilab-v2` reference UX only — **0 modifications** outside `movenihon-web`)

---

## 1. Sprint V4.3 Deliverables

1. **Vanilla JS Passport Comparator (`src/components/PassportComparator.astro` + `src/lib/comparator.ts`):**
   - Compares **2 or 3 passports** out of the 20 available markets (built for dual-citizenship comparisons), with URL state synchronization (`?compare=uk,ireland,australia`), quick presets, 3rd-slot toggle, share-link copy button, and `popstate` support.
   - Desktop semantic `<table>` wrapped in `tabindex="0" role="region" aria-labelledby="pc-table-caption"` + mobile stacked criterion `<section>` cards.
   - Compares 7 dimensions: **WH Eligibility & Age**, **Annual Quota (traffic light: emerald / amber / rose)**, **Duration & 2nd Visa**, **Official Visa Fee (`Free (0)` vs. amount vs. `Confirm w/ Embassy`)**, **Proof of Funds (`.row-proof-funds` dashed liquidity row + mobile dashed card)**, **Day-1 Cushion Est.** in local currency + JPY, and **Application Channel** with official source link.
   - Integrated into `src/pages/visa-checker.astro` (`#compare-passports`), with direct links from `src/pages/countries.astro` and Bento Grid card #1 in `src/pages/index.astro`.
   - Zero flag emojis — inline 4:3 SVG flags via `FlagIcon.astro` and `getFlagSvg()` / `resolveFlagCode()`.

2. **Flagship Guide #14 (`src/pages/guides/best-cities-japan-working-holiday-2027.astro`, Stage 4):**
   - **1,288 rendered editorial prose words** (+ 5 FAQs = 1,569 words total incl. FAQ accordion), native English, zero AI clichés, dynamic `data-jpy` currency conversion via `PassportContextBar`.
   - Includes 5 `.city-card` blocks inside `.city-grid`: **Tokyo (Adachi-ku / Nerima vs. Central)**, **Osaka**, **Fukuoka**, **Sapporo**, and **Niseko / Hakuba / Furano (Ski Season Resort Baito)**.
   - Responsive `.guide-table-cards` monthly cost table with `caption` (`sr-only`), `scope="col"`, and `data-label` mobile stacking.
   - 3 `.community-tip` *MoveNihon Editorial Note* blocks + split-year WH strategy (`step-list`).
   - Full wayfinding stack (`ReadingProgress`, `GuideBreadcrumbBar`, `GuideMobileToc`, `PassportContextBar`, `GuideSidebarAside`, `GuideNextPrev`) and **5 FAQs with `FAQPage` JSON-LD**.
   - Registered in `src/data/guides.ts` and Stage 4 of `src/data/journey.ts` (**14 flagship guides across 5 stages, 0 orphans**).

3. **Consistency Audit Across All 14 Flagship Guides & 20 Country Playbooks:**
   - All **14 guides** verified in `audit-dist.mjs` for: `Article` JSON-LD, `FAQPage` JSON-LD (`>= 4` Qs; `>= 5` on Guide #14), `#guide-desktop-progress-bar` (`rAF` scroll progress, 0 `IntersectionObserver`), `PassportContextBar`, `GuideSidebarAside`, `GuideMobileToc`, `GuideBreadcrumbBar`, and `GuideNextPrev`.
   - Updated `scripts/validate-data.mjs` (14 guides + Stage 4 check), `tests/calculators.test.mjs` (21 unit tests incl. comparator helpers), and `scripts/audit-dist.mjs` (43 HTML routes + V4.3 checks).
   - Fixed stale `"9 currencies"` copy in `src/pages/guides/index.astro` to reflect the dynamic **13 supported FX currencies**.

---

## 2. Compiled Route Inventory (43 HTML Files)

- **9 Core Routes:** `/`, `/countries`, `/visa-checker`, `/tokyo-budget-calculator`, `/guides`, `/about`, `/privacy-policy`, `/disclaimer`, `/404`.
- **20 Bible Passport Playbooks (`/move-from/*`):** `usa`, `australia`, `uk`, `canada`, `new-zealand`, `ireland`, `singapore`, `germany`, `netherlands`, `france`, `hong-kong`, `malta`, `sweden`, `norway`, `denmark`, `finland`, `austria`, `iceland`, `italy`, `portugal`.
- **14 Flagship Guides (`/guides/*`):**
  1. `japan-language-schools-without-agency-bias` (Stage 1)
  2. `tokyo-cost-of-living-2027` (Stage 2)
  3. `japan-health-travel-insurance` (Stage 2)
  4. `first-14-days-in-japan` (Stage 3)
  5. `best-cities-japan-working-holiday-2027` (Stage 4 — **New V4.3**)
  6. `tokyo-sharehouses-vs-apartments` (Stage 4)
  7. `cheap-living-tokyo-street-hacks` (Stage 4)
  8. `japan-sim-esim-phone-number` (Stage 4)
  9. `banking-wise-money-japan` (Stage 4)
  10. `working-in-japan-2027-wh-vs-student` (Stage 5)
  11. `uber-eats-japan-2027` (Stage 5)
  12. `japan-taxes-juminzei-pension` (Stage 5)
  13. `tax-free-shopping-japan-2027` (Stage 5)
  14. `transit-daily-life-and-leaving-japan` (Stage 5)

---

## 3. Exact `npm.cmd run check` Result

- **Exit code:** `0`
- `validate-data`: `OK (20 Bible passports, 5 journey stages, 14 guides, 13 FX currencies, 8 affiliates verified)`
- `test`: `21 pass, 0 fail` (193.3247 ms)
- `astro check`: `Result (69 files): 0 errors, 0 warnings, 3 hints` (pre-existing hints in `src/components/CounterModeCard.astro`; 0 in new V4.3 files)
- `build`: `43 page(s) built in 2.99s` (`PassportComparator` client bundle: `15.81 kB | gzip: 4.15 kB`)
- `audit-dist`: `OK (43 HTML files, 20 Bible country routes w/ FAQPage JSON-LD, 20 static /move-from links on / & /countries, 0 HeroInboundMap SVG, PassportComparator OK, 14 guides w/ full wayfinding & FAQPage JSON-LD, 6 brand/OG assets incl. og-default.png 47.9 KB, Consent Mode v2 gate OK, 0 internal .html links, 110 [data-affiliate] links OK, 3 wa.me links OK, 0 Spanish WhatsApp group leaks, 0 broken links, 0 personal names, 0 IntersectionObserver, 0 orphan CSS classes, 0 low-contrast white-on-light-green elements)`
