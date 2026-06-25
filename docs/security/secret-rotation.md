# Secret Rotation Guide

## When to Rotate

### Mandatory Rotation

| Trigger | Action |
|---------|--------|
| Suspected or confirmed compromise | Rotate immediately, revoke all active sessions |
| Employee/contractor offboarding | Rotate all secrets they had access to |
| Quarterly schedule | Rotate on a fixed cadence (Jan, Apr, Jul, Oct) |
| Dependency CVE in auth library | Rotate after patching |

### Routine Schedule

- **JWT_SECRET**: Rotate quarterly
- **DATABASE_URL / DB password**: Rotate quarterly
- **STRIPE_API_KEY**: Rotate annually or on compromise
- **SMTP credentials**: Rotate annually
- **S3/MinIO access keys**: Rotate quarterly

---

## Rotation Procedures

### 1. JWT_SECRET

The JWT secret signs all access and refresh tokens. Changing it invalidates every active session.

1. Generate a new secret:
   ```bash
   openssl rand -base64 48
   ```
2. Update the `JWT_SECRET` environment variable on all API instances.
3. Perform a rolling restart of the API pods/processes. During the transition period, some users may need to re-authenticate.
4. Remove the old value from secrets management (e.g., update Vault, AWS Secrets Manager, or `.env` files).
5. Notify users that sessions were reset if this was not a scheduled rotation.

**Rolling restart (Docker Compose):**
```bash
docker compose -f docker/compose.yml up -d --no-deps --build api
```

**Rolling restart (Kubernetes):**
```bash
kubectl rollout restart deployment/api -n tpt
```

### 2. DATABASE_URL (PostgreSQL Password)

1. Connect to PostgreSQL and change the application user's password:
   ```sql
   ALTER USER tpt_app WITH PASSWORD 'new_secure_password';
   ```
2. Update the `DATABASE_URL` environment variable:
   ```
   postgresql://tpt_app:new_secure_password@localhost:5432/tpt_library
   ```
3. Restart the API and worker services.
4. Verify connectivity:
   ```bash
   pnpm --filter @tpt/api db:generate
   ```

### 3. STRIPE_API_KEY

1. Log in to the [Stripe Dashboard](https://dashboard.stripe.com/apikeys).
2. Navigate to **Developers > API keys**.
3. Click **Roll key** on the restricted key used in production.
4. Copy the new key and update `STRIPE_API_KEY` in your environment.
5. Update `STRIPE_WEBHOOK_SECRET` if the webhook signing secret changed.
6. Restart the API service.
7. Test a payment flow end-to-end.

### 4. SMTP Credentials

1. Generate new credentials in your email provider (e.g., Mailpit for dev, SendGrid/Mailgun for prod).
2. Update `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD` environment variables.
3. Restart the API and worker services.
4. Send a test email to verify delivery.

### 5. S3/MinIO Access Keys

1. In MinIO Console or AWS IAM, create a new access key pair.
2. Update `S3_ACCESS_KEY` and `S3_SECRET_KEY` environment variables.
3. Restart all services that write to object storage (API, worker).
4. Verify file uploads work (cover images, digital content).
5. Disable or delete the old access key pair.

---

## Rotation Checklist Template

Use this checklist for every rotation event:

```markdown
## Secret Rotation — [DATE]

### Pre-Rotation
- [ ] New secret generated
- [ ] Old secret documented for rollback reference
- [ ] Maintenance window scheduled (if applicable)
- [ ] Team notified

### Rotation
- [ ] New secret set in secrets manager / environment
- [ ] Dependent services restarted (rolling restart)
- [ ] Old secret revoked / deleted

### Post-Rotation
- [ ] Smoke tests pass (login, checkout, email, file upload)
- [ ] No error spikes in monitoring/logs
- [ ] Old secret purged from secrets manager
- [ ] Incident ticket updated (if security event)
- [ ] Users notified of forced re-authentication (if applicable)

### Notes
-
```

---

## Automation

For quarterly rotations, consider automating with a scheduled CI job:

```yaml
# Example GitHub Actions workflow trigger
on:
  schedule:
    - cron: '0 8 1 */3 *'  # 1st day of every quarter at 08:00 UTC
```

The workflow should:
1. Generate new secrets.
2. Update the secrets store.
3. Trigger a rolling restart.
4. Run smoke tests.
5. Send a summary notification to the ops channel.
