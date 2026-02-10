#!/bin/bash

# Convert to Monorepo Script
# This script converts separate git repositories into one unified monorepo

set -e

echo "🔄 Converting to Monorepo..."
echo ""

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Remove git submodule references
echo -e "${BLUE}Step 1: Checking for git submodules...${NC}"
if [ -f .gitmodules ]; then
    echo "Removing .gitmodules..."
    rm .gitmodules
fi

# Remove submodule entries from git config
git config --file .git/config --remove-section submodule.smartmart-frontend-next 2>/dev/null || true
git config --file .git/config --remove-section submodule.smrtmart-api-worker 2>/dev/null || true
git config --file .git/config --remove-section submodule.smrtmart-auth-worker 2>/dev/null || true

echo -e "${GREEN}✓ Submodule references removed${NC}"
echo ""

# Step 2: Remove .git directories from subdirectories
echo -e "${BLUE}Step 2: Converting subdirectories to regular folders...${NC}"

if [ -d "smartmart-frontend-next/.git" ]; then
    echo "Removing smartmart-frontend-next/.git..."
    rm -rf smartmart-frontend-next/.git
    echo -e "${GREEN}✓ Frontend converted${NC}"
fi

if [ -d "smrtmart-api-worker/.git" ]; then
    echo "Removing smrtmart-api-worker/.git..."
    rm -rf smrtmart-api-worker/.git
    echo -e "${GREEN}✓ API worker converted${NC}"
fi

if [ -d "smrtmart-auth-worker/.git" ]; then
    echo "Removing smrtmart-auth-worker/.git..."
    rm -rf smrtmart-auth-worker/.git
    echo -e "${GREEN}✓ Auth worker converted${NC}"
fi

echo ""

# Step 3: Add all files to the main repository
echo -e "${BLUE}Step 3: Adding all files to main repository...${NC}"

git add smartmart-frontend-next/
git add smrtmart-api-worker/
git add smrtmart-auth-worker/

echo -e "${GREEN}✓ All files added${NC}"
echo ""

# Step 4: Show status
echo -e "${BLUE}Step 4: Repository status...${NC}"
git status --short | head -20
echo ""

# Step 5: Commit
echo -e "${BLUE}Step 5: Creating commit...${NC}"
git commit -m "chore: convert to monorepo structure

- Remove git submodules
- Convert all subdirectories to regular folders
- Integrate frontend, api-worker, and auth-worker into main repo
- All code now in one unified repository"

echo -e "${GREEN}✓ Commit created${NC}"
echo ""

echo -e "${GREEN}✅ Monorepo conversion complete!${NC}"
echo ""
echo "Your repository structure:"
echo "  smartmart/"
echo "  ├── smartmart-frontend-next/  (Next.js frontend)"
echo "  ├── smrtmart-api-worker/      (Cloudflare Workers API)"
echo "  ├── smrtmart-auth-worker/     (Auth worker)"
echo "  ├── docs/                     (Documentation)"
echo "  └── scripts/                  (Utility scripts)"
echo ""
echo "Next steps:"
echo "1. Review changes: git log --oneline -3"
echo "2. Push to GitHub: git push origin main"
echo ""
