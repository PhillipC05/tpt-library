# Production Environment Checklist

This checklist ensures the TPT Library deployment is production-ready.

## Environment Variables

### Required Variables

All required environment variables must be set with appropriate values.

#### Database

```bash
# PostgreSQL connection
DATABASE_URL=postgresql://user:password@host:5432/tpt_library
POSTGRES_USER=your_user
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=tpt_library
POSTGRES_HOST=your_host
POSTGRES_PORT=5432
```

#### Redis

```bash
REDIS_URL=redis://localhost:6379
REDIS_HOST=redis
REDIS_PORT=6379
```

#### Authentication

```bash
# JWT secrets - MUST be unique and secure
JWT_SECRET=your_jwt_secret_at_least_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_at_least_32_chars
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
```

**CRITICAL:** Never use default values for secrets. Generate strong random values:

```bash
# Generate secure secrets
openssl rand -base64 32
```

#### API Configuration

```bash
API_PORT=3002
API_HOST=0.0.0.0
CORS_ORIGIN=https://your-domain.com
```

#### Application URLs

```bash
WEB_URL=https://your-domain.com
ADMIN_URL=https://admin.your-domain.com
API_URL=https://api.your-domain.com
```

#### Email/SMTP

```bash
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
SMTP_FROM=noreply@your-domain.com
```

#### Search

```bash
OPENSEARCH_URL=http://opensearch:9200
OPENSEARCH_INDEX=tpt_library
```

#### Storage

```bash
S3_ENDPOINT=http://minio:9000
S3_BUCKET=tpt-library
S3_ACCESS_KEY=your_access_key
S3_SECRET_KEY=your_secret_key
```

### Environment Variables Checklist

- [ ] All secrets are unique and secure (not defaults)
- [ ] No secrets in version control
- [ ] Environment variables are loaded from secure source (not .env file in production)
- [ ] Secrets are rotated regularly
- [ ] Access to secrets is logged and audited

## SSL/TLS Configuration

### SSL/TLS Checklist

- [ ] SSL certificate is valid and not expired
- [ ] SSL certificate covers all domains (www, api, admin)
- [ ] HTTPS is enforced (HTTP redirects to HTTPS)
- [ ] HSTS header is enabled
- [ ] SSL configuration is secure (TLS 1.2+ only)
- [ ] Weak ciphers are disabled
- [ ] Certificate auto-renewal is configured (if using Let's Encrypt)

### Nginx SSL Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
}
```

## Database Migrations

### Migration Checklist

- [ ] All migrations have been run in production
- [ ] No pending migrations: `pnpm db:migrate:status`
- [ ] Database schema matches Prisma schema
- [ ] Migration logs are reviewed for errors
- [ ] Database backup exists before migration

### Running Migrations

```bash
# Apply pending migrations
pnpm db:migrate:deploy

# Verify no pending migrations
pnpm db:migrate:status
```

## Backup Configuration

### Backup Checklist

- [ ] Database backup cron job is configured
- [ ] Backups are stored in separate location (not on same server)
- [ ] Backup retention policy is set (e.g., 30 days)
- [ ] Backup restoration has been tested
- [ ] Backup monitoring and alerts are configured

### Backup Cron Example

```bash
# Daily backup at 2 AM
0 2 * * * pg_dump -h localhost -U $POSTGRES_USER $POSTGRES_DB | gzip > /backups/tpt_library_$(date +\%Y\%m\%d).sql.gz

# Cleanup backups older than 30 days
0 3 * * * find /backups -name "*.sql.gz" -mtime +30 -delete
```

### Backup Verification

```bash
# Test backup restoration
pg_dump -h localhost -U $POSTGRES_USER tpt_library | gzip > /tmp/test_backup.sql.gz
gunzip -c /tmp/test_backup.sql.gz | psql -h localhost -U $POSTGRES_USER -d tpt_library_test
```

## Monitoring and Alerting

### Monitoring Checklist

- [ ] Application health checks are configured
- [ ] Database connection monitoring is active
- [ ] Redis connection monitoring is active
- [ ] Disk space monitoring is configured
- [ ] CPU and memory monitoring is active
- [ ] Log aggregation is configured

### Health Check Endpoints

```bash
# API health check
curl http://localhost:3002/api/health

# Expected response: { "status": "ok" }
```

### Alert Thresholds

| Metric | Warning | Critical |
|--------|---------|----------|
| CPU Usage | > 80% | > 95% |
| Memory Usage | > 80% | > 95% |
| Disk Usage | > 80% | > 90% |
| Response Time | > 500ms | > 2000ms |
| Error Rate | > 1% | > 5% |

## Log Rotation

### Log Rotation Checklist

- [ ] Application logs are rotated daily
- [ ] Log files are compressed after rotation
- [ ] Log retention is configured (e.g., 30 days)
- [ ] Log rotation doesn't affect application performance

### Logrotate Configuration

```bash
/path/to/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 0640 www-data www-data
    sharedscripts
    postrotate
        docker compose restart api
    endscript
}
```

## Rate Limiting

### Rate Limiting Checklist

- [ ] API rate limiting is enabled
- [ ] Rate limits are appropriate for use case
- [ ] Rate limit headers are returned to clients
- [ ] Rate limit exceeded returns proper HTTP status (429)

### Rate Limit Configuration

```bash
# Rate limiting configuration
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_SKIP_successful_requests=false
```

## CORS Configuration

### CORS Checklist

- [ ] CORS is configured for production domains only
- [ ] Allowed origins are specific (not wildcard `*`)
- [ ] Allowed methods are restricted to necessary ones
- [ ] Allowed headers are restricted to necessary ones
- [ ] Credentials are allowed only when needed

### CORS Configuration

```bash
# CORS configuration
CORS_ORIGIN=https://your-domain.com,https://admin.your-domain.com
CORS_METHODS=GET,POST,PUT,DELETE,PATCH
CORS_ALLOWED_HEADERS=Content-Type,Authorization
CORS_CREDENTIALS=true
```

## Security Headers

### Security Headers Checklist

- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY
- [ ] X-XSS-Protection: 1; mode=block
- [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] Content-Security-Policy is configured
- [ ] Permissions-Policy is configured

### Nginx Security Headers

```nginx
# Security headers
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
```

## Final Verification

### Production Readiness Checklist

- [ ] All environment variables are set securely
- [ ] SSL/TLS is configured and working
- [ ] Database migrations are applied
- [ ] Backups are configured and tested
- [ ] Monitoring and alerting are active
- [ ] Log rotation is configured
- [ ] Rate limiting is enabled
- [ ] CORS is configured correctly
- [ ] Security headers are enabled
- [ ] Health checks are passing
- [ ] Smoke tests pass
- [ ] Team has been notified
- [ ] Rollback plan is documented
