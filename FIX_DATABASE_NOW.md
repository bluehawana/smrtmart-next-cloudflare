# 🔧 Fix Database - Quick Guide

**Issue:** Cloudflare Workers API returns 500 errors  
**Cause:** D1 database is empty (no products)  
**Time to Fix:** 30 minutes - 1 hour

---

## 🎯 Quick Diagnosis

Your infrastructure is correctly set up:
- ✅ Cloudflare Workers deployed
- ✅ D1 database created with schema
- ✅ API health endpoint working

**Problem:** The database has no data!

```bash
# Verify the issue
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health
# Returns: {"status":"ok","service":"smrtmart-api"} ✅

curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products
# Returns: Internal Server Error ❌
```

---

## 🔍 Step 1: Check VPS for Existing Data (5 minutes)

First, check if your VPS has product data that needs to be migrated:

```bash
# SSH into VPS
ssh harvad@107.175.235.220

# Check if PostgreSQL is running
sudo systemctl status postgresql

# If PostgreSQL is running, check for databases
sudo -u postgres psql -l

# Check if smrtmart database exists and has products
sudo -u postgres psql -d smrtmart -c "SELECT COUNT(*) FROM products;"

# If you get a count > 0, you have data to migrate!
# If you get an error or 0, skip to Step 3
```

---

## 🔄 Step 2: Migrate Data from VPS (If Data Exists)

### 2A: Export from VPS

```bash
# Still on VPS, export the database
sudo -u postgres pg_dump smrtmart > ~/smrtmart_backup.sql

# Check the file size
ls -lh ~/smrtmart_backup.sql

# Exit VPS
exit

# Download to your local machine
scp harvad@107.175.235.220:~/smrtmart_backup.sql ./
```

### 2B: Convert PostgreSQL to D1 Format

PostgreSQL and SQLite (D1) have some differences. You'll need to convert:

```bash
# Create a conversion script
cat > convert_pg_to_d1.sh << 'EOF'
#!/bin/bash

# Remove PostgreSQL-specific commands
sed -i '' '/^SET /d' smrtmart_backup.sql
sed -i '' '/^SELECT pg_catalog/d' smrtmart_backup.sql
sed -i '' '/^ALTER TABLE.*OWNER TO/d' smrtmart_backup.sql
sed -i '' '/^COMMENT ON/d' smrtmart_backup.sql
sed -i '' '/^CREATE SEQUENCE/d' smrtmart_backup.sql
sed -i '' '/^ALTER SEQUENCE/d' smrtmart_backup.sql

# Convert SERIAL to INTEGER
sed -i '' 's/SERIAL/INTEGER/g' smrtmart_backup.sql

# Convert NOW() to datetime('now')
sed -i '' "s/NOW()/datetime('now')/g" smrtmart_backup.sql

# Convert boolean values
sed -i '' 's/true/1/g' smrtmart_backup.sql
sed -i '' 's/false/0/g' smrtmart_backup.sql

echo "Conversion complete! Check smrtmart_backup.sql"
EOF

chmod +x convert_pg_to_d1.sh
./convert_pg_to_d1.sh
```

### 2C: Import to D1

```bash
cd smrtmart-api-worker

# Import the data
wrangler d1 execute smrtmart-api --remote --file=../smrtmart_backup.sql

# Verify import
wrangler d1 execute smrtmart-api --remote --command="SELECT COUNT(*) FROM products;"
```

---

## 🌱 Step 3: Create Seed Data (If No Existing Data)

If VPS has no data, create sample products:

### 3A: Create Seed File

