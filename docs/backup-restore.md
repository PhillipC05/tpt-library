# Backup and Restore

TPT Library includes cross-platform Node scripts for PostgreSQL backup and restore through Docker Compose.

## Create a backup

```bash
pnpm backup
```

By default, the backup is written to:

```text
backups/postgres/tpt_library-YYYYMMDDHHmmssZ.sql
```

To choose a file path:

```bash
pnpm backup -- --file=backups/postgres/manual.sql
```

## Restore a backup

```bash
pnpm restore -- backups/postgres/tpt_library-YYYYMMDDHHmmssZ.sql
```

The restore script pipes the SQL file into the `postgres` container with `psql`.

## Reset and reseed local data

For local development only:

```bash
pnpm reset -- --force
pnpm seed
```

The reset script requires `--force` or `TPT_RESET_CONFIRM=1` because it drops and recreates the database.

## Production recommendations

- Run backups on a schedule outside the application containers.
- Store backups off-host and encrypt them at rest.
- Test restore regularly in a staging environment.
- Keep backups long enough to satisfy your library's retention and privacy requirements.
- Back up object storage separately if digital assets are enabled.