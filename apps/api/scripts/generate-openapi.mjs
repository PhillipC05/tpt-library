import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(__dirname, '../../docs/public/openapi.json');
const baseUrl = process.env.OPENAPI_BASE_URL ?? 'http://localhost:3002/api';

const document = {
  openapi: '3.1.0',
  info: {
    title: 'TPT Library API',
    version: '0.1.0',
    description:
      'Generated starter OpenAPI document for the TPT Library platform. As NestJS resource modules are implemented, keep this file generated from the runtime Swagger document.'
  },
  servers: [{ url: baseUrl }],
  tags: [
    { name: 'Health', description: 'Platform health checks.' },
    { name: 'Catalog', description: 'Catalog discovery and item availability.' },
    { name: 'Circulation', description: 'Checkouts, returns, renewals, holds, fines, and payments.' },
    { name: 'Administration', description: 'Staff, roles, settings, reports, imports, and exports.' }
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Return API health status.',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'Healthy API response.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status', 'service', 'timestamp'],
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    service: { type: 'string', example: 'tpt-api' },
                    timestamp: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      Pagination: {
        type: 'object',
        required: ['page', 'pageSize', 'total'],
        properties: {
          page: { type: 'integer', minimum: 1 },
          pageSize: { type: 'integer', minimum: 1, maximum: 100 },
          total: { type: 'integer', minimum: 0 }
        }
      }
    }
  },
  security: [{ bearerAuth: [] }]
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(document, null, 2)}\n`);

console.log(`Generated OpenAPI document at ${outputPath}`);