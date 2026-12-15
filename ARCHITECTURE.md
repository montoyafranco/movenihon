# MOVENIHON — PRODUCT & EDITORIAL OPERATING GUIDE (`MOVENIHON_MASTER_SKILL.md`)

> **OPERATING INSTRUCTION:**
> This document is the **Product & Editorial Operating Guide** for `movenihon` (`https://movenihon.com`). It is **NOT** an infallible legal source and never replaces government authorities: **if any statement here contradicts MOFA Japan, the Immigration Services Agency of Japan (ISA), or an official Embassy of Japan abroad, the primary official source ALWAYS prevails** and this file + `src/data/` must be updated.

---

## 1. BRAND, BUSINESS MODEL & POSITIONING

- **Brand:** MoveNihon (`https://movenihon.com`)
- **Taglines:** *"Stop dreaming about Japan. Make the move."* / *"Real numbers for people actually making the move."*
- **Editorial Attribution:** **`MoveNihon Editorial Team`** (independent editorial desk focused on relocation into Japan). Strictly prohibited to invent fake personas, personal founder narratives, or fabricated user testimonials.
- **Commercial Transparency (FTC / UK ASA / EU compliant):**
  - Positioning: **`Zero school agency bias — independent platform`**.
  - Every partner/affiliate block carries a clear disclosure (*"Independent guide — some links may earn a commission at no extra cost to you. Partner relationships never alter visa eligibility logic or calculator math."*).
  - All partner URLs live centrally in `src/data/affiliates.json` and render exclusively through `<PartnerLink id="..." />`.
- **Target Audience:** Young English-speaking movers worldwide across 12 strategic inbound markets (`usa`, `australia`, `uk`, `canada`, `new-zealand`, `ireland`, `singapore`, `germany`, `netherlands`, `france`, `hong-kong`, `malta` + global fallback) evaluating Student Visa, Working Holiday, or Digital Nomad paths into Japan in 2027+.
- **Language & Tone:** 100% natural native English (US/International neutral). Direct, warm, practical, zero tourist fluff, zero robotic "AI wrapper" tone.
- **Technical Stack:** Astro `^5.18.2` + Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) + `@astrojs/sitemap` + TypeScript + **vanilla JS (`<script is:inline>`)**. **ZERO React/Vue/Svelte.**

---

## 2. INFORMATION ARCHITECTURE, SEO & STAGING SAFETY

1. **URL Convention:** Clean URLs, **no trailing slash** (`trailingSlash: 'never'`, `build: { format: 'file' }`, Vercel `cleanUrls: true`), subfolders only (never subdomains).
2. **Staging Protection (`PUBLIC_IS_STAGING`):**
   - If `PUBLIC_IS_STAGING === 'true'`: inject `<meta name="robots" content="noindex, nofollow">` and serve `Disallow: /` in `robots.txt`.
   - In production (`PUBLIC_IS_STAGING !== 'true'`): open indexing + `Sitemap: https://movenihon.com/sitemap-index.xml`.
3. **Phase A Route Map (MVP Indexable Core):**
   - `/` — Above-the-fold Hero + `PassportQuickSelector` + Featured Country Cards + 4-Layer Trust Strip + core tool cards + Survival Guides + MoveNihon Editorial Team methodology block.
   - `/visa-checker` — Interactive passport-to-visa matcher + side-by-side comparison matrix across the 6 core passports.
   - `/tokyo-budget-calculator` — Interactive 2027 Day-1 Landing Cushion & 28-Hour Student Part-Time Income Estimator with multi-currency toggle (`JPY`, `USD`, `GBP`, `AUD`, `CAD`, `NZD`, `EUR`) and 4-bucket financial separation.
   - `/move-from/[country]` — Statically generated from `src/data/passports.json` (`usa`, `uk`, `australia`, `canada`, `new-zealand`, `ireland`). Never hardcode country counts in UI or copy; derive dynamically from `passports.json`.
   - `/about`, `/privacy-policy`, `/disclaimer`, `/404`.
4. **Structured Data (JSON-LD in `BaseLayout.astro`):**
   - `Organization` + `WebSite` on `/`.
   - `Article` on guide/country pages (never alter `publishedAt`; update `dateModified` only on substantive edits).
   - Automatic `BreadcrumbList` on all non-home indexable pages.

---

## 3. EVIDENCE GOVERNANCE, MIGRATION LOGIC & 4-LAYER SEPARATION

