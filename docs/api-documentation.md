# API Documentation Generation

The API package includes a starter OpenAPI generation script that writes the API contract used by the documentation app.

## Generate the OpenAPI document

```bash
pnpm docs:api
```

The generated file is written to:

```text
apps/docs/public/openapi.json
```

The documentation app serves it at:

```text
/openapi.json
```

## Runtime Swagger UI

The API app exposes Swagger UI at:

```text
http://localhost:3002/api-docs
```

Through the reverse proxy, use:

```text
https://library.example.org/api-docs
```

## Keeping documentation current

As NestJS controllers and DTOs are added, update `apps/api/scripts/generate-openapi.mjs` so the generated OpenAPI document remains aligned with runtime behavior. For production deployments, generate the OpenAPI document during the build or release pipeline and commit or publish the resulting `apps/docs/public/openapi.json` artifact with the documentation app.