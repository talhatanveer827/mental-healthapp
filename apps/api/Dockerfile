FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile && pnpm --filter @app/api build
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app /app
USER node
CMD ["node", "apps/api/dist/server.js"]
