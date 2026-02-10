# Authentication Testing Guide

**Created:** January 30, 2026
**Status:** Ready for Testing

---

## 🔧 What Was Fixed

### Missing Environment Variables
✅ Added `DATABASE_URL` to local environment
✅ Added `NEXT_PUBLIC_API_URL` to all environments
✅ Added `NEXT_PUBLIC_IMAGE_BASE_URL` to all environments
✅ Added `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to all environments
✅ Fixed `NEXT_PUBLIC_APP_URL` for production (https://www.smrtmart.com)

### Deployment
✅ Redeployed to production with all environment variables
✅ Local environment configured for testing

---

## 🧪 Test Authentication

### Option 1: Use Test Page (Recommended)

Visit the comprehensive test page:
- **Local:** http://localhost:3010/test-auth
- **Production:** https://www.smrtmart.com/test-auth

This page includes:
1. Environment variable checker
2. Auth endpoint health checks
3. Database connection test
4. Direct auth API test
5. Google OAuth test
6. GitHub OAuth test
7. Email magic link test

### Option 2: Use Login Page

Visit the regular login page:
- **Local:** http://localhost:3010/login
- **Production:** https://www.smrtmart.com/login

Try:
- Google sign-in
- GitHub sign-in
- Email magic link

---

## 🚀 Start Local Development

```bash
cd smartmart-frontend-next
npm run dev
```

Then visit:
- Main site: http://localhost:3010
- Test page: http://localhost:3010/test-auth
- Login page: http://localhost:3010/login

---

## 🔍 Debugging Steps

### 1. Check Environment Variables
```bash
cd smartmart-frontend-next
cat .env.local
```

Should include:
- `DATABASE_URL` - Supabase connection
- `BETTER_AUTH_SECRET` - Auth secret
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
- `GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET`
- `MAILJET_API_KEY` & `MAILJET_SECRET_KEY`
- `NEXT_PUBLIC_APP_URL` - http://localhost:3000
- `NEXT_PUBLIC_API_URL` - Backend API
- `NEXT_PUBLIC_IMAGE_BASE_URL` - Image CDN
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe key

### 2. Check Database Connection
```bash
# Test database connectivity
curl http://localhost:3000/api/test-db-advanced
```

### 3. Check Auth Health
```bash
# Test auth endpoint
curl http://localhost:3000/api/health/auth
```

### 4. Check Browser Console
Open browser DevTools (F12) and check:
- Console for errors
- Network tab for failed requests
- Application tab for cookies

---

## 🐛 Common Issues & Solutions

### Issue: 503 Service Unavailable
**Cause:** Missing `DATABASE_URL` or database connection failure
**Solution:** 
- Check `.env.local` has `DATABASE_URL`
- Verify Supabase database is accessible
- Check network connectivity

### Issue: OAuth Redirect Error
**Cause:** Incorrect `NEXT_PUBLIC_APP_URL` or OAuth callback URL mismatch
**Solution:**
- Verify `NEXT_PUBLIC_APP_URL` matches your current domain
- Check Google/GitHub OAuth settings have correct callback URLs:
  - Local: `http://localhost:3000/api/auth/callback/google`
  - Production: `https://www.smrtmart.com/api/auth/callback/google`

### Issue: CORS Error
**Cause:** Origin not in trusted origins list
**Solution:** Check `src/lib/auth.ts` includes your domain in `trustedOrigins`

### Issue: Cookie Not Set
**Cause:** Secure cookie settings or domain mismatch
**Solution:**
- Local: Cookies should work with `localhost`
- Production: Ensure HTTPS is enabled

---

## 📋 Test Checklist

### Local Testing
- [ ] Start dev server (`npm run dev`)
- [ ] Visit test page (http://localhost:3000/test-auth)
- [ ] Run environment check
- [ ] Run endpoint check
- [ ] Run database check
- [ ] Test Google login
- [ ] Test GitHub login
- [ ] Test email magic link

### Production Testing
- [ ] Visit production site (https://www.smrtmart.com)
- [ ] Visit test page (https://www.smrtmart.com/test-auth)
- [ ] Run all tests
- [ ] Test actual login flow
- [ ] Verify session persistence
- [ ] Test logout

---

## 🔐 OAuth Configuration

### Google OAuth
**Console:** https://console.cloud.google.com/apis/credentials

Authorized redirect URIs should include:
- `http://localhost:3000/api/auth/callback/google` (development)
- `https://www.smrtmart.com/api/auth/callback/google` (production)

### GitHub OAuth
**Settings:** https://github.com/settings/developers

Authorization callback URL should be:
- `http://localhost:3000/api/auth/callback/github` (development)
- `https://www.smrtmart.com/api/auth/callback/github` (production)

---

## 📊 Expected Test Results

### Environment Check
```json
{
  "success": true,
  "data": {
    "NEXT_PUBLIC_APP_URL": "http://localhost:3000",
    "NEXT_PUBLIC_API_URL": "https://api.smrtmart.com/api/v1",
    "windowOrigin": "http://localhost:3000"
  }
}
```

### Database Check
```json
{
  "success": true,
  "database": "connected",
  "tables": ["user", "session", "account", "verification"]
}
```

### Auth Endpoint Check
```json
{
  "success": true,
  "tests": [
    {
      "endpoint": "/api/auth/[...all]",
      "status": 200,
      "ok": true
    }
  ]
}
```

---

## 🎯 Next Steps After Testing

1. **If tests pass:** Authentication is working! You can use the login page normally.

2. **If tests fail:** 
   - Check the specific test that failed
   - Review error messages in test results
   - Check browser console for additional errors
   - Verify environment variables are set correctly

3. **Report issues:**
   - Note which test failed
   - Copy error messages
   - Check browser console logs
   - Verify network requests in DevTools

---

## 📞 Quick Commands

```bash
# Start development server
npm run dev

# Check environment variables
cat .env.local

# Test database connection
curl http://localhost:3000/api/test-db-advanced

# Test auth health
curl http://localhost:3000/api/health/auth

# View production logs
vercel logs

# Redeploy production
vercel --prod
```

---

**Ready to test!** Visit http://localhost:3000/test-auth to begin. 🚀
