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
