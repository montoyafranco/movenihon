# MoveNihon Bible Edition Audit — 2026-12-19

> **Scope:** Turn 6 — Wahori-grade Luminous Travel Hero + 5-Stage Journey UX + 12-Country Official Double-Check & Bible Edition Playbooks + 3 Missing Flagship Guides (9 total, 30 HTML pages).
> **Editorial Attribution:** `MoveNihon Editorial Team`
> **Cutoff Verification Date:** `2026-12-19`

---

## 1. 12-Country Official Verification Matrix (Direction: `Country -> JP`)

| Country | `visa_data_status` | Official WH Fee (`null ≠ 0`) | Official WH Proof of Funds (`null ≠ 0`) | Entry Validity | Real Application Channel | Primary Source Checked |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **USA** (`usa`) | `verified_official` | `null` (No WH; Student/DN fee-exempt) | `null` (No WH; COE ~¥1.5M–¥2.0M+) | `null` (No WH) | Washington D.C. Embassy + 16 US Consulates-General (jurisdiction-strict) | MOFA / ISA / `us.emb-japan.go.jp/itpr_en/visa.html` |
| **Australia** (`australia`) | `verified_official` | `0 AUD` (`Free (0)`) | `2,500 AUD` (w/ return ticket; ~A$4,000 one-way) | 12 months | Canberra, Sydney, Melbourne, Brisbane, Perth, Cairns | `au.emb-japan.go.jp/itpr_en/visa_working_holiday_en.html` |
| **UK** (`uk`) | `partially_verified` | `null` (Check 1 Jul 2026 table) | `null` ("reasonable funds"; checklists cite £2,500 / £1,500+ticket) | 12 months | London Embassy & Edinburgh Consulate-General (in-person) | `uk.emb-japan.go.jp/itpr_en/index_000072.html` + `index_000075.html` |
| **Canada** (`canada`) | `verified_official` | `0 CAD` (`Free (0)`) | `3,500 CAD` (w/ return ticket; +~C$1,500 one-way) | 12 months | Ottawa, Toronto, Vancouver, Calgary, Montreal (GP health note req.) | `ca.emb-japan.go.jp` |
| **New Zealand** (`new-zealand`) | `verified_official` | `0 NZD` (`Free (0)`) | `4,000 NZD` (`3,000 NZD` w/ paid return ticket) | 12 months | Wellington, Auckland, Christchurch (<14-day bank statement) | `nz.emb-japan.go.jp/itpr_en/vis_working_holiday.html` |
| **Ireland** (`ireland`) | `verified_official` | `0 EUR` (`Free (0)`) | `3,200 EUR` (`1,600 EUR` w/ return ticket) | 12 months | Embassy of Japan in Dublin (800/yr cap, insurance copy req.) | `ie.emb-japan.go.jp/itpr_en/00_000070.html` |
| **Singapore** (`singapore`) | `verified_official` | `null` (No WH; Student/DN via JVAC) | `null` (No WH; COE ~¥1.5M–¥2.0M+) | `null` (No WH) | JVAC Singapore (VFS Global, appt req., SGD 22 handling fee) | MOFA / ISA / `sg.emb-japan.go.jp/itpr_en/visa.html` |
| **Germany** (`germany`) | `verified_official` | `0 EUR` (`Free (0)`) | `3,200 EUR` (`2,000 EUR` w/ round-trip ticket) | 12 months | Berlin, Düsseldorf, Frankfurt, Hamburg, Munich (unstapled DIN-A4) | `de.emb-japan.go.jp` |
| **Netherlands** (`netherlands`) | `verified_official` | `0 EUR` (`Free (0)`) | `3,800 EUR` (`1,800 EUR` w/ return booking) | 12 months | Embassy in The Hague (200/yr cap; flight reservation only) | `nl.emb-japan.go.jp` |
| **France** (`france`) | `verified_official` | `0 EUR` (`Free (0)`) | `4,950 EUR` (`3,100 EUR` w/ paid round-trip) | 12 months | Paris, Marseille, Strasbourg, Lyon, Bordeaux (own-name account) | `fr.emb-japan.go.jp` |
| **Hong Kong** (`hong-kong`) | `partially_verified` | `0 HKD` (`Free (0)` + JVAC fee) | `null` (~HK$22,000+ cited in PDF summaries) | 3 months | JVAC Hong Kong — 4 fixed 2027 windows (`11–22 Jan`, `12–23 Apr`, `5–16 Jul`, `13–28 Sep`) | `hk.emb-japan.go.jp/itpr_en/working_holiday.html` + `files/100442135.pdf` |
| **Malta** (`malta`) | `partially_verified` | `0 EUR` (`Free (0)`) | `null` (No fixed statutory EUR floor published) | 3 months | Email pre-check → appointment → in-person in **Rome, Italy** (1 Jan 2026 start) | `mt.emb-japan.go.jp/itpr_en/WorkingHolidayVisa.html` + `consular_service.html` |

