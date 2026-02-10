# Cloudflare Pages Deployment Guide

**Project:** SmrtMart Frontend
**Platform:** Cloudflare Pages
**Domain:** https://www.smrtmart.com

---

## 🚀 Quick Deploy

```bash
# Build and deploy to Cloudflare Pages
npm run cf:deploy

# Or step by step:
npm run pages:build    # Build with @cloudflare/next-on-pages
npm run pages:deploy   # Deploy to Cloudflare Pages
```

---

## 📋 Environment Variables

Set these in Cloudflare Pages dashboard or via Wrangler:

### Required Variables

```bash
# Auth
BETTER_AUTH_SECRET="your-32-char-secret"
DATABASE_URL="postgresql://..."

# OAuth Providers (at least one required)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."

# Email Service (for magic links)
MAILJET_API_KEY="..."
MAILJET_SECRET_KEY="..."

# App URLs
NEXT_PUBLIC_APP_URL="https://www.smrtmart.com"
NEXT_PUBLIC_API_URL="https://api.smrtmart.com/api/v1"
NEXT_PUBLIC_IMAGE_BASE_URL="https://your-r2-bucket.r2.cloudflarestorage.com/smrtmart"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
```

### Set via Wrangler CLI

```bash
# Set a secret
wrangler pages secret put BETTER_AUTH_SECRET --project-name=smrtmart

# Set multiple secrets
echo "your-secret-value" | wrangler pages secret put GOOGLE_CLIENT_SECRET --project-name=smrtmart
```

### Set via Dashboard

1. Go to Cloudflare Dashboard
2. Navigate to Pages > smrtmart > Settings > Environment variables
3. Add variables for Production, Preview, or both

---

## 🗄️ D1 Database

The project uses Cloudflare D1 for authentication data.

### Database Configuration

In `wrangler.toml`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "smrtmart-auth"
database_id = "f33be33c-c82a-4544-9d89-4a5e740d2aef"
```

### Run Migrations

```bash
# Remote (production)
npm run d1:migrate

# Local development
npm run d1:migrate:local
```

---

## 🔧 Local Development

### Option 1: Standard Next.js Dev Server

```bash
npm run dev
# Runs on http://localhost:3000
```

### Option 2: Cloudflare Pages Dev Server

```bash
# Build first
npm run pages:build

# Then run local Pages server
npm run pages:dev
# Runs on http://localhost:8788
```

---

## 📦 Build Process

The build uses `@cloudflare/next-on-pages` which:
1. Builds Next.js app
2. Converts to Cloudflare Pages format
3. Outputs to `.vercel/output/static` (legacy path name)
4. Optimizes for Cloudflare Workers runtime

### Build Output

```
.vercel/output/static/
├── _worker.js          # Cloudflare Worker entry point
├── _routes.json        # Routing configuration
└── ...                 # Static assets
```

---

## 🌐 Custom Domain

Current setup:
- **Primary:** https://www.smrtmart.com
- **Apex:** https://smrtmart.com (redirects to www)

### DNS Configuration

In Cloudflare DNS:
```
Type    Name    Content                 Proxy
CNAME   www     smrtmart.pages.dev      Proxied
CNAME   @       smrtmart.pages.dev      Proxied
```

---

## 🔄 Deployment Workflow

### Automatic Deployments

Connected to GitHub:
- **Production:** Pushes to `main` branch
- **Preview:** Pull requests

### Manual Deployment

```bash
# Deploy current build
npm run pages:deploy

# Build and deploy
npm run cf:deploy
```

---

## 🐛 Troubleshooting

### Build Fails

```bash
# Clear build cache
rm -rf .next .vercel

# Rebuild
npm run pages:build
```

### Environment Variables Not Working

```bash
# List all secrets
wrangler pages secret list --project-name=smrtmart

# Delete and re-add
wrangler pages secret delete VARIABLE_NAME --project-name=smrtmart
wrangler pages secret put VARIABLE_NAME --project-name=smrtmart
```

### Database Connection Issues

```bash
# Check D1 database
wrangler d1 info smrtmart-auth

# List tables
wrangler d1 execute smrtmart-auth --command="SELECT name FROM sqlite_master WHERE type='table';"
```

---

## 📊 Monitoring

### View Logs

```bash
# Real-time logs
wrangler pages deployment tail --project-name=smrtmart

# Recent deployments
wrangler pages deployment list --project-name=smrtmart
```

### Analytics

View in Cloudflare Dashboard:
- Pages > smrtmart > Analytics
- Web Analytics
- Performance metrics

---

## 🔗 Related Services

### Backend API
- **URL:** https://api.smrtmart.com
- **Platform:** VPS (107.175.235.220)
- **Repo:** smrtmart-go-backend

### Auth Worker
- **Platform:** Cloudflare Workers
- **Repo:** smrtmart-auth-worker
- **Deploy:** `npm run auth:deploy`

### Image Storage
- **Platform:** Cloudflare R2
- **Bucket:** smrtmart
- **Public URL:** Configured in R2 settings

---

## 📝 Quick Commands Reference

```bash
# Development
npm run dev                    # Local Next.js dev server
npm run pages:dev              # Local Cloudflare Pages server

# Build
npm run build                  # Standard Next.js build
npm run pages:build            # Cloudflare Pages build

# Deploy
npm run pages:deploy           # Deploy to Cloudflare Pages
npm run cf:deploy              # Build + Deploy

# Database
npm run d1:migrate             # Run migrations (remote)
npm run d1:migrate:local       # Run migrations (local)

# Auth Worker
npm run auth:deploy            # Deploy auth worker
npm run auth:dev               # Run auth worker locally
```

---

**Last Updated:** January 30, 2026
**Platform:** Cloudflare Pages
**Status:** ✅ Production Ready
