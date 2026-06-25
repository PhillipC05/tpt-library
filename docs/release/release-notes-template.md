# Release Notes Template

Use this template when creating release notes for TPT Library versions.

## Template

```markdown
# [Version] - [Date]

**Release Date:** YYYY-MM-DD
**Upgrade Difficulty:** Easy | Medium | Hard

## Summary

[1-2 sentence summary of this release]

## Breaking Changes

> ⚠️ **Breaking Changes:** This release contains breaking changes that require action before upgrading.

[List any breaking changes and required migration steps]

- **[Change]**: [Description and migration steps]

## Added

- [Feature 1]: [Description]
- [Feature 2]: [Description]

## Changed

- [Change 1]: [Description]
- [Change 2]: [Description]

## Deprecated

- [Deprecation 1]: [Description and migration path]

## Removed

- [Removal 1]: [Description]

## Fixed

- [Bug fix 1]: [Description]
- [Bug fix 2]: [Description]

## Security

- [Security fix 1]: [Description and CVE if applicable]

## Upgrade Instructions

### From Previous Version

[Step-by-step upgrade instructions]

1. Update dependencies:
   ```bash
   pnpm install
   ```

2. Run database migrations:
   ```bash
   pnpm db:migrate:deploy
   ```

3. Update environment variables:
   ```bash
   # Add new required variables
   NEW_VARIABLE=value
   ```

4. Restart services:
   ```bash
   docker compose restart
   ```

### Prerequisites

- [Prerequisite 1]
- [Prerequisite 2]

## Known Issues

- [Issue 1]: [Description and workaround]
- [Issue 2]: [Description and workaround]

## Contributors

Thanks to all contributors who helped with this release:

- @contributor1
- @contributor2

## Feedback

If you encounter any issues, please [open an issue](https://github.com/username/tpt-library/issues) on GitHub.
```

## Example: v0.2.0

```markdown
# v0.2.0 - 2026-07-15

**Release Date:** 2026-07-15
**Upgrade Difficulty:** Medium

## Summary

This release adds event registration and improves catalog search performance.

## Breaking Changes

> ⚠️ **Breaking Changes:** This release contains breaking changes that require action before upgrading.

- **API Response Format**: The `/api/v1/catalog` endpoint now returns paginated results in a different format. See [migration guide](#from-v010) for details.

## Added

- **Event Registration**: Patrons can now register for library events through the web app
- **Advanced Search**: Added filters for author, genre, and publication year
- **Email Notifications**: Hold ready notifications are now sent via email

## Changed

- **Catalog API**: Improved search performance by 50% with OpenSearch indexing
- **Admin Dashboard**: Updated UI to use new design system components

## Deprecated

- **Legacy Search**: The `/api/v1/search` endpoint is deprecated. Use `/api/v1/catalog/search` instead. Will be removed in v1.0.0.

## Removed

- **Old Migration Files**: Cleaned up migration files from pre-release development

## Fixed

- **Hold Expiration**: Fixed bug where holds were not expiring correctly
- **Fine Calculation**: Fixed rounding error in fine calculation for overdue items
- **Login Redirect**: Fixed issue where users were not redirected after login

## Security

- **Dependency Updates**: Updated dependencies to fix known vulnerabilities

## Upgrade Instructions

### From v0.1.0

1. Update dependencies:
   ```bash
   pnpm install
   ```

2. Run database migrations:
   ```bash
   pnpm db:migrate:deploy
   ```

3. Update environment variables:
   ```bash
   # New required variable for email notifications
   SMTP_HOST=your-smtp-host
   SMTP_PORT=587
   SMTP_USER=your-smtp-user
   SMTP_PASSWORD=your-smtp-password
   SMTP_FROM=noreply@your-domain.com
   ```

4. Reindex catalog for search:
   ```bash
   pnpm --filter @tpt/search reindex
   ```

5. Restart services:
   ```bash
   docker compose restart
   ```

### Prerequisites

- Docker and Docker Compose installed
- PostgreSQL 16 running
- SMTP server configured

## Known Issues

- **Event Capacity**: The event registration does not yet enforce capacity limits. This will be fixed in v0.2.1.
- **Search Autocomplete**: Autocomplete suggestions may be slow for large catalogs. Performance improvement planned for v0.3.0.

## Contributors

Thanks to all contributors who helped with this release:

- @contributor1
- @contributor2

## Feedback

If you encounter any issues, please [open an issue](https://github.com/username/tpt-library/issues) on GitHub.
```

## Section Guidelines

### Breaking Changes

- Always list breaking changes prominently at the top
- Explain what changed and why
- Provide clear migration steps
- Include code examples if helpful

### Added

- List new features and capabilities
- Explain user-facing benefits
- Link to documentation if available

### Changed

- List modifications to existing functionality
- Explain the reason for change
- Note any behavior differences

### Deprecated

- List features that are deprecated
- Explain replacement or alternative
- Provide timeline for removal

### Removed

- List removed features
- Explain why they were removed
- Provide alternatives if available

### Fixed

- List bug fixes
- Explain the issue briefly
- Link to issue if available

### Security

- List security fixes
- Include CVE numbers if applicable
- Explain severity and impact

### Upgrade Instructions

- Provide step-by-step instructions
- Include all required commands
- List all environment variable changes
- Note any manual steps required

### Known Issues

- List known issues that affect users
- Provide workarounds if available
- Link to tracking issues

## Release Notes Checklist

Before publishing release notes:

- [ ] All sections are filled out (use N/A if not applicable)
- [ ] Breaking changes are clearly documented
- [ ] Upgrade instructions are complete and tested
- [ ] Known issues are listed
- [ ] Contributors are credited
- [ ] Links work correctly
- [ ] Formatting is consistent
- [ ] No typos or grammatical errors
