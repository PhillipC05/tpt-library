# Migration Checklist

This checklist ensures safe and verified database migrations for TPT Library deployments.

## Pre-Migration

### 1. Backup Database

```bash
# Full database backup
pg_dump -h $POSTGRES_HOST -p $POSTGRES_PORT -U $POSTGRES_USER -d $POSTGRES_DB -F c -f backup_$(date +%Y%m%d_%H%M%S).dump

# Verify backup file exists and is not empty
ls -lh backup_*.dump
```

### 2. Review Migration Files

```bash
# Check what migrations are pending
pnpm db:migrate:status
```

Review each migration file in `packages/database/prisma/migrations/` to understand what changes will be applied.

### 3. Check for Breaking Changes

Look for:

- Column removals or renames
- Table drops
- Type changes (e.g., `String` to `Int`)
- Constraint additions that may fail on existing data
- Enum value removals
- Required field additions (must have defaults)

## Migration Execution

### 4. Run Prisma Migrate Deploy

```bash
# Apply all pending migrations in production mode
pnpm db:migrate:deploy
```

**Important:** Always use `migrate deploy` in production. Never use `migrate dev` which creates new migrations.

### 5. Verify Migrations Applied

```bash
# Confirm no pending migrations remain
pnpm db:migrate:status

# Verify schema matches Prisma schema
pnpm db:generate
```

### 6. Validate Schema

```bash
# Check Prisma schema is valid
npx prisma validate --schema=packages/database/prisma/schema.prisma

# Inspect database for issues
npx prisma db pull --schema=packages/database/prisma/schema.prisma
```

## Post-Migration Verification

### 7. Test Critical Paths

- [ ] API starts without errors
- [ ] Authentication works (login, JWT validation)
- [ ] Database queries execute successfully
- [ ] Web app loads and connects to API
- [ ] Admin dashboard loads and connects to API
- [ ] Search indexing completes without errors

### 8. Check Application Logs

```bash
# Check for migration-related errors in API logs
docker compose logs api | grep -i "migration\|error\|prisma"

# Check worker logs for job processing issues
docker compose logs worker | grep -i "error\|migration"
```

## Rollback Plan

### 9. If Migration Fails

1. **Stop application traffic** to prevent data corruption
2. **Restore database from backup:**
   ```bash
   pg_restore -h $POSTGRES_HOST -p $POSTGRES_PORT -U $POSTGRES_USER -d $POSTGRES_DB -c backup_YYYYMMDD_HHMMSS.dump
   ```
3. **Verify restored database** works correctly
4. **Investigate migration failure** before retrying
5. **Resume traffic** after verification

### 10. If Application Fails After Migration

1. Check if migration applied successfully: `pnpm db:migrate:status`
2. If migration is the issue, restore from backup
3. If migration is not the issue, check application logs for other errors
4. Deploy previous application version if needed
