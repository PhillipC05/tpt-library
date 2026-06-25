# API Reference

## Base URL

All API endpoints are prefixed with `/api`.

## Authentication

### JWT Authentication
Include the access token in the `Authorization` header:
```
Authorization: Bearer <access_token>
```

### Obtaining Tokens
- `POST /api/auth/login` — Email/password login, returns `accessToken` + `refreshToken`
- `POST /api/auth/register` — Create new patron account
- `POST /api/auth/refresh` — Refresh an expired access token

## Response Format

### Success
```json
{
  "data": { ... },
  "total": 100,
  "page": 1,
  "pageSize": 20,
  "totalPages": 5
}
```

### Error
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

## Common Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 204 | No Content (delete) |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 429 | Rate Limited |
| 500 | Internal Server Error |

## Pagination

Most list endpoints accept `page` and `pageSize` query parameters:
```
GET /api/catalog?page=1&pageSize=20
```

## Rate Limiting

API requests are rate-limited per IP. Exceeding the limit returns 429 with `Retry-After` header.

## Endpoint Groups

### Authentication
- `POST /api/auth/login` — Sign in
- `POST /api/auth/register` — Create account
- `POST /api/auth/refresh` — Refresh token
- `GET /api/auth/me` — Current user

### Catalog
- `GET /api/catalog` — List records (search, filter)
- `GET /api/catalog/:id` — Get record
- `POST /api/catalog` — Create record
- `PUT /api/catalog/:id` — Update record
- `DELETE /api/catalog/:id` — Delete record
- `GET /api/catalog/:id/items` — List copies
- `POST /api/catalog/:id/items` — Add copy
- `GET /api/barcodes/:barcode` — Barcode lookup

### Circulation
- `POST /api/circulation/checkout` — Check out item
- `POST /api/circulation/return/:id` — Return item
- `POST /api/circulation/renew/:id` — Renew loan
- `GET /api/circulation/loans` — List loans

### Holds
- `GET /api/holds` — List holds
- `GET /api/holds/:id` — Get hold
- `POST /api/holds` — Place hold
- `DELETE /api/holds/:id` — Cancel hold
- `POST /api/holds/:id/fulfill` — Fulfill hold

### Fines & Payments
- `GET /api/fines` — List fines
- `GET /api/fines/:id` — Get fine
- `GET /api/payments` — List payments
- `POST /api/payments` — Create payment

### Patrons
- `GET /api/patrons` — List patrons
- `GET /api/patrons/:id` — Get patron
- `PUT /api/patrons/:id` — Update patron

### Events
- `GET /api/events` — List events
- `GET /api/events/:id` — Get event
- `POST /api/events` — Create event
- `PUT /api/events/:id` — Update event
- `DELETE /api/events/:id` — Delete event
- `GET /api/events/:id/registrations` — List registrations

### Acquisitions
- `GET /api/acquisitions/vendors` — List vendors
- `POST /api/acquisitions/vendors` — Create vendor
- `GET /api/acquisitions/orders` — List purchase orders
- `POST /api/acquisitions/orders` — Create PO

### Inter-Library Loans
- `GET /api/interlibrary-loans` — List requests
- `POST /api/interlibrary-loans` — Create request

### Reports
- `GET /api/reports/circulation` — Circulation report
- `GET /api/reports/inventory` — Inventory report
- `GET /api/reports/patrons` — Patron report
- `GET /api/reports/fines` — Fines report

### Settings
- `GET /api/settings` — Library settings
- `PUT /api/settings` — Update settings
- `GET /api/settings/branches` — List branches
- `GET /api/settings/loan-policies` — Loan policies
- `GET /api/settings/fine-policies` — Fine policies

### Users
- `GET /api/users` — List users
- `GET /api/users/:id` — Get user
- `GET /api/users/roles` — List roles

### Import/Export
- `POST /api/import/:type/csv` — Import CSV
- `GET /api/export/:type/csv` — Export CSV

### Health
- `GET /api/health` — Health check
