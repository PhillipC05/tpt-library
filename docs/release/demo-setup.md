# Demo Environment Setup Guide

This guide covers setting up and using the TPT Library demo environment.

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- pnpm installed
- Node.js 22+ installed

### 1. Start Infrastructure

```bash
# From project root
docker compose -f docker/compose.yml up -d
```

This starts:
- PostgreSQL 16 (port 5432)
- Redis 7 (port 6379)
- OpenSearch 2.19.1 (port 9200)
- MinIO (port 9000)
- Mailpit (port 8025)

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Generate Prisma Client

```bash
pnpm db:generate
```

### 4. Run Database Migrations

```bash
pnpm db:migrate:dev
```

### 5. Seed Demo Data

```bash
pnpm db:seed
```

### 6. Start Application

```bash
# Start all dev servers
pnpm dev
```

Or start individual services:

```bash
pnpm --filter @tpt/api dev       # Port 3002
pnpm --filter @tpt/web dev       # Port 3000
pnpm --filter @tpt/admin dev     # Port 3001
```

### 7. Access Applications

| Application | URL | Description |
|-------------|-----|-------------|
| Web App | http://localhost:3000 | Public patron-facing app |
| Admin Dashboard | http://localhost:3001 | Staff/admin dashboard |
| API | http://localhost:3002 | REST API |
| Swagger Docs | http://localhost:3002/api/docs | API documentation |
| Mailpit | http://localhost:8025 | Email capture UI |
| MinIO Console | http://localhost:9001 | S3-compatible storage |

## Demo Accounts

After running `pnpm db:seed`, the following accounts are available:

### Patron Account

- **Email:** `patron@tpt.local`
- **Password:** `Patron123!`
- **Role:** PATRON
- **Permissions:** `catalog:read`, `account:read`, `account:update`, `holds:create`, `events:register`

### Librarian Account

- **Email:** `librarian@tpt.local`
- **Password:** `Librarian123!`
- **Role:** LIBRARIAN
- **Permissions:** `catalog:read/write`, `patrons:read/write`, `circulation:read/write`, `holds:manage`, `fines:read`, `payments:create`, `events:manage`

### Administrator Account

- **Email:** `administrator@tpt.local`
- **Password:** `Administrator123!`
- **Role:** ADMINISTRATOR
- **Permissions:** `['*']` (full access)

## Demo Library Data

The seed script populates the database with:

- **Library:** Central Library (ID: `00000000-0000-0000-0000-000000000001`)
- **Books:** Sample catalog items across various genres
- **Users:** Patron, librarian, and administrator accounts
- **Roles and Permissions:** Full RBAC setup
- **Events:** Sample library events
- **Branches:** Single library branch configuration

## Resetting Demo Environment

To completely reset the demo environment:

```bash
# Reset database and re-seed
pnpm db:reset
```

This will:
1. Drop all database tables
2. Re-run all migrations
3. Re-seed with demo data

To start fresh with clean infrastructure:

```bash
# Stop all containers
docker compose -f docker/compose.yml down

# Remove volumes (deletes all data)
docker compose -f docker/compose.yml down -v

# Restart
docker compose -f docker/compose.yml up -d
pnpm db:generate
pnpm db:migrate:dev
pnpm db:seed
```

## Customizing Demo Data

### Modifying Seed Script

The seed script is located at `packages/database/prisma/seed.ts`. You can modify this file to:

- Add more users with different roles
- Create additional catalog items
- Set up more complex circulation scenarios
- Add custom events or fines

### Creating Custom Seed Files

1. Create a new file in `packages/database/prisma/seeds/`
2. Export a seed function
3. Import and call it from the main seed script

Example:

```typescript
// packages/database/prisma/seeds/custom-data.ts
import { PrismaClient } from '@prisma/client';

export async function seedCustomData(prisma: PrismaClient) {
  // Your custom seed logic
}
```

```typescript
// packages/database/prisma/seed.ts
import { seedCustomData } from './seeds/custom-data';

async function main() {
  // ... existing seed logic ...
  await seedCustomData(prisma);
}
```

### Environment Variables

Override default seed behavior with environment variables:

```bash
# Custom library name
SEED_LIBRARY_NAME="My Custom Library"

# Skip certain seed steps
SEED_SKIP_EVENTS=true
SEED_SKIP_CATALOG=true
```

## Troubleshooting

### Port Conflicts

If ports are already in use, check what's running:

```bash
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :3002

# Kill process by PID
taskkill /PID <PID> /F
```

### Database Connection Issues

Ensure PostgreSQL is running:

```bash
docker compose ps postgres
docker compose logs postgres
```

### Migration Errors

Reset the database completely:

```bash
pnpm db:reset
```

### Seed Errors

Check database connectivity and ensure migrations have run:

```bash
pnpm db:generate
pnpm db:migrate:dev
pnpm db:seed
```
