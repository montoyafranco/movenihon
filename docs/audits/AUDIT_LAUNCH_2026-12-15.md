# MoveNihon Launch Audit Report — Phase A MVP (Cutoff: 2026-12-15)

**Repository:** `movenihon` (`https://movenihon.com`)  
**Stack:** Astro 5 (`^5.18.2`) + Tailwind CSS v4 (`@tailwindcss/vite`) + `@astrojs/sitemap` + TypeScript + Vanilla JS (zero React, zero external UI libraries)  
**Verification Cutoff Date:** `2026-12-15`

---

## 1. 6-Passport Core Verification Matrix (`Country -> Japan`)

| Country | Slug | `visa_data_status` | Working Holiday | Official Fee (`local`) | Proof of Funds (`local`) | Primary Authority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| United States | `usa` | `verified_official` | **No** (Not eligible) | `null` (N/A) | `null` (N/A) | MOFA Japan & ISA Japan |
| United Kingdom | `uk` | `partially_verified` | **Yes** (18–30, 1 yr/stay, up to twice) | `null` (Confirm with Embassy) | `null` (Confirm with Embassy) | Embassy of Japan in the UK & ISA |
| Australia | `australia` | `verified_official` | **Yes** (18–30, 6+6+6 mo up to 18 mo, once) | `0` AUD | `2500` AUD (+couple A$3,500) | Embassy of Japan in Australia & ISA |
| Canada | `canada` | `verified_official` | **Yes** (18–30, 1 yr/stay, twice since Dec 2024) | `0` CAD | `3500` CAD (+couple C$4,500) | Embassy of Japan in Canada & ISA |
| New Zealand | `new-zealand` | `verified_official` | **Yes** (18–30, 1 yr/stay, twice since Dec 2024) | `0` NZD | `4000` NZD (NZ$3,000 w/ return ticket) | Embassy of Japan in New Zealand & ISA |
| Ireland | `ireland` | `verified_official` | **Yes** (18–30, 1 yr/stay, twice) | `0` EUR | `3200` EUR (€1,600 w/ return ticket) | Embassy of Japan in Ireland & ISA |

### Pending External Confirmation Fields (`null`)
- **`uk.working_holiday.official_fee_local`:** Left `null` (`GBP`) because the Embassy of Japan in the UK publishes fiscal-year consular fee updates separately on its Visa Fees schedule; rendered with explicit `"Unverified — Confirm with Embassy"` notice.
- **`uk.working_holiday.proof_of_funds_local`:** Left `null` (`GBP`) because `uk.emb-japan.go.jp` specifies *"reasonable/sufficient funds"* on its main Working Holiday page while exact GBP checklist figures appear on regional/eVISA checklists; rendered with explicit confirmation badge.

---

## 2. Indexable Routes Built (`dist/`)

- `/` (`index.html`) — Hero + `PassportQuickSelector` + 4-Layer Evidence Strip + Core Tools + Dynamic Country Grid + editorial methodology block
- `/visa-checker` (`visa-checker.html`) — Interactive Passport Matcher + Full Comparison Matrix
- `/tokyo-budget-calculator` (`tokyo-budget-calculator.html`) — 4-Bucket Calculator (`?currency=` support, 7 currencies, optional 28h/week Student Income module)
- `/move-from/usa` (`move-from/usa.html`)
- `/move-from/uk` (`move-from/uk.html`)
- `/move-from/australia` (`move-from/australia.html`)
- `/move-from/canada` (`move-from/canada.html`)
- `/move-from/new-zealand` (`move-from/new-zealand.html`)
- `/move-from/ireland` (`move-from/ireland.html`)
- `/about` (`about.html`), `/privacy-policy` (`privacy-policy.html`), `/disclaimer` (`disclaimer.html`), `/404` (`404.html`, `noindex`)
- `/robots.txt` & `/sitemap-index.xml`

---

## 3. Quality Gate (`npm run check`)

Pipeline stages:
1. `npm run validate` (`scripts/validate-data.mjs`) — schema, 3-axis status governance, `field_sources`, `usa` WH invariant, `fx_reference_meta`, `affiliates.json`
2. `npm run test` (`node --test tests/*.test.mjs`) — USA vs WH passport logic, strict 4-bucket separation, 28h legal work cap, multi-currency FX math
3. `npx astro check` — TypeScript & Astro strict template verification
4. `npm run build` — Static production build + sitemap generation
5. `npm run audit` (`scripts/audit-dist.mjs`) — Dynamic route verification, `robots.txt` check, JSON-LD parsing, 0 broken internal links, 0 leaked raw markdown `**`
