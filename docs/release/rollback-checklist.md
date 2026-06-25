# Rollback Checklist

This checklist provides a structured approach to rolling back TPT Library deployments.

## Phase 1: Identify the Issue

### 1. Confirm the Issue

- [ ] Identify the specific service(s) affected (API, web, admin, worker)
- [ ] Determine the scope of the issue (all users, specific features, specific endpoints)
- [ ] Check if the issue is related to a recent deployment
- [ ] Review application logs for error messages

### 2. Assess Severity

- [ ] **Critical**: Service is down or data is corrupted — immediate rollback
- [ ] **High**: Major feature broken — rollback within 1 hour
- [ ] **Medium**: Minor feature issue — rollback within 4 hours
- [ ] **Low**: Cosmetic issue — investigate before deciding to rollback

## Phase 2: Stop Traffic (If Needed)

### 3. Stop Incoming Traffic

For critical issues, stop traffic to affected services:

```bash
# If using Nginx reverse proxy, return 503 for maintenance
# Edit nginx config to serve maintenance page
# Reload nginx
docker compose exec nginx nginx -s reload

# Or stop specific services
docker compose stop api
docker compose stop web
docker compose stop admin
```

### 4. Notify Stakeholders

- [ ] Inform team members of rollback in progress
- [ ] Notify affected users if applicable
- [ ] Document the issue in incident tracker

## Phase 3: Restore Database

### 5. Restore from Backup (If Needed)

```bash
# Stop application services first
docker compose stop api worker

# Restore database
pg_restore -h $POSTGRES_HOST -p $POSTGRES_PORT -U $POSTGRES_USER -d $POSTGRES_DB -c backup_YYYYMMDD_HHMMSS.dump

# Verify restore completed successfully
psql -h $POSTGRES_HOST -p $POSTGRES_PORT -U $POSTGRES_USER -d $POSTGRES_DB -c "\dt"
```

**Note:** Only restore database if the issue is related to a migration or data corruption.

### 6. Verify Database

```bash
# Check database connectivity
npx prisma db pull --schema=packages/database/prisma/schema.prisma

# Verify critical tables exist and have data
psql -h $POSTGRES_HOST -p $POSTGRES_PORT -U $POSTGRES_USER -d $POSTGRES_DB -c "SELECT count(*) FROM \"User\";"
```

## Phase 4: Rollback Docker Images

### 7. Identify Previous Version

```bash
# Check current image tags
docker images | grep tpt-

# Check git tags for previous release
git tag -l | sort -V
```

### 8. Rollback Images

```bash
# Pull previous version images
docker pull tpt-registry.example.com/tpt-api:vPREVIOUS
docker pull tpt-registry.example.com/tpt-web:vPREVIOUS
docker pull tpt-registry.example.com/tpt-admin:vPREVIOUS
docker pull tpt-registry.example.com/tpt-worker:vPREVIOUS

# Update docker-compose.yml to use previous version tags
# Or use environment variables if configured
```

### 9. Restart Services

```bash
# Restart all services with rolled-back images
docker compose up -d

# Verify all services are running
docker compose ps
```

## Phase 5: Verify Rollback

### 10. Verify Services

- [ ] API health endpoint responds: `curl http://localhost:3002/api/health`
- [ ] Web app loads: `curl http://localhost:3000`
- [ ] Admin dashboard loads: `curl http://localhost:3001`
- [ ] Worker is processing jobs: check worker logs

### 11. Test Critical Paths

- [ ] Authentication works (login with demo accounts)
- [ ] API endpoints respond correctly
- [ ] Web app renders properly
- [ ] Admin dashboard renders properly
- [ ] Search functionality works

### 12. Resume Traffic

```bash
# If using Nginx, restore normal proxy configuration
# Reload nginx
docker compose exec nginx nginx -s reload

# Or start services that were stopped
docker compose start api web admin
```

### 13. Monitor for Issues

- [ ] Watch application logs for errors
- [ ] Monitor response times
- [ ] Check error rates in monitoring dashboard
- [ ] Verify no data corruption occurred

## Phase 6: Post-Rollback

### 14. Document the Incident

- [ ] Create incident report with timeline
- [ ] Document root cause of the issue
- [ ] Note what was rolled back and why
- [ ] Record any data loss or corruption

### 15. Communicate

- [ ] Notify stakeholders that rollback is complete
- [ ] Share incident report with team
- [ ] Schedule post-mortem meeting if critical

### 16. Plan Fix

- [ ] Identify root cause of the issue
- [ ] Create fix in development
- [ ] Test fix thoroughly before re-deploying
- [ ] Follow full release checklist for re-deployment
