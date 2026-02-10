# VPS Migration & Shutdown Plan

**Date:** February 10, 2026  
**Status:** ✅ Ready to Migrate  
**VPS IP:** 107.175.235.220

---

## 🎯 Executive Summary

**Good News:** Your application is **already running on Cloudflare**! The VPS is no longer needed and can be safely shut down.

### Current Architecture

✅ **Frontend:** Cloudflare Pages (https://www.smrtmart.com)  
✅ **API:** Cloudflare Workers (https://smrtmart-api.bluehawana.workers.dev)  
✅ **Auth:** Cloudflare Workers  
✅ **Database:** Cloudflare D1  
✅ **Storage:** Cloudflare R2  

🔴 **VPS (107.175.235.220):** Running old Go backend (DEPRECATED)

### What's on the VPS

Based on documentation review:
- **Nginx** - Reverse proxy (no longer needed)
- **Go Backend** - Old API server (replaced by Cloudflare Workers)
- **No database** - Already migrated to Cloudflare D1
- **No storage** - Already migrated to Cloudflare R2

---

## 💰 Cost Savings

| Service | Current Cost | After Migration |
|---------|--------------|-----------------|
| VPS | $5-20/month | $0 |
| Cloudflare | Free tier | Free tier |
| **Annual Savings** | **$60-240/year** | ✅ |

---

## ✅ Migration Status Check

### Already Migrated ✅

1. **Frontend** → Cloudflare Pages
   - URL: https://www.smrtmart.com
   - Status: ✅ Live and working

2. **API** → Cloudflare Workers
   - URL: https://smrtmart-api.bluehawana.workers.dev
   - Status: ✅ Live and working
   - Note: `.env.local` already points to Workers API

3. **Database** → Cloudflare D1
   - Database: smrtmart-auth
   - Status: ✅ Migrated

4. **Storage** → Cloudflare R2
   - Bucket: smrtmart
   - Public URL: https://pub-680bab0210f1433b8f95584ba5132431.r2.dev
   - Status: ✅ Migrated

### Needs Action ⚠️

1. **DNS Configuration** - Update `api.smrtmart.com` to point to Cloudflare Workers
2. **VPS Backup** - Save any logs or data before shutdown
3. **VPS Shutdown** - Stop services and cancel subscription

---

## 📋 Step-by-Step Migration Plan

### Phase 1: Verify Current Setup (5 minutes)

```bash
# Test that Cloudflare Workers API is working
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health

# Test products endpoint
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products

# Test categories endpoint
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/categories

# All should return 200 OK responses
```

**Expected Results:**
- ✅ Health endpoint returns status
- ✅ Products endpoint returns product list
- ✅ Categories endpoint returns categories

### Phase 2: Update DNS (10 minutes)

Currently `api.smrtmart.com` likely points to VPS. Update it to point to Cloudflare Workers.

#### Option A: Custom Domain on Cloudflare Workers (Recommended)

1. Go to Cloudflare Dashboard
2. Navigate to **Workers & Pages**
3. Select your `smrtmart-api` worker
4. Go to **Settings** → **Triggers** → **Custom Domains**
5. Click **Add Custom Domain**
6. Enter: `api.smrtmart.com`
7. Click **Add Domain**

Cloudflare will automatically:
- Create DNS records
- Provision SSL certificate
- Route traffic to your Worker

#### Option B: Manual DNS Update

1. Go to Cloudflare Dashboard → DNS
2. Find the `api` record
3. Update it:
   ```
   Type: CNAME
   Name: api
   Target: smrtmart-api.bluehawana.workers.dev
   Proxy: Enabled (orange cloud)
   TTL: Auto
   ```
4. Save changes

**DNS Propagation:** 5-30 minutes

### Phase 3: Backup VPS Data (10 minutes)

Before shutting down, backup any important data:

```bash
# SSH into VPS
ssh harvad@107.175.235.220

# Check what's running
sudo systemctl list-units --type=service --state=running | grep smrtmart
ps aux | grep -E 'nginx|smrtmart|go'

# Check for important files
ls -la /opt/smrtmart/
ls -la /var/log/smrtmart/
ls -la /etc/nginx/sites-available/

# Check disk usage
df -h
du -sh /opt/smrtmart/

# Exit VPS
exit
```

#### Backup Important Files

```bash
# Create backup directory locally
mkdir -p ~/vps-backup

# Backup logs
scp -r harvad@107.175.235.220:/var/log/smrtmart/ ~/vps-backup/logs/

# Backup nginx config
scp harvad@107.175.235.220:/etc/nginx/sites-available/smrtmart ~/vps-backup/nginx-config

# Backup any application files
scp -r harvad@107.175.235.220:/opt/smrtmart/ ~/vps-backup/app/

# Backup systemd service files
scp harvad@107.175.235.220:/etc/systemd/system/smrtmart.service ~/vps-backup/
```

### Phase 4: Test Cloudflare Setup (15 minutes)

Wait for DNS propagation, then test:

```bash
# Test new DNS (should point to Cloudflare Workers)
dig api.smrtmart.com
nslookup api.smrtmart.com

# Test API endpoints with new domain
curl https://api.smrtmart.com/api/v1/health
curl https://api.smrtmart.com/api/v1/products
curl https://api.smrtmart.com/api/v1/categories

# Test frontend
curl -I https://www.smrtmart.com

# Test full user flow
open https://www.smrtmart.com
# Browse products, add to cart, etc.
```

**All tests should pass!**

### Phase 5: Stop VPS Services (5 minutes)

Once everything is verified working:

```bash
# SSH into VPS
ssh harvad@107.175.235.220

# Stop the Go backend
sudo systemctl stop smrtmart
sudo systemctl disable smrtmart

# Stop Nginx
sudo systemctl stop nginx
sudo systemctl disable nginx

# Verify nothing is running
sudo systemctl status smrtmart
sudo systemctl status nginx

# Check ports (should be empty)
sudo netstat -tulpn | grep -E ':80|:443|:8080'

# Exit
exit
```

### Phase 6: Monitor (1 week)

Keep VPS running but idle for 1 week to ensure everything works:

- ✅ Monitor Cloudflare analytics
- ✅ Check error logs
- ✅ Verify all features work
- ✅ Test payment processing
- ✅ Test user authentication

### Phase 7: Shutdown VPS (5 minutes)

After 1 week of successful operation:

1. **Take Final Snapshot** (optional)
   - Most VPS providers allow snapshots
   - Useful for rollback if needed

2. **Destroy VPS**
   - Log into your VPS provider dashboard
   - Find the droplet/instance (107.175.235.220)
   - Click "Destroy" or "Delete"
   - Confirm deletion

3. **Cancel Subscription**
   - Ensure billing is stopped
   - Remove payment method if desired

---

## 🔄 Rollback Plan

If something goes wrong:

### Quick Rollback (5 minutes)

```bash
# SSH into VPS
ssh harvad@107.175.235.220

# Restart services
sudo systemctl start smrtmart
sudo systemctl start nginx

# Verify services are running
sudo systemctl status smrtmart
sudo systemctl status nginx
```

### DNS Rollback

1. Go to Cloudflare DNS
2. Update `api` record back to VPS IP:
   ```
   Type: A
   Name: api
   Target: 107.175.235.220
   Proxy: Enabled
   ```

---

## 📊 Comparison: VPS vs Cloudflare

| Feature | VPS | Cloudflare |
|---------|-----|------------|
| **Monthly Cost** | $5-20 | Free |
| **Performance** | Single location | Global edge (300+ locations) |
| **Scaling** | Manual | Automatic |
| **DDoS Protection** | Extra cost | Included |
| **SSL Certificates** | Manual (Let's Encrypt) | Automatic |
| **Maintenance** | You manage | Cloudflare manages |
| **Uptime SLA** | 99.9% | 99.99%+ |
| **Server Updates** | Manual | Automatic |
| **Monitoring** | Setup required | Built-in |
| **Backups** | Manual | Automatic |

---

## 🎯 Benefits of Cloudflare-Only Setup

### Performance
- ⚡ **300+ edge locations** - Serve from nearest location
- ⚡ **0ms cold starts** - Workers are always warm
- ⚡ **Global CDN** - Static assets cached worldwide

### Cost
- 💰 **$0/month** - Free tier covers most usage
- 💰 **No server costs** - No VPS bills
- 💰 **No bandwidth costs** - Unlimited bandwidth

### Security
- 🔒 **DDoS protection** - Built-in, no extra cost
- 🔒 **WAF** - Web Application Firewall included
- 🔒 **Auto SSL** - Free SSL certificates
- 🔒 **Zero-trust** - Workers run in isolated environments

### Maintenance
- 🛠️ **Zero maintenance** - No server updates
- 🛠️ **Auto-scaling** - Handle traffic spikes
- 🛠️ **No downtime** - Deploy without interruption

### Developer Experience
- 🚀 **Git-based deploys** - Push to deploy
- 🚀 **Preview deployments** - Test before production
- 🚀 **Instant rollbacks** - One-click rollback
- 🚀 **Real-time logs** - Built-in logging

---

## 📝 Checklist

### Pre-Migration
- [x] Frontend on Cloudflare Pages
- [x] API on Cloudflare Workers
- [x] Database on Cloudflare D1
- [x] Storage on Cloudflare R2
- [x] Environment variables configured
- [ ] DNS records documented

### Migration
- [ ] Verify Cloudflare Workers API works
- [ ] Update DNS for `api.smrtmart.com`
- [ ] Wait for DNS propagation (5-30 min)
- [ ] Test all endpoints with new DNS
- [ ] Backup VPS data
- [ ] Stop VPS services
- [ ] Monitor for 1 week

### Post-Migration
- [ ] Verify all features work
- [ ] Check analytics/logs
- [ ] Test payment processing
- [ ] Test authentication
- [ ] Delete VPS
- [ ] Cancel VPS subscription
- [ ] Update documentation

---

## 🚨 Important Notes

### What NOT to Delete

❌ **Don't delete these from Cloudflare:**
- D1 Database (smrtmart-auth)
- R2 Bucket (smrtmart)
- Workers (smrtmart-api)
- Pages project (smrtmart)

### What's Safe to Delete

✅ **Safe to delete:**
- VPS instance (107.175.235.220)
- Old Go backend code (if not needed)
- VPS-related DNS records (after migration)

### Environment Variables

Your `.env.local` already points to Cloudflare Workers:
```bash
NEXT_PUBLIC_API_URL="https://smrtmart-api.bluehawana.workers.dev/api/v1"
```

After DNS update, you can optionally change to:
```bash
NEXT_PUBLIC_API_URL="https://api.smrtmart.com/api/v1"
```

---

## 📞 Support

### If You Need Help

1. **Check Cloudflare Status**
   - https://www.cloudflarestatus.com/

2. **View Logs**
   ```bash
   # Worker logs
   wrangler tail smrtmart-api
   
   # Pages logs
   wrangler pages deployment tail --project-name=smrtmart
   ```

3. **Cloudflare Dashboard**
   - Workers: https://dash.cloudflare.com/workers
   - Pages: https://dash.cloudflare.com/pages
   - D1: https://dash.cloudflare.com/d1
   - R2: https://dash.cloudflare.com/r2

---

## 🎉 Expected Outcome

After migration:
- ✅ **Lower costs** - Save $60-240/year
- ✅ **Better performance** - Global edge network
- ✅ **Zero maintenance** - No server management
- ✅ **Auto-scaling** - Handle any traffic
- ✅ **Better security** - Built-in DDoS protection
- ✅ **Simpler architecture** - All on Cloudflare

---

## 📅 Recommended Timeline

| Week | Tasks | Time |
|------|-------|------|
| **Week 1** | Verify setup, update DNS, backup VPS | 1 hour |
| **Week 2** | Monitor, test all features | 30 min |
| **Week 3** | Stop VPS services, continue monitoring | 15 min |
| **Week 4** | Delete VPS, cancel subscription | 10 min |

**Total Time Investment:** ~2 hours  
**Annual Savings:** $60-240

---

## ✅ Next Steps

1. **Right Now:** Verify Cloudflare Workers API is working
   ```bash
   curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health
   ```

2. **Today:** Update DNS for `api.smrtmart.com`

3. **This Week:** Backup VPS data and stop services

4. **Next Week:** Monitor and verify everything works

5. **In 2 Weeks:** Delete VPS and celebrate! 🎉

---

**Status:** ✅ Ready to migrate  
**Risk Level:** Low (everything already on Cloudflare)  
**Estimated Time:** 2 hours total  
**Savings:** $60-240/year  

**You're already 90% migrated! Just need to update DNS and shut down the VPS.** 🚀
