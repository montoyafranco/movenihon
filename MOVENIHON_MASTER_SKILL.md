# MOVENIHON — PRODUCT & EDITORIAL OPERATING GUIDE (`MOVENIHON_MASTER_SKILL.md`)

> **OPERATING INSTRUCTION:**
> This document is the **Product & Editorial Operating Guide** for `movenihon` (`https://movenihon.com`). It is **NOT** an infallible legal source and never replaces government authorities: **if any statement here contradicts MOFA Japan, the Immigration Services Agency of Japan (ISA), or an official Embassy of Japan abroad, the primary official source ALWAYS prevails** and this file + `src/data/` must be updated.

---

## 1. BRAND, BUSINESS MODEL & POSITIONING

- **Brand:** MoveNihon (`https://movenihon.com`)
- **Taglines:** *"Stop dreaming about Japan. Make the move."* / *"Real numbers for people actually making the move."*
- **Editorial Attribution:** **`MoveNihon Team`** / **`MoveNihon Editorial Team`** — an independent, impersonal editorial desk focused on relocation into Japan. Strictly prohibited to mention personal founder names, invent fake personas, or publish fabricated user testimonials.
- **Official WhatsApp Support & Community Channel:**
  - Direct WhatsApp number is configured via `PUBLIC_WHATSAPP_NUMBER` (fallback `543513592220`, digits only, always with natural English pre-filled messages).
  - English community invite link is configured via `PUBLIC_WHATSAPP_COMMUNITY_URL`. **Never** reuse the Spanish group URL (`BX8QFfb9deIJMsNnsZp1XC`); when unset, fall back to a `wa.me` message requesting the English Japan Working Holiday group link.
  - All WhatsApp triggers carry `data-wa-cta="..."` and are tracked via global delegation in `BaseLayout.astro` emitting `whatsapp_cta_click` (strictly respecting Google Consent Mode v2).
- **Commercial Transparency (FTC / UK ASA / EU compliant):**
  - Positioning: **`Zero school agency bias — independent platform`**.
  - Every partner/affiliate block carries a clear disclosure (*"Independent guide — some links may earn a commission at no extra cost to you. Partner relationships never alter visa eligibility logic or calculator math."*).
  - All partner URLs live centrally in `src/data/affiliates.ts` (single source of truth, including `uber-eats-jp` gated for WH vs. Student) and render through `<PartnerLink id="..." />` or `getAffiliateHref()`.
- **Target Audience:** English-speaking movers worldwide across 12 strategic inbound markets (`usa`, `australia`, `uk`, `canada`, `new-zealand`, `ireland`, `singapore`, `germany`, `netherlands`, `france`, `hong-kong`, `malta` + global fallback) evaluating Working Holiday, Student Visa, or Digital Nomad paths into Japan in 2027+.
- **Language & Tone:** 100% natural native English (US/International neutral). Analytical clarity, Tokyo desk rigor, and candid colleague-level honesty — zero tourist fluff, zero hard-sell agency funnel tone, and zero robotic AI clichés.
- **Technical Stack:** Astro `^5.18.2` + Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) + `@astrojs/sitemap` + TypeScript + **vanilla JS (`<script is:inline>` / `<script>`)**. **ZERO React/Vue/Svelte.**

---

## 2. NATIVE ENGLISH COPYWRITING STANDARDS

1. **Zero used-car-salesman energy:** Always explain real pros, real cons, and **when NOT to pick an option**.
2. **Banned AI clichés (never publish in UI or guides):**
   - *"Land of the Rising Sun"*, *"Embark on an unforgettable journey"*, *"Dive into"*, *"Unlock your dream life"*, *"Game-changer"*, *"Look no further"*, *"Seamless experience"*, *"Whether you're a seasoned traveler or..."*, *"Without breaking the bank"*, *"Act now!"*.
