# MoveNihon — Brand & Design System (`BRAND_SYSTEM.md`)

> Locked visual & editorial contract for `https://movenihon.com`. Do not alter palette hexes or mark geometry without explicit design-system approval.

## 1. Official Color Palette (Locked)
- `--color-brand`: `#D93829` (Japan Vermilion — primary accent, CTAs, active nav)
- `--color-brand-dark`: `#B52B1E` (Vermilion hover / pressed)
- `--color-ink`: `#0F172A` (Deep Slate — headings, dark cards, footer background)
- `--color-ink-muted`: `#334155` (Muted Slate — body prose & secondary UI)
- `--color-surface`: `#FAFAF9` (Warm Editorial Surface — page background)
- `--color-money`: `#059669` (Emerald — financial tools, verified positive rules)
- `--color-money-dark`: `#047857` (Emerald dark — high-contrast money labels)
- `--color-footer-bg`: `#0F172A` (Matches `--color-ink`)

## 2. Typography
- **UI & Headings:** `Plus Jakarta Sans` (`--font-sans`)
- **Figures, Dates & Codes:** `JetBrains Mono` (`--font-mono`) with `tabular-nums`

## 3. Brand Mark (`BrandMark.astro`)
- **Form:** Rounded *hanko* square (`#0F172A`) + *Hinomaru* solar circle (`accentColor = '#D93829'`) + geometric route chevron (`#FAFAF9`).
- **Constraints:** Max **3 vector shapes**, **0 `<text>` elements**, legible at `16×16px`. Used in `Navbar.astro`, `Footer.astro`, and `public/favicon.svg`.

## 4. Flags & Iconography
- Render country flags exclusively via `src/components/FlagIcon.astro` (inline SVG circular badges).
- **Zero flag emojis** in UI or prose. Do **not** modify `FlagIcon.astro` or `src/lib/flags.ts`.

## 5. Editorial Tone & Attribution
- **Byline:** Exclusively `MoveNihon Editorial Team` (impersonal independent desk).
- **Strict bans:** 0 personal founder names, 0 fabricated personas, 0 school agency bias, 0 AI clichés.
- **Commercial separation:** Neutral 1-line `AffiliateDisclosure.astro`; Bucket ④ Proof of Funds uses `border-dashed` to separate required liquidity from real expenses.

## 6. Luminous Editorial Typography & 2-Span Marker System
1. **Mandatory 2 nested `<span>` technique (`.mn-*` prefix only):**
   - Outer span: `.mn-marker.mn-marker--{variant}` (pastel lower-third highlight bar at `background-position: 0 92%`, `background-size: 100% 26%`, `border-radius: 4px`, `box-decoration-break: clone`).
   - Inner span: `.mn-ink-gradient.mn-ink--{variant}` (vivid WCAG AA ink gradient with solid AA color fallback via `@supports`). **Never** combine `background-clip: text` and the pastel bar on the same `<span>`.
2. **Official variant map:**
   - `--hero` (Vermilion / crimson editorial): Home, `/guides`, `/about`.
   - `--stage1` (Crimson / rose): Visas & Embassy (`/move-from/*`, `/visa-checker`, `/countries`, language schools guide).
   - `--stage2` (Deep emerald): Budget & Prep (`/tokyo-budget-calculator`, cost of living, health/travel insurance).
   - `--stage3` (Ocean / sky): First 14 Days arrival guide.
   - `--stage4` (Deep teal): Housing, cities, cheap living, phone/SIM, banking.
   - `--stage5` (Burnt orange): Work, Uber Eats, taxes/pension, tax-free shopping, transit & leaving Japan.
3. **Anti-saturation & anti-AI discipline:**
   - Limit markers to **2–4 key words** inside each `<h1>` (never the entire heading).
   - Use selectively on key structural `<h2>`s on Home/hubs only — **never** on every `<h2>` inside long guides.
   - **0 `.mn-marker` on dark surfaces** (`bg-ink`, `bg-slate-950`). Keep `/privacy-policy`, `/disclaimer`, and `/404` sober without `.mn-marker`.
4. **Luminous white surfaces & zero decorative kanjis:**
   - Keep Hero surfaces crisp luminous white with minimal tint and no competing dot grids.
   - Do **not** invent decorative kanji watermarks or badges in stage headers or sticky navigation; use `01`–`05` numbers or sober geometric SVGs. Retain real Japanese terms inside `CounterModeCard` and explanatory prose (e.g., `転入届`, `資格外活動許可`, `住民税`).
