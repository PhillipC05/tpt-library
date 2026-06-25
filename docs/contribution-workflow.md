# Contribution Workflow

This workflow keeps TPT Library changes reviewable, testable, and safe for self-hosted deployments.

## Before starting

1. Check existing issues and pull requests to avoid duplicate work.
2. Choose a focused task from `TODO.md`.
3. Confirm whether the change affects the API contract, database schema, Docker deployment, or documentation.

## Branching

Use descriptive branch names:

```text
feature/catalog-search
fix/checkout-renewal-validation
docs/deployment-guide
```

## Development loop

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Start infrastructure:

   ```bash
   pnpm docker:up
   ```

3. Run the platform:

   ```bash
   pnpm dev
   ```

4. Make focused changes.
5. Add or update tests where appropriate.
6. Run checks before opening a pull request:

   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   ```

## API and database changes

For API changes:

- Update controllers, DTOs, and OpenAPI generation.
- Run `pnpm docs:api`.
- Include example requests and responses in the pull request.

For database changes:

- Add Prisma schema changes and migrations.
- Update seed data when demo data is affected.
- Test `pnpm db:migrate:deploy` and `pnpm db:seed`.
- Document rollback or reset steps when needed.

## Docker and deployment changes

When changing Dockerfiles, Compose, nginx, backup, or restore behavior:

- Run `pnpm docker:build` for affected services.
- Run `pnpm docker:up`.
- Verify the reverse proxy routes for `/`, `/admin`, `/api`, `/api-docs`, and `/docs`.
- Test backup and restore in a disposable database.

## Pull request requirements

Every pull request should include:

- A clear problem statement and solution summary.
- The checklist item or issue it addresses.
- Screenshots for UI changes.
- API examples for API changes.
- Migration notes for database changes.
- Deployment notes for infrastructure changes.
- Confirmation that `pnpm typecheck`, `pnpm lint`, and relevant tests pass.

## Review expectations

Reviewers should check:

- Correctness and maintainability.
- Alignment with the Apache-2.0 license.
- Backward compatibility for self-hosted deployments.
- Secret safety and environment variable handling.
- Accessibility for user-facing changes.
- Clear documentation updates.

## Merging

After approval:

1. Rebase or merge the latest main branch.
2. Confirm CI or local checks still pass.
3. Merge with a descriptive commit or squash commit.
4. Update `TODO.md` when a checklist item is complete.