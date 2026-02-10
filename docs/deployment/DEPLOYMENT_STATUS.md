# SmrtMart Deployment Status

**Last Updated:** January 30, 2026

---

## 🌐 Production URLs

- **Frontend:** https://www.smrtmart.com (Cloudflare Pages)
- **Backend API:** https://api.smrtmart.com (VPS)
- **Auth Worker:** Cloudflare Workers
- **Images:** Cloudflare R2

---

## ✅ Current Status

### Frontend (Cloudflare Pages)
- **Status:** ✅ Live
- **Platform:** Cloudflare Pages
- **Build:** @cloudflare/next-on-pages
- **Domain:** www.smrtmart.com
- **Last Deploy:** Auto-deploy on push to main

### Backend API (VPS)
- **Status:** ✅ Live  
- **Platform:** VPS (107.175.235.220)
- **Runtime:** Go
- **Domain:** api.smrtmart.com
- **Health:** https://api.smrtmart.com/api/v1/health

### Database
- **Auth DB:** Cloudflare D1 (smrtmart-auth)
- **Product DB:** Supabase PostgreSQL

### Storage
- **Images:** Cloudflare R2 (smrtmart bucket)
- **CDN:** Cloudflare

---

## 🚀 Quick Deploy

```bash
# Frontend
cd smartmart-frontend-next
npm run cf:deploy

# Backend (if needed)
cd smrtmart-go-backend
./deploy-vps.sh
```

---

## 📋 Environment Variables

All environment variables are set in:
- **Cloudflare Pages:** Dashboard > Settings > Environment variables
- **Local:** `.env.local` file

See `CLOUDFLARE_DEPLOYMENT.md` for full list.

---

## 🔗 Documentation

- `CLOUDFLARE_DEPLOYMENT.md` - Full deployment guide
- `README.md` - Project overview
- `QUICKSTART.md` - Quick start guide

---

**Platform:** Cloudflare Pages + VPS
**Status:** ✅ Production Ready
