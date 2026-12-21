# MoveNihon V6.1 — Visual Audit, 5-Question Eligibility Engine & Editorial Hardening (`2026-12-21`)

## 1. 5-Viewport Headless Chrome Visual Audit Summary

- **Tooling:** Headless Google Chrome via CDP (`--headless=new`, temporary script deleted post-verification).
- **Viewports audited (5):** `375×812`, `393×852`, `1024×768`, `1280×800`, `1440×900`.
- **Representative routes (8):** `/`, `/countries`, `/visa-checker`, `/tokyo-budget-calculator`, `/move-from/australia`, `/move-from/usa`, `/guides/first-14-days-in-japan`, `/guides/working-in-japan-2027-wh-vs-student` (40 route × viewport runs).

### Measured Findings & Fixes Applied

| # | Viewport(s) | Finding | Root Cause | Fix Applied | Post-Fix Status |
|---|---|---|---|---|---|
| 1 | `1024×768`, `1280×800`, `1440×900`, `375×812`, `393×852` | `STICKY_ANCHOR_OVERLAP` on `/#stage-2` (`top=92px < 128px` desktop, `112px < 116px` mobile) | Unlayered `main [id] { scroll-margin-top }` in `global.css` overrode Tailwind v4 `@layer utilities` (`scroll-mt-[132px]`) when `HomeJourneySticky` was active | Moved default `scroll-margin-top` into `@layer base` in `src/styles/global.css` and raised `[data-stage-section]` to `scroll-mt-[140px]` in `src/pages/index.astro` | **Resolved (0 overlap)** |
| 2 | All viewports | `Z_INDEX_TIE` (`CookieBanner z-40` tied with `Navbar z-40` and above `GuideMobileToc z-30`) | Flat `z-40`/`z-30` assignment | Standardized layering: `Navbar z-50` (dropdown `z-[60]`), `GuideMobileToc` & `HomeJourneySticky z-40`, `CookieBanner z-30` | **Resolved** |
| 3 | All viewports | `TABLE_NO_TABULAR` on `.guide-table` | Table class lacked default `font-variant-numeric: tabular-nums` | Added `font-variant-numeric: tabular-nums` directly on `.guide-table` in `src/styles/global.css` | **Resolved** |
| 4 | All viewports | `WCAG_CONTRAST` on `#D93829` (`text-brand`) small text over `#FAFAF9` (`4.42:1`) and dark `#0F172A` surfaces (`3.87:1`) | `#D93829` falls slightly below `4.5:1` on warm off-white and dark slate | Upgraded light-surface text/links/wordmarks to locked `#B52B1E` (`text-brand-dark`, `6.10:1`–`6.37:1`) and dark-surface wordmarks in `Footer.astro` / `TokyoBudgetCalculator.astro` to `text-rose-400` (`6.65:1`) | **Resolved (`0` AA failures)** |

- **Verified clean across all 40 runs:** `Plus Jakarta Sans` + `Inter` loaded via `document.fonts`, `scrollWidth === innerWidth` (`0` horizontal overflow), `0` `Navbar` clips at `1024px–1279px`, `0` ancestors breaking `position: sticky`, prose `max-width <= 68ch`, `DEEP FINDINGS (0)` on final V6.1 build.

## 2. 5-Question Eligibility Engine (`/visa-checker`)

- Exported pure tested logic `evaluateWorkingHolidayEligibility()` in `src/lib/calculators.ts` wired directly into `src/components/WorkingHolidayChecker5Q.astro` (0 React, vanilla JS).
- Filters: Q1 Passport (20 markets + `Other / Not listed` + dual-citizenship guidance), Q2 Age at embassy receipt (`Under 18` | `18–30` | `31+`), Q3 Physical home-country residency (`Living in passport country` | `Living abroad`), Q4 Previous WH visas (`0` | `1` | `2+`, dynamically reading `wh_highlights.repeat_possible`), Q5 Accompanying dependants (`No` | `Yes`).
- Added **Universal MOFA Working Holiday Rules** table on `/visa-checker` alongside `PassportComparator` and `DepartureCountdownPlanner`.

## 3. Hardening «How to Apply» & E-E-A-T Field Notes

- Upgraded `src/pages/move-from/[country].astro` (all 20 playbooks) to 4 structured `PhaseSection` stages (`Phase A`–`Phase D`) with `DocumentStepCard`s covering the 80/20 holiday-first rule, specific itineraries, Single-Entry + *Special Re-entry Permit* (`みなし再入国許可`), *fuzoku* prohibition, couples/friends separate-application guidance, and regionally tailored `Field Notes · Reported by Movers`.
- Added `variant="field-note"` to `src/components/guide/Callout.astro` and integrated honest, non-fabricated Field Notes across:
  - `/guides/first-14-days-in-japan`
  - `/guides/tokyo-sharehouses-vs-apartments`
  - `/guides/working-in-japan-2027-wh-vs-student`
  - `/guides/best-cities-japan-working-holiday-2027`
  - `/guides/japan-taxes-juminzei-pension`

## 4. Verification Gate

- `npm.cmd run check`: **`exit code 0`** (`validate-data: OK`, `28/28` unit/regression tests passing, `astro check` 0 errors, `astro build` 43 routes + sitemap, `audit-dist` OK with 0 `IntersectionObserver`, 0 personal names, 0 emojis, 0 low-contrast elements).
