# MoveNihon V7 — Parity, Positioning & Comparative UI/UX Audit (2026-12-21)

**Scope:** Full V7 release covering removal of dark Japanese counter phrase blocks (`CounterModeCard`), operational content parity against `../taj-web` (STRICTLY READ-ONLY), strategic positioning refocus around Tokyo & everyday *baito* jobs, and side-by-side UI/UX + multi-viewport verification.

---

## 1. Dark Japanese Phrase Block Purge (`CounterModeCard`)
- Deleted `src/components/CounterModeCard.astro` and removed unused `.script-card*` and `dialog:modal` / `dialog::backdrop` CSS from `src/styles/global.css`.
- Replaced all dark "Show-at-the-Counter" Japanese blocks across:
  - `src/pages/guides/first-14-days-in-japan.astro`
  - `src/pages/guides/banking-wise-money-japan.astro`
  - `src/pages/guides/japan-health-travel-insurance.astro`
  with open-canvas white-background `.guide-table-cards` reference tables (**Key Japanese Terms You Will See on Forms** — kanji, romaji, and practical meaning).
- Added permanent regression guards in `scripts/audit-dist.mjs` and `tests/routes-and-content.test.mjs` verifying `0` references to `CounterModeCard`, `data-counter-mode-group`, `data-counter-expand`, `script-card`, or `Show-at-the-Counter`.

## 2. Operational Content Parity vs. `../taj-web`
- **Priority #1 — `first-14-days-in-japan.astro`:** Rebuilt in native English with `dateModified: "2026-12-21"` (preserving original `datePublished: "2026-12-19"`):
  - Calming 5-point arrival overview (`Callout`) lowering newcomer anxiety.
  - 5-step `ProcessTimeline` domino sequence + Path A (48h arrival voice SIM) vs. Path B (data eSIM → ward stamp → local MVNO).
  - Exact City Hall combo: `転入届` (*Tennyu-todoke*), `住民票` (*Juminhyo* with/without My Number), **NHI 70% `Keigen` reduction** via same-day `Shotoku Shinkoku` (FY2026 ¥430,000 cap; no ¥0 waiver; Aug 1, 2026 `Maina Hokensho` / `Shikaku Kakuninsho` transition), and **FY2026 National Pension (¥17,920/mo)** exemption matrix (`Zengaku Menjo`, partials 3/4–1/4, `Nofu Yuyo`, language-school `Gakusei Nofu Tokurei` warning, July–June cycle + `Keizoku Shinsa`, 2–3 month approval wait without paying requested slips).
  - Japan Post Bank (`Yucho Tetsuzuki` app, 10–14 day Cash Card mail, `Fuzai Renrakuhyo`, Katakana middle-name exact match), konbini cash-only `Nofusho` workflow, post-move address update checklist, 9-term open-canvas kanji table, honest mover Field Notes, and 6 `FAQPage` JSON-LD FAQs.
- **Core Guide Street-Level Parity Closed:**
  - `working-in-japan-2027-wh-vs-student.astro`: Oct 2026 Tokyo min wage (¥1,280/h; national avg ¥1,177/h), Tokyo vs. regional sector pay table, JIS *Rirekisho* + Yagish/konbini hack, job portal table (TownWork, Baitoru, Yolo Japan, GaijinPot, JapanDev/TokyoDev, Hello Work), *Rodo Kijunho* labor rights (breaks, *Yukyu Kyuka*, *Rosai Hoken*), and shift romaji terms.
  - `tokyo-sharehouses-vs-apartments.astro`: Borderless House, UR Housing (¥0 Reikin/commission/guarantor/renewal), Leopalace21, Fontana/GTN/Village House, 5–7 night landing rule, 5-point pre-booking checklist, outer Tokyo wards + Saitama/Chiba tip, and Jimoty ¥0 furniture/appliance guide.
  - `japan-taxes-juminzei-pension.astro`: NTA 2026/2027 Tax Reform (Reiwa 8/9: ¥740k min salary deduction, up to ¥1,040k basic deduction / ¥620k non-resident cap, NTA No. 12020), national `Kakutei Shinkoku` vs. municipal `Juminzei Shinkoku`, Column Kō error warning, and FY2026 ¥17,920/mo pension rules.
  - `japan-health-travel-insurance.astro`: Aug 2026 NHI credential transition, 70% `Keigen` via `Shotoku Shinkoku`, `Kogaku Ryoyohi` ~¥35,400/mo cap, Tokyo clinics/hospitals + AMDA (`03-6233-9266`), OTC medicine equivalents table, dental & mental health coverage (`TELL Japan`, `Yorisoi Hotline`).
  - `japan-sim-esim-phone-number.astro`, `banking-wise-money-japan.astro`, `uber-eats-japan-2027.astro`, `transit-daily-life-and-leaving-japan.astro`, and `tokyo-cost-of-living-2027.astro`: Path A/B SIM flow + Rakuten Mobile tiers, Yucho app + `Fuzai Renrakuhyo`, 4 Uber street habits + referral transparency, T-30→Airport exit checklist (`Sodai Gomi`, `Koza kaiyaku`, physical exit stamp for automated gates), and consistent ¥1,280/h Tokyo floor.

