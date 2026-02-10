# SmrtMart API Worker Deployment Guide

## Prerequisites

1. **Cloudflare Account** - Sign up at cloudflare.com
2. **Wrangler CLI** - Install with `npm install -g wrangler`
3. **Node.js 18+** - Required for Workers

## Setup Steps

### 1. Login to Cloudflare

```bash
wrangler login
```

### 2. Create D1 Database

```bash
# Create the database
wrangler d1 create smrtmart-api

# Copy the database ID and update wrangler.toml
```

### 3. Create KV Namespace (for caching)

```bash
wrangler kv:namespace create "CACHE"
# Copy the ID and update wrangler.toml
```

### 4. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required secrets to set:
```bash
wrangler secret put BETTER_AUTH_SECRET
wrangler secret put JWT_SECRET
wrangler secret put AUTH_SERVICE_URL
wrangler secret put APP_URL
wrangler secret put STRIPE_SECRET_KEY
wrangler secret put STRIPE_WEBHOOK_SECRET
wrangler secret put COOKIE_DOMAIN
wrangler secret put TRUSTED_ORIGINS
```

### 5. Run Database Migrations

```bash
# Push schema to local database
npm run db:push

# Push schema to production
npm run db:remote

# Seed initial data (optional)
npm run db:seed
```

### 6. Deploy to Production

```bash
# Deploy to production
npm run deploy

# Or deploy to a specific environment
wrangler deploy --env production
```

## Testing Locally

```bash
# Start local development server
npm run dev

# This will start at http://localhost:8787
```

## API Endpoints

### Public
- `GET /health` - Health check
- `GET /api/v1/products` - List products
- `GET /api/v1/products/:id` - Get product
- `GET /api/v1/products/search?q=query` - Search products
- `GET /api/v1/products/featured` - Featured products
- `GET /api/v1/categories` - List categories
- `GET /api/v1/categories/:id` - Get category
- `GET /api/v1/cart` - Get cart

### Authenticated (cart)
- `POST /api/v1/cart/items` - Add to cart
- `PUT /api/v1/cart/items/:id` - Update quantity
- `DELETE /api/v1/cart/items/:id` - Remove item
- `DELETE /api/v1/cart` - Clear cart

### Customer
- `GET /api/v1/orders` - List orders
- `GET /api/v1/orders/:id` - Get order
- `POST /api/v1/orders/checkout` - Create checkout
- `POST /api/v1/orders/:id/cancel` - Cancel order

### Vendor
- `POST /api/v1/vendor` - Apply as vendor
- `GET /api/v1/vendor/profile` - Get vendor profile
- `GET /api/v1/vendor/products` - List vendor products
- `POST /api/v1/vendor/products` - Create product
- `PUT /api/v1/vendor/products/:id` - Update product
- `DELETE /api/v1/vendor/products/:id` - Delete product
- `PATCH /api/v1/vendor/products/:id/stock` - Update stock

### Admin
- `GET /api/v1/admin/users` - List users
- `PUT /api/v1/admin/users/:id/status` - Update user status
- `GET /api/v1/admin/vendors` - List vendors
- `POST /api/v1/admin/vendors/:id/verify` - Verify vendor
- `GET /api/v1/admin/products` - List all products
- `PUT /api/v1/admin/products/:id/featured` - Toggle featured
- `GET /api/v1/admin/orders` - List all orders
- `POST /api/v1/admin/categories` - Create category

### Webhooks
- `POST /api/v1/webhooks/stripe` - Stripe webhook

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BETTER_AUTH_SECRET` | Yes | Secret for BetterAuth |
| `AUTH_SERVICE_URL` | Yes | URL of auth worker |
| `APP_URL` | Yes | Your app URL |
| `JWT_SECRET` | Yes | JWT signing secret |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook secret |
| `COOKIE_DOMAIN` | Yes | Cookie domain |
| `TRUSTED_ORIGINS` | Yes | Comma-separated origins |

## Troubleshooting

### 404 on all routes
Check that your `wrangler.toml` has the correct `main` entry pointing to `src/index.ts`.

### Database errors
Ensure migrations have been applied:
```bash
npm run db:remote
```

### CORS errors
Verify `TRUSTED_ORIGINS` includes your frontend domain.

### Auth errors
Check that `AUTH_SERVICE_URL` is correct and the auth worker is deployed.
