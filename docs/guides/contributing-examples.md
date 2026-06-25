# Contributing Examples

## Example PR Description

```markdown
## Summary
- Add patron search filtering to admin dashboard
- Implement search-by-name and search-by-email

## Changes
- `apps/admin/app/patrons/page.tsx`: Added search input with debounced filtering
- `packages/api-client/src/index.ts`: Added `q` parameter to patrons.list()
- `packages/domain/src/patron.ts`: Added search query validation

## Testing
- [ ] Typecheck passes
- [ ] Lint passes
- [ ] Manual testing: search by name works, search by email works, clear search shows all

## Screenshots
(attach if UI changes)
```

## Example Commit Messages

```
feat(catalog): add ISBN validation to record editor

fix(holds): prevent duplicate hold placement

refactor(circulation): extract checkout logic to service

docs(api): add endpoint documentation for holds
```

## Code Review Checklist

- [ ] TypeScript compiles without errors
- [ ] ESLint passes
- [ ] No `console.log` in production code
- [ ] Components use `@tpt/ui` for consistency
- [ ] Forms have proper labels and validation
- [ ] Error states are handled
- [ ] Mobile responsive

## Adding a UI Component

1. Create `packages/ui/src/component-name.tsx`
2. Export from `packages/ui/src/index.tsx`
3. Add props type with JSDoc
4. Support all variants (primary, secondary, etc.)
5. Use Tailwind classes matching existing patterns

## Adding an API Endpoint

1. Create controller method in `apps/api/src/<module>/`
2. Add DTO with `class-validator` decorators
3. Implement service method
4. Add OpenAPI decorators (`@ApiTags`, `@ApiOperation`)
5. Update `@tpt/api-client` types

## Common Issues

### Import resolution
Ensure `pnpm install` was run after adding workspace dependencies.

### Tailwind classes not working
Check that `postcss.config.mjs` exists with `@tailwindcss/postcss` plugin.

### Type errors after Prisma schema change
Run `pnpm db:generate` to regenerate the Prisma client.