3. **Concrete over adjectives:** Replace vague claims with real JPY/local numbers, named Tokyo wards, and exact administrative sequences.
4. **Smartphone-scannable:** 2–4 line paragraphs max; open every section with the direct answer or concrete figure.
5. **Honest attribution:** Cite *"MoveNihon Editorial Team"*, *"Based on 2026–2027 official rules and Tokyo residency data"*, or *"Common Tokyo arrival pattern"*.

---

## 3. INFORMATION ARCHITECTURE, SEO & STAGING SAFETY

1. **URL Convention:** Clean URLs, **no trailing slash** (`trailingSlash: 'never'`, `build: { format: 'file' }`, Vercel `cleanUrls: true`), subfolders only (never subdomains).
2. **Staging Protection (`PUBLIC_IS_STAGING`):**
   - If `PUBLIC_IS_STAGING === 'true'`: inject `<meta name="robots" content="noindex, nofollow">` and serve `Disallow: /` in `robots.txt`.
   - In production (`PUBLIC_IS_STAGING !== 'true'`): open indexing + `Sitemap: https://movenihon.com/sitemap-index.xml`.
3. **V3 Route Map (Indexable Core):**
   - `/` — `HomeJourneySticky` (passive `scroll` + `rAF`, zero `IntersectionObserver`) + Luminous Hero with active passport card + 2 Differential Super CTAs (Work & Housing) + `2×2` Bento Tools + 5-Stage Adaptive Roadmap Hub + Day-1 Stack + 1-on-1 Support & English WhatsApp Community.
   - `/countries` — Filterable directory of all 12 markets dynamically generated from `src/data/passports.json`.
   - `/visa-checker` — Interactive passport-to-visa matcher + side-by-side comparison matrix + vanilla JS `DepartureCountdownPlanner`.
   - `/tokyo-budget-calculator` — Calculator v2: 4-bucket model, 9 currencies (`USD`, `GBP`, `AUD`, `CAD`, `NZD`, `EUR`, `SGD`, `HKD`, `JPY`), language school tuition toggle, 28h part-time cashflow gap visualizer, URL state hydration + shareable link, and screenshot-ready summary card.
   - `/move-from/[country]` — Statically generated from `src/data/passports.json` (12 Bible-edition playbooks: 10 WH treaty countries + USA & Singapore Student/Nomad routes).
   - `/guides` & `/guides/*` — Categorized editorial guide hub across **5 sequential stages** + **13 flagship relocation guides** with `Article` and `FAQPage` JSON-LD, supported by `UberWhatsAppFunnel`, `CounterModeCard`, and `IncomeTaxSimulator` (0 React).
   - `/about`, `/privacy-policy`, `/disclaimer`, `/404`.
4. **Structured Data (JSON-LD in `BaseLayout.astro`):**
   - `Organization` + `WebSite` on `/`.
   - `Article` on guide/country pages with `author` as `Organization` (`"MoveNihon Editorial Team"`) — never a personal `Person`. Preserve `datePublished`; update `dateModified` only on substantive edits.
   - `FAQPage` via `extraJsonLd` on flagship guides.
   - Automatic `BreadcrumbList` on all non-home indexable pages.

---

## 4. EVIDENCE GOVERNANCE, MIGRATION LOGIC & 4-LAYER SEPARATION

### 4.1 Four Strict Information Layers (Visualized via `<SourceBadge />`)
1. **`Official Primary Source`** (`official`): Rules verified directly against MOFA Japan (`mofa.go.jp`), ISA Japan (`moj.go.jp`), or the Embassy of Japan in the applicant's home country (**Direction: `Home Country -> JP`**).
2. **`MoveNihon Real Math`** (`math`): Transparent budget/income estimates in JPY + home currency with explicit FX reference rate and verification date (`FX_REFERENCE_META`).
3. **`Tokyo Street Note`** (`street`): Common lived pitfalls and local patterns framed honestly as practical patterns — never as guaranteed legal outcomes.
4. **`Unverified — Confirm with Embassy`** (`unverified`): If an official embassy fee, quota, or exact proof-of-funds amount is not verified in a primary source, set the JSON field to `null` and render an explicit embassy-verification notice. **NEVER invent or guess official numbers.**

