# MoveNihon V3 — Audit Report ("Cambio Radical: Lo Mejor de Todos los Mundos")

- **Date:** 2026-12-19
- **Repository:** `movenihon-web` (`https://movenihon.com`)
- **Stack:** Astro 5 + Tailwind CSS v4 + Vanilla JS (**0 React**, **0 `IntersectionObserver`**)
- **Editorial Voice:** `MoveNihon Team` / `MoveNihon Editorial Team` (**0 personal names**)

## 1. Read-Only Sibling Reference Audit
Referenced strictly read-only (zero writes, edits, deletions, or commits outside `movenihon-web`):
- `../taj-web`: `index.astro`, `HomeJourneySticky.astro`, `UberWhatsAppFunnel.astro`, `ModoVentanilla.astro`, `IncomeJuminzeiSimulator.astro`, `uber-eats-japon.astro`, `impuestos.astro`, `vida-barata-japon.astro`, `tax-free-compras-japon.astro`, `salud.astro`, `trabajo.astro`, `primeros-tramites-japon.astro`, `alojamiento-sharehouse-japon.astro`.
- `../wahorilab-v2/wahorilab-v2-completo/wahorilab-v2`: `global.css`, `index.astro`, `Hero.astro`, `DeparturePlanner.tsx`.

## 2. Radical Hybrid Rebuild & Interactive Arsenal
- **Home (`/`):**
  - `HomeJourneySticky.astro` (passive `scroll` + `requestAnimationFrame` + `getBoundingClientRect().top`, mobile 3+2 drawer, active passport CTA).
  - Luminous Wahori hero + adaptive single-passport capsule (10 WH treaties vs. non-treaty Student/Nomad redirect).
  - 2 Differential Super CTAs (`#super-ctas`): Work in Japan (Week 1) + Housing & Sharehouses (¥0 Key Money, No Guarantor).
  - Wahori `2×2` Bento Grid (4 free tools, zero signup).
  - 5-stage adaptive roadmap hub with compact `<details>` preserving all 12 real static `<a href="/move-from/*">` links.
  - Compact Day-1 Stack (`mobal`, `oakhouse`, `wise`) + `<AffiliateDisclosure />`.
  - 1-on-1 Support (`#support`) + English WhatsApp Community (`#community`) using `PUBLIC_WHATSAPP_NUMBER` & `PUBLIC_WHATSAPP_COMMUNITY_URL` (safe English `wa.me` fallback; zero Spanish group leaks).
- **Interactive Vanilla-JS Components (0 React):**
  - `UberWhatsAppFunnel.astro` — Strict WH/unrestricted vs. Student 28h / Tourist / Nomad legal gating.
  - `CounterModeCard.astro` — High-contrast Japanese cards + Copy button + native `<dialog>` fullscreen mode (with Safari `closedby` fallback).
  - `IncomeTaxSimulator.astro` — Powered by `calculateJapanIncomeAndTax` (`parseFinite`, `0h`/`¥0` safe, hides Uber Eats in Student mode, non-blocking >28h warning, calm Year-2 Juminzei rule, 9-currency FX sync).
  - `DepartureCountdownPlanner.astro` — Runtime 18-month reverse countdown timeline in `/visa-checker#departure-planner` with `localStorage` persistence.
- **CSS & Analytics:**
  - Extended `src/styles/global.css` (locked `@theme` untouched) with `.city-grid`, `.city-card`, `.script-card`, `.badge-*`, `.row-total`, `.row-recommended`, and native `<dialog>` scroll containment.
  - `BaseLayout.astro`: Global delegation for `[data-wa-cta]` / `wa.me` firing `whatsapp_cta_click` under Google Consent Mode v2 alongside `partner_cta_click`.
  - `src/data/affiliates.ts`: Added `uber-eats-jp` (`active: false`, `is_affiliate: true`, category `work`, WH vs. Student visa note).

## 3. Content Inventory (34 HTML Files Built)
- **9 Core Routes:** `/`, `/countries`, `/visa-checker`, `/tokyo-budget-calculator`, `/guides`, `/about`, `/privacy-policy`, `/disclaimer`, `/404`.
- **12 Bible Passport Playbooks (`/move-from/*`):** 10 WH treaties (`australia`, `uk`, `canada`, `new-zealand`, `ireland`, `germany`, `netherlands`, `france`, `hong-kong`, `malta`) + 2 non-treaty (`usa`, `singapore`) — all with `Article` + `FAQPage` JSON-LD (≥5 FAQs).
- **13 Flagship Guides (`/guides/*`):**
  - *4 New V3 Street Guides:* `uber-eats-japan-2027`, `japan-taxes-juminzei-pension`, `cheap-living-tokyo-street-hacks`, `tax-free-shopping-japan-2027`.
  - *4 Surgically Patched Guides:* `japan-health-travel-insurance` (MHLW meds + `Yunyu Kakunin-sho` + Clinic/Pharmacy Counter cards), `first-14-days-in-japan` (Visit Japan Web + Hanko + 3 Kuyakusho Counter cards), `banking-wise-money-japan` (Yucho Counter card + Katakana/Furikomi tips), `working-in-japan-2027-wh-vs-student` (No-N2 jobs: Resort Baito, Yakin, Eikaiwa, Rirekisho).
  - *5 Existing Guides:* `tokyo-cost-of-living-2027`, `japan-language-schools-without-agency-bias`, `tokyo-sharehouses-vs-apartments`, `japan-sim-esim-phone-number`, `transit-daily-life-and-leaving-japan`.

## 4. Exact `npm.cmd run check` Verdict
- **Exit code:** `0`
- `validate-data`: `OK (12 Bible passports, 5 journey stages, 13 guides, 9 FX currencies, 8 affiliates verified)`
- `test`: `17 pass, 0 fail` (includes `calculateJapanIncomeAndTax` zero/WH/Student/Juminzei checks + `uber-eats-jp` + HK 22,000 HKD check)
- `astro check`: `0 errors, 0 warnings, 3 hints`
- `build`: `34 page(s) built in 2.37s`
- `audit-dist`: `OK (34 HTML files, 12 Bible country routes w/ FAQPage JSON-LD, 12 static /move-from links on / & /countries, 0 HeroInboundMap SVG, 13 guides w/ FAQPage JSON-LD, 6 brand/OG assets incl. og-default.png 47.9 KB, Consent Mode v2 gate OK, 0 internal .html links, 76 [data-affiliate] links OK, 3 wa.me links OK, 0 Spanish WhatsApp group leaks, 0 broken links, 0 personal names, 0 IntersectionObserver)`
