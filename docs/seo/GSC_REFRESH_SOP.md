# MoveNihon — Post-Launch Domain Cutover & GSC Refresh SOP

Reusable operational runbook for launching MoveNihon once the final production domain is purchased, and running evidence-based Google Search Console (GSC) refreshes every 30–60 days.

---

## Part A — 5-Step Production Domain Launch Checklist (30-Second Switch)

Complete these steps **only after** purchasing the final domain:

1. **Attach Domain in Vercel**
   - In Vercel → Project Settings → Domains, add the apex domain (e.g. `example.com`) and configure `www.example.com` as a `308`/`301` redirect to the apex (never index both `www` and apex).
2. **Set `PUBLIC_SITE_URL` in Vercel (Production)**
   - Set `PUBLIC_SITE_URL=https://<your-final-domain>` (no trailing slash).
   - `astro.config.mjs`, `src/lib/site-config.ts`, canonicals, `og:url`, `og:image`, JSON-LD `@id`/`url`, `robots.txt`, and `@astrojs/sitemap` all read from this single source.
3. **Disable Staging Noindex Guard**
   - Set `PUBLIC_IS_STAGING=false` for **Production** only (keep `PUBLIC_IS_STAGING=true` on Preview deployments so `*.vercel.app` URLs are never indexed).
   - Optionally set `PUBLIC_GA_ID`, `PUBLIC_WHATSAPP_NUMBER`, and `PUBLIC_WHATSAPP_COMMUNITY_URL`, then trigger a fresh Production deploy.
4. **Verify Live Production Signals**
   - Check `https://<your-final-domain>/robots.txt` returns `Allow: /` and `Sitemap: https://<your-final-domain>/sitemap-index.xml`.
   - Confirm `<meta name="robots" content="noindex, nofollow">` is **absent** on `/` and guides, and **present** on `/404`.
   - Confirm canonicals, `og:image`, and JSON-LD `@graph` use the exact new origin (no `*.vercel.app`, no `www`).
   - Run locally:
     ```powershell
     $env:PUBLIC_SITE_URL='https://<your-final-domain>'
     $env:PUBLIC_IS_STAGING='false'
     npm.cmd run check
     ```
5. **Verify Google Search Console & Submit Sitemap**
   - Add a **Domain Property** in Google Search Console via DNS TXT record.
   - Submit `https://<your-final-domain>/sitemap-index.xml`.
   - Request indexing for `/`, `/visa-checker`, `/tokyo-budget-calculator`, `/itinerary-builder`, `/countries`, and top `/move-from/*` playbooks.

---

## Part B — 30–60 Day GSC Refresh Operational Prompt (MoveNihon Edition)

Once MoveNihon collects 30–60 days of Search Console impressions, export **Queries** and **Pages** CSVs (or connect the GSC MCP server) and paste the prompt below to run a surgical, evidence-backed refresh:

```text
Act as Technical SEO & GEO Lead for MoveNihon (Astro 5 + Tailwind v4, English global market).
Using ONLY the attached Google Search Console export (last 28–60 days, compare against prior period when available), execute a surgical refresh audit—do NOT rewrite guides from scratch and do NOT invent traffic metrics.

1. Cannibalization Check (Positions 1–30):
   - Flag queries where >= 2 MoveNihon URLs split meaningful impressions (> 50 impressions combined).
   - Recommend which URL stays canonical for that intent and how to clarify the competing URL's H1/title/internal anchor (or adjust Answer-First framing) without deleting valid country/visa playbooks.

2. Striking-Distance Push (Positions 11–30):
   - List top 10 query -> URL pairs with >= 100 impressions in positions 11–30.
   - Map real sub-questions (Query Fan-Out) missing from that page's H2s, Answer-First TL;DR box, or FAQPage JSON-LD.
   - Suggest 1–2 controlled contextual internal links from stronger MoveNihon pages using natural, varied anchor text (stay strictly within 4–8 contextual links per guide body).

3. Low-CTR Snippet Optimization (< 1% CTR with > 200 Impressions):
   - Identify URLs where SERP clicks lag impressions despite ranking in top 20.
   - Propose updated seoTitle (45–60 chars, including "| MoveNihon") and seoDescription (125–155 chars) using concrete 2027 JPY/local figures and exact legal boundaries (WH vs. Student 28h cap, null != 0).

4. Safety & Quality Gates:
   - Never violate MoveNihon rules: 0 React, 0 IntersectionObserver, 0 AI clichés (unlock, seamless, delve, robust, etc.), 0 personal names, 0 fabricated fees or quotas, and keep WH vs. Student 28h legally separated.
   - Apply approved edits surgically in src/data/guides.ts / src/pages/*, update dateModified ONLY on substantively edited guides, run `npm.cmd run check`, and summarize exact changes with GSC evidence.
```