### 4.2 Three-Axis Data Governance (`src/data/passports.json`)
- `page_status`: `"published" | "draft"`
- `visa_data_status`: `"verified_official" | "partially_verified" | "pending_official"`
- `editorial_depth`: `"basic_sheet" | "developed_guide" | "flagship_guide"`
- `last_verified`: ISO date (`"2026-12-15"`) updated ONLY after primary source verification.
- `field_sources`: Traceability object per critical field (`working_holiday`, `student_visa`, `digital_nomad`) storing `{ url, authority, checked_at, direction: "country->JP" }`.

### 4.3 Non-Negotiable Migration Rules (Direction: `Country -> JP`)
- **USA (`usa`) & Singapore (`singapore`):** `working_holiday.eligible = false`. Primary legal paths to highlight: **Student Visa** (up to 2 years at a language school + 28h/week work permission) and **Digital Nomad Visa** (6 months, ¥10,000,000+ annual income).
- **Australia, UK, Canada, New Zealand, Ireland, Germany, Netherlands, France, Hong Kong, Malta:** `working_holiday.eligible = true` (baseline age 18–30; exact fees, quotas, proof of funds, and repeat/extension rules must come from official Embassy of Japan / MOFA primary pages, or remain `null` if unverified).
- **28-Hour Rule:** Explicitly state that part-time work on a Student Visa requires *"Permission to Engage in Activity Other Than That Permitted"* (`資格外活動許可`) and is capped at **28 hours/week** during school terms (up to 40h/week during official long vacations), excluding adult entertainment sectors (`風俗営業`).

### 4.4 Strict 4-Bucket Financial Separation
1. **`① Official Government Fees`** (visa application, COE/residence procedures — non-refundable)
2. **`② Pre-Departure Setup`** (flight, mandatory health/travel insurance, Japanese SIM/eSIM)
3. **`③ Tokyo Initial Landing Cushion`** (first 1–3 months housing + move-in fees + living expenses + Day-1 starter kit)
4. **`④ Embassy / Immigration Proof of Funds`** (bank balance required to get the visa — explicitly clarify this is **required liquidity, NOT an expense**)

---

## 5. DESIGN SYSTEM, PRIVACY & QUALITY GATE (`npm run check`)

- **Visual System ("Warm Modern Editorial"):**
  - `--color-brand: #D93829` (Japan Vermilion), `--color-brand-dark: #B52B1E`
  - `--color-ink: #0F172A`, `--color-ink-muted: #334155`, `--color-surface: #FAFAF9`
  - `--color-money: #059669`, `--color-money-dark: #047857`, `--color-footer-bg: #0F172A`
  - Typography: `Plus Jakarta Sans` (UI/headings) + `JetBrains Mono` / `tabular-nums` (all numbers).
- **Privacy & Analytics (GA4 & Vercel):** Load GA4 only when `PUBLIC_GA_ID` is set and Consent Mode v2 is granted. Emit ONLY categorical events (`passport_slug`, `currency`, `budget_band`, `tuition_mode`, `partner_id`, `cta_id`, `page_path`). Never log personal financial amounts. Track `partner_cta_click` on `[data-affiliate]` and `whatsapp_cta_click` on `[data-wa-cta]`.
- **Mandatory Quality Gate (`npm run check`):**
  1. `npm run validate` (`scripts/validate-data.mjs` — 12 passports, 5 stages, 13 guides, 9 currencies, affiliates)
  2. `npm run test` (`node --test tests/*.test.mjs` — budget, 28h cap, income/tax simulator, WH vs. Student separation, journey bijection)
  3. `npx astro check`
  4. `npm run build`
  5. `npm run audit` (`scripts/audit-dist.mjs` — 34 HTML routes, dynamic counts, 0 broken links, valid JSON-LD incl. `FAQPage`, `robots.txt`, 0 `**` leaks, 0 `IntersectionObserver`, 0 Spanish WhatsApp group leaks, valid `wa.me` links, and **0 personal name mentions in `dist/`**)
