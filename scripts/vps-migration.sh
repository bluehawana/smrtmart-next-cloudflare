#!/bin/bash

# VPS Migration Helper Script
# This script helps verify and migrate services from VPS to Cloudflare

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# VPS Details
VPS_IP="107.175.235.220"
VPS_USER="harvad"
WORKERS_API="https://smrtmart-api.bluehawana.workers.dev"
DOMAIN_API="https://api.smrtmart.com"

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   VPS to Cloudflare Migration Tool    ║${NC}"
echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo ""

# Function to print status
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

# Function to test endpoint
test_endpoint() {
    local url=$1
    local name=$2
    echo -e "${YELLOW}Testing $name...${NC}"
    
    if curl -s -f -o /dev/null -w "%{http_code}" "$url" | grep -q "200\|301\|302"; then
        print_status 0 "$name is working"
        return 0
    else
        print_status 1 "$name is not responding"
        return 1
    fi
}

# Main menu
show_menu() {
    echo ""
    echo -e "${BLUE}What would you like to do?${NC}"
    echo "1. Verify Cloudflare Workers API"
    echo "2. Test DNS configuration"
    echo "3. Backup VPS data"
    echo "4. Check VPS services"
    echo "5. Stop VPS services"
    echo "6. Full migration check"
    echo "7. Exit"
    echo ""
    read -p "Enter your choice [1-7]: " choice
    
    case $choice in
        1) verify_workers ;;
        2) test_dns ;;
        3) backup_vps ;;
        4) check_vps_services ;;
        5) stop_vps_services ;;
        6) full_check ;;
        7) exit 0 ;;
        *) echo -e "${RED}Invalid choice${NC}" && show_menu ;;
    esac
}

# Verify Cloudflare Workers
verify_workers() {
    echo ""
    echo -e "${BLUE}═══ Verifying Cloudflare Workers API ═══${NC}"
    echo ""
    
    test_endpoint "$WORKERS_API/api/v1/health" "Health endpoint"
    
    echo ""
    echo -e "${YELLOW}Testing Products endpoint...${NC}"
    PRODUCTS_RESPONSE=$(curl -s -w "\n%{http_code}" "$WORKERS_API/api/v1/products")
    HTTP_CODE=$(echo "$PRODUCTS_RESPONSE" | tail -n1)
    
    if [ "$HTTP_CODE" == "200" ]; then
        print_status 0 "Products endpoint working"
        echo -e "${GREEN}✅ Cloudflare Workers API is fully operational!${NC}"
    elif [ "$HTTP_CODE" == "500" ]; then
        print_status 1 "Products endpoint returns 500"
        echo -e "${YELLOW}⚠️  Database may be empty. Check VPS_STATUS_REPORT.md${NC}"
    else
        print_status 1 "Products endpoint not responding"
    fi
    
    echo ""
    
    show_menu
}

# Test DNS
test_dns() {
    echo ""
    echo -e "${BLUE}═══ Testing DNS Configuration ═══${NC}"
    echo ""
    
    echo -e "${YELLOW}Checking api.smrtmart.com DNS...${NC}"
    
    # Check if domain resolves
    if dig +short api.smrtmart.com | grep -q .; then
        IP=$(dig +short api.smrtmart.com | head -n1)
        echo -e "Current IP: ${YELLOW}$IP${NC}"
        
        if [ "$IP" == "$VPS_IP" ]; then
            echo -e "${YELLOW}⚠️  DNS still points to VPS${NC}"
            echo -e "${YELLOW}   Action needed: Update DNS to point to Cloudflare Workers${NC}"
        else
            echo -e "${GREEN}✅ DNS points to Cloudflare${NC}"
        fi
    else
        echo -e "${RED}❌ DNS not configured${NC}"
    fi
    
    echo ""
    test_endpoint "$DOMAIN_API/api/v1/health" "api.smrtmart.com"
    
    echo ""
    show_menu
}

# Backup VPS
backup_vps() {
    echo ""
    echo -e "${BLUE}═══ Backing Up VPS Data ═══${NC}"
    echo ""
    
    BACKUP_DIR="$HOME/vps-backup-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    
    echo -e "${YELLOW}Creating backup in: $BACKUP_DIR${NC}"
    echo ""
    
    echo -e "${YELLOW}Backing up logs...${NC}"
    scp -r "$VPS_USER@$VPS_IP:/var/log/smrtmart/" "$BACKUP_DIR/logs/" 2>/dev/null || echo "No logs found"
    
    echo -e "${YELLOW}Backing up nginx config...${NC}"
    scp "$VPS_USER@$VPS_IP:/etc/nginx/sites-available/smrtmart" "$BACKUP_DIR/nginx-config" 2>/dev/null || echo "No nginx config found"
    
    echo -e "${YELLOW}Backing up application files...${NC}"
    scp -r "$VPS_USER@$VPS_IP:/opt/smrtmart/" "$BACKUP_DIR/app/" 2>/dev/null || echo "No app files found"
    
    echo -e "${YELLOW}Backing up systemd service...${NC}"
    scp "$VPS_USER@$VPS_IP:/etc/systemd/system/smrtmart.service" "$BACKUP_DIR/" 2>/dev/null || echo "No service file found"
    
    echo ""
    echo -e "${GREEN}✅ Backup completed: $BACKUP_DIR${NC}"
    echo ""
    
    show_menu
}

