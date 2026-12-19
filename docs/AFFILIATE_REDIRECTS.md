# Affiliate Redirects Blueprint (`/go/<slug>` on Vercel)

`vercel.json` stays intentionally clean (`cleanUrls: true`, `trailingSlash: false`) because JSON does not allow comments and no partner currently has an active paid referral URL (`is_affiliate: false` in `src/data/affiliates.ts`).

## Activation Checklist
Before adding any redirect below to `vercel.json`:
1. Confirm the partner approved the MoveNihon referral account.
2. Update `url`, set `active: true`, and set `is_affiliate: true` inside **`src/data/affiliates.ts`** (single source of truth).
3. Add the matching `302` (`permanent: false`) entry to `redirects` inside `vercel.json`.
4. Verify `npm.cmd run check` passes and test `curl -I https://movenihon.com/go/<slug>` returns `HTTP/2 302`.

## Ready-to-Enable Redirect Table

| Slug | Source Path | Partner | Category | Status |
| :--- | :--- | :--- | :--- | :--- |
| `wise` | `/go/wise` | Wise | `money` | Pending referral URL (`is_affiliate: false`) |
| `mobal` | `/go/mobal` | Mobal | `esim` | Pending referral URL (`is_affiliate: false`) |
| `sakura-mobile` | `/go/sakura-mobile` | Sakura Mobile | `esim` | Pending referral URL (`is_affiliate: false`) |
| `oakhouse` | `/go/oakhouse` | Oakhouse | `housing` | Pending referral URL (`is_affiliate: false`) |
| `sakura-house` | `/go/sakura-house` | Sakura House | `housing` | Pending referral URL (`is_affiliate: false`) |
| `gg-house` | `/go/gg-house` | GG House | `housing` | Pending referral URL (`is_affiliate: false`) |
| `safetywing` | `/go/safetywing` | SafetyWing | `insurance` | Pending referral URL (`is_affiliate: false`) |
| `uber-eats-jp` | `/go/uber-eats-jp` | Uber Eats Japan | `work` | Pending referral URL (`active: false`, `is_affiliate: true` — WH/unrestricted visas only; Student 28h applies to traditional baito) |

## Example `vercel.json` Snippet (Once Approved)

```json
{
  "cleanUrls": true,
  "trailingSlash": false,
  "redirects": [
    { "source": "/go/wise", "destination": "https://wise.com/?ref=REPLACE_ME", "permanent": false }
  ]
}
```
