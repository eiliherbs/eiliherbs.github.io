# Eili Herbs

Static corporate site and B2B wholesale portal for Eili Herbs, cultivated in Choumniko, Serres. The canonical host is `eiliherbs.com`. `eiliherbs.gr` is a registrar redirect, not a second GitHub Pages site.

The site is a Vite + React + TypeScript single-page app. GitHub Pages serves the files. Supabase is called from the browser with the anon key. There is no server in this repository.

## Scripts

```bash
npm install
npm run dev      # demo merchant login is on
npm run build
npm run preview
npm run lint
```

`npm run dev` reads `.env.development`, which sets `VITE_DEMO_MODE=true`. Production builds do not load that file. Copy `.env.example` to `.env.local` for a local production-like run.

## Environment

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL. Public. |
| `VITE_SUPABASE_ANON_KEY` | Anon key. Public by design. |
| `VITE_DEMO_MODE` | `true` shows the demo merchant button. Leave unset or `false` for a real build. |

Never put the Supabase service-role key in any `VITE_` variable. It would be shipped to every visitor.

Without Supabase keys, the marketing pages still render. The inquiry form and the account request say they were saved in the browser only. They are not sent to the company. Connect Supabase before launch.

## Where to edit content

- `src/content/en.json`, `src/content/el.json`, `src/content/de.json` — all interface and editorial copy. Greek is the default. A saved choice in the browser wins on the next visit.
- `src/data/catalog.ts` — the four crops, Latin names, forms, packaging, and placeholder prices. The public pages do not print prices.
- `src/data/site.ts` — address, phone, email, map query, video URL, optional muted loop path.
- `supabase/schema.sql` — tables, row-level security, and `submit_wholesale_order`. Paste it into the Supabase SQL editor. The seed prices are placeholders.

Copy stays on cultivation, aroma, cut, packaging, and traditional kitchen or infusion use. Do not add disease or health claims.

Phone and email are empty on purpose. Fill `src/data/site.ts` when the company confirms them, and set `contactIsPlaceholder` to `false`.

`videoEmbedUrl` accepts an `https` embed or watch URL for YouTube, Vimeo, or Cloudflare Stream. Leave `videoLoopSrc` empty unless a small file is added under `public/`. Do not commit a full-resolution film.

## Folder map

```
public/404.html          GitHub Pages deep-link redirect
public/CNAME             eiliherbs.com
src/components           Header, dialogs, artwork
src/content              en / el / de copy
src/data                 Catalog and site facts
src/lib                  Supabase, auth, orders, inquiries
src/pages                Landing, portal, not found
supabase/schema.sql      Database, RLS, price-safe order function
```

## Orders

The browser sends `product_id`, `form`, and `quantity_kg`. `submit_wholesale_order` reads `price_per_kg` and the minimum from `products`, then writes `orders` and `order_items`. A merchant can read only their own orders. Direct inserts into `orders` are not granted.

Demo login does not create a Supabase session. The proforma stays in the browser and the reference starts with `EH-DEMO-`.

To approve a buyer: create the user in Supabase Authentication (sign-ups disabled), then insert a row in `merchants` with that user's id and `approved = true`.

Anonymous inserts for inquiries and account requests can be spammed. The forms include a honeypot. Before launch, add Supabase captcha or an Edge Function. That follow-up is not in this repository.

## Deployment

See `DEPLOYMENT.md`. The workflow is `.github/workflows/pages.yml`.
