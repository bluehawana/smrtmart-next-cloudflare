# SmrtMart Auth Worker Deployment

This Cloudflare Worker handles authentication for SmrtMart using BetterAuth.

## Prerequisites

1. Cloudflare account with Workers and D1 enabled
2. Node.js 18+ installed
3. Wrangler CLI installed: `npm install -g wrangler`
4. Authenticated with Cloudflare: `wrangler login`

## First-Time Setup

### 1. Install dependencies

```bash
cd smrtmart-auth-worker
npm install
```

### 2. Create D1 Database (if not already created)

```bash
wrangler d1 create smrtmart-auth
```

Update `wrangler.toml` with the returned database_id if different.

### 3. Run Database Migrations

```bash
wrangler d1 execute smrtmart-auth --file=./migrations/0001_create_auth_tables.sql
```

For local development:
```bash
wrangler d1 execute smrtmart-auth --file=./migrations/0001_create_auth_tables.sql --local
```

### 4. Set Required Secrets

```bash
# Authentication secret (generate a 32+ character random string)
wrangler secret put BETTER_AUTH_SECRET

# Base URL for the auth service
wrangler secret put AUTH_BASE_URL
# Value: https://auth.smrtmart.com or your worker URL

# Trusted origins (comma-separated)
wrangler secret put TRUSTED_ORIGINS
# Value: https://www.smrtmart.com,https://smrtmart.com,http://localhost:3000

# Cookie domain for cross-subdomain auth
wrangler secret put COOKIE_DOMAIN
# Value: .smrtmart.com

# Google OAuth (optional)
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET

# GitHub OAuth (optional)
wrangler secret put GITHUB_CLIENT_ID
wrangler secret put GITHUB_CLIENT_SECRET

# Mailjet for email sending (required for magic links)
wrangler secret put MAILJET_API_KEY
wrangler secret put MAILJET_SECRET_KEY
```

## Deployment

### Deploy to Production

```bash
npm run deploy
```

Or with wrangler directly:
```bash
wrangler deploy
```

### Local Development

```bash
npm run dev
```

This starts a local dev server with:
- Hot reload
- Local D1 database (SQLite)
- Access at http://localhost:8787

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BETTER_AUTH_SECRET` | Yes | Secret for signing tokens (32+ chars) |
| `AUTH_BASE_URL` | Yes | Full URL of this auth service |
| `TRUSTED_ORIGINS` | Yes | Comma-separated allowed origins |
| `COOKIE_DOMAIN` | No | Domain for cross-subdomain cookies |
| `GOOGLE_CLIENT_ID` | No* | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No* | Google OAuth client secret |
| `GITHUB_CLIENT_ID` | No* | GitHub OAuth client ID |
| `GITHUB_CLIENT_SECRET` | No* | GitHub OAuth client secret |
| `MAILJET_API_KEY` | Yes | Mailjet API key for emails |
| `MAILJET_SECRET_KEY` | Yes | Mailjet secret key |
| `MAIL_FROM_EMAIL` | No | Sender email (default: noreply@smrtmart.com) |
| `MAIL_FROM_NAME` | No | Sender name (default: SmrtMart) |
| `APP_NAME` | No | App name (default: SmrtMart) |

*At least one OAuth provider (Google or GitHub) should be configured.

## API Endpoints

### Health Check
```
GET /api/health/auth
```

### BetterAuth Routes
All routes under `/api/auth/*` are handled by BetterAuth:
- `POST /api/auth/sign-in/magic-link` - Request magic link
- `GET /api/auth/callback` - Handle OAuth/magic link callbacks
- `GET /api/auth/get-session` - Get current session
- `POST /api/auth/sign-out` - Sign out
- `POST /api/auth/sign-in/social` - Social login redirect

### Custom Routes
- `POST /api/auth/update-user` - Update user profile fields

## Troubleshooting

### Check worker logs
```bash
wrangler tail smrtmart-auth
```

### Verify D1 connection
```bash
wrangler d1 execute smrtmart-auth --command "SELECT * FROM user LIMIT 1;"
```

### View secrets (names only)
```bash
wrangler secret list
```

## Custom Domain Setup

1. Go to Cloudflare Dashboard > Workers & Pages > smrtmart-auth
2. Click "Custom Domains" tab
3. Add: `auth.smrtmart.com`
4. Cloudflare will auto-generate SSL

Then update:
- `AUTH_BASE_URL` secret to `https://auth.smrtmart.com`
- OAuth redirect URIs in Google/GitHub console
