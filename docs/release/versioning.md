# Semantic Versioning Guide

This guide explains the versioning strategy for TPT Library.

## Overview

TPT Library follows [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## Version Format

```
MAJOR.MINOR.PATCH
```

- **MAJOR** (`X`): Incompatible API changes
- **MINOR** (`Y`): New functionality in a backward-compatible manner
- **PATCH** (`Z`): Backward-compatible bug fixes

### Example

```
1.0.0 -> 1.0.1 (PATCH: bug fix)
1.0.1 -> 1.1.0 (MINOR: new feature)
1.1.0 -> 2.0.0 (MAJOR: breaking change)
```

## When to Bump Each Version

### MAJOR Version Bump

Bump when you make incompatible API changes:

- Removing or renaming API endpoints
- Changing database schema in a way that breaks existing data
- Removing features or functionality
- Changing authentication mechanisms
- Breaking changes to environment variable names
- Dropping support for older browsers or Node.js versions

**Examples:**

- Removing `/api/v1/users` endpoint
- Renaming `USER` role to `PATRON`
- Changing JWT token format
- Requiring Node.js 22+ (was 18+)

### MINOR Version Bump

Bump when you add functionality in a backward-compatible manner:

- Adding new API endpoints
- Adding new features to existing endpoints
- Adding new database fields (nullable or with defaults)
- Adding new environment variables (with defaults)
- Adding new UI components
- Adding new worker jobs

**Examples:**

- Adding `/api/v1/events` endpoint
- Adding hold request feature
- Adding event registration
- Adding search functionality

### PATCH Version Bump

Bump when you make backward-compatible bug fixes:

- Fixing API response format
- Fixing database query performance
- Fixing UI rendering issues
- Fixing authentication edge cases
- Updating dependencies (non-breaking)
- Documentation updates

**Examples:**

- Fixing login validation error
- Fixing pagination offset issue
- Fixing email notification delivery
- Updating Prisma client version

## Pre-Release Versions

### Format

```
MAJOR.MINOR.PATCH-tag.N
```

### Tags

- **alpha**: Early development, may have bugs
- **beta**: Feature complete, may have bugs
- **rc**: Release candidate, stable but testing

### Examples

```
1.0.0-alpha.1
1.0.0-alpha.2
1.0.0-beta.1
1.0.0-rc.1
1.0.0
```

### When to Use

- **alpha**: During active development of major features
- **beta**: When features are complete but need testing
- **rc**: When release is imminent but needs final validation

## Monorepo Versioning Approach

### Fixed Versioning (Current)

All packages share the same version number.

**Advantages:**

- Simplifies dependency management
- Ensures compatibility across packages
- Easy to understand and track
- Single release process

**Disadvantages:**

- Unrelated changes force version bumps
- Larger release notes
- May bump version for changes in one package

### Independent Versioning (Alternative)

Each package has its own version number.

**Advantages:**

- Precise versioning for each package
- Smaller, more frequent releases
- Only affected packages are versioned

**Disadvantages:**

- Complex dependency management
- Harder to track compatibility
- More release overhead

### Recommendation

**Use fixed versioning** for TPT Library because:

1. Packages are tightly coupled
2. Self-hosted application (not published to npm)
3. Simpler release process
4. All packages are released together

## Version Bumping Workflow

### Step 1: Determine Version Bump

Review changes since last release:

```bash
# View commit history since last tag
git log v0.1.0..HEAD --oneline

# View changes in CHANGELOG.md
git diff v0.1.0..HEAD -- CHANGELOG.md
```

Classify each change:

- Breaking change? → MAJOR
- New feature? → MINOR
- Bug fix? → PATCH

### Step 2: Update Version

```bash
# Bump version in root package.json
# Option 1: Using npm
npm version patch --no-git-tag-version  # 0.1.0 -> 0.1.1
npm version minor --no-git-tag-version  # 0.1.1 -> 0.2.0
npm version major --no-git-tag-version  # 0.2.0 -> 1.0.0

# Option 2: Manual edit
# Edit package.json and change "version" field
```

### Step 3: Update CHANGELOG.md

Add new version heading and move items from `[Unreleased]`:

```markdown
## [0.2.0] - 2026-06-25

### Added
- New feature X

### Fixed
- Bug fix Y

## [Unreleased]

(Empty for new changes)
```

### Step 4: Commit Changes

```bash
git add package.json CHANGELOG.md
git commit -m "chore: prepare release v0.2.0"
```

### Step 5: Create Tag

```bash
git tag -a v0.2.0 -m "Release v0.2.0"
git push origin main --tags
```

### Step 6: Create Release

```bash
# Create GitHub Release
gh release create v0.2.0 --title "v0.2.0" --notes-file CHANGELOG.md
```

## Version Reference

| Current Version | Next MAJOR | Next MINOR | Next PATCH |
|----------------|------------|------------|------------|
| 0.1.0 | 1.0.0 | 0.2.0 | 0.1.1 |
| 0.1.1 | 1.0.0 | 0.2.0 | 0.1.2 |
| 0.2.0 | 1.0.0 | 0.3.0 | 0.2.1 |
| 1.0.0 | 2.0.0 | 1.1.0 | 1.0.1 |

## Common Questions

### When should I bump MAJOR?

When your change would break existing deployments or integrations. If a user upgrades and things stop working, it should be a MAJOR bump.

### When should I bump MINOR?

When you add functionality that users can choose to use. If a user upgrades, everything still works, but there's new stuff available.

### When should I bump PATCH?

When you fix something that was broken or update something that doesn't change behavior. If a user upgrades, they shouldn't notice any changes except the bug is fixed.

### Can I combine bumps?

Yes, but only upward. If you have both a bug fix and a new feature, bump MINOR (the higher of the two).

### What about 0.x versions?

Version 0.x.x is considered initial development. Anything may change at any time. The MAJOR version is 0, so MINOR bumps can be breaking.

### How do I handle hotfixes?

Create a hotfix branch from the release tag, apply the fix, bump PATCH, and release immediately.
