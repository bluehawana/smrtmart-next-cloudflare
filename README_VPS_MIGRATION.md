# 📋 VPS Migration - Complete Guide

**Last Updated:** February 10, 2026  
**Status:** Database needs population, then ready to migrate

---

## 🎯 Current Situation

### What We Found

✅ **Good News:**
- Your infrastructure is already on Cloudflare!
- Frontend, API, database, and storage all migrated
- VPS is no longer serving any traffic

⚠️ **Issue Found:**
- Cloudflare D1 database is empty (no products)
- This causes API to return 500 errors
- Needs to be fixed before completing migration

🔴 **VPS Status:**
- Still running at 107.175.235.220
- Costing $5-20/month
- Can be shut down after database is fixed

---

## 📚 Documentation Created

### 1. **VPS_STATUS_REPORT.md** - Detailed Analysis
- Complete infrastructure audit
- Database status check
- Issues found and solutions
- **Read this for full details**

### 2. **FIX_DATABASE_NOW.md** - Fix the Database
- Step-by-step guide to populate D1
- Check VPS for existing data
- Create seed data if needed
- **Start here to fix the API**

### 3. **VPS_MIGRATION_SUMMARY.md** - Migration Overview
- What's already migrated
- Cost savings analysis
- Migration checklist
- **Read this for the big picture**

### 4. **MIGRATE_VPS_NOW.md** - Quick Start Guide
- 30-minute migration guide
- DNS update instructions
- VPS shutdown steps
- **Use this after database is fixed**

### 5. **docs/deployment/VPS_MIGRATION_PLAN.md** - Detailed Plan
- Complete step-by-step migration
- Rollback procedures
- Testing instructions
- **Reference guide for all steps**

### 6. **scripts/vps-migration.sh** - Helper Script
- Interactive migration tool
- Verify Cloudflare setup
- Test DNS configuration
- Backup VPS data
- Stop VPS services
- **Run this for automated checks**

---

## 🚀 Quick Start

### Step 1: Fix the Database (30 min - 1 hour)

```bash
# Read the guide
cat FIX_DATABASE_NOW.md

# Check VPS for data
ssh harvad@107.175.235.220 "sudo -u postgres psql -d smrtmart -c 'SELECT COUNT(*) FROM products;'"

# If data exists: migrate it
# If no data: create seed data (instructions in FIX_DATABASE_NOW.md)
```

### Step 2: Verify Everything Works (5 min)

```bash
# Run the migration helper
./scripts/vps-migration.sh

# Choose option 6: Full migration check
# All checks should pass ✅
```

### Step 3: Migrate VPS (30 min)

```bash
# Read the quick guide
cat MIGRATE_VPS_NOW.md

# Follow the steps:
# 1. Update DNS
# 2. Backup VPS
# 3. Stop services
# 4. Monitor
# 5. Delete VPS
```

---

## 📊 What's Already Done

| Component | Status | Platform | URL |
|-----------|--------|----------|-----|
| Frontend | ✅ Migrated | Cloudflare Pages | https://www.smrtmart.com |
| API | ✅ Deployed | Cloudflare Workers | https://smrtmart-api.bluehawana.workers.dev |
| Database Schema | ✅ Created | Cloudflare D1 | smrtmart-api |
| Storage | ✅ Migrated | Cloudflare R2 | R2 bucket |
| **Data** | ⚠️ Empty | Cloudflare D1 | **Needs population** |

---

## ⚠️ What Needs to Be Done

### Priority 1: Fix Database (Critical)

**Issue:** D1 database has schema but no data  
**Impact:** API returns 500 errors  
**Solution:** See `FIX_DATABASE_NOW.md`  
**Time:** 30 min - 1 hour

### Priority 2: Update DNS (Optional)

**Current:** api.smrtmart.com may point to VPS  
**Desired:** Point to Cloudflare Workers  
**Solution:** See `MIGRATE_VPS_NOW.md`  
**Time:** 10 minutes

### Priority 3: Shutdown VPS (Low Priority)

**Current:** VPS running but unused  
**Cost:** $5-20/month  
**Solution:** See `VPS_MIGRATION_SUMMARY.md`  
**Time:** 2 hours total (over 2 weeks)

---

## 💰 Cost Savings

| Item | Current | After Migration | Savings |
|------|---------|-----------------|---------|
| VPS | $5-20/mo | $0 | $60-240/year |
| Cloudflare | Free | Free | $0 |
| **Total** | **$5-20/mo** | **$0** | **$60-240/year** |

---

## 🎯 Recommended Path

### Today (1-2 hours)

1. **Fix the database**
   - Read `FIX_DATABASE_NOW.md`
   - Check VPS for existing data
   - Populate D1 database
   - Test API endpoints

