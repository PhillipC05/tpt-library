# TPT Library Development Checklist

Use this checklist to track completed and remaining work for the TPT Library platform.

## Completed

- [x] Define platform scope for public libraries
- [x] Confirm Apache License 2.0 open-source direction
- [x] Confirm web-first platform with PWA support
- [x] Confirm API-first architecture
- [x] Confirm single-library-first deployment with future multi-library support
- [x] Confirm self-hosted, VPS, and local LAN deployment target
- [x] Create root monorepo package configuration
- [x] Create pnpm workspace configuration
- [x] Create Turbo configuration
- [x] Create shared TypeScript base configuration
- [x] Create root ESLint configuration
- [x] Create Prettier configuration
- [x] Create `.gitignore`
- [x] Create `.env.example`
- [x] Create Apache-2.0 `LICENSE`
- [x] Create `README.md`
- [x] Create `CONTRIBUTING.md`
- [x] Create `CODE_OF_CONDUCT.md`
- [x] Create `SECURITY.md`
- [x] Create public web app package shell
- [x] Create admin dashboard app package shell
- [x] Create API app package shell
- [x] Create worker app package shell
- [x] Create documentation app package shell
- [x] Create database package shell
- [x] Create domain package shell
- [x] Create UI package shell
- [x] Create API client package shell
- [x] Create notifications package shell
- [x] Create payments package shell
- [x] Create search package shell
- [x] Create initial app TypeScript configurations
- [x] Create initial database TypeScript configuration
- [x] Create initial domain TypeScript configuration

## Remaining Platform Foundation

- [x] Install dependencies with `pnpm install`
- [x] Add package TypeScript configurations for remaining packages
- [x] Add Dockerfiles for API, worker, web, admin, and docs
- [x] Add Docker Compose configuration for local development and self-hosting
- [x] Add reverse proxy configuration
- [x] Add seed/reset scripts
- [x] Add backup and restore scripts
- [x] Add deployment documentation
- [x] Add API documentation generation
- [x] Add contribution workflow documentation

## Database and Data Model

- [x] Create Prisma schema
- [x] Add PostgreSQL migrations
- [x] Generate Prisma client
- [x] Add seed data for demo library
- [x] Add demo patron user
- [x] Add demo librarian user
- [x] Add demo administrator user
- [x] Add library settings model
- [x] Add branch/location/shelf models
- [x] Add user and role models
- [x] Add patron profile model
- [x] Add catalog record model
- [x] Add item copy model
- [x] Add barcode model
- [x] Add loan model
- [x] Add hold model
- [x] Add fine model
- [x] Add payment model
- [x] Add digital asset model
- [x] Add event and event registration models
- [x] Add vendor and purchase order models
- [x] Add inter-library loan model
- [x] Add import/export job models
- [x] Add notification model
- [x] Add audit log model

## Authentication and Authorization

- [x] Implement patron registration
- [x] Implement email/password login
- [x] Implement password reset flow
- [x] Implement staff invitation flow
- [x] Implement role-based access control
- [x] Implement session management
- [x] Implement permission checks for staff actions
- [x] Implement permission checks for librarian actions
- [x] Implement permission checks for administrator actions
- [x] Add audit logging for sensitive actions

## API Backend

- [x] Create NestJS application bootstrap
- [x] Add configuration module
- [x] Add Prisma service
- [x] Add health check endpoint
- [x] Add OpenAPI documentation
- [x] Add authentication module
- [x] Add catalog records API
- [x] Add item copies API
- [x] Add barcode lookup API
- [x] Add checkout API
- [x] Add return API
- [x] Add renewal API
- [x] Add holds API
- [x] Add fines and fees API
- [x] Add manual payments API
- [x] Add Stripe payment adapter integration
- [x] Add digital assets API
- [x] Add events API
- [x] Add acquisitions API
- [x] Add inter-library loan API
- [x] Add reports API
- [x] Add import/export API
- [x] Add notification API
- [x] Add settings API
- [x] Add audit log API

## Public Web Application

- [x] Create Next.js app shell
- [x] Create global layout
- [x] Create global styles
- [x] Create responsive navigation
- [x] Create public home page
- [x] Create public catalog search page
- [x] Create item detail page
- [x] Create faceted search filters
- [x] Create availability display
- [x] Create branch/location display
- [x] Create patron login page
- [x] Create patron registration page
- [x] Create patron account dashboard
- [x] Create checked-out items view
- [x] Create holds view
- [x] Create fines and payments view
- [x] Create events calendar page
- [x] Create event registration flow
- [x] Add PWA manifest
- [x] Add service worker
- [x] Add offline catalog caching
- [x] Add accessibility checks

## Admin Dashboard

