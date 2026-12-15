# MoveNihon Phase B + Extra Audit Report (Cutoff: 2026-12-15)

**Repository:** `movenihon` (`https://movenihon.com`)  
**Stack:** Astro 5 (`^5.18.2`) + Tailwind CSS v4 (`@tailwindcss/vite`) + `@astrojs/sitemap` + TypeScript + Vanilla JS (0 React/Vue/Svelte)  
**Editorial Identity:** `MoveNihon Editorial Team` (impersonal independent desk — 0 personal founder names anywhere in repo or `dist/`)  
**Verification Cutoff Date:** `2026-12-15`

---

## 1. 12-Market Verification Matrix (`Home Country -> JP`)

| Country | Slug | `visa_data_status` | Working Holiday | Official Fee (`local`) | Proof of Funds (`local`) | Primary Authority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| United States | `usa` | `verified_official` | **No** (Not eligible) | `null` (N/A) | `null` (N/A) | MOFA Japan & ISA Japan |
| Australia | `australia` | `verified_official` | **Yes** (18–30, Unlimited cap, 6+6+6 mo up to 18 mo) | `0` AUD | `2500` AUD (+couple A$3,500) | Embassy of Japan in Australia & ISA |
| United Kingdom | `uk` | `partially_verified` | **Yes** (18–30, 6,000/yr cap, 1 yr/stay, up to 2 stays) | `null` (Confirm with Embassy) | `null` (Confirm with Embassy) | Embassy of Japan in the UK & ISA |
| Canada | `canada` | `verified_official` | **Yes** (18–30, 6,283/yr cap, 1 yr/stay, twice since Dec 2024) | `0` CAD | `3500` CAD (+couple C$4,500) | Embassy of Japan in Canada & ISA |
| New Zealand | `new-zealand` | `verified_official` | **Yes** (18–30, Unlimited cap, 1 yr/stay, twice since Dec 2024) | `0` NZD | `4000` NZD (NZ$3,000 w/ return ticket) | Embassy of Japan in New Zealand & ISA |
| Ireland | `ireland` | `verified_official` | **Yes** (18–30, 800/yr cap, 1 yr/stay, twice) | `0` EUR | `3200` EUR (€1,600 w/ return ticket) | Embassy of Japan in Ireland & ISA |
| Singapore | `singapore` | `verified_official` | **No** (Not eligible) | `null` (N/A) | `null` (N/A) | MOFA Japan & ISA Japan |
| Germany | `germany` | `verified_official` | **Yes** (18–30, Unlimited cap, 1 yr/stay, twice since Jan 2025) | `0` EUR | `3200` EUR (€2,000 w/ round-trip) | Embassy of Japan in Germany & MOFA |
| Netherlands | `netherlands` | `verified_official` | **Yes** (18–30, 200/yr cap, 1 yr, once) | `0` EUR | `3800` EUR (€1,800 w/ return ticket) | Embassy of Japan in the Netherlands |
| France | `france` | `verified_official` | **Yes** (18–30, 1,800/yr cap, 1 yr, once) | `0` EUR | `4950` EUR (€3,100 w/ round-trip) | Embassy of Japan in France |
| Hong Kong | `hong-kong` | `partially_verified` | **Yes** (18–30, 1,500/yr cap, 1 yr, once) | `null` (JVAC handling fee applies) | `22000` HKD | Consulate-General of Japan in Hong Kong |
| Malta | `malta` | `partially_verified` | **Yes** (18–30, 100/yr cap, effective Jan 1, 2026, 1 yr, once) | `null` (Confirm with Embassy) | `null` (Confirm with Embassy) | Embassy of Japan in Malta & MOFA |

---

## 2. Phase B Product & Editorial Upgrades

- **Impersonal Brand & Governance:** Purged all personal founder names (`Franco`, `Miho`, `Agus`) across `MOVENIHON_MASTER_SKILL.md`, `ARCHITECTURE.md`, `BaseLayout.astro`, `about.astro`, `index.astro`, and `docs/audits/AUDIT_LAUNCH_2026-12-15.md`. Automated HTML enforcement in `scripts/audit-dist.mjs`.
- **Flagship `CountryCard.astro` + `/countries` Hub:** Semantic 4px accent strip (Emerald `#059669` vs. Vermilion `#D93829`), 3-metric scannable grid (`Visa Path`, `Quota / Cap`, `Day-1 Est.`), `card_hook`, verification indicator, and vanilla JS interactive filters (`All`, `Working Holiday Eligible`, `2-Year / Repeat Stay`, `No Annual Quota Cap`, `Student & Digital Nomad Route` + instant search).
- **Calculator v2 (`TokyoBudgetCalculator.astro`):** Expanded to 9 currencies (`USD`, `GBP`, `AUD`, `CAD`, `NZD`, `EUR`, `SGD`, `HKD`, `JPY`), `?country=` preload banner, shareable scenario URL copy button, 3-way language school tuition toggle (`none` / `six-months` ~¥460k / `one-year` ~¥850k), always-accessible 28h/week vs. monthly living burn comparative bar visualizer, and strictly categorical GA4 events (`currency`, `budget_band`, `tuition_mode`).
- **6 Flagship Survival Guides (`/guides` + `/guides/*`):** Built with `ReadingProgress`, `GuideHeader`, `QuickSummaryCard`, responsive `TableOfContents`, `CalloutBox`, `FaqAccordion`, `Article` + `FAQPage` JSON-LD, and honest `<PartnerLink />` pros/cons disclosures.

---

## 3. Quality Gate (`npm run check`)

1. `npm run validate` — `OK (12 passports, 9 FX currencies, 7 affiliates, 6 guides verified)`
2. `npm run test` — `6/6` passing unit tests (`tests/calculators.test.mjs`)
3. `npx astro check` — `39 files: 0 errors, 0 warnings, 0 hints`
4. `npm run build` — `27 page(s) built`, sitemap generated at `dist/sitemap-index.xml`
5. `npm run audit` — `27 HTML files, 12 country routes, 6 guides w/ FAQPage JSON-LD, 0 broken links, 0 personal names`
