# Developer Guide

Guide for developers contributing to TPT Library.

## Monorepo Structure

```
tpt-library/
├── apps/
│   ├── api/          NestJS backend (port 3002)
│   ├── web/          Next.js public app (port 3000)
│   ├── admin/        Next.js admin dashboard (port 3001)
│   ├── worker/       BullMQ background jobs
│   └── docs/         Vite static docs site (port 3003)
├── packages/
│   ├── database/     Prisma schema + client
│   ├── domain/       Zod validators + helpers
│   ├── ui/           Shared React components
│   ├── api-client/   Typed HTTP client
│   ├── notifications Email services
│   ├── payments/     Payment providers
│   ├── search/       OpenSearch client
│   ├── storage/      S3/MinIO storage
│   ├── reports/      Report generators
│   ├── import-export CSV/JSON/MARC import/export
│   ├── events/       Event management
│   ├── acquisitions/ Vendor/PO management
│   ├── interlibrary-loan/ ILL management
│   └── security/     Rate limiting, CSRF, privacy
├── docker/           Docker Compose configs
├── docs/             Documentation
└── scripts/          Build/seed/backup scripts
```

## Local Development

### Prerequisites
- Node.js 22+
- pnpm 9+
- Docker & Docker Compose

### Setup
```bash
# Start infrastructure
docker compose -f docker/compose.yml up -d

# Install dependencies
pnpm install

# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:migrate:dev

# Seed demo data
pnpm db:seed

# Start all dev servers
pnpm dev
```

### Individual Services
```bash
pnpm --filter @tpt/web dev      # Public app on :3000
pnpm --filter @tpt/admin dev    # Admin on :3001
pnpm --filter @tpt/api dev      # API on :3002
```

## Adding a New Package

1. Create `packages/<name>/package.json`
2. Create `packages/<name>/tsconfig.json` extending `../../tsconfig.base.json`
3. Create `packages/<name>/src/index.ts`
4. Add to pnpm workspace in root `pnpm-workspace.yaml`
5. Add dependency in consuming packages

## Adding a New API Endpoint

1. Create module in `apps/api/src/<module>/`
2. Add controller with route handlers
3. Add service with business logic
4. Create DTOs with class-validator decorators
5. Register module in `AppModule`

## Adding a New Page

1. Create `app/<route>/page.tsx` in web or admin
2. Add navigation link if needed
3. Use `@tpt/ui` components for consistency

## Testing

```bash
pnpm test              # Run all tests
pnpm --filter @tpt/domain test  # Run specific package tests
```

## Linting & Type Checking

```bash
pnpm lint              # Lint all packages
pnpm typecheck         # Typecheck all packages
```

## Architecture Decisions

- **ESM everywhere**: All packages use `"type": "module"`
- **Source exports**: Packages export from `./src/index.ts`, not built dist
- **Zod validation**: Domain-level validation in `@tpt/domain`
- **Shared UI**: All components in `@tpt/ui` for consistency
- **API-first**: All features have API endpoints before UI