### 3.1 Four Strict Information Layers (Visualized via `<SourceBadge />`)
1. **`Official Primary Source`** (`official`): Rules verified directly against MOFA Japan (`mofa.go.jp`), ISA Japan (`moj.go.jp`), or the Embassy of Japan in the applicant's home country (**Direction: `Home Country -> JP`**).
2. **`MoveNihon Real Math`** (`math`): Transparent budget/income estimates in JPY + home currency with explicit FX reference rate and verification date (`FX_REFERENCE_META`).
3. **`Tokyo Street Note`** (`street`): Common lived pitfalls and local patterns (e.g., sharehouse move-in fees, bank account sequencing, 28h work enforcement) framed honestly as practical patterns — never as guaranteed legal outcomes.
4. **`Unverified — Confirm with Embassy`** (`unverified`): If an official embassy fee, quota, or exact proof-of-funds amount is not verified in a primary source, set the JSON field to `null` and render an explicit embassy-verification notice. **NEVER invent or guess official numbers.**

### 3.2 Three-Axis Data Governance (`src/data/passports.json`)
Every country record carries 3 independent status axes:
- `page_status`: `"published" | "draft"`
- `visa_data_status`: `"verified_official" | "partially_verified" | "pending_official"`
- `editorial_depth`: `"basic_sheet" | "developed_guide" | "flagship_guide"`
- `last_verified`: ISO date (`"2026-12-15"`) updated ONLY after primary source verification.
- `field_sources`: Traceability object per critical field (`working_holiday`, `student_visa`, `digital_nomad`) storing `{ url, authority, checked_at, direction: "country->JP" }`.

### 3.3 Non-Negotiable Migration Rules (Direction: `Country -> JP`)
- **USA (`usa`):** `working_holiday.eligible = false`. US citizens CANNOT get a Japan Working Holiday visa. Primary legal paths to highlight: **Student Visa** (up to 2 years at a language school + legal permission to work up to 28h/week during term) and **Digital Nomad Visa** (6 months, ¥10,000,000+ annual income, non-renewable immediately).
- **UK, Australia, Canada, New Zealand, Ireland:** `working_holiday.eligible = true` (baseline age 18–30; exact fees, quotas, proof of funds, and repeat/extension rules must come from official Embassy of Japan / MOFA primary pages, or remain `null` if unverified).
- **28-Hour Rule:** Explicitly state that part-time work on a Student Visa requires *"Permission to Engage in Activity Other Than That Permitted"* (`資格外活動許可`) and is capped at **28 hours/week** during school terms (up to 40h/week during official long vacations), excluding adult entertainment sectors (`風俗営業`).

### 3.4 Strict 4-Bucket Financial Separation
Never mix these 4 categories in calculators or tables:
1. **`① Official Government Fees`** (visa application, COE/residence procedures — non-refundable)
2. **`② Pre-Departure Setup`** (flight, mandatory health/travel insurance, Japanese SIM/eSIM)
3. **`③ Tokyo Initial Landing Cushion`** (first 1–3 months housing + move-in fees + living expenses + Day-1 starter kit)
4. **`④ Embassy / Immigration Proof of Funds`** (bank balance required to get the visa — explicitly clarify this is **required liquidity, NOT an expense**)

---

## 4. DESIGN SYSTEM & PRIVACY / LEGAL COMPLIANCE

- **Visual System ("Warm Modern Editorial"):**
  - `--color-brand: #D93829` (Japan Vermilion), `--color-brand-dark: #B52B1E`
  - `--color-ink: #0F172A`, `--color-ink-muted: #334155`, `--color-surface: #FAFAF9`
  - `--color-money: #059669`, `--color-money-dark: #047857`, `--color-footer-bg: #0F172A`
  - Typography: `Plus Jakarta Sans` (UI/headings) + `JetBrains Mono` / `tabular-nums` (all numbers).
  - Mobile-first (70%+ TikTok/Shorts traffic): thumb-friendly pill buttons (`aria-pressed`), clean sliders, screenshot-friendly summary card. Zero purple AI gradients, zero sparkles, zero ad banners.
- **Privacy & Analytics (GA4):**
  - Load GA4 only when `import.meta.env.PUBLIC_GA_ID` is set.
  - Send ONLY categorical events (`passport_slug`, `currency`, `budget_band`, `partner_id`, `page_path`). Never log exact personal income or savings figures.
- **Legal Disclaimers:** Always clarify that MoveNihon provides general informational tools, not licensed immigration (`行政書士`) or tax (`税理士`) advice.

---

## 5. MANDATORY QUALITY GATE (`npm run check`)

Before ANY push to `main`, `npm run check` must pass with exit code `0`:
1. `npm run validate` (`scripts/validate-data.mjs` — schema validation, required `field_sources`, no fabricated strings in numeric fields, valid `affiliates.json`).
2. `npm run test` (`node --test tests/*.test.mjs` — unit tests for US vs. WH-eligible passport logic, 4-bucket budget math, 28h work cap math, currency conversion).
3. `npx astro check` (strict TypeScript & Astro template check).
4. `npm run build` (static Astro build + sitemap generation).
5. `npm run audit` (`scripts/audit-dist.mjs` — verifies all generated HTML routes, dynamic country count matching `passports.json`, 0 broken internal links, parseable JSON-LD, valid `robots.txt`, and 0 leaked raw markdown `**`).