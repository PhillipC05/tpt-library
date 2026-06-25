# Deployment Guide

## Prerequisites

- Docker 24+ and Docker Compose v2
- 4GB+ RAM recommended
- 20GB+ disk space

## Quick Start (Local)

```bash
git clone https://github.com/your-org/tpt-library.git
cd tpt-library
docker compose -f docker/compose.yml up -d
pnpm install
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:seed
pnpm dev
```

Access:
- Public site: http://localhost:3000
- Admin: http://localhost:3001
- API: http://localhost:3002
- API docs: http://localhost:3002/api/docs

## VPS Deployment

### 1. Prepare Server
```bash
# Ubuntu 22.04+
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2
```

### 2. Clone and Configure
```bash
git clone https://github.com/your-org/tpt-library.git
cd tpt-library
cp .env.example .env
# Edit .env with production values
```

### 3. Set Environment Variables
Required in `.env`:
```
DATABASE_URL=postgresql://user:pass@localhost:5432/tpt_library
JWT_SECRET=<random-64-char-string>
STRIPE_API_KEY=sk_live_...
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=...
SMTP_PASSWORD=...
S3_ENDPOINT=...
S3_BUCKET=...
S3_ACCESS_KEY=...
S3_SECRET_KEY=...
```

### 4. Start Services
```bash
docker compose -f docker/compose.yml up -d
pnpm db:migrate:deploy
pnpm --filter @tpt/web build
pnpm --filter @tpt/admin build
```

### 5. Configure Nginx
See `docker/nginx.conf` for reverse proxy configuration.

## Docker Compose Services

| Service | Description | Port |
|---------|-------------|------|
| postgres | PostgreSQL 16 | 5432 |
| redis | Redis 7 | 6379 |
| opensearch | OpenSearch 2.19 | 9200 |
| minio | MinIO (S3) | 9000 |
| mailpit | Email capture | 8025 |
| nginx | Reverse proxy | 80/443 |

## Updating

```bash
git pull
docker compose -f docker/compose.yml pull
docker compose -f docker/compose.yml up -d --build
pnpm db:migrate:deploy
```

## Monitoring

- Health check: `GET /api/health`
- API docs: `/api/docs`
- Logs: `docker compose -f docker/compose.yml logs -f`
