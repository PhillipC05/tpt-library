# Backup and Restore Guide

## Overview

TPT Library backups include two components:
1. **PostgreSQL database** — All application data
2. **MinIO/S3 storage** — Digital assets and uploaded files

## Automated Backups

### Database Backup
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL | gzip > "backups/db_${DATE}.sql.gz"
# Encrypt
gpg --symmetric --cipher-algo AES256 "backups/db_${DATE}.sql.gz"
rm "backups/db_${DATE}.sql.gz"
```

### Full Backup (Database + Storage)
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)

# Database
pg_dump $DATABASE_URL | gzip > "backups/db_${DATE}.sql.gz"

# MinIO data
mc mirror minio/tpt-library "backups/minio_${DATE}/"

# Compress
tar -czf "backups/full_${DATE}.tar.gz" "backups/db_${DATE}.sql.gz" "backups/minio_${DATE}/"

# Encrypt
gpg --symmetric --cipher-algo AES256 "backups/full_${DATE}.tar.gz"

# Cleanup
rm -rf "backups/db_${DATE}.sql.gz" "backups/minio_${DATE}" "backups/full_${DATE}.tar.gz"
```

### Cron Schedule
```bash
# Daily at 2 AM
0 2 * * * /path/to/scripts/backup.sh
```

## Manual Backup

```bash
# Database only
pg_dump $DATABASE_URL > backup.sql

# With compression
pg_dump $DATABASE_URL | gzip > backup.sql.gz
```

## Restoring

### Database Restore
```bash
# From plain backup
psql $DATABASE_URL < backup.sql

# From compressed backup
gunzip -c backup.sql.gz | psql $DATABASE_URL

# From encrypted backup
gpg --decrypt backup.sql.gz.gpg | gunzip | psql $DATABASE_URL
```

### Full Restore
```bash
# Decrypt and extract
gpg --decrypt full_backup.tar.gz.gpg | tar -xzf -

# Restore database
gunzip -c db_*.sql.gz | psql $DATABASE_URL

# Restore MinIO
mc mirror minio_*/* minio/tpt-library/
```

## Backup Retention

Keep backups for:
- **Daily**: 7 days
- **Weekly**: 4 weeks
- **Monthly**: 12 months

## Testing Restores

Test restore procedures quarterly:
1. Restore database to a test instance
2. Verify data integrity
3. Test application functionality
4. Document any issues
