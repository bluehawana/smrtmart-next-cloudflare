# 🚀 Migrate VPS Now - Quick Start

**Time Required:** 30 minutes  
**Difficulty:** Easy  
**Risk:** Low (everything already on Cloudflare)

---

## ⚡ TL;DR

Your app is already on Cloudflare! The VPS is just sitting idle. Follow these steps to shut it down and save $60-240/year.

---

## 🎯 Quick Steps

### Step 1: Verify Cloudflare is Working (2 minutes)

```bash
# Run the migration helper
./scripts/vps-migration.sh

# Choose option 6: Full migration check
```

**Expected:** All checks should pass ✅

### Step 2: Update DNS (10 minutes)

**Option A: Cloudflare Dashboard (Recommended)**

1. Go to https://dash.cloudflare.com
2. Click **Workers & Pages**
3. Select **smrtmart-api** worker
4. Click **Settings** → **Triggers** → **Custom Domains**
5. Click **Add Custom Domain**
6. Enter: `api.smrtmart.com`
7. Click **Add Domain**

Done! Cloudflare handles everything automatically.

**Option B: Manual DNS**

1. Go to Cloudflare Dashboard → DNS
2. Find the `api` record
3. Update to:
   - Type: `CNAME`
   - Name: `api`
   - Target: `smrtmart-api.bluehawana.workers.dev`
   - Proxy: Enabled (orange cloud)
4. Save

### Step 3: Wait for DNS (5-30 minutes)

```bash
# Check DNS propagation
dig api.smrtmart.com

# Test the endpoint
curl https://api.smrtmart.com/api/v1/health
```

### Step 4: Backup VPS (5 minutes)

```bash
# Run the migration helper
./scripts/vps-migration.sh

# Choose option 3: Backup VPS data
```

This saves logs and configs to `~/vps-backup-[timestamp]/`

### Step 5: Stop VPS Services (2 minutes)

```bash
# Run the migration helper
./scripts/vps-migration.sh

# Choose option 5: Stop VPS services
```

This stops Nginx and the old Go backend.

### Step 6: Monitor (1 week)

Keep the VPS running but idle for a week. Test:

- ✅ Browse https://www.smrtmart.com
- ✅ Add products to cart
- ✅ Test checkout
- ✅ Test login/signup
- ✅ Check admin dashboard

### Step 7: Delete VPS (5 minutes)

After 1 week of successful operation:

1. Log into your VPS provider (DigitalOcean, Linode, etc.)
2. Find the droplet/instance: `107.175.235.220`
3. Take a final snapshot (optional)
4. Click **Destroy** or **Delete**
5. Confirm deletion
6. Cancel subscription

**Done!** 🎉

---

## 🔍 Troubleshooting

### DNS Not Updating?

```bash
# Clear DNS cache (macOS)
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder

# Check DNS
dig api.smrtmart.com
nslookup api.smrtmart.com
```

### API Not Working?

```bash
# Test Workers directly
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health

# Check Cloudflare status
open https://www.cloudflarestatus.com/
```

### Need to Rollback?

```bash
# SSH into VPS
ssh harvad@107.175.235.220

# Restart services
sudo systemctl start smrtmart
sudo systemctl start nginx
```

---

## 📊 What You're Migrating

| Service | From | To |
|---------|------|-----|
| Frontend | VPS | ✅ Cloudflare Pages |
| API | VPS Go Backend | ✅ Cloudflare Workers |
| Database | VPS PostgreSQL | ✅ Cloudflare D1 |
| Storage | VPS Files | ✅ Cloudflare R2 |
| SSL | Let's Encrypt | ✅ Cloudflare Auto SSL |

---

## 💰 Savings Calculator

| VPS Plan | Monthly | Annual | 5-Year |
|----------|---------|--------|--------|
| $5/month | $5 | $60 | $300 |
| $10/month | $10 | $120 | $600 |
| $20/month | $20 | $240 | $1,200 |

**Cloudflare:** $0 (Free tier covers most usage)

---

## ✅ Checklist

Copy this to track your progress:

```
[ ] Step 1: Verify Cloudflare is working
[ ] Step 2: Update DNS for api.smrtmart.com
[ ] Step 3: Wait for DNS propagation (5-30 min)
[ ] Step 4: Backup VPS data
[ ] Step 5: Stop VPS services
[ ] Step 6: Monitor for 1 week
[ ] Step 7: Delete VPS
[ ] Step 8: Cancel VPS subscription
[ ] Step 9: Celebrate! 🎉
```

---

## 🎉 After Migration

You'll have:
- ✅ **Lower costs** - $0/month instead of $5-20/month
- ✅ **Better performance** - 300+ edge locations
- ✅ **Auto-scaling** - Handle any traffic spike
- ✅ **Zero maintenance** - No server updates
- ✅ **Better security** - Built-in DDoS protection
- ✅ **Simpler architecture** - All on Cloudflare

---

## 📚 More Information

- **Full Guide:** `docs/deployment/VPS_MIGRATION_PLAN.md`
- **Summary:** `VPS_MIGRATION_SUMMARY.md`
- **Helper Script:** `scripts/vps-migration.sh`

---

## 🚀 Ready?

```bash
# Start the migration
./scripts/vps-migration.sh
```

**You got this!** 💪

---

**Questions?** Check the full documentation in `docs/deployment/`