## 3. Strategic Positioning Refocus (Tokyo & Everyday Baito)
- Refocused `working-in-japan-2027-wh-vs-student.astro`, `best-cities-japan-working-holiday-2027.astro`, `src/pages/index.astro`, `src/data/guides.ts`, `src/lib/itinerary.ts`, `src/pages/itinerary-builder.astro`, and `src/components/IncomeTaxSimulator.astro` around **Tokyo outer wards (Adachi-ku, Nerima-ku, Itabashi, Kita-ku), everyday *baito*, night-shift logistics, and independent living**.
- Downgraded ski resorts (Niseko/Hakuba/Furano) to a brief, explicitly optional secondary note stating MoveNihon has no partnerships or placement packages with ski resorts.
- Replaced the winter-ski preset in `src/lib/itinerary.ts` with three urban/cultural Japan routes (`4-Season Japan Loop`, `Tokyo → Osaka/Kyoto → Fukuoka`, `Tokyo Base + Regional Trips`).

## 4. Comparative UI/UX Audit vs. `../taj-web` & Bugs Resolved
- **Critical Desktop Layout Fix (5 Guides):** Discovered and fixed a crushed desktop sidebar grid (`lg:grid-cols-12` + `lg:col-span-8` with missing `lg:col-span-4` on the sidebar wrapper) across `best-cities-japan-working-holiday-2027`, `cheap-living-tokyo-street-hacks`, `japan-taxes-juminzei-pension`, `tax-free-shopping-japan-2027`, and `uber-eats-japan-2027`, unifying all 14 guides on `lg:grid-cols-[minmax(0,1fr)_248px] xl:grid-cols-[minmax(0,1fr)_272px]`.
- **Sticky Journey Timezone Parity:** Expanded `HomeJourneySticky.astro` timezone mapping to cover all 20 supported passport markets (adding the 8 EU/Nordic timezones).
- **Verified Clean Across Components:** Open white canvas (`#FFFFFF` on guides), `max-w-[68ch]` prose, 2x2 `KpiBentoStrip`, vertical `flex-col` `CrossLinkBanner`, `whitespace-nowrap shrink-0` pricing on `ContextualCta`, `h2`-only `GuideSidebarAside` with 1800ms cooldown, 44px `GuideMobileToc` with `scroll-margin-top: 112px`, `0` `IntersectionObserver`, WCAG AA contrast >= 4.5:1, and `0` `.mn-marker` on dark/legal/404 surfaces.

## 5. Headless Multi-Viewport Verification (`375px`, `393px`, `1024px`, `1280px`, `1440px`)
Tested via headless Chrome CDP against compiled `dist/` on `/`, `/visa-checker`, `/move-from/australia`, `/guides/first-14-days-in-japan`, `/guides/working-in-japan-2027-wh-vs-student`, and `/guides/best-cities-japan-working-holiday-2027`:
- **30/30 checks passed (0 failures):** `scrollWidth <= innerWidth` across all 5 viewports, `0` dark counter blocks, `Plus Jakarta Sans` + `Inter` loaded in `document.fonts`, `0` navbar clipping, desktop sidebar `248px` (`1024px`) / `272px` (`1280px–1440px`), mobile TOC `44px`, and `0` JS runtime errors.
- **Read-Only Safety Confirmed:** `git -C ../taj-web status --short` returned empty (`0` modifications outside `movenihon-web`).