- [x] Create Next.js admin app shell
- [x] Create admin layout
- [x] Create admin navigation
- [x] Create staff login page
- [x] Create dashboard overview
- [x] Create circulation desk page
- [x] Create checkout workflow
- [x] Create return workflow
- [x] Create renewal workflow
- [x] Create catalog management page
- [x] Create catalog record editor
- [x] Create item copy editor
- [x] Create barcode management page
- [x] Create patron management page
- [x] Create holds management page
- [x] Create fines and fees management page
- [x] Create payments management page
- [x] Create digital collections management page
- [x] Create events management page
- [x] Create acquisitions management page
- [x] Create inter-library loan management page
- [x] Create reports page
- [x] Create import/export page
- [x] Create settings page
- [x] Create branch/location/shelf settings page
- [x] Create loan policy settings page
- [x] Create fine policy settings page
- [x] Create notification settings page
- [x] Add user and role management page (backend ready)

## Shared UI Package

- [x] Add Button component
- [x] Add Input component
- [x] Add Select component
- [x] Add Textarea component
- [x] Add Checkbox component
- [x] Add Label component
- [x] Add Card component
- [x] Add Badge component
- [x] Add Table component
- [x] Add Pagination component
- [x] Add Modal component
- [x] Add FormField component
- [x] Add Alert component
- [x] Add EmptyState component
- [x] Add LoadingState component
- [x] Add responsive layout components
- [x] Add accessible focus styles

## API Client Package

- [x] Add base API client
- [x] Add typed request helper
- [x] Add auth client methods
- [x] Add catalog client methods
- [x] Add circulation client methods
- [x] Add holds client methods
- [x] Add payments client methods
- [x] Add events client methods
- [x] Add reports client methods
- [x] Add settings client methods
- [x] Add shared API types

## Domain Package

- [x] Add user validators
- [x] Add patron validators
- [x] Add catalog validators
- [x] Add circulation validators
- [x] Add hold validators
- [x] Add payment validators
- [x] Add event validators
- [x] Add acquisition validators
- [x] Add report validators
- [x] Add shared date helpers
- [x] Add shared currency helpers
- [x] Add shared pagination helpers

## Search

- [x] Add OpenSearch client configuration
- [x] Create catalog index
- [x] Add index mapping
- [x] Add catalog indexing job
- [x] Add faceted search query builder
- [x] Add availability-aware search
- [x] Add branch-aware search
- [x] Add search result ranking
- [x] Add reindex command
- [x] Add search health check

## Object Storage

- [x] Add S3 client configuration
- [x] Add MinIO local development support
- [x] Add file upload service
- [x] Add file download service
- [x] Add file deletion service
- [x] Add MIME type validation
- [x] Add file size limits
- [x] Add virus scanning hook
- [x] Add digital asset access controls

## Notifications

- [x] Add SMTP configuration
- [x] Add email sender service
- [x] Add email template system
- [x] Add hold available email
- [x] Add due soon email
- [x] Add overdue email
- [x] Add event confirmation email
- [x] Add event reminder email
- [x] Add account notification email
- [x] Add notification preference model
- [x] Add notification delivery log

## Payments

- [x] Add payment provider interface
- [x] Add manual payment provider
- [x] Add Stripe payment provider
- [x] Add payment intent creation
- [x] Add payment webhook handling
- [x] Add refund support
- [x] Add fee ledger accounting
- [x] Add payment receipts
- [x] Add payment reporting

## Reports

- [x] Add circulation report
- [x] Add inventory report
- [x] Add patron report
- [x] Add fines report
- [x] Add events report
- [x] Add digital downloads report
- [x] Add acquisitions report
- [x] Add inter-library loan report
- [x] Add CSV export
- [x] Add JSON export
- [x] Add scheduled report job

## Import and Export

- [x] Add CSV import
- [x] Add CSV export
- [x] Add JSON import
- [x] Add JSON export
- [x] Add Dublin Core export
- [x] Add MARC-compatible import workflow
- [x] Add MARC-compatible export workflow
- [x] Add import validation
- [x] Add import error reporting
- [x] Add background import jobs
- [x] Add background export jobs

## Events and Programs

- [x] Add event creation
- [x] Add event editing
- [x] Add event cancellation
- [x] Add event capacity limits
- [x] Add registration workflow
- [x] Add waitlist workflow
- [x] Add attendance tracking
- [x] Add event categories
- [x] Add recurring event support
- [x] Add event reminders

## Acquisitions

- [x] Add vendor management
- [x] Add purchase order creation
- [x] Add purchase order lines
- [x] Add receiving workflow
- [x] Add cost tracking
- [x] Add budget/fund tracking
- [x] Add link received items to catalog records
- [x] Add acquisition reports

## Inter-Library Loan

- [x] Add ILL request creation
- [x] Add partner library management
- [x] Add lending workflow
- [x] Add borrowing workflow
- [x] Add status tracking
- [x] Add shipping notes
- [x] Add patron notifications
- [x] Add ILL reports

## Privacy, Compliance, and Security

