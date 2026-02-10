#!/bin/bash

# Security Check Script - Verify no secrets before git commit
# Run this before pushing to GitHub

set -e

echo "🔒 Running Security Check..."
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ISSUES_FOUND=0

# Check 1: Look for .env files that might be staged
echo "📋 Check 1: Checking for .env files..."
if git diff --cached --name-only | grep -E "\.env$|\.env\.local$|\.env\.production$" > /dev/null; then
    echo -e "${RED}❌ FAIL: .env files found in staging area!${NC}"
    git diff --cached --name-only | grep -E "\.env"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    echo -e "${GREEN}✓ PASS: No .env files in staging${NC}"
fi
echo ""

# Check 2: Look for common secret patterns in staged files
echo "📋 Check 2: Scanning for secret patterns..."
SECRET_PATTERNS=(
    "password.*=.*['\"].*['\"]"
    "secret.*=.*['\"].*['\"]"
    "api[_-]?key.*=.*['\"].*['\"]"
    "token.*=.*['\"].*['\"]"
    "private[_-]?key"
    "AKIA[0-9A-Z]{16}"  # AWS Access Key
    "sk_live_[0-9a-zA-Z]{24}"  # Stripe Live Key
    "sk_test_[0-9a-zA-Z]{24}"  # Stripe Test Key
)

for pattern in "${SECRET_PATTERNS[@]}"; do
    if git diff --cached | grep -iE "$pattern" > /dev/null; then
        echo -e "${YELLOW}⚠️  WARNING: Potential secret pattern found: $pattern${NC}"
        ISSUES_FOUND=$((ISSUES_FOUND + 1))
    fi
done

if [ $ISSUES_FOUND -eq 0 ]; then
    echo -e "${GREEN}✓ PASS: No secret patterns detected${NC}"
fi
echo ""

# Check 3: Verify .gitignore exists and contains essential patterns
echo "📋 Check 3: Verifying .gitignore..."
if [ ! -f .gitignore ]; then
    echo -e "${RED}❌ FAIL: .gitignore not found!${NC}"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    REQUIRED_PATTERNS=(".env" ".env.local" "node_modules" ".wrangler" "*.key" "*.pem")
    for pattern in "${REQUIRED_PATTERNS[@]}"; do
        if ! grep -q "$pattern" .gitignore; then
            echo -e "${YELLOW}⚠️  WARNING: '$pattern' not in .gitignore${NC}"
            ISSUES_FOUND=$((ISSUES_FOUND + 1))
        fi
    done
    
    if [ $ISSUES_FOUND -eq 0 ]; then
        echo -e "${GREEN}✓ PASS: .gitignore properly configured${NC}"
    fi
fi
echo ""

# Check 4: Look for tracked files that should be ignored
echo "📋 Check 4: Checking for tracked sensitive files..."
SENSITIVE_FILES=$(git ls-files | grep -E "\.env$|\.env\.local$|\.key$|\.pem$|secret|password" || true)
if [ ! -z "$SENSITIVE_FILES" ]; then
    echo -e "${RED}❌ FAIL: Sensitive files are tracked in git:${NC}"
    echo "$SENSITIVE_FILES"
    echo ""
    echo "To remove them, run:"
    echo "  git rm --cached <filename>"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    echo -e "${GREEN}✓ PASS: No sensitive files tracked${NC}"
fi
echo ""

# Check 5: Verify example env files don't contain real secrets
echo "📋 Check 5: Checking .env.example files..."
if [ -f "smartmart-frontend-next/.env.example" ]; then
    # Look for actual secret values (not placeholders)
    if grep -E "sk_live_[0-9a-zA-Z]{24,}|pk_live_[0-9a-zA-Z]{24,}|AKIA[0-9A-Z]{16}" smartmart-frontend-next/.env.example > /dev/null; then
        echo -e "${RED}❌ FAIL: Real secrets found in .env.example!${NC}"
        ISSUES_FOUND=$((ISSUES_FOUND + 1))
    else
        echo -e "${GREEN}✓ PASS: .env.example looks safe${NC}"
    fi
fi
echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ISSUES_FOUND -eq 0 ]; then
    echo -e "${GREEN}✅ Security check passed! Safe to commit.${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    exit 0
else
    echo -e "${RED}❌ Security check failed! Found $ISSUES_FOUND issue(s).${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "Please fix the issues above before committing."
    exit 1
fi
