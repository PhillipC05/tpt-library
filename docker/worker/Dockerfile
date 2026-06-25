FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/worker/package.json apps/worker/package.json
COPY apps/worker/tsconfig.json apps/worker/tsconfig.json
COPY packages/database/package.json packages/database/package.json
COPY packages/database/tsconfig.json packages/database/tsconfig.json
COPY packages/notifications/package.json packages/notifications/package.json
COPY packages/notifications/tsconfig.json packages/notifications/tsconfig.json
COPY packages/search/package.json packages/search/package.json
COPY packages/search/tsconfig.json packages/search/tsconfig.json
RUN pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm --filter @tpt/worker... build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/tsconfig.base.json ./tsconfig.base.json
COPY --from=builder /app/apps/worker/package.json apps/worker/package.json
COPY --from=builder /app/apps/worker/dist apps/worker/dist
COPY --from=builder /app/packages packages
CMD ["node", "apps/worker/dist/main.js"]