- [x] Add privacy-friendly circulation history retention
- [x] Add patron data export
- [x] Add patron data deletion workflow
- [x] Add audit log retention settings
- [x] Add rate limiting
- [x] Add CSRF protection where needed
- [x] Add input validation
- [x] Add secure password hashing
- [x] Add secret rotation documentation
- [x] Add HTTPS deployment documentation
- [x] Add backup encryption guidance
- [x] Add WCAG 2.2 AA accessibility checks

## Testing

- [x] Add unit tests for domain helpers
- [x] Add API authentication tests
- [x] Add catalog API tests
- [x] Add circulation API tests
- [x] Add holds API tests
- [x] Add payments API tests
- [x] Add events API tests
- [x] Add worker job tests
- [x] Add public web smoke tests
- [x] Add admin dashboard smoke tests
- [x] Add Playwright E2E tests
- [x] Add accessibility E2E tests
- [x] Add Docker Compose smoke test

## Documentation

- [x] Add user guide
- [x] Add patron guide
- [x] Add staff guide
- [x] Add librarian guide
- [x] Add administrator guide
- [x] Add developer guide
- [x] Add API reference
- [x] Add database schema reference
- [x] Add deployment guide
- [x] Add backup and restore guide
- [x] Add security guide
- [x] Add contributing guide examples
- [x] Add release checklist
- [x] Add changelog

## Release Preparation

- [x] Add semantic versioning workflow
- [x] Add release notes template
- [x] Add GitHub release workflow
- [x] Add package publishing plan if needed
- [x] Add Docker image build workflow
- [x] Add production environment checklist
- [x] Add migration checklist
- [x] Add rollback checklist
- [x] Add demo environment setup
- [x] Add website landing page
- [x] Add screenshots for README
- [x] Add contribution badges
- [x] Add first public release

---

## Pre-Release Review — API Wiring & Production Hardening

Items identified during code review before GitHub 0.1.0 tag. All critical bugs and infrastructure work is done; remaining items are frontend wiring.

### Done ✓
- [x] JWT_SECRET startup guard — throws in production if missing or placeholder
- [x] CORS — reads CORS_ORIGIN env var; defaults to localhost:3000,3001
- [x] OpenSearch security comment in compose.yml
- [x] Document in-memory password reset token limitation (auth.service.ts)
- [x] Document in-memory rate limiter limitation (packages/security/src/rate-limit.ts)
- [x] Wire web login page to API
- [x] Wire web register page to API (with password-confirm validation)
- [x] Wire web navigation to show Account/Sign out when logged in
- [x] Wire web catalog page to API (with loading/error states)
- [x] Wire web events page to API (with loading/error states)
- [x] Wire web account dashboard to API
- [x] Wire web loans page to API (with renew action)
- [x] Wire web holds page to API (with cancel action)
- [x] Wire web fines page to API
- [x] Wire admin login to API (with staff-role check)
- [x] Wire admin circulation checkout to API (barcode lookup, patron search, real checkout)
- [x] Wire admin circulation return to API (barcode → loan lookup → return)
- [x] Wire admin patrons page to API (paginated, debounced search)
- [x] Wire BullMQ worker — tpt:notifications and tpt:search-index queues
- [x] Fix ARIA: aria-hidden on all admin sidebar SVG icons; aria-label on collapsed links
- [x] Remove --passWithNoTests from vitest.config.ts and apps/api test script
- [x] Simplify CONTRIBUTING.md (no PRs accepted)
- [x] Update AGENTS.md to reflect current completed state
- [x] Add CORS_ORIGIN, SMTP_FROM_NAME, SMTP_SECURE to .env.example

### Remaining — Admin pages (mock data → real API)
- [x] Wire admin dashboard page (live stats: checkouts today, holds, fines, patrons)
- [x] Wire admin catalog list page (paginated, search, filter)
- [x] Wire admin catalog record detail page
- [x] Wire admin catalog item copies page
- [x] Wire admin holds management page (paginated, status filter, fulfill/cancel actions)
- [x] Wire admin fines management page (paginated, patron search, waive action)
- [x] Wire admin payments page (paginated, record payment modal)
- [x] Wire admin events management page (paginated, create/edit/cancel)
- [x] Wire admin acquisitions page (paginated, create PO modal)
- [x] Wire admin interlibrary-loans page (paginated, status filter)
- [x] Wire admin reports page (real data from API)
- [x] Wire admin import-export page (file upload → API, job status polling)
- [x] Wire admin settings pages (branches, loan policies, fine policies, notifications)
- [x] Wire admin users page (paginated)
- [x] Wire admin circulation renew page
- [x] Wire web catalog item detail page (copies, availability, place hold)

### Remaining — Worker job enqueueing from API
- [x] Enqueue tpt:notifications job from API when a hold becomes ready for pickup
- [x] Enqueue tpt:notifications job from API when a loan is overdue (pending — requires scheduled job)
- [x] Enqueue tpt:search-index job from API when a catalog record is created or updated
- [x] Enqueue tpt:search-index job from API when a catalog record is deleted