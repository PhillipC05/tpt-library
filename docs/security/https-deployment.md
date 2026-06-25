# HTTPS Deployment Guide

## Overview

All TPT Library services must be served over HTTPS in production. This guide covers development self-signed certificates, production Let's Encrypt setup, Nginx TLS configuration, and common pitfalls.

---

## Development: Self-Signed Certificates with mkcert

[mkcert](https://github.com/FiloSottile/mkcert) creates locally-trusted certificates without browser warnings.

### Setup

```bash
# Install mkcert
winget install FiloSottile.mkcert   # Windows
# or: brew install mkcert            # macOS
# or: apt install mkcert             # Linux

# Install the local CA
mkcert -install

# Generate certs for local development
cd docker/nginx/certs
mkcert localhost 127.0.0.1 ::1
```

This creates `localhost+2.pem` and `localhost+2-key.pem`. Reference them in your Nginx config or API server.

---

## Production: Let's Encrypt with Certbot

### Prerequisites

- A registered domain (e.g., `library.example.com`)
- DNS A record pointing to your server's public IP
- Port 80 and 443 open on the firewall

### Installation

```bash
# Ubuntu/Debian
sudo apt update && sudo apt install certbot python3-certbot-nginx

# RHEL/CentOS
sudo dnf install certbot python3-certbot-nginx
```

### Obtain a Certificate

```bash
sudo certbot --nginx -d library.example.com -d www.library.example.com
```

Certbot will:
1. Verify domain ownership via HTTP challenge.
2. Download the certificate.
3. Automatically modify your Nginx config.

### Verify Auto-Renewal

```bash
sudo certbot renew --dry-run
```

### Automatic Renewal via Cron

Certbot installs a systemd timer by default. If your system uses cron instead:

```bash
# Add to /etc/crontab
0 3,15 * * * root certbot renew --quiet --post-hook "systemctl reload nginx"
```

This attempts renewal twice daily and reloads Nginx only when a certificate is renewed.

---

## Nginx Reverse Proxy TLS Configuration

```nginx
# /etc/nginx/conf.d/tpt-library.conf

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name library.example.com www.library.example.com;
    return 301 https://$host$request_uri;
}

# Main HTTPS server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name library.example.com www.library.example.com;

    # --- TLS Certificates ---
    ssl_certificate     /etc/letsencrypt/live/library.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/library.example.com/privkey.pem;

    # --- TLS Configuration ---
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    # OCSP Stapling
    ssl_stapling on;
    ssl_stapling_verify on;
    resolver 1.1.1.1 8.8.8.8 valid=300s;
    resolver_timeout 5s;

    # --- Security Headers ---
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'self';" always;

    # --- Upstream: Next.js Web (port 3000) ---
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # --- Upstream: API (port 3002) ---
    location /api/ {
        proxy_pass http://127.0.0.1:3002/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # --- Upstream: Admin Dashboard (port 3001) ---
    location /admin/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # --- Upstream: API Docs (port 3002) ---
    location /api/docs {
        proxy_pass http://127.0.0.1:3002/api/docs;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # --- Static Assets ---
    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000/_next/static/;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

### Test and Reload

```bash
sudo nginx -t          # Validate config syntax
sudo systemctl reload nginx
```

---

## HSTS Headers

The `Strict-Transport-Security` header forces browsers to only use HTTPS.

| Directive | Value | Purpose |
|-----------|-------|---------|
| `max-age` | `63072000` (2 years) | Minimum duration browsers remember to use HTTPS |
| `includeSubDomains` | — | Applies HSTS to all subdomains |
| `preload` | — | Eligible for browser HSTS preload lists |

**Important**: Only enable `preload` if you are confident all subdomains support HTTPS. Once submitted to the preload list, removal is slow and difficult.

Start with a shorter `max-age` (e.g., `86400` = 1 day) during initial deployment, then increase once verified.

---

## Mixed Content Warnings

Mixed content occurs when an HTTPS page loads resources (scripts, styles, images) over HTTP.

### Prevention

1. **Always use protocol-relative or HTTPS URLs** in code and templates:
   - Good: `https://cdn.example.com/library-logo.png`
   - Bad: `http://cdn.example.com/library-logo.png`
2. **Use the CSP header** (`upgrade-insecure-requests`) to auto-upgrade HTTP to HTTPS:
   ```
   Content-Security-Policy: upgrade-insecure-requests; ...
   ```
3. **Audit external embeds** — library catalog widgets, analytics scripts, and CDN resources must all support HTTPS.
4. **Check API responses** — ensure redirects from the API always use `https://` in Location headers (Nginx `X-Forwarded-Proto` handles this).

### Debugging

1. Open browser DevTools > **Security** tab.
2. Look for "Mixed Content" warnings.
3. Identify the HTTP resource and update the URL to HTTPS.

---

## Certificate Monitoring

Set up alerts for certificate expiry:

```bash
# Check certificate expiry
echo | openssl s_client -connect library.example.com:443 2>/dev/null | openssl x509 -noout -dates
```

Consider using [CertSpotter](https://certspotter.com/) or a UptimeRobot monitor with SSL checks.