2. **Verify everything works**
   - Run `./scripts/vps-migration.sh`
   - Test frontend
   - Test all features

### This Week (30 minutes)

1. **Update DNS** (optional)
   - Point api.smrtmart.com to Workers
   - Wait for propagation
   - Test with new domain

2. **Backup VPS**
   - Save any important data
   - Document what's on VPS
   - Prepare for shutdown

### Next Week (15 minutes)

1. **Stop VPS services**
   - Keep VPS running but idle
   - Monitor Cloudflare
   - Verify everything works

### Week After (10 minutes)

1. **Delete VPS**
   - Final verification
   - Delete VPS instance
   - Cancel subscription
   - Celebrate! 🎉

---

## 🔧 Tools Provided

### Interactive Script

```bash
./scripts/vps-migration.sh
```

**Features:**
- Verify Cloudflare Workers API
- Test DNS configuration
- Backup VPS data
- Check VPS services
- Stop VPS services
- Full migration check

### Manual Commands

```bash
# Check database
cd smrtmart-api-worker
wrangler d1 info smrtmart-api
wrangler d1 execute smrtmart-api --remote --command="SELECT COUNT(*) FROM products;"

# Test API
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products

# Check VPS
ssh harvad@107.175.235.220
sudo systemctl status smrtmart nginx postgresql
```

---

## 📞 Need Help?

### Check Status

```bash
# Worker logs
cd smrtmart-api-worker
wrangler tail smrtmart-api

# Database info
wrangler d1 info smrtmart-api

# Test endpoints
curl -v https://smrtmart-api.bluehawana.workers.dev/api/v1/products
```

### Common Issues

**Issue:** API returns 500 errors  
**Solution:** Database is empty, see `FIX_DATABASE_NOW.md`

**Issue:** Can't SSH to VPS  
**Solution:** Check SSH key, verify IP: 107.175.235.220

**Issue:** DNS not updating  
**Solution:** Wait 5-30 minutes for propagation

**Issue:** Frontend not loading products  
**Solution:** Check API URL in `.env.local`

---

## ✅ Success Criteria

You'll know migration is complete when:

- ✅ Database has products
- ✅ API endpoints return data (not 500 errors)
- ✅ Frontend displays products
- ✅ Can add to cart and checkout
- ✅ DNS points to Cloudflare (optional)
- ✅ VPS services stopped
- ✅ VPS deleted
- ✅ Saving $60-240/year

---

## 📋 Quick Checklist

```
Infrastructure:
[x] Frontend on Cloudflare Pages
[x] API on Cloudflare Workers
[x] Database schema on D1
[x] Storage on R2

Data:
[ ] Check VPS for existing data
[ ] Populate D1 database
[ ] Verify API endpoints work
[ ] Test frontend

Migration:
[ ] Update DNS (optional)
[ ] Backup VPS data
[ ] Stop VPS services
[ ] Monitor for 1 week
[ ] Delete VPS
[ ] Cancel subscription
```

---

## 🎉 Benefits After Migration

### Performance
- ⚡ Global edge network (300+ locations)
- ⚡ 0ms cold starts
- ⚡ Faster response times

### Cost
- 💰 $0/month (vs $5-20/month)
- 💰 Save $60-240/year
- 💰 No bandwidth costs

### Security
- 🔒 Built-in DDoS protection
- 🔒 Auto SSL certificates
- 🔒 WAF included

### Maintenance
- 🛠️ Zero server maintenance
- 🛠️ Auto-scaling
- 🛠️ No downtime deploys

---

## 📖 Documentation Index

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **README_VPS_MIGRATION.md** | Overview (this file) | Start here |
| **VPS_STATUS_REPORT.md** | Detailed analysis | Understand current state |
| **FIX_DATABASE_NOW.md** | Fix database | Fix API errors |
| **MIGRATE_VPS_NOW.md** | Quick migration | After database is fixed |
| **VPS_MIGRATION_SUMMARY.md** | Migration overview | Big picture view |
| **docs/deployment/VPS_MIGRATION_PLAN.md** | Detailed plan | Step-by-step reference |
| **scripts/vps-migration.sh** | Helper script | Automated checks |

---

## 🚀 Next Action

**Right now:**

1. Read `FIX_DATABASE_NOW.md`
2. Fix the database
3. Test the API
4. Then proceed with VPS migration

**Time to complete:** 1-2 hours today, then 2 weeks monitoring

**Savings:** $60-240/year

**You're 90% done! Just need to populate the database and clean up the VPS.** 🎉

---

**Questions?** Check the documentation or run `./scripts/vps-migration.sh` for automated checks.
