# API URL Update - Switch to Workers API

## Issue
The frontend was still pointing to the old Go backend at `api.smrtmart.com`, which:
- Expects PostgreSQL database (doesn't exist anymore)
- Has different validation rules
- Isn't compatible with Cloudflare D1

## Solution

### Local Development
Updated `.env.local`:
```bash
NEXT_PUBLIC_API_URL="https://smrtmart-api.bluehawana.workers.dev/api/v1"
```

**Action Required:** Restart your dev server:
```bash
cd smartmart-frontend-next
# Stop the current server (Ctrl+C)
npm run dev
```

### Production (Cloudflare Pages)

You need to update the environment variable in Cloudflare Pages:

1. Go to Cloudflare Dashboard
2. Navigate to Pages → smrtmart-frontend
3. Settings → Environment Variables
4. Update `NEXT_PUBLIC_API_URL` to: `https://smrtmart-api.bluehawana.workers.dev/api/v1`
5. Redeploy the site

**OR** if you want to keep using `api.smrtmart.com`, you need to:
1. Update DNS to point to the Workers API
2. Or set up a Cloudflare Worker route to proxy requests

## Workers API Endpoints

**Direct URL:** `https://smrtmart-api.bluehawana.workers.dev`

**Available Endpoints:**
- `GET /api/v1/products` - List products
- `GET /api/v1/products/:id` - Get product details
- `GET /api/v1/categories` - List categories
- `POST /api/v1/orders/checkout` - Create checkout session
- `GET /api/v1/cart` - Get cart
- `POST /api/v1/cart/items` - Add to cart
- And more...

## Testing

After restarting the dev server:
1. Visit http://localhost:3010
2. Add products to cart
3. Go to checkout
4. Fill in the full form (name, address, email, phone)
5. Click "Proceed to Checkout"

**Expected:** Stripe checkout opens with product images

## Notes

- The Workers API supports both direct checkout (with items) and cart-based checkout
- Product images use Cloudflare R2 URLs
- All data is stored in Cloudflare D1 database
- The Go backend is no longer needed (unless you set up PostgreSQL)
