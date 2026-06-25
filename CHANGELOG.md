# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-25

### Added

- **Monorepo architecture** with pnpm workspaces across `apps/*` and `packages/*`
- **API application** (`@tpt/api`) — NestJS + Express backend on port 3002 with Swagger documentation at `/api/docs` and `/api/api-docs`
- **Web application** (`@tpt/web`) — Next.js 15 public patron-facing app on port 3000
- **Admin dashboard** (`@tpt/admin`) — Next.js 15 staff/admin dashboard on port 3001
- **Worker service** (`@tpt/worker`) — BullMQ + ioredis background job processing
- **Documentation site** (`@tpt/docs`) — Vite static docs site on port 3003
- **Database package** (`@tpt/database`) — Prisma schema and client for PostgreSQL 16
- **Domain package** (`@tpt/domain`) — Zod validators and shared helpers
- **UI package** (`@tpt/ui`) — Shared React components
- **API client package** (`@tpt/api-client`) — Typed HTTP client for the API
- **Notifications package** (`@tpt/notifications`) — Email and notification services
- **Payments package** (`@tpt/payments`) — Payment provider adapters
- **Search package** (`@tpt/search`) — OpenSearch client and indexing
- **Authentication system** — JWT-based auth with `jose`, password hashing with `bcryptjs`, Passport Local and JWT strategies, role-based access control with `PATRON`, `LIBRARIAN`, `ADMINISTRATOR`, and `SYSTEM` roles
- **Catalog management** — Book and media catalog with metadata, categories, and search
- **Circulation system** — Check-in/check-out workflows for library materials
- **Hold management** — Hold requests, notifications, and fulfillment
- **Fines and payments** — Fine calculation, payment processing, and transaction history
- **Event registration** — Library event management and patron registration
- **Acquisitions** — Collection development and acquisition workflows
- **Interlibrary loan (ILL)** — ILL request processing and tracking
- **Full-text search** — OpenSearch-powered search across catalog items
- **Notification services** — Email and in-app notifications for library events
- **Reporting system** — Library usage reports and analytics
- **Import/export** — Data import and export for catalog records
- **Progressive Web App (PWA)** — Installable web app with offline support
- **Docker Compose stack** — PostgreSQL 16, Redis 7, OpenSearch 2.19.1, MinIO (S3-compatible), Mailpit (email capture), Nginx reverse proxy
- **Demo seed data** — Pre-populated library data with test accounts for patron, librarian, and administrator roles
- **TypeScript strict mode** — Full strict TypeScript across all packages with ES2022 target
- **ESLint flat config** — Shared linting configuration with `typescript-eslint` recommended rules

### Changed

- N/A (initial release)

### Deprecated

- N/A (initial release)

### Removed

- N/A (initial release)

### Fixed

- N/A (initial release)

### Security

- JWT authentication with `jose` library (not `jsonwebtoken`)
- Password hashing with `bcryptjs`
- Role-based access control with wildcard permission support
- CORS configuration for cross-origin request handling
- Security headers enabled on all responses
- Rate limiting on API endpoints
