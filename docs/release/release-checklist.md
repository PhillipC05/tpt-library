# Release Checklist

This checklist ensures a consistent and safe release process for TPT Library.

## Pre-Release

### 1. Ensure All Tests Pass

```bash
pnpm lint
pnpm typecheck
pnpm test
```

All three commands must complete with zero errors.

### 2. Update Version Numbers

Update the version in the root `package.json`:

```json
{
  "version": "X.Y.Z"
}
```

Decide version bump based on [Versioning Guide](versioning.md).

### 3. Update CHANGELOG.md

- Add a new version heading with today's date
- Move items from `[Unreleased]` to the new version section
- Ensure all significant changes are captured
- Review for accuracy and completeness

### 4. Create Release Branch

```bash
git checkout -b release/vX.Y.Z
git add .
git commit -m "chore: prepare release vX.Y.Z"
```

### 5. Tag Release

```bash
git tag -a vX.Y.Z -m "Release vX.Y.Z"
```

### 6. Build Docker Images

```bash
# Build all images
docker compose -f docker/compose.yml build

# Tag images for registry
docker tag tpt-api:latest tpt-registry.example.com/tpt-api:vX.Y.Z
docker tag tpt-web:latest tpt-registry.example.com/tpt-web:vX.Y.Z
docker tag tpt-admin:latest tpt-registry.example.com/tpt-admin:vX.Y.Z
docker tag tpt-worker:latest tpt-registry.example.com/tpt-worker:vX.Y.Z
```

### 7. Push to Registry

```bash
docker push tpt-registry.example.com/tpt-api:vX.Y.Z
docker push tpt-registry.example.com/tpt-web:vX.Y.Z
docker push tpt-registry.example.com/tpt-admin:vX.Y.Z
docker push tpt-registry.example.com/tpt-worker:vX.Y.Z
```

### 8. Deploy to Staging

- Update staging environment variables if needed
- Pull new images on staging server
- Run database migrations: `pnpm db:migrate:deploy`
- Restart services

### 9. Smoke Test

Verify on staging:

- [ ] API health endpoint responds
- [ ] Swagger docs load at `/api/docs`
- [ ] Web app loads and renders correctly
- [ ] Admin dashboard loads and renders correctly
- [ ] Login with demo accounts works (patron, librarian, administrator)
- [ ] Search functionality returns results
- [ ] Catalog browsing works
- [ ] Hold creation works
- [ ] Event registration works

### 10. Deploy to Production

- [ ] Announce maintenance window
- [ ] Stop traffic (if needed)
- [ ] Pull new images on production server
- [ ] Run database migrations
- [ ] Restart services
- [ ] Verify health checks pass

### 11. Verify Monitoring

- [ ] Application logs show no errors
- [ ] Health checks are passing
- [ ] Response times are within acceptable range
- [ ] No spike in error rates
- [ ] Database connections are healthy

### 12. Announce Release

- [ ] Create GitHub Release with release notes
- [ ] Update project README if needed
- [ ] Notify stakeholders of successful deployment
- [ ] Close related issues and milestones