```bash
cd smrtmart-api-worker/migrations

cat > seed.sql << 'EOF'
-- Insert sample categories
INSERT INTO categories (id, name, slug, description, image, status, created_at, updated_at) VALUES
('cat-1', 'Electronics', 'electronics', 'Electronic devices and accessories', 'https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/electronics.jpg', 'active', datetime('now'), datetime('now')),
('cat-2', 'Clothing', 'clothing', 'Fashion and apparel', 'https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/clothing.jpg', 'active', datetime('now'), datetime('now')),
('cat-3', 'Home & Garden', 'home-garden', 'Home improvement and garden supplies', 'https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/home.jpg', 'active', datetime('now'), datetime('now'));

-- Insert sample vendor
INSERT INTO vendors (id, user_id, business_name, business_email, business_phone, description, logo, status, verified, created_at, updated_at) VALUES
('vendor-1', 'user-1', 'SmartMart Store', 'store@smrtmart.com', '+1234567890', 'Official SmartMart store', NULL, 'active', 1, datetime('now'), datetime('now'));

-- Insert sample products
INSERT INTO products (
  id, numeric_id, vendor_id, name, slug, description, price, compare_price,
  cost, sku, barcode, stock, category, tags, images, status, featured,
  weight, dimensions, seo, created_at, updated_at
) VALUES
-- Product 1: Laptop
('prod-1', 1, 'vendor-1', 'Premium Laptop', 'premium-laptop',
 'High-performance laptop for professionals', 129900, 149900, 80000,
 'LAPTOP-001', '1234567890123', 50, 'Electronics',
 '["laptop", "computer", "electronics"]',
 '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/laptop.jpg"]',
 'active', 1, 2.5,
 '{"length": 35, "width": 25, "height": 2}',
 '{"title": "Premium Laptop - High Performance", "description": "Best laptop for work"}',
 datetime('now'), datetime('now')),

-- Product 2: Smartphone
('prod-2', 2, 'vendor-1', 'Smartphone Pro', 'smartphone-pro',
 'Latest smartphone with advanced features', 79900, 89900, 50000,
 'PHONE-001', '1234567890124', 100, 'Electronics',
 '["phone", "smartphone", "mobile"]',
 '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/phone.jpg"]',
 'active', 1, 0.2,
 '{"length": 15, "width": 7, "height": 0.8}',
 '{"title": "Smartphone Pro - Latest Model", "description": "Advanced smartphone"}',
 datetime('now'), datetime('now')),

-- Product 3: T-Shirt
('prod-3', 3, 'vendor-1', 'Cotton T-Shirt', 'cotton-tshirt',
 'Comfortable cotton t-shirt', 2999, 3999, 1500,
 'SHIRT-001', '1234567890125', 200, 'Clothing',
 '["clothing", "tshirt", "casual"]',
 '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/tshirt.jpg"]',
 'active', 0, 0.2,
 '{"length": 70, "width": 50, "height": 1}',
 '{"title": "Cotton T-Shirt - Comfortable", "description": "Soft cotton tshirt"}',
 datetime('now'), datetime('now')),

-- Product 4: Jeans
('prod-4', 4, 'vendor-1', 'Denim Jeans', 'denim-jeans',
 'Classic denim jeans', 5999, 7999, 3000,
 'JEANS-001', '1234567890126', 150, 'Clothing',
 '["clothing", "jeans", "denim"]',
 '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/jeans.jpg"]',
 'active', 0, 0.5,
 '{"length": 100, "width": 40, "height": 2}',
 '{"title": "Denim Jeans - Classic Fit", "description": "Comfortable denim jeans"}',
 datetime('now'), datetime('now')),

-- Product 5: Garden Tools Set
('prod-5', 5, 'vendor-1', 'Garden Tools Set', 'garden-tools-set',
 'Complete set of garden tools', 8999, 9999, 5000,
 'GARDEN-001', '1234567890127', 75, 'Home & Garden',
 '["garden", "tools", "outdoor"]',
 '["https://pub-680bab0210f1433b8f95584ba5132431.r2.dev/uploads/garden-tools.jpg"]',
 'active', 1, 3.0,
 '{"length": 50, "width": 30, "height": 10}',
 '{"title": "Garden Tools Set - Complete", "description": "All tools for gardening"}',
 datetime('now'), datetime('now'));

-- Insert sample user (for testing)
INSERT INTO users (id, email, name, role, status, created_at, updated_at) VALUES
('user-1', 'admin@smrtmart.com', 'Admin User', 'admin', 'active', datetime('now'), datetime('now'));

EOF

echo "Seed file created!"
```

