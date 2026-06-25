FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/api/nest-cli.json apps/api/nest-cli.json
COPY apps/api/tsconfig.json apps/api/tsconfig.json
COPY packages/api-client/package.json packages/api-client/package.json
COPY packages/api-client/tsconfig.json packages/api-client/tsconfig.json
COPY packages/database/package.json packages/database/package.json
COPY packages/database/tsconfig.json packages/database/tsconfig.json
COPY packages/domain/package.json packages/domain/package.json
COPY packages/domain/tsconfig.json packages/domain/tsconfig.json
COPY packages/notifications/package.json packages/notifications/package.json
COPY packages/notifications/tsconfig.json packages/notifications/tsconfig.json
COPY packages/payments/package.json packages/payments/package.json
COPY packages/payments/tsconfig.json packages/payments/tsconfig.json
COPY packages/search/package.json packages/search/package.json
COPY packages/search/tsconfig.json packages/search/tsconfig.json
RUN pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm --filter @tpt/api... build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3002
ENV HOST=0.0.0.0
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/tsconfig.base.json ./tsconfig.base.json
COPY --from=builder /app/apps/api/package.json apps/api/package.json
COPY --from=builder /app/apps/api/dist apps/api/dist
COPY --from=builder /app/packages packages
CMD ["node", "apps/api/dist/main.js"]