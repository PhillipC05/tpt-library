FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/docs/package.json apps/docs/package.json
COPY apps/docs/tsconfig.json apps/docs/tsconfig.json
RUN pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm --filter @tpt/docs build

FROM nginx:1.27-alpine AS runner
COPY --from=builder /app/apps/docs/dist /usr/share/nginx/html
EXPOSE 80