### 3B: Import Seed Data

```bash
# Import to D1
wrangler d1 execute smrtmart-api --remote --file=migrations/seed.sql

# Verify
wrangler d1 execute smrtmart-api --remote --command="SELECT COUNT(*) FROM products;"
wrangler d1 execute smrtmart-api --remote --command="SELECT id, name, price FROM products LIMIT 5;"
```

---

## ✅ Step 4: Test the API (2 minutes)

```bash
# Test health endpoint
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health

# Test products endpoint (should work now!)
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products

# Test categories
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/categories

# Test specific product
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products/1
```

**Expected Results:**
- ✅ Products endpoint returns array of products
- ✅ Categories endpoint returns categories
- ✅ Product by ID returns product details

---

## 🌐 Step 5: Test Frontend (2 minutes)

```bash
# Open frontend
open https://www.smrtmart.com

# Check:
# - Products page loads
# - Product cards show
# - Can click on products
# - Can add to cart
```

---

## 🔧 Troubleshooting

### Issue: "Database not found"

```bash
# Check database exists
cd smrtmart-api-worker
wrangler d1 info smrtmart-api

# If not found, check wrangler.toml
cat wrangler.toml | grep database
```

### Issue: "Table doesn't exist"

```bash
# Run schema migration
wrangler d1 execute smrtmart-api --remote --file=migrations/schema.sql

# Verify tables
wrangler d1 execute smrtmart-api --remote --command="SELECT name FROM sqlite_master WHERE type='table';"
```

### Issue: "Still getting 500 errors"

```bash
# Check Worker logs
wrangler tail smrtmart-api

# Make a request while tailing
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products

# Look for error messages in logs
```

### Issue: "Seed data import fails"

```bash
# Check SQL syntax
cat migrations/seed.sql

# Try importing one statement at a time
wrangler d1 execute smrtmart-api --remote --command="INSERT INTO categories ..."
```

---

## 📊 Verification Checklist

After completing the steps:

```bash
# Run these commands to verify everything works

# 1. Check database has data
wrangler d1 execute smrtmart-api --remote --command="SELECT COUNT(*) FROM products;"
# Expected: count > 0

# 2. Check API health
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/health
# Expected: {"status":"ok","service":"smrtmart-api"}

# 3. Check products endpoint
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products
# Expected: {"success":true,"data":[...products...]}

# 4. Check categories
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/categories
# Expected: {"success":true,"data":[...categories...]}

# 5. Check frontend
open https://www.smrtmart.com
# Expected: Products display on homepage
```

---

## 🎉 Success!

Once all tests pass:

1. ✅ Database is populated
2. ✅ API endpoints work
3. ✅ Frontend displays products
4. ✅ Ready to proceed with VPS shutdown

**Next Steps:**
- See `VPS_MIGRATION_SUMMARY.md` for VPS shutdown
- See `MIGRATE_VPS_NOW.md` for DNS update

---

## 📝 Quick Reference

### Useful Commands

```bash
# Check D1 database
cd smrtmart-api-worker
wrangler d1 info smrtmart-api

# List tables
wrangler d1 execute smrtmart-api --remote --command="SELECT name FROM sqlite_master WHERE type='table';"

# Count products
wrangler d1 execute smrtmart-api --remote --command="SELECT COUNT(*) FROM products;"

# View products
wrangler d1 execute smrtmart-api --remote --command="SELECT id, name, price FROM products LIMIT 10;"

# Test API
curl https://smrtmart-api.bluehawana.workers.dev/api/v1/products

# Watch logs
wrangler tail smrtmart-api
```

---

**Time to Complete:** 30 minutes - 1 hour  
**Difficulty:** Medium  
**Risk:** Low (can always rollback)

**You got this!** 💪
