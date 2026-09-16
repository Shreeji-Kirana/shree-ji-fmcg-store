# ShreeJi Store

> ## SITE DISABLED: PAYMENT PENDING TO ACELINK SOFTWARE SOLUTIONS PVT LTD
>
> The storefront and its API are intentionally switched off until the outstanding
> payment to Acelink Software Solutions Pvt Ltd is settled. Every page shows a
> "Payment Pending" notice and every `api/` endpoint responds with HTTP 503.
>
> What was changed:
>
> - `index.html` is now a static notice page and no longer loads the React app.
> - `vercel.json` rewrites every non-`/api` path to that notice page.
> - Each handler in `api/` returns 503 (see the `SITE_DISABLED` flag) before doing any work.
>
> To restore the site, restore those files from git history (or set `SITE_DISABLED`
> to `false` in the API handlers and put the `<script type="module" src="/src/main.tsx">`
> tag back in `index.html`), then redeploy.

Client-ready MVP foundation for a local FMCG and kirana ecommerce store.

## Stack

- Vite
- React
- TypeScript
- Tailwind CSS
- Supabase-ready data layer

## App Areas

- Storefront: categories, product variants, search, cart
- Checkout: guest checkout and order creation boundary
- Delivery: mobile-first assigned-order workflow shell

## Architecture

```text
src/
  app/                 Router and application composition
  components/          Shared UI and layout components
  features/            Business feature modules
  lib/supabase/        Supabase client setup
  pages/               Route-level pages
  services/            Data repositories and backend adapters
  types.ts             Domain model aligned to database tables
```

The app currently uses local mock repositories under `src/services`. Supabase can replace those repositories without rewriting the page layer.

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` when connecting Supabase.
