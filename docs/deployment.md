# TPT Library Deployment Guide

TPT Library is designed to run as a Docker Compose platform with PostgreSQL, Redis, OpenSearch, MinIO, Mailpit, the API, the worker, the public web app, the admin app, the documentation app, and an nginx reverse proxy.

## Local development

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Start infrastructure:

   ```bash
   pnpm docker:up
   ```

4. Generate Prisma artifacts, run migrations, and seed demo data:

   ```bash
   pnpm db:generate
   pnpm db:migrate:deploy
   pnpm db:seed
   ```

5. Start the local apps:

   ```bash
   pnpm dev
   ```

Local URLs:

- Public web app: http://localhost:3000
- Admin app: http://localhost:3001
- API: http://localhost:3002
- API Swagger UI: http://localhost:3002/api-docs
- Documentation app: http://localhost:3003
- Reverse proxy: http://localhost

## Self-hosted deployment

1. Provision a VPS or LAN host with Docker and Docker Compose.
2. Copy `.env.example` to `.env`.
3. Replace all default secrets, especially `JWT_SECRET`, `POSTGRES_PASSWORD`, `S3_SECRET_ACCESS_KEY`, and SMTP/Stripe credentials.
4. Build and start the stack:

   ```bash
   pnpm docker:build
   pnpm docker:up
   ```

5. Run database migrations and seed data inside the API container environment or from a host with the same `.env`:

   ```bash
   pnpm db:migrate:deploy
   pnpm db:seed
   ```

6. Open the reverse proxy URL configured by `TPT_HOSTNAME`.

## HTTPS reverse proxy

For production, set:

```env
TPT_HOSTNAME=library.example.org
TPT_ENABLE_HTTPS=true
HTTP_PORT=80
HTTPS_PORT=443
```

Place certificate files in `docker/nginx/certs/` using the hostname as the file stem:

```text
docker/nginx/certs/library.example.org.crt
docker/nginx/certs/library.example.org.key
```

Restart the reverse proxy:

```bash
docker compose -f docker/compose.yml restart reverse-proxy
```

## Production checklist

- Replace every default credential and secret.
- Use a strong unique `JWT_SECRET`.
- Configure SMTP with TLS and a verified sender.
- Configure Stripe only after setting webhook secrets.
- Enable HTTPS and HSTS through nginx.
- Run `pnpm backup` on a schedule.
- Test `pnpm restore -- <backup-file.sql>` in a staging environment.
- Keep Docker images, OS packages, and database backups up to date.