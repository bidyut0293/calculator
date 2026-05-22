# CalcVault Server Deployment Guide

A comprehensive guide to deploying the CalcVault Calculator application on a production server using Docker.

---

## Table of Contents

1. [1. Server Requirements](#1-server-requirements)
2. [2. Install Docker on the Server](#2-install-docker-on-the-server)
3. [3. Clone the Project on Server](#3-clone-the-project-on-server)
4. [4. Create Production Environment Files](#4-create-production-environment-files)
5. [5. Configure Production docker-compose.yml](#5-configure-production-docker-composeyml)
6. [6. Set Up a Reverse Proxy with Nginx](#6-set-up-a-reverse-proxy-with-nginx)
7. [7. Configure SSL with Let's Encrypt](#7-configure-ssl-with-lets-encrypt)
8. [8. Deploy the Application](#8-deploy-the-application)
9. [9. Set Up Automatic Restarts](#9-set-up-automatic-restarts)
10. [10. Monitoring and Logs](#10-monitoring-and-logs)
11. [11. Database Backups](#11-database-backups)
12. [12. Updating the Application](#12-updating-the-application)
13. [13. Security Checklist](#13-security-checklist)
14. [14. Troubleshooting](#14-troubleshooting)

---

## 1. Server Requirements

### Minimum Specifications
| Resource   | Requirement        |
|------------|--------------------|
| **CPU**    | 1 vCPU (2+ recommended) |
| **RAM**    | 2 GB (4 GB recommended) |
| **Storage**| 20 GB SSD           |
| **OS**     | Ubuntu 22.04 LTS or Ubuntu 24.04 LTS |
| **Network**| Public IP / Domain name |

### Supported Cloud Providers
- AWS EC2
- DigitalOcean Droplet
- Linode / Akamai Cloud
- Vultr
- Hetzner Cloud
- Any VPS with Docker support

---

## 2. Install Docker on the Server

SSH into your server and run the following commands:

```bash
# Connect to your server
ssh root@your-server-ip

# Update system packages
apt-get update && apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose plugin
apt-get install -y docker-compose-plugin

# Verify installation
docker --version
docker compose version

# Enable Docker to start on boot
systemctl enable docker
```

---

## 3. Clone the Project on Server

```bash
# Install Git (if not installed)
apt-get install -y git

# Clone your repository
git clone https://github.com/bidyut0293/calculator.git /opt/calcvault
cd /opt/calcvault

# Check the current branch (if not main)
git checkout main
```

---

## 4. Create Production Environment Files

### 4.1 Server Environment Variables

Create `server/.env.production`:

```bash
cat > server/.env.production << 'EOF'
PORT=5001
DATABASE_URL=postgresql://calcvault_user:STRONG_PASSWORD_HERE@postgres:5432/calcvault_prod?schema=public
JWT_SECRET=generate_a_strong_random_64_character_secret_here_replace_this
NODE_ENV=production
EOF
```

> **Generate a secure JWT_SECRET:**
> ```bash
> openssl rand -hex 64
> ```

### 4.2 Create a Production docker-compose.yml

Create a production-specific compose file `docker-compose.prod.yml`:

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:16-alpine
    container_name: calcvault-postgres
    restart: always
    environment:
      POSTGRES_USER: calcvault_user
      POSTGRES_PASSWORD: STRONG_PASSWORD_HERE       # ← CHANGE THIS
      POSTGRES_DB: calcvault_prod
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U calcvault_user"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - calcvault-network

  server:
    build:
      context: ./server
      dockerfile: Dockerfile
    container_name: calcvault-server
    restart: always
    depends_on:
      postgres:
        condition: service_healthy
    env_file:
      - ./server/.env.production
    expose:
      - "5001"           # Only expose internally to the Docker network
    networks:
      - calcvault-network

  nginx:
    image: nginx:alpine
    container_name: calcvault-nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
      - certbot_data:/var/www/certbot
    depends_on:
      - server
      - client
    networks:
      - calcvault-network

networks:
  calcvault-network:
    driver: bridge

volumes:
  postgres_data:
  certbot_data:
```

---

## 6. Configure Reverse Proxy (Nginx)

Create `nginx.conf` in the project root:

```nginx
events {
    worker_connections 1024;
}

http {
    # ── Redirect HTTP → HTTPS ────────────────────────────────────
    server {
        listen 80;
        server_name your-domain.com www.your-domain.com;

        location /.well-known/acme-challenge/ {
            root /var/www/certbot;
        }

        location / {
            return 301 https://$host$request_uri;
        }
    }

    # ── HTTPS Server (Frontend + Backend) ────────────────────────
    server {
        listen 443 ssl http2;
        server_name your-domain.com www.your-domain.com;

        # SSL certificates (will exist after Certbot setup)
        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # ── API Proxy (Backend) ──────────────────────────────────
        location /api/ {
            proxy_pass http://server:5001;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # ── Frontend Proxy ───────────────────────────────────────
        location / {
            proxy_pass http://client:3000;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

---

## 7. Configure SSL with Let's Encrypt

### 7.1 Install Certbot (for one-time SSL setup)

```bash
# Install Certbot
apt-get install -y certbot

# Obtain SSL certificate (temporarily stop Nginx on host if running)
certbot certonly --standalone -d your-domain.com -d www.your-domain.com
```

### 7.2 Copy Certificates for Docker

```bash
# Create SSL directory
mkdir -p ssl

# Copy certificates
cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ssl/
cp /etc/letsencrypt/live/your-domain.com/privkey.pem ssl/

# Set proper permissions
chmod 644 ssl/fullchain.pem
chmod 600 ssl/privkey.pem
```

### 7.3 Set Up Automatic SSL Renewal

Add this to crontab (`crontab -e`):

```bash
# Renew SSL certs and restart Nginx
0 3 * * * certbot renew --quiet && cp /etc/letsencrypt/live/your-domain.com/fullchain.pem /opt/calcvault/ssl/ && cp /etc/letsencrypt/live/your-domain.com/privkey.pem /opt/calcvault/ssl/ && docker exec calcvault-nginx nginx -s reload
```

---

## 8. Deploy the Application

### 8.1 Initial Deployment

```bash
cd /opt/calcvault

# Build and start all services in background
docker compose -f docker-compose.prod.yml up --build -d

# Check if all containers are running
docker compose -f docker-compose.prod.yml ps

# View logs to verify everything started correctly
docker compose -f docker-compose.prod.yml logs
```

### 8.2 Verify Deployment

```bash
# Check container logs
docker compose -f docker-compose.prod.yml logs server
docker compose -f docker-compose.prod.yml logs client

# Test the API endpoint
curl http://localhost:5001/api/calculations

# Test through Nginx
curl https://your-domain.com/api/calculations
```

---

## 9. Set Up Automatic Restarts

Create a systemd service to ensure Docker containers restart on server reboot:

```bash
cat > /etc/systemd/system/calcvault.service << 'EOF'
[Unit]
Description=CalcVault Docker Compose Application
Requires=docker.service
After=docker.service

[Service]
WorkingDirectory=/opt/calcvault
ExecStart=/usr/bin/docker compose -f docker-compose.prod.yml up --build
ExecStop=/usr/bin/docker compose -f docker-compose.prod.yml down
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable and start the service
systemctl enable calcvault
systemctl start calcvault
```

---

## 10. Monitoring and Logs

### 10.1 View Application Logs

```bash
# Real-time logs for all services
docker compose -f docker-compose.prod.yml logs -f

# Logs for a specific service
docker compose -f docker-compose.prod.yml logs -f server

# Tail last 100 lines
docker compose -f docker-compose.prod.yml logs --tail=100
```

### 10.2 Monitor Resource Usage

```bash
# Container resource usage
docker stats

# Server resource usage
htop            # Install: apt-get install -y htop
```

### 10.3 Health Check Endpoint

Test if your backend API is healthy:

```bash
curl https://your-domain.com/api/calculations
# Expected: {"data":[],"message":"CalcVault API Running"} or similar
```

---

## 11. Database Backups

### 11.1 Manual Backup

```bash
# Backup database to a file
docker exec calcvault-postgres pg_dump -U calcvault_user calcvault_prod > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore from backup
cat backup.sql | docker exec -i calcvault-postgres psql -U calcvault_user calcvault_prod
```

### 11.2 Automated Daily Backup Script

Create `scripts/backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/opt/calcvault/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_USER="calcvault_user"
DB_NAME="calcvault_prod"

mkdir -p "$BACKUP_DIR"

# Create database dump
docker exec calcvault-postgres pg_dump -U "$DB_USER" "$DB_NAME" > "$BACKUP_DIR/backup_$TIMESTAMP.sql"

# Compress the backup
gzip "$BACKUP_DIR/backup_$TIMESTAMP.sql"

# Delete backups older than 30 days
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete

echo "Backup completed: backup_$TIMESTAMP.sql.gz"
```

Make it executable and schedule it:

```bash
chmod +x scripts/backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /opt/calcvault/scripts/backup.sh
```

---

## 12. Updating the Application

### 12.1 Pull Latest Code and Redeploy

```bash
cd /opt/calcvault

# Pull latest changes
git pull origin main

# Rebuild and restart containers
docker compose -f docker-compose.prod.yml up --build -d

# Run database migrations if there are schema changes
docker exec calcvault-server npx prisma migrate deploy
```

### 12.2 Zero-Downtime Deployment (Advanced)

For zero-downtime, use a blue-green deployment strategy:

```bash
# Build new images first
docker compose -f docker-compose.prod.yml build

# Health check the existing server
curl -f http://localhost:5001/ || exit 1

# Restart with new images (rolling restart)
docker compose -f docker-compose.prod.yml up -d --no-deps --build server
docker compose -f docker-compose.prod.yml up -d --no-deps --build client
```

---

## 13. Security Checklist

Before going to production, verify:

- [ ] **Change all default passwords**
  - PostgreSQL password (`STRONG_PASSWORD_HERE`)
  - JWT_SECRET (use a 64-character hex string from `openssl rand -hex 64`)
- [ ] **SSL/HTTPS enabled** (Nginx + Let's Encrypt)
- [ ] **Ports locked down**: Only ports 80 and 443 exposed to the internet
  - The server container port 5001 should NOT be exposed publicly
  - PostgreSQL port 5432 should NOT be exposed publicly
- [ ] **Firewall configured** (UFW or iptables)
  ```bash
  ufw default deny incoming
  ufw default allow outgoing
  ufw allow 22/tcp     # SSH
  ufw allow 80/tcp     # HTTP
  ufw allow 443/tcp    # HTTPS
  ufw enable
  ```
- [ ] **Fail2ban installed** (brute-force protection)
  ```bash
  apt-get install -y fail2ban
  systemctl enable fail2ban
  ```
- [ ] **Automatic security updates enabled**
  ```bash
  apt-get install -y unattended-upgrades
  dpkg-reconfigure --priority=low unattended-upgrades
  ```
- [ ] **Database backups configured** (hourly/daily)
- [ ] **Docker daemon secured** (rootless mode considered)
- [ ] **CORS configured in server** to only allow your domain

---

## 14. Troubleshooting

### Problem: "Can't connect to database"
```bash
# Check if postgres is running
docker compose -f docker-compose.prod.yml ps

# Check postgres logs
docker compose -f docker-compose.prod.yml logs postgres

# Verify DATABASE_URL uses the correct service name
grep DATABASE_URL server/.env.production
# Must be: postgresql://user:password@postgres:5432/calcvault?schema=public
```

### Problem: "SSL certificate not found"
```bash
# Verify certificate files exist
ls -la /opt/calcvault/ssl/

# If missing, re-run certbot
certbot certonly --standalone -d your-domain.com
cp /etc/letsencrypt/live/your-domain.com/*.pem /opt/calcvault/ssl/
```

### Problem: "Container keeps restarting"
```bash
# Check logs for errors
docker compose -f docker-compose.prod.yml logs --tail=50 server

# Common causes:
# 1. Database not ready yet (increased healthcheck retries)
# 2. Port already in use (check with: netstat -tulpn)
# 3. Missing environment variables
```

### Problem: "Out of memory"
```bash
# Check memory usage
free -m

# Limit container memory in docker-compose.yml:
services:
  postgres:
    deploy:
      resources:
        limits:
          memory: 512M
  server:
    deploy:
      resources:
        limits:
          memory: 512M
  client:
    deploy:
      resources:
        limits:
          memory: 512M
```

---

## Quick Deploy Command Summary

```bash
# 1. SSH into your server
ssh root@your-server-ip

# 2. Install Docker
curl -fsSL https://get.docker.com | sh

# 3. Clone the project
git clone https://github.com/bidyut0293/calculator.git /opt/calcvault
cd /opt/calcvault

# 4. Create production env file
cat > server/.env.production << 'EOF'
PORT=5001
DATABASE_URL=postgresql://calcvault_user:YOUR_STRONG_PASSWORD@postgres:5432/calcvault_prod?schema=public
JWT_SECRET=$(openssl rand -hex 64)
NODE_ENV=production
EOF

# 5. Deploy
docker compose up --build -d

# 6. Set up SSL
# (Follow section 7 above)

# 7. Verify
docker compose ps
curl http://localhost:5001/api/calculations
```

Your application will be accessible at:
- **Frontend:** `https://your-domain.com`
- **Backend API:** `https://your-domain.com/api/`

---

## Files You Need to Create on the Server

| File | Purpose |
|------|---------|
| `docker-compose.prod.yml` | Production Docker configuration |
| `server/.env.production` | Production environment variables |
| `nginx.conf` | Nginx reverse proxy configuration |
| `ssl/fullchain.pem` | SSL certificate |
| `ssl/privkey.pem` | SSL private key |
| `scripts/backup.sh` | Database backup script |

> **Note:** The existing `docker-compose.yml` is designed for local development. For production, use the production-specific configuration with Nginx, SSL, and proper security settings.