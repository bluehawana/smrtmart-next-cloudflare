# SmrtMart on Cloudflare

SmrtMart is an online electronics shop (prices in SEK with Swedish VAT) built across several repositories. This repository is the **Cloudflare deployment**: a REST API and an authentication service running as Cloudflare Workers on D1, with the Next.js storefront included as a git submodule. It replaced the earlier Go backend on a VPS.

The live site is [www.smrtmart.com](https://www.smrtmart.com).

## Related repositories

| Repository | Part |
|---|---|
| [smrtmart-next-cloudflare](https://github.com/bluehawana/smrtmart-next-cloudflare) | This repo: Cloudflare Workers API and auth service, frontend as a submodule |
| [smartmart-next-frontend](https://github.com/bluehawana/smartmart-next-frontend) | Next.js storefront and admin pages |
| [smrtmart-backend-go-racknerd](https://github.com/bluehawana/smrtmart-backend-go-racknerd) | Earlier REST API in Go (Gin) and PostgreSQL, run on a VPS |
| [SmtMart-Next-Go-Mysql-Strip](https://github.com/bluehawana/SmtMart-Next-Go-Mysql-Strip) | First scaffold of the project (Next.js and Go) |

## Architecture

```mermaid
flowchart LR
    U[Browser] --> P[Next.js storefront<br/>Cloudflare Pages]
    P --> A[smrtmart-api-worker<br/>Hono]
    P --> AU[smrtmart-auth-worker<br/>Better Auth]
    A --> D1[(D1: shop data)]
    AU --> D2[(D1: auth data)]
    A --> S[Stripe]
    P --> R2[R2: product images]
```

## What is in this repository

- **`smrtmart-api-worker/`**: REST API on Cloudflare Workers with [Hono](https://hono.dev/) and a D1 database.
  - Products (list, search, featured, by id) and categories
  - Cart (guest session or user), including merging a guest cart into a user cart
  - Orders: Stripe checkout, cancel, Stripe webhook
  - Vendor endpoints (profile, own products, stock) and admin endpoints (users, vendors, products, orders, categories)
  - Schema and seed data in `migrations/` (users, vendors, categories, products, orders, carts, reviews)
- **`smrtmart-auth-worker/`**: authentication service on Workers using [Better Auth](https://www.better-auth.com/) with D1 (via Kysely). Email and password plus Google and GitHub sign-in; emails sent through Mailjet.
- **`smartmart-frontend-next/`**: git submodule pointing to [smartmart-next-frontend](https://github.com/bluehawana/smartmart-next-frontend).
- **`docs/`** and **`scripts/`**: deployment notes, migration notes and helper scripts.

## Tech stack

TypeScript, Cloudflare Workers, Hono, Cloudflare D1, Cloudflare R2, Better Auth, Kysely, Zod, Stripe, Wrangler. Frontend: Next.js and Tailwind CSS (see the frontend repo).

## Running locally

Clone with the submodule:

```bash
git clone --recurse-submodules https://github.com/bluehawana/smrtmart-next-cloudflare.git
```

API worker:

```bash
cd smrtmart-api-worker
npm install
npm run db:push     # apply migrations/schema.sql to the local D1 database
npm run dev         # wrangler dev, port 8787
```

Auth worker:

```bash
cd smrtmart-auth-worker
npm install
npm run dev
```

Secrets are set with `wrangler secret put <NAME>`. The API worker uses `BETTER_AUTH_SECRET`, `AUTH_SERVICE_URL`, `APP_URL`, `JWT_SECRET`, `COOKIE_DOMAIN`, `TRUSTED_ORIGINS`, `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (see `smrtmart-api-worker/.env.example`). The auth worker uses `BETTER_AUTH_SECRET`, `TRUSTED_ORIGINS`, `COOKIE_DOMAIN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `MAILJET_API_KEY` and `MAILJET_SECRET_KEY` (listed in `smrtmart-auth-worker/wrangler.toml`).

Frontend: see the [frontend repository](https://github.com/bluehawana/smartmart-next-frontend).

## Deployment

```bash
cd smrtmart-api-worker && npm run deploy     # wrangler deploy
cd smrtmart-auth-worker && npm run deploy
```

A GitHub Actions workflow (`.github/workflows/test.yml`) checks out the submodule and builds the frontend on every push and pull request.

## Documentation

- [Authentication setup](docs/deployment/AUTH-SETUP-GUIDE.md)
- [Cloudflare deployment](docs/deployment/CLOUDFLARE_DEPLOYMENT.md)
- [Migration plan and architecture](docs/architecture/MIGRATION_PLAN.md)
- [Swedish VAT implementation](docs/features/SWEDISH_VAT_IMPLEMENTATION.md)
- [Authentication troubleshooting](docs/guides/AUTH_TROUBLESHOOTING.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
