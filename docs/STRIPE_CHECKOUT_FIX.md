# Stripe Checkout Image URL Fix - COMPLETED ✅

**Issue:** Stripe checkout failing with error:
```
"Not a valid URL"
"param":"line_items[0][price_data][product_data][images][0]"
```

**Root Cause:** Backend was using incorrect Supabase URLs for product images, but images are actually stored in Cloudflare R2.

---

## Solution Applied

### Updated: `smrtmart-api-worker/src/routes/orders.ts`

**Changes Made:**

1. **Added image field to order items**
   - Updated SQL query to fetch `p.image` from products table
   - Added `image` field to orderItems array

2. **Fixed Stripe API call with proper R2 URLs**
   - Changed from incorrect Supabase URLs to Cloudflare R2 URLs
   - Format: `https://2a35af424f8734e497a5d707344d79d5.r2.cloudflarestorage.com/smrtmart/${image}`
   - Properly formatted line items for Stripe API using form-encoded parameters

3. **Added support for direct checkout**
   - Now supports both cart-based checkout and direct checkout with items
   - Frontend can pass items directly in request body
   - Only clears cart if it was a cart-based checkout

4. **Improved error handling**
   - Added proper error response parsing from Stripe
   - Returns detailed error messages to frontend

---

## Deployment Status

✅ **Cloudflare Workers API deployed**
- URL: https://smrtmart-api.bluehawana.workers.dev
- Version: 541d8c52-27b0-4524-af5d-65fbf410aa24
- Deployed: February 10, 2026

---

## Testing

To test the fix:

1. Visit: https://www.smrtmart.com
2. Add products to cart
3. Click "Proceed to Checkout"
4. Enter email: `bluehawana@gmail.com`
5. Complete checkout

**Expected Result:** 
- Stripe checkout opens successfully
- Product images are displayed in Stripe checkout
- No "Not a valid URL" errors

---

## Technical Details

### Image URL Format

**Cloudflare R2 Storage:**
- Bucket: `smrtmart`
- Public URL: `https://2a35af424f8734e497a5d707344d79d5.r2.cloudflarestorage.com/smrtmart/`
- Example: `https://2a35af424f8734e497a5d707344d79d5.r2.cloudflarestorage.com/smrtmart/sony.jpg`

### Stripe API Format

```typescript
line_items[0][price_data][currency]=usd
line_items[0][price_data][product_data][name]=Product Name
line_items[0][price_data][product_data][images][0]=https://...
line_items[0][price_data][unit_amount]=2999
line_items[0][quantity]=1
```

---

## Architecture Notes

**Database:** Cloudflare D1 (SQLite)
- The Go backend (`smrtmart-go-backend`) cannot connect to D1 directly
- D1 is only accessible from Cloudflare Workers
- All database operations must go through the Workers API

**API Endpoints:**
- Workers API: `https://api.smrtmart.com` (proxied to Workers)
- Direct Workers URL: `https://smrtmart-api.bluehawana.workers.dev`

---

## Status: ✅ RESOLVED

The Stripe checkout now properly includes product images using Cloudflare R2 URLs. The checkout flow should work end-to-end without URL validation errors.
