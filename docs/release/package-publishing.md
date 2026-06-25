# Package Publishing Plan

This document outlines the publishing strategy for TPT Library packages.

## Current Status

TPT Library is a **self-hosted application**, not a published npm package. The packages within the monorepo are internal dependencies only.

## Package Overview

### Internal Packages (Not Published)

| Package | Path | Description | Published |
|---------|------|-------------|-----------|
| `@tpt/api` | `apps/api` | NestJS API application | No |
| `@tpt/web` | `apps/web` | Next.js web app | No |
| `@tpt/admin` | `apps/admin` | Next.js admin dashboard | No |
| `@tpt/worker` | `apps/worker` | Background job processor | No |
| `@tpt/docs` | `apps/docs` | Documentation site | No |
| `@tpt/database` | `packages/database` | Prisma schema and client | No |
| `@tpt/domain` | `packages/domain` | Zod validators and helpers | No |
| `@tpt/ui` | `packages/ui` | Shared React components | No |
| `@tpt/api-client` | `packages/api-client` | Typed HTTP client | No |
| `@tpt/notifications` | `packages/notifications` | Notification services | No |
| `@tpt/payments` | `packages/payments` | Payment adapters | No |
| `@tpt/search` | `packages/search` | OpenSearch client | No |

**Note:** All packages use `"type": "module"` and export from source (`./src/index.ts`). Turbo handles build ordering.

## Docker Image Publishing

### Images to Build

| Image | Dockerfile | Description |
|-------|------------|-------------|
| `tpt-api` | `apps/api/Dockerfile` | API server |
| `tpt-web` | `apps/web/Dockerfile` | Web application |
| `tpt-admin` | `apps/admin/Dockerfile` | Admin dashboard |
| `tpt-worker` | `apps/worker/Dockerfile` | Background worker |

### Building Docker Images

```bash
# Build all images
docker compose -f docker/compose.yml build

# Build individual image
docker build -t tpt-api:latest -f apps/api/Dockerfile .

# Build with specific version tag
docker build -t tpt-api:v1.0.0 -f apps/api/Dockerfile .
```

### Tagging Strategy

```bash
# Tag for registry
docker tag tpt-api:latest registry.example.com/tpt-api:latest
docker tag tpt-api:v1.0.0 registry.example.com/tpt-api:v1.0.0

# Tag with commit SHA
docker tag tpt-api:latest registry.example.com/tpt-api:sha-abc1234
```

### Pushing to Registry

```bash
# Login to registry
docker login registry.example.com

# Push images
docker push registry.example.com/tpt-api:latest
docker push registry.example.com/tpt-api:v1.0.0
```

## Versioning Strategy

### Semantic Versioning

TPT Library follows [Semantic Versioning](https://semver.org/):

- **MAJOR** (`X.0.0`): Breaking changes
- **MINOR** (`0.X.0`): New features, backward compatible
- **PATCH** (`0.0.X`): Bug fixes, backward compatible

### Monorepo Versioning Approach

**Fixed versioning** — all packages share the same version number.

- Single version in root `package.json`
- All packages release together
- Simplifies dependency management
- Ensures compatibility across packages

### Version Files

| File | Purpose |
|------|---------|
| `package.json` (root) | Primary version source |
| `CHANGELOG.md` | Release notes |
| Git tags | Release markers |

### Version Bumping Workflow

```bash
# Update version in root package.json
npm version patch --no-git-tag-version  # 0.1.0 -> 0.1.1
npm version minor --no-git-tag-version  # 0.1.1 -> 0.2.0
npm version major --no-git-tag-version  # 0.2.0 -> 1.0.0

# Update CHANGELOG.md
# Create git tag
git tag -a v1.0.0 -m "Release v1.0.0"

# Push changes
git push origin main --tags
```

## Release Process

### Pre-Release

1. Ensure all tests pass: `pnpm lint && pnpm typecheck && pnpm test`
2. Update version in root `package.json`
3. Update `CHANGELOG.md`
4. Create release branch
5. Commit changes

### Release

1. Merge release branch to main
2. Create git tag: `git tag -a vX.Y.Z -m "Release vX.Y.Z"`
3. Build Docker images
4. Push images to registry
5. Create GitHub Release with release notes

### Post-Release

1. Deploy to staging
2. Smoke test
3. Deploy to production
4. Monitor for issues
5. Announce release

## Registry Configuration

### Supported Registries

- **Docker Hub**: `docker.io/tpt-library`
- **GitHub Container Registry**: `ghcr.io/tpt-library`
- **Self-hosted**: `registry.example.com/tpt-library`

### Registry Authentication

```bash
# Docker Hub
docker login docker.io
# Enter username and password

# GitHub Container Registry
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Self-hosted
docker login registry.example.com
```

## Future Considerations

### If Publishing to npm

If packages are ever published to npm:

1. Add `"publishConfig"` to each package's `package.json`
2. Configure npm access (public or private)
3. Set up npm authentication in CI/CD
4. Add `"files"` field to include only necessary files
5. Consider scoped package naming (`@tpt/*`)

### If Creating a CLI

If a CLI tool is created:

1. Add `"bin"` field to package's `package.json`
2. Ensure CLI is executable
3. Test installation globally: `npm install -g @tpt/cli`
4. Document CLI usage in README
