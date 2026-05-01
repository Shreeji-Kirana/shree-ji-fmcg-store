# ShreeJi Store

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
- Admin: dashboard shell for products, variants, orders, stock, delivery assignment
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
