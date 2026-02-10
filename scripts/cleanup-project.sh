#!/bin/bash

# SmartMart Project Cleanup Script
# This script organizes the project into a professional structure

set -e

echo "🧹 Starting SmartMart Project Cleanup..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Move documentation files
echo -e "${BLUE}📚 Step 1: Organizing documentation...${NC}"

# Move frontend docs to docs/
mv smartmart-frontend-next/AUTH_FIX_SUMMARY.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/AUTH_TEST_GUIDE.md docs/guides/ 2>/dev/null || true
mv smartmart-frontend-next/AUTH_TROUBLESHOOTING.md docs/guides/ 2>/dev/null || true
mv smartmart-frontend-next/BACKEND_UPDATE_GUIDE.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/DEPLOYMENT_STATUS.md docs/deployment/ 2>/dev/null || true
mv smartmart-frontend-next/IMPLEMENTATION_SUMMARY.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/IMPROVEMENTS.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/MIGRATION_PLAN.md docs/architecture/ 2>/dev/null || true
mv smartmart-frontend-next/QUICK_START.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/QUICKSTART.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/QUICK_START_IMPROVEMENTS.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/README_IMPROVEMENTS.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/SECURITY_AUDIT_REPORT.md docs/architecture/ 2>/dev/null || true
mv smartmart-frontend-next/START_HERE.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/SWEDISH_VAT_IMPLEMENTATION.md docs/features/ 2>/dev/null || true
mv smartmart-frontend-next/ACTION_PLAN_NOW.md docs/development/ 2>/dev/null || true
mv smartmart-frontend-next/FINAL_STATUS.md docs/deployment/ 2>/dev/null || true

echo -e "${GREEN}✓ Documentation organized${NC}"

# Step 2: Remove deprecated files
echo -e "${BLUE}🗑️  Step 2: Removing deprecated files...${NC}"

rm -f smartmart-frontend-next/HEROKU_DELETION_READY.md
rm -f smartmart-frontend-next/URGENT_FIX_GOOGLE_LOGIN.md
rm -f smartmart-frontend-next/UUID_TO_NUMERIC_MIGRATION_STATUS.md
rm -f smartmart-frontend-next/SUPABASE_TEST_RESULTS.md
rm -f smartmart-frontend-next/dell-xps-15-2023.jpg
rm -f smartmart-frontend-next/migration-add-numeric-id.sql
rm -f smartmart-frontend-next/migration-simple.sql
rm -f smartmart-frontend-next/test-backend-db.js
rm -f smartmart-frontend-next/test-supabase-db.js
rm -f smartmart-frontend-next/test-supabase-rest.js
rm -f smartmart-frontend-next/deploy.sh
rm -f smartmart-frontend-next/start-env.sh

echo -e "${GREEN}✓ Deprecated files removed${NC}"

# Step 3: Remove duplicate config files
echo -e "${BLUE}🔧 Step 3: Cleaning up duplicate config files...${NC}"

rm -f smartmart-frontend-next/tailwind.config.js
rm -f smartmart-frontend-next/postcss.config.js
rm -f smartmart-frontend-next/.env.local.example
rm -f smartmart-frontend-next/.env.production

echo -e "${GREEN}✓ Duplicate configs removed${NC}"

# Step 4: Remove build artifacts
echo -e "${BLUE}🏗️  Step 4: Removing build artifacts...${NC}"

rm -rf smartmart-frontend-next/.next
rm -rf smartmart-frontend-next/.wrangler
rm -rf smartmart-frontend-next/test-results
rm -rf smartmart-frontend-next/.idea
rm -f smartmart-frontend-next/tsconfig.tsbuildinfo

echo -e "${GREEN}✓ Build artifacts removed${NC}"

# Step 5: Remove deprecated directories
echo -e "${BLUE}📁 Step 5: Removing deprecated directories...${NC}"

rm -rf supabase
rm -rf venv
rm -rf smrtmart-go-backend

echo -e "${GREEN}✓ Deprecated directories removed${NC}"

# Step 6: Remove system files
echo -e "${BLUE}🖥️  Step 6: Removing system files...${NC}"

find . -name ".DS_Store" -type f -delete

echo -e "${GREEN}✓ System files removed${NC}"

# Step 7: Clean up node_modules in root (if exists)
echo -e "${BLUE}📦 Step 7: Cleaning up root node_modules...${NC}"

rm -rf node_modules

echo -e "${GREEN}✓ Root node_modules removed${NC}"

echo ""
echo -e "${GREEN}✅ Project cleanup complete!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Review the changes"
echo "2. Run: git status"
echo "3. Test the application: cd smartmart-frontend-next && npm run dev"
echo "4. Commit the changes: git add . && git commit -m 'chore: project cleanup and reorganization'"
echo ""
