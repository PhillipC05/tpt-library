# AGENTS.md — TPT Library

Open-source public library management platform. Apache-2.0 licensed.

## Monorepo layout

```
apps/
  api/        NestJS + Express (port 3002) — 23 feature modules
  web/        Next.js 15 (port 3000) — public patron-facing app
  admin/      Next.js 15 (port 3001) — staff/admin dashboard
  worker/     BullMQ + ioredis background jobs
  docs/       Vite static docs site (port 3003)
packages/
  database/   Prisma schema + client (PostgreSQL 16)
  domain/     Zod validators, shared helpers
  ui/         Shared React components (17 components)
  api-client/ Typed HTTP client for the API
  notifications/  Email/notification services
  payments/   Payment provider adapters (manual + Stripe)
  search/     OpenSearch client + indexing
  security/   CSRF, rate limiting, audit retention, GDPR helpers
  storage/    S3/MinIO file handling + virus scanning
  acquisitions/   Purchase order + vendor management
  events/     Event registration logic
  reports/    Report generation utilities
  import-export/  Bulk import/export operations
  interlibrary-loan/ ILL coordination
```

Workspace roots: `apps/*` and `packages/*` (pnpm workspaces, Turbo orchestration).

## Commands

```bash
# Full stack (all dev servers)
pnpm dev

# Infrastructure (Postgres, Redis, OpenSearch, MinIO, Mailpit)
pnpm docker:up          # docker compose -f docker/compose.yml up -d

# Database
pnpm db:generate          # Generate Prisma client after schema changes
pnpm db:migrate:dev       # Create + apply migration (dev)
pnpm db:migrate:deploy    # Apply pending migrations (prod)
pnpm db:seed              # Seed demo library data
pnpm db:reset             # Reset DB + re-seed (requires --force)

# Verification (run in this order — turbo resolves dependency graph)
pnpm lint
pnpm typecheck
pnpm test
pnpm build

# Single-package commands
pnpm --filter @tpt/api test
pnpm --filter @tpt/database typecheck

# Data management
pnpm backup               # PostgreSQL dump with timestamp
pnpm restore -- backups/postgres/tpt_library-XXX.sql
```

## Dev servers and ports

| App   | Port | URL |
|-------|------|-----|
| web   | 3000 | http://localhost:3000 |
| admin | 3001 | http://localhost:3001 |
| api   | 3002 | http://localhost:3002 |
| docs  | 3003 | http://localhost:3003 |

API exposes Swagger at `/api/docs` and `/api/api-docs`. All API routes are prefixed with `/api`.
Health check: `GET /health`.

## TypeScript

- Base config: `tsconfig.base.json` (ES2022, `strict: true`, Bundler module resolution)
- **API override**: `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `experimentalDecorators: true`, `emitDecoratorMetadata: true`, `strictPropertyInitialization: false`
- All packages use `"type": "module"` (ESM)
- Packages export from source (`./src/index.ts`) — turbo handles build ordering

## Auth stack (API)

- `jose` for JWT signing/verification (NOT `jsonwebtoken`)
- `bcryptjs` for password hashing (salt rounds 12)
- `@nestjs/passport` with Local and JWT strategies (+ refresh token strategy)
- JWT access tokens: 15-minute expiry; refresh tokens: 7-day expiry
- `class-validator` + `class-transformer` for DTO validation
- `zod` for domain-level validation (`@tpt/domain`)

JWT_SECRET must be set in the environment. The API warns at startup if missing or using a placeholder, and throws in `NODE_ENV=production`.

## Role-based access control

Roles: `PATRON`, `LIBRARIAN`, `ADMINISTRATOR`, `SYSTEM` (enum `RoleName`)

Permissions are string arrays on the `Role` model. Format: `resource:action` (e.g. `catalog:read`, `circulation:write`, `holds:manage`). Administrator gets `['*']` wildcard.

Seed permissions:
- PATRON: `catalog:read`, `account:read`, `account:update`, `holds:create`, `events:register`
- LIBRARIAN: `catalog:read/write`, `patrons:read/write`, `circulation:read/write`, `holds:manage`, `fines:read`, `payments:create`, `events:manage`
- ADMINISTRATOR: `['*']`

## Demo seed data

After `pnpm db:seed`:
- `patron@example.local` / `password123`
- `librarian@example.local` / `password123`
- `admin@example.local` / `password123`
- Library ID is fixed: `00000000-0000-0000-0000-000000000001`

## ESLint

Flat config (`eslint.config.mjs`). Uses `typescript-eslint` recommended rules.
`@typescript-eslint/no-unused-vars` is set to error with `^_` ignore pattern for both args and vars.

## Docker stack

PostgreSQL 16, Redis 7, OpenSearch 2.19.1, MinIO (S3-compatible), Mailpit (email capture), Nginx reverse proxy.

Service dependency chain: `postgres/redis/opensearch/minio` → `api/worker` → `web/admin`.

OpenSearch runs with `DISABLE_SECURITY_PLUGIN=true` in the dev compose file — **remove this before any production deployment** and configure authentication credentials.

## Known gaps / implementation notes

- **Frontend API integration**: All Next.js pages in `apps/web` and `apps/admin` use hardcoded mock data. Real API calls via `@tpt/api-client` need to be wired up. Start with the auth flow (login/register), then catalog, then circulation.
- **Password reset tokens**: Stored in-process (`Map` in `auth.service.ts`). Lost on restart. For production resilience, migrate to Redis with a TTL or a database token table.
- **Rate limiter**: In-process (`Map` in `packages/security/src/rate-limit.ts`). Not shared across API instances. Replace with Redis-backed INCR + EXPIRE for horizontal scaling.
- **Worker queues**: `apps/worker/src/main.ts` starts but registers no BullMQ workers. Wire up background processors for email sending (`@tpt/notifications`), import/export (`@tpt/import-export`), and report generation (`@tpt/reports`).
- **Tests**: `pnpm test` passes with `--passWithNoTests`. Unit tests exist only in `packages/security`. The flag should be removed once coverage is expanded.
- **CORS**: Defaults to `http://localhost:3000,http://localhost:3001`. Set `CORS_ORIGIN` env var for production domains.