---

## 2. Visual, UX & Architecture Upgrades

- **Locked Brand Palette Preserved:** `--color-brand: #D93829`, `#B52B1E`, `#0F172A`, `#334155`, `#FAFAF9`, `#059669`, `#047857` untouched in `@theme`.
- **Wahori-Grade Luminous Hero:** Pure CSS `.hero-luminous-travel` (multi-layer gradients + sky/mint/coral auras) + `.hero-editorial-grid` dot texture with radial mask + curved SVG transition into Country Explorer.
- **Global Editorial CSS (`src/styles/global.css`):** `overflow-x: clip` (zero `overflow: hidden` on sticky ancestors), responsive `scroll-margin-top` (`7.75rem` mobile / `5.75rem` desktop), `.step-list` pure-CSS vertical timeline, `.row-proof-funds` dashed liquidity row (desktop & mobile cards), `.kpi-ribbon-wedge` corner ribbon.
- **Unified `rAF` Wayfinding (`src/lib/wayfinding.ts`):** Single `requestAnimationFrame` callback driving `#guide-desktop-progress-bar` (`3px`, gradient `#D93829 → #0EA5E9 → #059669`, `scaleX`), `GuideMobileToc` progress, and `GuideSidebarAside` (`X/N`, `%`, and internal sidebar-only auto-scroll). Zero `IntersectionObserver`.
- **5-Stage Journey (`src/data/journey.ts`):** Single source of truth connecting all 9 guides and core tools across Stages 1–5 (zero orphan guides), feeding `/`, `/guides`, `GuideBreadcrumbBar`, and `GuideNextPrev`.
- **0ms Non-Intrusive Timezone Context (`src/lib/timezone-passport.ts`):** Pre-shows passport currency/context in `Navbar` and `PassportContextBar` when `localStorage.mn_passport` is unset, respects explicit `'universal'` opt-out, never auto-redirects URLs.

---

## 3. Bible Content Inventory (30 Static HTML Pages)

- **Core Routes (9):** `/`, `/countries`, `/visa-checker`, `/tokyo-budget-calculator`, `/guides`, `/about`, `/privacy-policy`, `/disclaimer`, `/404`.
- **12 Bible Country Playbooks (`/move-from/[country]`):** Wahori card hero, 6 diagonal KPI Cards (no `line-clamp`, dashed Proof of Funds), `GuideMobileToc` + `GuideSidebarAside` + `#guide-desktop-progress-bar`, 6 deep sections (legal visa paths + primary sources, application channel + required docs, 6-step `.step-list`, 4-bucket table w/ `.row-proof-funds`, country street traps, `FaqAccordion` + `FAQPage` JSON-LD with 6 country-specific FAQs each).
- **9 Master Guides (`/guides/*`, all with `Article` + `FAQPage` JSON-LD):**
  - Stage 1: `japan-language-schools-without-agency-bias` (patched)
  - Stage 2: `tokyo-cost-of-living-2027` (patched), `japan-health-travel-insurance` (patched)
  - Stage 3: `first-14-days-in-japan` **(NEW)**
  - Stage 4: `tokyo-sharehouses-vs-apartments` (patched), `japan-sim-esim-phone-number` (patched), `banking-wise-money-japan` (patched)
  - Stage 5: `working-in-japan-2027-wh-vs-student` **(NEW)**, `transit-daily-life-and-leaving-japan` **(NEW)**

---

## 4. Quality Gate Results (`npm.cmd run check` → `exit code 0`)

1. **`npm run validate`:** `OK (12 Bible passports, 5 journey stages, 9 guides, 9 FX currencies, 7 affiliates verified)`
2. **`npm run test`:** `15 pass, 0 fail`
3. **`npx astro check`:** `56 files — 0 errors, 0 warnings, 0 hints`
4. **`npm run build`:** `30 page(s) built in 2.15s` + `sitemap-index.xml`
5. **`npm run audit`:** `OK (30 HTML files, 12 Bible country routes w/ FAQPage JSON-LD, 12 static /move-from links on / & /countries, 0 HeroInboundMap SVG, 9 guides w/ FAQPage JSON-LD, 6 brand/OG assets incl. og-default.png 47.9 KB, Consent Mode v2 gate OK, 0 internal .html links, 69 [data-affiliate] links OK, 0 broken links, 0 personal names, 0 IntersectionObserver)`
