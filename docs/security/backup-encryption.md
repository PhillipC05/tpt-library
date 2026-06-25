# Backup Encryption Guide

## Why Encrypt Backups

- **Data protection**: Backups contain patron PII (names, emails, borrowing history), financial data, and staff credentials. An unencrypted backup on a stolen drive or leaked storage bucket exposes everything.
- **Compliance**: Regulations like GDPR and state privacy laws require encryption of personal data at rest.
- **Defense in depth**: Even if the backup storage is access-controlled, encryption protects against misconfigured permissions, insider threats, and cloud provider breaches.

---

## GPG Symmetric Encryption

The simplest approach — no key pair needed, just a passphrase.

### Encrypt a file

```bash
gpg --symmetric --cipher-algo AES256 backup.sql
```

This creates `backup.sql.gpg`. You'll be prompted for a passphrase.

### Decrypt a file

```bash
gpg --decrypt backup.sql.gpg > backup.sql
```

### Encrypt without prompt (for automation)

```bash
echo "$GPG_PASSPHRASE" | gpg --batch --yes --passphrase-fd 0 --symmetric --cipher-algo AES256 backup.sql
```

**Warning**: Storing the passphrase in an environment variable is acceptable for automated scripts on trusted servers, but never commit it to version control.

---

## Encrypting pg_dump Output

### Direct pipe (no temp file)

```bash
pg_dump -h localhost -U tpt_app tpt_library | gpg --symmetric --cipher-algo AES256 > tpt_library_$(date +%Y%m%d_%H%M%S).sql.gpg
```

### Decrypt and restore

```bash
gpg --decrypt tpt_library_20260625_020000.sql.gpg | psql -h localhost -U tpt_app tpt_library
```

### Using pg_dump with custom format + compression

```bash
pg_dump -Fc -h localhost -U tpt_app tpt_library > tpt_library_$(date +%Y%m%d).dump
gpg --symmetric --cipher-algo AES256 tpt_library_$(date +%Y%m%d).dump
rm tpt_library_$(date +%Y%m%d).dump
```

---

## Encrypting MinIO Snapshots

### Using mc (MinIO Client)

```bash
# Mirror bucket to local directory
mc mirror --overwrite myminio/tpt-library-backups ./minio-backup/

# Encrypt the entire directory
tar czf - ./minio-backup/ | gpg --symmetric --cipher-algo AES256 > minio-backup-$(date +%Y%m%d).tar.gz.gpg

# Clean up
rm -rf ./minio-backup/
```

### Restore

```bash
gpg --decrypt minio-backup-20260625.tar.gz.gpg | tar xzf -
mc mirror --overwrite ./minio-backup/ myminio/tpt-library-backups/
```

---

## Key Management

### Rules

1. **Never store the GPG passphrase with the backup** — if an attacker gains access to the backup storage, they should not also find the decryption key.
2. **Use a secrets manager** — store the passphrase in HashiCorp Vault, AWS Secrets Manager, or a dedicated secrets file with restricted permissions (`chmod 600`).
3. **Rotate the passphrase** — change it quarterly or when a team member with access leaves.
4. **Document the recovery process** — who holds the passphrase, how to access it in an emergency, and where offline copies are stored.

### Offline key storage (optional, for highest security)

```bash
# Generate a GPG key pair for backups only
gpg --full-generate-key
# Choose: RSA 4096, no expiration (or 10 years), dedicated backup user

# Encrypt backups with the public key (no passphrase needed to encrypt)
gpg --encrypt --recipient backup@example.com backup.sql

# Only the private key holder can decrypt (passphrase-protected)
gpg --decrypt backup.sql.gpg > backup.sql
```

Store the private key on an air-gapped machine or in a physical safe.

---

## Automated Encrypted Backup Script

```bash
#!/usr/bin/env bash
# scripts/backup-encrypted.sh — Encrypted database + object storage backup

set -euo pipefail

BACKUP_DIR="/var/backups/tpt-library"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
GPG_PASSPHRASE_FILE="/etc/tpt/secrets/backup-passphrase"
RETENTION_DAYS=30

mkdir -p "$BACKUP_DIR"

# --- Database Backup ---
echo "[$(date)] Starting database backup..."
pg_dump -h "${DB_HOST:-localhost}" -U "${DB_USER:-tpt_app}" "${DB_NAME:-tpt_library}" \
  | gpg --batch --yes --passphrase-file "$GPG_PASSPHRASE_FILE" \
    --symmetric --cipher-algo AES256 \
    -o "$BACKUP_DIR/db_${TIMESTAMP}.sql.gpg"

echo "[$(date)] Database backup complete: db_${TIMESTAMP}.sql.gpg"

# --- Object Storage Backup ---
echo "[$(date)] Starting MinIO backup..."
mc mirror --overwrite "${MINIO_SOURCE:-myminio/tpt-library-cover-images}" "/tmp/tpt-minio-backup/"
tar czf - -C /tmp tpt-minio-backup/ \
  | gpg --batch --yes --passphrase-file "$GPG_PASSPHRASE_FILE" \
    --symmetric --cipher-algo AES256 \
    -o "$BACKUP_DIR/minio_${TIMESTAMP}.tar.gz.gpg"
rm -rf /tmp/tpt-minio-backup/

echo "[$(date)] MinIO backup complete: minio_${TIMESTAMP}.tar.gz.gpg"

# --- Cleanup Old Backups ---
echo "[$(date)] Removing backups older than ${RETENTION_DAYS} days..."
find "$BACKUP_DIR" -name "*.gpg" -mtime +"$RETENTION_DAYS" -delete

# --- Verify ---
DB_SIZE=$(stat -c%s "$BACKUP_DIR/db_${TIMESTAMP}.sql.gpg" 2>/dev/null || stat -f%z "$BACKUP_DIR/db_${TIMESTAMP}.sql.gpg")
MINIO_SIZE=$(stat -c%s "$BACKUP_DIR/minio_${TIMESTAMP}.tar.gz.gpg" 2>/dev/null || stat -f%z "$BACKUP_DIR/minio_${TIMESTAMP}.tar.gz.gpg")

echo "[$(date)] Backup summary:"
echo "  Database: $(( DB_SIZE / 1024 / 1024 )) MB"
echo "  MinIO:    $(( MINIO_SIZE / 1024 / 1024 )) MB"
echo "[$(date)] Backup complete."
```

### Scheduling

Add to crontab (`crontab -e`):

```cron
# Daily encrypted backup at 02:00 UTC
0 2 * * * /opt/tpt-library/scripts/backup-encrypted.sh >> /var/log/tpt-backup.log 2>&1
```

### Permissions

```bash
chmod 700 /opt/tpt-library/scripts/backup-encrypted.sh
chmod 600 /etc/tpt/secrets/backup-passphrase
chown root:root /etc/tpt/secrets/backup-passphrase
```

---

## Backup Verification

Encrypted backups are useless if they can't be decrypted. Test regularly:

```bash
# Monthly restore test
gpg --decrypt "$BACKUP_DIR/db_latest.sql.gpg" | psql -h localhost -U tpt_app -d tpt_library_test
```

Automate this as part of your CI or a monthly cron job, and alert if decryption or restore fails.