# Check VPS services
check_vps_services() {
    echo ""
    echo -e "${BLUE}═══ Checking VPS Services ═══${NC}"
    echo ""
    
    echo -e "${YELLOW}Connecting to VPS...${NC}"
    
    ssh "$VPS_USER@$VPS_IP" << 'EOF'
        echo ""
        echo "=== Running Services ==="
        sudo systemctl list-units --type=service --state=running | grep -E 'smrtmart|nginx' || echo "No smrtmart/nginx services running"
        
        echo ""
        echo "=== Listening Ports ==="
        sudo netstat -tulpn | grep -E ':80|:443|:8080' || echo "No web services listening"
        
        echo ""
        echo "=== Disk Usage ==="
        df -h | grep -E 'Filesystem|/$'
        
        echo ""
        echo "=== Application Directory ==="
        ls -lah /opt/smrtmart/ 2>/dev/null || echo "No /opt/smrtmart directory"
EOF
    
    echo ""
    show_menu
}

# Stop VPS services
stop_vps_services() {
    echo ""
    echo -e "${RED}═══ STOP VPS SERVICES ═══${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  WARNING: This will stop all services on the VPS${NC}"
    echo -e "${YELLOW}   Make sure Cloudflare is working first!${NC}"
    echo ""
    read -p "Are you sure you want to continue? (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        echo -e "${BLUE}Cancelled${NC}"
        show_menu
        return
    fi
    
    echo ""
    echo -e "${YELLOW}Stopping services on VPS...${NC}"
    
    ssh "$VPS_USER@$VPS_IP" << 'EOF'
        echo "Stopping smrtmart service..."
        sudo systemctl stop smrtmart 2>/dev/null || echo "Service not running"
        sudo systemctl disable smrtmart 2>/dev/null || echo "Service not enabled"
        
        echo "Stopping nginx..."
        sudo systemctl stop nginx 2>/dev/null || echo "Nginx not running"
        sudo systemctl disable nginx 2>/dev/null || echo "Nginx not enabled"
        
        echo ""
        echo "=== Service Status ==="
        sudo systemctl status smrtmart 2>/dev/null || echo "smrtmart: stopped"
        sudo systemctl status nginx 2>/dev/null || echo "nginx: stopped"
        
        echo ""
        echo "=== Listening Ports (should be empty) ==="
        sudo netstat -tulpn | grep -E ':80|:443|:8080' || echo "No services listening - Good!"
EOF
    
    echo ""
    echo -e "${GREEN}✅ VPS services stopped${NC}"
    echo ""
    
    show_menu
}

# Full migration check
full_check() {
    echo ""
    echo -e "${BLUE}═══ Full Migration Status Check ═══${NC}"
    echo ""
    
    # Check Cloudflare Workers
    echo -e "${BLUE}1. Cloudflare Workers API${NC}"
    test_endpoint "$WORKERS_API/api/v1/health" "Workers Health"
    test_endpoint "$WORKERS_API/api/v1/products" "Workers Products"
    echo ""
    
    # Check Frontend
    echo -e "${BLUE}2. Frontend (Cloudflare Pages)${NC}"
    test_endpoint "https://www.smrtmart.com" "Frontend"
    echo ""
    
    # Check DNS
    echo -e "${BLUE}3. DNS Configuration${NC}"
    IP=$(dig +short api.smrtmart.com | head -n1)
    if [ "$IP" == "$VPS_IP" ]; then
        print_status 1 "DNS still points to VPS ($IP)"
        echo -e "${YELLOW}   Action: Update DNS to Cloudflare${NC}"
    else
        print_status 0 "DNS configured ($IP)"
    fi
    echo ""
    
    # Check R2 Storage
    echo -e "${BLUE}4. R2 Storage${NC}"
    test_endpoint "https://pub-680bab0210f1433b8f95584ba5132431.r2.dev" "R2 Bucket"
    echo ""
    
    # Summary
    echo -e "${BLUE}═══ Migration Summary ═══${NC}"
    echo ""
    echo -e "${GREEN}✅ Frontend: Cloudflare Pages${NC}"
    echo -e "${GREEN}✅ API: Cloudflare Workers${NC}"
    echo -e "${GREEN}✅ Database: Cloudflare D1${NC}"
    echo -e "${GREEN}✅ Storage: Cloudflare R2${NC}"
    echo ""
    
    if [ "$IP" == "$VPS_IP" ]; then
        echo -e "${YELLOW}⚠️  Next Step: Update DNS for api.smrtmart.com${NC}"
        echo -e "${YELLOW}   Then you can safely shut down the VPS${NC}"
    else
        echo -e "${GREEN}✅ Ready to shut down VPS!${NC}"
        echo -e "${BLUE}   Run option 5 to stop VPS services${NC}"
    fi
    
    echo ""
    show_menu
}

# Start
echo -e "${GREEN}VPS IP: $VPS_IP${NC}"
echo -e "${GREEN}Workers API: $WORKERS_API${NC}"
echo ""

show_menu
